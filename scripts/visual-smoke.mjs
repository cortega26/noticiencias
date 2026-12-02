#!/usr/bin/env node

import { spawn } from 'node:child_process';
import { access, mkdir, writeFile } from 'node:fs/promises';
import { setTimeout as delay } from 'node:timers/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import sharp from 'sharp';

const REPO_ROOT = fileURLToPath(new URL('..', import.meta.url));
const HOST = process.env.NOTICIENCIAS_VISUAL_HOST || '127.0.0.1';
const PORT = Number(process.env.NOTICIENCIAS_VISUAL_PORT || '4323');
const BASE_URL = `http://${HOST}:${PORT}`;
const DEFAULT_ROUTES = [
  '/',
  '/buscar/',
  '/newsletter/',
  '/categorias/ciencia/',
  '/temas/materia-oscura/',
  '/ciencia/2026-01-18-article-64/',
  '/privacidad/',
  '/terminos/',
];
const VIEWPORTS = [
  { name: 'mobile', width: 375, height: 812 },
  { name: 'desktop', width: 1280, height: 900 },
];

function configuredRoutes() {
  const rawRoutes = process.env.NOTICIENCIAS_VISUAL_ROUTES;
  if (rawRoutes === undefined) return DEFAULT_ROUTES;

  const routes = [
    ...new Set(
      rawRoutes
        .split(',')
        .map((route) => route.trim())
        .filter(Boolean)
    ),
  ];
  if (routes.length === 0) {
    throw new Error('NOTICIENCIAS_VISUAL_ROUTES must contain at least one route.');
  }

  const invalidRoutes = routes.filter(
    (route) =>
      !route.startsWith('/') || route.startsWith('//') || route.includes('?') || route.includes('#')
  );
  if (invalidRoutes.length > 0) {
    throw new Error(
      `NOTICIENCIAS_VISUAL_ROUTES accepts only origin-relative paths without query strings or fragments: ${invalidRoutes.join(', ')}`
    );
  }

  return routes;
}

async function waitForPreview(preview) {
  const deadline = Date.now() + 30_000;
  let lastError;

  while (Date.now() < deadline) {
    try {
      const response = await fetch(BASE_URL, { signal: AbortSignal.timeout(2_000) });
      if (response.status < 500) return;
    } catch (error) {
      lastError = error;
    }

    if (preview.exitCode !== null) break;
    await delay(500);
  }

  throw new Error(`Preview server did not become ready at ${BASE_URL}: ${lastError}`);
}

async function screenshotHasVariance(pngBytes) {
  const stats = await sharp(pngBytes).stats();
  return stats.channels.some((channel) => channel.stdev > 0);
}

async function preparePage(page) {
  const rejectCookies = page.getByRole('button', { name: 'Rechazar', exact: true });
  if ((await rejectCookies.count()) > 0) await rejectCookies.click();

  await page.addStyleTag({ content: 'html { scroll-behavior: auto !important; }' });
  await waitForNetworkIdle(page);
  await page.evaluate(async () => {
    const step = Math.max(window.innerHeight, 600);
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((resolve) => setTimeout(resolve, 80));
    }
    window.scrollTo({ left: 0, top: 0, behavior: 'auto' });
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  });
  await waitForNetworkIdle(page);
}

async function waitForNetworkIdle(page) {
  await page.waitForLoadState('networkidle', { timeout: 5_000 }).catch(() => undefined);
}

async function checkDocument(page, label, failures) {
  const title = (await page.title()).trim();
  if (!title) failures.push(`${label}: missing document title`);

  const bodyTextLength = await page.evaluate(() =>
    document.body ? document.body.innerText.trim().length : 0
  );
  if (bodyTextLength < 50) failures.push(`${label}: body content appears too thin`);

  const canonical = await page.locator('link[rel="canonical"]').first().getAttribute('href');
  if (!canonical || !canonical.startsWith('https://noticiencias.com')) {
    failures.push(`${label}: missing production canonical`);
  }
}

async function findBrokenImages(page) {
  return page.evaluate(async () => {
    const checks = await Promise.all(
      Array.from(document.images).map(async (image) => {
        const src = image.currentSrc || image.src;
        if (!src) return image.alt || '<unknown>';
        if (image.complete && image.naturalWidth > 0) return null;

        try {
          const response = await fetch(src, { cache: 'force-cache' });
          return response.ok ? null : src;
        } catch {
          return src;
        }
      })
    );

    return checks.filter(Boolean);
  });
}

async function checkImages(page, label, failures) {
  const brokenImages = await findBrokenImages(page);
  if (brokenImages.length > 0) {
    failures.push(`${label}: broken images: ${brokenImages.join(', ')}`);
  }
}

async function saveScreenshots(page, route, viewport, screenshotDir, label, failures) {
  const pngBytes = await page.screenshot({ fullPage: false });
  if (pngBytes.length < 5_000 || !(await screenshotHasVariance(pngBytes))) {
    failures.push(`${label}: screenshot appears blank`);
  }
  if (!screenshotDir) return;

  const safeRoute = route.replace(/^\/+|\/+$/g, '').replaceAll('/', '__') || 'home';
  const screenshotName = `${viewport.name}__${safeRoute}`;
  await writeFile(join(screenshotDir, `${screenshotName}.png`), pngBytes);

  const leadImage = page.locator('main img').first();
  if ((await leadImage.count()) > 0 && (await leadImage.isVisible())) {
    const imageBytes = await leadImage.screenshot();
    await writeFile(join(screenshotDir, `${screenshotName}__lead-image.png`), imageBytes);
  }
}

function recordBrowserErrors(consoleErrors, pageErrors, label, failures) {
  if (consoleErrors.length > 0) {
    failures.push(`${label}: console errors: ${consoleErrors.join(' | ')}`);
  }
  if (pageErrors.length > 0) {
    failures.push(`${label}: page errors: ${pageErrors.join(' | ')}`);
  }
}

async function checkRoute(context, route, viewport, screenshotDir, failures) {
  const page = await context.newPage();
  const consoleErrors = [];
  const pageErrors = [];
  const label = `${viewport.name} ${route}`;

  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(message.text());
  });
  page.on('pageerror', (error) => pageErrors.push(String(error)));

  try {
    const response = await page.goto(new URL(route, BASE_URL).toString(), {
      waitUntil: 'domcontentloaded',
    });
    if (!response || response.status() >= 400) {
      failures.push(`${label}: HTTP status ${response?.status() ?? 'none'}`);
      return;
    }

    await preparePage(page);
    await checkDocument(page, label, failures);
    await checkImages(page, label, failures);

    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 2
    );
    if (hasHorizontalOverflow) failures.push(`${label}: horizontal overflow`);

    await saveScreenshots(page, route, viewport, screenshotDir, label, failures);
    recordBrowserErrors(consoleErrors, pageErrors, label, failures);
  } catch (error) {
    failures.push(`${label}: ${String(error)}`);
  } finally {
    await page.close();
  }
}

async function runChecks(browser, routes, screenshotDir) {
  const failures = [];
  if (screenshotDir) await mkdir(screenshotDir, { recursive: true });

  for (const viewport of VIEWPORTS) {
    const context = await browser.newContext({
      viewport: { width: viewport.width, height: viewport.height },
    });
    await context.route(
      /https:\/\/(?:static\.)?cloudflareinsights\.com\/|https:\/\/www\.(?:googletagmanager|google-analytics)\.com\//,
      (route) =>
        route.fulfill({
          status: 200,
          contentType: 'application/javascript',
          body: '',
        })
    );

    for (const route of routes) {
      await checkRoute(context, route, viewport, screenshotDir, failures);
    }
    await context.close();
  }

  return failures;
}

async function stopPreview(preview) {
  if (preview.exitCode !== null) return;

  const exited = new Promise((resolve) => preview.once('exit', resolve));
  preview.kill('SIGTERM');
  await Promise.race([exited, delay(10_000)]);

  if (preview.exitCode === null) preview.kill('SIGKILL');
}

async function main() {
  if (!Number.isInteger(PORT) || PORT < 1 || PORT > 65_535) {
    throw new Error('NOTICIENCIAS_VISUAL_PORT must be a valid TCP port.');
  }

  await access(join(REPO_ROOT, 'dist')).catch(() => {
    throw new Error('dist/ is missing. Run npm run build first.');
  });

  const routes = configuredRoutes();
  const screenshotDir = process.env.NOTICIENCIAS_VISUAL_DIR;
  let browser;
  let preview;

  try {
    browser = await chromium.launch();
    preview = spawn(
      join(REPO_ROOT, 'node_modules', '.bin', 'vite'),
      [
        'preview',
        '--config',
        'vite.preview.config.mjs',
        '--outDir',
        'dist',
        '--host',
        HOST,
        '--port',
        String(PORT),
        '--strictPort',
      ],
      { cwd: REPO_ROOT, stdio: 'ignore' }
    );

    await waitForPreview(preview);
    const failures = await runChecks(browser, routes, screenshotDir);

    if (failures.length > 0) {
      console.error(failures.join('\n'));
      process.exitCode = 1;
      return;
    }

    console.log(`visual-smoke: passed ${routes.length * VIEWPORTS.length} route/viewport checks`);
    if (screenshotDir) console.log(`visual-smoke: screenshots saved to ${screenshotDir}`);
  } finally {
    if (browser) await browser.close();
    if (preview) await stopPreview(preview);
  }
}

main().catch((error) => {
  console.error(`visual-smoke: ${String(error)}`);
  process.exitCode = 1;
});
