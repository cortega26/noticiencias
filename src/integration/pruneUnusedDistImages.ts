import fs from 'node:fs';
import path from 'node:path';

const RASTER_IMAGE_EXTENSIONS = new Set([
  '.png',
  '.jpg',
  '.jpeg',
  '.webp',
  '.avif',
  '.tiff',
  '.gif',
]);

const TEXT_SCAN_EXTENSIONS = new Set([
  '.html',
  '.xml',
  '.json',
  '.txt',
  '.md',
  '.webmanifest',
  '.svg',
  '.css',
  '.js',
  '.mjs',
]);

const ASTRO_ASSET_REF_RE = /\/_astro\/([A-Za-z0-9._~%-]+)/g;

export interface PruneDistImagesResult {
  scannedTextFiles: number;
  referencedAssets: number;
  removedFiles: string[];
  reclaimedBytes: number;
}

function collectFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectFiles(fullPath));
    } else if (entry.isFile()) {
      results.push(fullPath);
    }
  }
  return results;
}

function extractAstroRefs(text: string, out: Set<string>): void {
  ASTRO_ASSET_REF_RE.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = ASTRO_ASSET_REF_RE.exec(text)) !== null) {
    const rawName = match[1];
    out.add(rawName);
    try {
      const decoded = decodeURIComponent(rawName);
      if (decoded !== rawName) out.add(decoded);
    } catch {
      // Keep raw match if percent-sequence is not valid UTF-8.
    }
  }
}

/**
 * Remove unreferenced raster image files emitted into `dist/_astro/`.
 *
 * `src/utils/images.ts` uses `import.meta.glob('~/assets/images/...')`, which
 * causes Vite to emit every matched raw source image verbatim into
 * `dist/_astro/` even when pages only reference Sharp-generated AVIF/WebP/JPG
 * derivatives. Pruning unreferenced raster files after Astro finishes building
 * eliminates hundreds of MB of dead bytes from the GitHub Pages artifact while
 * leaving all scripts, stylesheets, fonts, SVGs, and referenced images intact.
 */
export function pruneUnusedDistImages(distDir: string): PruneDistImagesResult {
  const astroDir = path.join(distDir, '_astro');
  if (!fs.existsSync(astroDir)) {
    return { scannedTextFiles: 0, referencedAssets: 0, removedFiles: [], reclaimedBytes: 0 };
  }

  const allFiles = collectFiles(distDir);
  const referenced = new Set<string>();
  let scannedTextFiles = 0;

  for (const filePath of allFiles) {
    const ext = path.extname(filePath).toLowerCase();
    if (!TEXT_SCAN_EXTENSIONS.has(ext)) continue;
    scannedTextFiles += 1;
    const content = fs.readFileSync(filePath, 'utf8');
    extractAstroRefs(content, referenced);
  }

  // Fail-closed guard: never prune if no asset references were discovered
  // (e.g. a broken or non-standard build directory).
  if (referenced.size === 0) {
    return { scannedTextFiles, referencedAssets: 0, removedFiles: [], reclaimedBytes: 0 };
  }

  const removedFiles: string[] = [];
  let reclaimedBytes = 0;

  for (const entry of fs.readdirSync(astroDir, { withFileTypes: true })) {
    if (!entry.isFile()) continue;
    const ext = path.extname(entry.name).toLowerCase();
    if (!RASTER_IMAGE_EXTENSIONS.has(ext)) continue;
    if (referenced.has(entry.name)) continue;

    const fullPath = path.join(astroDir, entry.name);
    const size = fs.statSync(fullPath).size;
    fs.unlinkSync(fullPath);
    removedFiles.push(entry.name);
    reclaimedBytes += size;
  }

  return {
    scannedTextFiles,
    referencedAssets: referenced.size,
    removedFiles,
    reclaimedBytes,
  };
}
