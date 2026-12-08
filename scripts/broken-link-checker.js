#!/usr/bin/env node
/**
 * broken-link-checker.js
 *
 * Scans the built dist/ directory for broken internal links.
 * Extracts all <a href="..."> targets, resolves relative URLs,
 * and verifies the target files exist.
 *
 * Usage:
 *   node scripts/broken-link-checker.js [dist_dir]
 *
 * `findBrokenLinks(distDir)` is also imported by dist-sanity.js (plan 038), so
 * the same link rules gate deploys and the scheduled monitor.
 */

import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { resolve, dirname, join, extname, relative, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import * as cheerio from 'cheerio';

const __dirname = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = resolve(__dirname, '..');
const SITE_ORIGIN = 'https://noticiencias.com';

// ---------------------------------------------------------------------------
// Collect all HTML files
// ---------------------------------------------------------------------------

function collectHtmlFiles(dir) {
  const results = [];
  try {
    const entries = readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = join(dir, entry.name);
      if (entry.isDirectory() && !entry.name.startsWith('.')) {
        results.push(...collectHtmlFiles(fullPath));
      } else if (entry.isFile() && (entry.name.endsWith('.html') || entry.name.endsWith('.htm'))) {
        results.push(fullPath);
      }
    }
  } catch {
    // Directory doesn't exist or can't be read
  }
  return results;
}

// ---------------------------------------------------------------------------
// Extract internal links from HTML
// ---------------------------------------------------------------------------

function extractInternalLinks(distDir, htmlContent, filePath) {
  const links = [];
  const pagePath = `/${relative(distDir, filePath).split(sep).join('/')}`;
  const pageUrl = new URL(pagePath.replace(/index\.html$/, ''), SITE_ORIGIN);
  const $ = cheerio.load(htmlContent);
  $('a[href]').each((_, element) => {
    const href = $(element).attr('href')?.trim();
    if (!href || href.startsWith('#')) return;

    let url;
    let pathname;
    try {
      url = new URL(href, pageUrl);
      if (
        !['http:', 'https:'].includes(url.protocol) ||
        url.hostname !== new URL(SITE_ORIGIN).hostname
      )
        return;
      pathname = decodeURIComponent(url.pathname);
    } catch {
      links.push({ href, resolved: null, sourceFile: filePath });
      return;
    }

    const resolved = resolve(distDir, `.${pathname}`);
    if (resolved !== distDir && !resolved.startsWith(distDir + sep)) {
      links.push({ href, resolved: null, sourceFile: filePath });
      return;
    }
    links.push({ href, resolved, sourceFile: filePath });
  });

  return links;
}

// ---------------------------------------------------------------------------
// Verify links
// ---------------------------------------------------------------------------

function verifyLink(resolved) {
  if (!resolved) return { valid: false, reason: 'Invalid internal URL' };
  // Check if file exists
  if (existsSync(resolved) && statSync(resolved).isFile()) {
    return { valid: true };
  }

  if (existsSync(join(resolved, 'index.html'))) return { valid: true };

  // Try with .html extension
  if (!extname(resolved)) {
    const withHtml = resolved + '.html';
    if (existsSync(withHtml)) {
      return { valid: true };
    }
  }

  return { valid: false, reason: 'File not found' };
}

// ---------------------------------------------------------------------------
// Scan
// ---------------------------------------------------------------------------

/**
 * Checks every internal link in the built site.
 * @param {string} distDir absolute path of the build output
 * @returns {{ htmlFiles: number, totalLinks: number, brokenLinks: Array<{ source: string, target: string, reason: string }> }}
 */
export function findBrokenLinks(distDir) {
  const root = resolve(distDir);
  const htmlFiles = collectHtmlFiles(root);
  const brokenLinks = [];
  let totalLinks = 0;

  for (const file of htmlFiles) {
    const links = extractInternalLinks(root, readFileSync(file, 'utf-8'), file);
    totalLinks += links.length;

    for (const link of links) {
      const result = verifyLink(link.resolved);
      if (!result.valid) {
        brokenLinks.push({
          source: link.sourceFile.replace(root, ''),
          target: link.href,
          reason: result.reason,
        });
      }
    }
  }

  return { htmlFiles: htmlFiles.length, totalLinks, brokenLinks };
}

// ---------------------------------------------------------------------------
// CLI
// ---------------------------------------------------------------------------

function main(distDir) {
  console.log(`[broken-link-checker] Scanning ${distDir}...`);
  const { htmlFiles, totalLinks, brokenLinks } = findBrokenLinks(distDir);

  console.log(`[broken-link-checker] Found ${htmlFiles} HTML files.`);
  if (htmlFiles === 0) {
    console.error('[broken-link-checker] No HTML files found; build the site first.');
    process.exit(1);
  }

  console.log(`[broken-link-checker] Checked ${totalLinks} internal links.`);

  if (totalLinks === 0) {
    console.error('[broken-link-checker] No internal links found; the audit cannot pass.');
    process.exit(1);
  }

  if (brokenLinks.length > 0) {
    console.error(`[broken-link-checker] ${brokenLinks.length} BROKEN LINK(S) FOUND:`);
    for (const bl of brokenLinks.slice(0, 20)) {
      console.error(`  ❌ ${bl.source} → ${bl.target} (${bl.reason})`);
    }
    if (brokenLinks.length > 20) {
      console.error(`  ... and ${brokenLinks.length - 20} more`);
    }
    process.exit(1);
  }

  console.log('[broken-link-checker] No broken internal links found.');
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main(resolve(process.argv[2] || resolve(REPO_ROOT, 'dist')));
}
