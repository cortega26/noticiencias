import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import mdx from '@astrojs/mdx';
import tailwindcss from '@tailwindcss/vite';
import icon from 'astro-icon';
import astrowind from './src/integration';

import fs from 'fs';
import { fileURLToPath } from 'url';
import path from 'path';
import slugify from 'limax';
import { safeRead } from './src/utils/safeFs';
import { safeYamlLoad } from './src/integration/utils/loadConfig.ts';
import {
  configuredCategorySections,
  MIN_INDEXABLE_CATEGORY_POSTS,
} from './src/utils/categorySections.ts';
const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Ahrefs Site Audit flagged 150 noindexed /temas/[tag]/ URLs in the sitemap
// (src/pages/temas/[tag]/[...page].astro sets robots: { index: false }).
// Google's own guidance is that a sitemap should not list noindex URLs.
//
// The tag base path derives from src/config.yaml (apps.blog.tag.pathname)
// at build time through the repo's own safeYamlLoad helper, so the exclusion
// still holds if the taxonomy pathname is ever renamed. No yaml.load call
// site lives in this file (static analysis forbids it in config context);
// the parse itself is centralized in src/integration/utils/loadConfig.ts.
const siteYamlConfig = safeYamlLoad(safeRead('src/config.yaml'));
const tagPathname = siteYamlConfig?.apps?.blog?.tag?.pathname ?? 'tag';
const tagBasePath = `/${String(tagPathname)
  .replace(/^\/+|\/+$/g, '')
  .toLowerCase()}/`;

// Thin category archives (< MIN_INDEXABLE_CATEGORY_POSTS) emit
// `robots: { index: false }` in src/pages/categorias/[category]/[...page].astro.
// Exclude those same routes from the sitemap so noindex URLs never leak in.
const categoryPathname = siteYamlConfig?.apps?.blog?.category?.pathname ?? 'category';
const categoryBasePath = `/${String(categoryPathname)
  .replace(/^\/+|\/+$/g, '')
  .toLowerCase()}/`;
const categoryCounts = new Map(configuredCategorySections.map((section) => [section.slug, 0]));
const postsDir = path.resolve(__dirname, 'src/content/posts');
for (const entry of fs.readdirSync(postsDir)) {
  if (!/\.(md|mdx)$/.test(entry)) continue;
  const raw = safeRead(path.join('src/content/posts', entry));
  const fmMatch = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!fmMatch) continue;
  const fm = safeYamlLoad(fmMatch[1]);
  const primaryCategory = Array.isArray(fm?.categories) ? fm.categories[0] : undefined;
  if (!primaryCategory) continue;
  const slug = slugify(String(primaryCategory)).toLowerCase();
  categoryCounts.set(slug, (categoryCounts.get(slug) ?? 0) + 1);
}
const thinCategoryPrefixes = Array.from(categoryCounts.entries())
  .filter(([, count]) => count < MIN_INDEXABLE_CATEGORY_POSTS)
  .map(([slug]) => `${categoryBasePath}${slug}/`);

// Legacy `/article-NNN/` URLs (indexed before posts moved to descriptive
// slugs) and hub paths that never had a page. Static hosting has no server
// redirects, so Astro emits instant meta-refresh pages, which Google treats as
// permanent redirects. Source -> target, both absolute paths with a trailing
// slash. When a post is unpublished, retarget its entries here:
// tests/legacy-redirects.test.ts fails if a target is no longer built.
const legacyRedirects = JSON.parse(safeRead('data/legacy-redirects.json'));

// https://astro.build/config
export default defineConfig({
  site: 'https://noticiencias.com',
  // Resolve this before integrations run so Astro's dev image endpoint and
  // generated image URLs agree on the same trailing-slash policy.
  trailingSlash: siteYamlConfig?.site?.trailingSlash ? 'always' : 'never',
  prefetch: false,
  redirects: legacyRedirects,
  integrations: [
    sitemap({
      filter: (page) => {
        const pathname = new URL(page).pathname;
        return (
          !page.includes('/buscar') &&
          !page.includes('/search.json') &&
          !page.includes('/social-manifest.json') &&
          !page.includes('/admin/') &&
          !page.includes('/llm-md/') &&
          pathname.replace(/\/+$/, '') !== '/reportar-problema' &&
          !page.includes(tagBasePath) &&
          !thinCategoryPrefixes.some((prefix) => pathname.startsWith(prefix))
        );
      },
    }),
    mdx(),
    icon({
      // The integration scans src/icons by default; keep the (empty) directory
      // tracked so builds do not warn about a missing local icon collection.
      // Every <Icon> currently uses the tabler set below.
      include: {
        tabler: ['*'],
      },
    }),
    astrowind({ config: './src/config.yaml' }),
  ],
  image: {
    service: {
      entrypoint: 'astro/assets/services/sharp',
      config: {
        limitInputPixels: false,
      },
    },
    domains: [
      'news.mit.edu',
      'news.yale.edu',
      'scitechdaily.com',
      'cdn.mos.cms.futurecdn.net', // Space.com, LiveScience
      'cdn.vox-cdn.com', // The Verge
      'media.wired.com', // Wired
      'images.nasa.gov',
      'www.nasa.gov',
      'preview.redd.it',
      'external-preview.redd.it',
      'upload.wikimedia.org',
      'static.scientificamerican.com',
      'images.newscientist.com',
    ],
  },
  vite: {
    plugins: [tailwindcss()],
    resolve: {
      alias: {
        '~': path.resolve(__dirname, './src'),
      },
    },
  },
});
