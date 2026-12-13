import { getImage } from 'astro:assets';
import { transformUrl, parseUrl } from 'unpic';

import type { ImageMetadata } from 'astro';
import type { HTMLAttributes } from 'astro/types';
import {
  getDerivativeSourceKey,
  getImageDerivativeEntry,
  hasPublishedDerivativeUrls,
  isStrictDerivativeModeEnabled,
  resolveDerivativeWidths,
  resolveDerivativeVariants,
  selectPreferredVariantSrc,
  type DerivativeAwareImageMetadata,
} from './image-derivatives';
import { shouldUsePublishedDerivativeUrls } from './image-delivery-mode.js';

type Layout = 'fixed' | 'constrained' | 'fullWidth' | 'cover' | 'responsive' | 'contained';

export interface ImageProps extends Omit<HTMLAttributes<'img'>, 'src'> {
  src?: string | ImageMetadata | null;
  width?: string | number | null;
  height?: string | number | null;
  alt?: string | null;
  loading?: 'eager' | 'lazy' | null;
  decoding?: 'sync' | 'async' | 'auto' | null;
  style?: string;
  srcset?: string | null;
  sizes?: string | null;
  fetchpriority?: 'high' | 'low' | 'auto' | null;

  layout?: Layout;
  widths?: number[] | null;
  aspectRatio?: string | number | null;
  objectPosition?: string;

  format?: string;
}

export type ImagesOptimizer = (
  image: ImageMetadata | DerivativeAwareImageMetadata | string,
  breakpoints: number[],
  width?: number,
  height?: number,
  format?: string
) => Promise<{ src: string; width: number }[]>;

/* ******* */
const config = {
  // FIXME: Use this when image.width is minor than deviceSizes
  imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],

  deviceSizes: [
    640, // older and lower-end phones
    750, // iPhone 6-8
    828, // iPhone XR/11
    960, // older horizontal phones
    1080, // iPhone 6-8 Plus
    1280, // 720p
    1668, // Various iPads
    1920, // 1080p
    2048, // QXGA
    2560, // WQXGA — cap at 4K; higher resolutions only gain marginal visual improvement
  ],

  // Primary output format for local images. sharp (required) supports avif, webp, png, jpg.
  // AVIF is ~30-50% smaller than WebP at equivalent quality.
  // Browser support: Chrome 85+ (2020), Firefox 86+ (2021), Safari 16+ (2022) — ~96% globally.
  // Fallback: <img src> carries the original JPEG/PNG for the remaining ~4%.
  defaultFormat: 'avif' as const,
};

const computeHeight = (width: number, aspectRatio: number) => {
  return Math.floor(width / aspectRatio);
};

const parseAspectRatio = (aspectRatio: number | string | null | undefined): number | undefined => {
  if (typeof aspectRatio === 'number') return aspectRatio;

  if (typeof aspectRatio === 'string') {
    const match = aspectRatio.match(/(\d+)\s*[/:]\s*(\d+)/);

    if (match) {
      const [, num, den] = match.map(Number);
      if (den && !isNaN(num)) return num / den;
    } else {
      const numericValue = parseFloat(aspectRatio);
      if (!isNaN(numericValue)) return numericValue;
    }
  }

  return undefined;
};

/**
 * Gets the `sizes` attribute for an image, based on the layout and width
 */
export const getSizes = (width?: number, layout?: Layout): string | undefined => {
  if (!width || !layout) {
    return undefined;
  }
  switch (layout) {
    // If screen is wider than the max size, image width is the max size,
    // otherwise it's the width of the screen
    case `constrained`:
      return `(min-width: ${width}px) ${width}px, 100vw`;

    // Image is always the same width, whatever the size of the screen
    case `fixed`:
      return `${width}px`;

    // Image is always the width of the screen
    case `fullWidth`:
      return `100vw`;

    default:
      return undefined;
  }
};

const pixelate = (value?: number) => ((value ?? value === 0) ? `${value}px` : undefined);

const getStyle = ({
  width,
  height,
  aspectRatio,
  layout,
  objectFit = 'cover',
  objectPosition = 'center',
  background,
}: {
  width?: number;
  height?: number;
  aspectRatio?: number;
  objectFit?: string;
  objectPosition?: string;
  layout?: string;
  background?: string;
}) => {
  const styleEntries: [prop: string, value: string | undefined][] = [
    ['object-fit', objectFit],
    ['object-position', objectPosition],
  ];

  // If background is a URL, set it to cover the image and not repeat
  if (
    background?.startsWith('https:') ??
    background?.startsWith('http:') ??
    background?.startsWith('data:')
  ) {
    styleEntries.push(['background-image', `url(${background})`]);
    styleEntries.push(['background-size', 'cover']);
    styleEntries.push(['background-repeat', 'no-repeat']);
  } else {
    styleEntries.push(['background', background]);
  }
  if (layout === 'fixed') {
    styleEntries.push(['width', pixelate(width)]);
    styleEntries.push(['height', pixelate(height)]);
    styleEntries.push(['object-position', 'top left']);
  }
  if (layout === 'constrained') {
    styleEntries.push(['max-width', pixelate(width)]);
    styleEntries.push(['max-height', pixelate(height)]);
    styleEntries.push(['aspect-ratio', aspectRatio ? `${aspectRatio}` : undefined]);
    styleEntries.push(['width', '100%']);
  }
  if (layout === 'fullWidth') {
    styleEntries.push(['width', '100%']);
    styleEntries.push(['aspect-ratio', aspectRatio ? `${aspectRatio}` : undefined]);
    styleEntries.push(['height', pixelate(height)]);
  }
  if (layout === 'responsive') {
    styleEntries.push(['width', '100%']);
    styleEntries.push(['height', 'auto']);
    styleEntries.push(['aspect-ratio', aspectRatio ? `${aspectRatio}` : undefined]);
  }
  if (layout === 'contained') {
    styleEntries.push(['max-width', '100%']);
    styleEntries.push(['max-height', '100%']);
    styleEntries.push(['object-fit', 'contain']);
    styleEntries.push(['aspect-ratio', aspectRatio ? `${aspectRatio}` : undefined]);
  }
  if (layout === 'cover') {
    styleEntries.push(['max-width', '100%']);
    styleEntries.push(['max-height', '100%']);
  }

  const styles = Object.fromEntries(styleEntries.filter(([, value]) => value));

  return Object.entries(styles)
    .map(([key, value]) => `${key}: ${value};`)
    .join(' ');
};

export const getBreakpoints = ({
  width,
  breakpoints,
  layout,
  intrinsicWidth,
}: {
  width?: number;
  breakpoints?: number[];
  layout: Layout;
  intrinsicWidth?: number;
}): number[] => {
  const capToIntrinsic = (values: number[]): number[] => {
    if (!intrinsicWidth || intrinsicWidth <= 0) {
      return values;
    }
    const withinSource = values.filter((w) => w <= intrinsicWidth);
    return withinSource.length > 0 ? withinSource : [intrinsicWidth];
  };

  if (
    layout === 'fullWidth' ||
    layout === 'cover' ||
    layout === 'responsive' ||
    layout === 'contained'
  ) {
    return capToIntrinsic(breakpoints ?? config.deviceSizes);
  }
  if (!width) {
    return [];
  }
  const doubleWidth = width * 2;
  if (layout === 'fixed') {
    return capToIntrinsic([width, doubleWidth]);
  }
  if (layout === 'constrained') {
    // When callers pass explicit `widths`, respect their declared upper bound
    // instead of synthesizing upscaled 2x variants (e.g. 2400w/2560w) that
    // inflate build time and Pages artifact size.
    if (breakpoints && breakpoints.length > 0) {
      const explicitMax = Math.max(...breakpoints);
      const boundedDouble = Math.min(doubleWidth, explicitMax);
      return capToIntrinsic([
        Math.min(width, explicitMax),
        boundedDouble,
        ...breakpoints.filter((w) => w < boundedDouble),
      ]);
    }
    return capToIntrinsic([
      // Always include the image at 1x and 2x the specified width
      width,
      doubleWidth,
      // Filter out any resolutions that are larger than the double-res image
      ...config.deviceSizes.filter((w) => w < doubleWidth),
    ]);
  }

  return [];
};

/* ** */
export const astroAssetsOptimizer: ImagesOptimizer = async (
  image,
  breakpoints,
  _width,
  _height,
  format = config.defaultFormat
) => {
  if (!image) {
    return [];
  }

  // Bypass optimization for remote images to avoid build timeouts/errors
  // (inferRemoteSize can fail or time out on external URLs)
  if (typeof image === 'string' && (image.startsWith('http://') || image.startsWith('https://'))) {
    return breakpoints.map((w) => ({
      src: image,
      width: w,
      height: _height, // May be undefined, which is fine
    }));
  }

  const sourceKey = getDerivativeSourceKey(image);
  const derivativeEntry = shouldUsePublishedDerivativeUrls()
    ? getImageDerivativeEntry(sourceKey)
    : null;
  const derivativeVariants = shouldUsePublishedDerivativeUrls()
    ? resolveDerivativeVariants(derivativeEntry, breakpoints)
    : [];
  if (derivativeVariants.length > 0) {
    return derivativeVariants.map((variant) => ({
      src: variant.url || '',
      width: variant.width,
      height: variant.height,
    }));
  }

  if (sourceKey && isStrictDerivativeModeEnabled()) {
    const reason = !derivativeEntry
      ? 'is missing a manifest entry'
      : !hasPublishedDerivativeUrls(derivativeEntry)
        ? 'has no published CDN derivative URLs'
        : 'has no usable published derivative variants';

    throw new Error(
      `Strict image derivative mode is enabled, but ${sourceKey} ${reason}. ` +
        'Run npm run publish:image-derivatives with R2 credentials configured before building.'
    );
  }

  const derivativeWidths = resolveDerivativeWidths(derivativeEntry, breakpoints);
  const effectiveBreakpoints = derivativeWidths.length > 0 ? derivativeWidths : breakpoints;

  const targetQuality = format === 'avif' ? 60 : 75;

  return Promise.all(
    effectiveBreakpoints.map(async (w: number) => {
      const result = await getImage({
        src: image,
        width: w,
        inferSize: true,
        quality: targetQuality,
        ...(format ? { format: format } : {}),
      });

      return {
        src: result?.src,
        width: result?.attributes?.width ?? w,
        height: result?.attributes?.height,
      };
    })
  );
};

export const isUnpicCompatible = (image: string) => {
  return typeof parseUrl(image) !== 'undefined';
};

/* ** */
export const unpicOptimizer: ImagesOptimizer = async (
  image,
  breakpoints,
  width,
  height,
  format = undefined
) => {
  if (!image || typeof image !== 'string') {
    return [];
  }

  const urlParsed = parseUrl(image);
  if (!urlParsed) {
    return [];
  }

  return Promise.all(
    breakpoints.map(async (w: number) => {
      const _height = width && height ? computeHeight(w, width / height) : height;
      const url =
        transformUrl({
          url: image,
          width: w,
          height: _height,
          cdn: urlParsed.cdn,
          ...(format ? { format: format } : {}),
        }) || image;
      return {
        src: String(url),
        width: w,
        height: _height,
      };
    })
  );
};

/* ** */
const calculateDimensions = (
  image: ImageMetadata | string,
  width?: number | string | null,
  height?: number | string | null,
  aspectRatio?: number | string | null,
  layout?: string
) => {
  let _width = width ? Number(width) : undefined;
  let _height = height ? Number(height) : undefined;
  let _aspectRatio = parseAspectRatio(aspectRatio);

  // Inferred from image metadata if not string
  if (typeof image !== 'string') {
    _width ||= Number(image.width) || undefined;
    _height ||=
      typeof _width === 'number' ? computeHeight(_width, image.width / image.height) : undefined;
  }

  // Calculate dimensions from aspect ratio
  if (_aspectRatio) {
    if (_width) {
      if (!_height) {
        _height = _width / _aspectRatio;
      }
    } else if (_height) {
      _width = Number(_height * _aspectRatio);
    } else if (layout !== 'fullWidth') {
      console.error('When aspectRatio is set, either width or height must also be set');
      console.error('Image', image);
    }
  } else if (_width && _height) {
    _aspectRatio = _width / _height;
  } else if (layout !== 'fullWidth') {
    console.error('Either aspectRatio or both width and height must be set');
    console.error('Image', image);
  }

  return { width: _width, height: _height, aspectRatio: _aspectRatio };
};

/* ** */
export async function getImagesOptimized(
  image: ImageMetadata | DerivativeAwareImageMetadata | string,
  {
    src: _,
    width: inputWidth,
    height: inputHeight,
    sizes,
    aspectRatio: inputAspectRatio,
    objectPosition,
    widths,
    layout = 'constrained',
    style = '',
    format,
    ...rest
  }: ImageProps,
  transform: ImagesOptimizer = () => Promise.resolve([])
): Promise<{ src: string; attributes: HTMLAttributes<'img'> }> {
  const { width, height, aspectRatio } = calculateDimensions(
    image,
    inputWidth,
    inputHeight,
    inputAspectRatio,
    layout
  );

  const explicitWidths = widths && widths.length > 0 ? widths : undefined;
  const intrinsicWidth =
    typeof image === 'object' && image !== null && typeof image.width === 'number'
      ? image.width
      : undefined;
  sizes ||= getSizes(Number(width) || undefined, layout);

  let breakpoints = getBreakpoints({
    width: width,
    breakpoints: explicitWidths,
    layout: layout,
    intrinsicWidth,
  });
  breakpoints = [...new Set(breakpoints)].sort((a, b) => a - b);

  const optimizedVariants = await transform(
    image,
    breakpoints,
    Number(width) || undefined,
    Number(height) || undefined,
    format
  );
  const srcset = optimizedVariants.map(({ src, width }) => `${src} ${width}w`).join(', ');

  const isImageMetadata = (img: unknown): img is { src: string } =>
    typeof img === 'object' && img !== null && 'src' in img;
  const preferredSrc = selectPreferredVariantSrc(optimizedVariants, Number(width) || undefined);

  return {
    src:
      preferredSrc || (typeof image === 'string' ? image : isImageMetadata(image) ? image.src : ''),
    attributes: {
      width: width,
      height: height,
      srcset: srcset || undefined,
      sizes: sizes,
      style: `${getStyle({
        width: width,
        height: height,
        aspectRatio: aspectRatio,
        objectPosition: objectPosition,
        layout: layout,
      })}${style ?? ''}`,
      ...rest,
    },
  };
}
