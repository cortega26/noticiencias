/**
 * Shared Playwright test with a hermetic network setup (plan 009 + R2 PR builds).
 *
 * 1. `src/config.yaml` ships GA4 and the Cloudflare beacon ON, so every page
 *    would otherwise load real Google/Cloudflare scripts. From `localhost`,
 *    Cloudflare rejects the beacon's POST (CORS: the origin is not the
 *    registered host), which floods the console and breaks lifecycle tests,
 *    and the visible consent banner covers the footer while axe audits it.
 * 2. In `r2` image delivery mode, PR builds run `publish:image-derivatives` in
 *    manifest-only mode (no R2 credentials in PR CI), so brand-new article
 *    images emitted into `dist/` do not exist on the live CDN until after
 *    merge. Fulfilling manifest-listed CDN URLs locally keeps E2E hermetic
 *    while still returning 404 for any URL absent from the built manifest.
 *
 * So, for every test using this fixture:
 *  - third-party analytics hosts are stubbed (the suite makes no calls to them);
 *  - in `r2` mode, derivative CDN requests are fulfilled from the built
 *    `data/image-derivatives-manifest.json` (404 if missing from manifest);
 *  - the consent choice is already stored, so the banner stays out of the way.
 *    Tests that exercise the banner itself live in tests/playwright-consent/,
 *    which builds with the banner undecided.
 */
import fs from 'node:fs';
import path from 'node:path';
import { test as base, expect, type Page } from '@playwright/test';
import sharp from 'sharp';
import { CONSENT_STORAGE_KEY, CONSENT_VERSION } from '../../src/utils/browser/consent';
import { shouldUsePublishedDerivativeUrls } from '../../src/utils/image-delivery-mode.js';

const ANALYTICS_HOSTS =
  /(googletagmanager|google-analytics|analytics\.google|cloudflareinsights)\.com/;
const DEFAULT_CDN_ORIGIN = new URL(
  process.env.R2_PUBLIC_BASE_URL || 'https://www.cdn.noticiencias.com'
).origin;
const MANIFEST_PATH = path.resolve(process.cwd(), 'data', 'image-derivatives-manifest.json');

interface ManifestEntry {
  variants?: Array<{ url?: string | null }>;
}

let cachedManifestUrls: Set<string> | null = null;
let cachedStubAvif: Promise<Buffer> | null = null;

function loadManifestUrls(): Set<string> {
  if (cachedManifestUrls) {
    return cachedManifestUrls;
  }
  const urls = new Set<string>();
  if (fs.existsSync(MANIFEST_PATH)) {
    const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8')) as Record<
      string,
      ManifestEntry
    >;
    for (const entry of Object.values(manifest)) {
      for (const variant of entry.variants ?? []) {
        if (typeof variant.url === 'string' && variant.url.length > 0) {
          urls.add(variant.url);
        }
      }
    }
  }
  cachedManifestUrls = urls;
  return urls;
}

function collectCdnOrigins(manifestUrls: Set<string>): Set<string> {
  const origins = new Set<string>([DEFAULT_CDN_ORIGIN]);
  for (const url of manifestUrls) {
    try {
      origins.add(new URL(url).origin);
    } catch {
      // Ignore malformed entries; they will naturally fail manifest membership.
    }
  }
  return origins;
}

function getStubAvif(): Promise<Buffer> {
  if (!cachedStubAvif) {
    // Must be wider than the maximum srcset density ratio (e.g. 1400w / 96px ≈ 14.6)
    // so HTML's density-corrected `img.naturalWidth` stays strictly > 0.
    cachedStubAvif = sharp({
      create: { width: 32, height: 32, channels: 3, background: { r: 128, g: 128, b: 128 } },
    })
      .avif()
      .toBuffer();
  }
  return cachedStubAvif;
}

export const test = base.extend<{ page: Page }>({
  page: async ({ page }, use) => {
    await page.route(ANALYTICS_HOSTS, (route) =>
      route.fulfill({ status: 200, contentType: 'text/javascript', body: '' })
    );
    if (shouldUsePublishedDerivativeUrls()) {
      const manifestUrls = loadManifestUrls();
      const cdnOrigins = collectCdnOrigins(manifestUrls);
      await page.route(
        (url) => cdnOrigins.has(url.origin),
        async (route) => {
          if (!manifestUrls.has(route.request().url())) {
            await route.fulfill({
              status: 404,
              contentType: 'text/plain',
              body: 'Derivative URL not present in local manifest',
            });
            return;
          }
          await route.fulfill({
            status: 200,
            contentType: 'image/avif',
            body: await getStubAvif(),
          });
        }
      );
    }
    await page.addInitScript(
      ([key, version]) => {
        window.localStorage.setItem(
          key as string,
          JSON.stringify({ v: version, decision: 'denied', ts: 0 })
        );
      },
      [CONSENT_STORAGE_KEY, CONSENT_VERSION] as const
    );
    await use(page);
  },
});

export { expect };
export type { Page };
