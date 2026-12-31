# Frontend Architecture

Status: Active and binding  
Authority: Subordinate to `AGENTS.md` and `docs/SOURCE_OF_TRUTH.md`

## Purpose

This document explains the current frontend architecture as it exists in code: responsibilities, dependency direction, data flow, and extension rules.

It is not a redesign proposal.

## System Shape

The frontend is a static publishing surface for Noticiencias. Its core layers are:

- `src/content/posts/`
  - article source files consumed by Astro Content Collections
- `src/content.config.ts`
  - sealed schema for article frontmatter
- `src/pages/`
  - route entrypoints and `getStaticPaths()` owners
- `src/layouts/`
  - page shells and metadata plumbing
- `src/components/ds/`
  - route-agnostic Noticiencias UI primitives
- `src/components/common/`
  - site-specific reusable fragments outside the `ds` layer, including the shell and metadata helpers
- `src/utils/`
  - mostly pure helpers for blog normalization, permalinks, search URLs, filesystem safety, and images
- `src/integration/`
  - the custom bridge that turns `src/config.yaml` into the virtual module `astrowind:config`

## Data Flow

### Publication Flow

1. Humans or the backend publish Markdown into `src/content/posts/`.
2. `src/content.config.ts` validates frontmatter during `astro sync`, `astro check`, and build. A post with `schema_version >= 2` must carry all six editorial enrichment fields (`summary_points`, `glossary`, `fact_check`, `why_it_matters`, `confidence`, `sources`) — this is enforced unconditionally (no permissive/informational mode; there is no environment flag that relaxes it). `scripts/check-editorial-fields.js` mirrors the same rule for the standalone pre-publish gate. The schema also accepts an optional `social` object (`{ publish, id }`) for social-distribution opt-in — the mirror of `SocialConfig` in the backend contract; absent by default, `social: null` rejected on both sides.
3. `src/utils/blog.ts` normalizes collection entries into the local `Post` shape and fails closed on duplicate permalinks.
4. `src/pages/` routes use those normalized posts to build list, taxonomy, series, RSS, and article pages.
5. Layouts pass page metadata into `src/components/common/Metadata.astro`.
6. Astro emits static output into `dist/`.
7. GitHub Actions deploys `dist/` to GitHub Pages and sends a backend callback containing the changed `refinery_id`, originating PR number, and exact post-content hash; the backend uses that evidence to apply the callback to one publication attempt only.

### GitHub Pages deployment and workflow annotations

`.github/workflows/deploy.yml` owns the pre-publication gate, Astro build,
artifact upload, Pages deployment, and post-deployment checks. The deployment
retains the `github-pages` environment for its protection rules without setting
`environment.url`: the GitHub Actions secret-masking heuristic previously
suppressed even the public canonical URL with a "may contain secret" warning.
After verification, the job summary links to `https://noticiencias.com`.
This presentation choice does not change the deployed host or the Pages output
used by the verification and post-publish callback.

Workflows that upload diagnostic artifacts use a commit-SHA-pinned
`actions/upload-artifact@v7.0.2` (Node.js 24). The Pages deployment uploads a bounded webhook diagnostic on terminal rejection
or retry exhaustion. Metrics, contract snapshots, and image quota automation
report their failed phase and available PR link through an Actions annotation
and job summary. Publication webhooks carry validation and deployment events.

The build reports its active
image-delivery mode as an ordinary log line, not an Actions annotation; the
`github` or `r2` selection is still owned by the existing image delivery
configuration and is not changed here. After `astro build` finishes emitting
static pages, `src/integration/pruneUnusedDistImages.ts` removes unreferenced
raw raster source images that Vite emitted into `dist/_astro/` via
`import.meta.glob`, keeping the GitHub Pages artifact compact; `scripts/dist-sanity.js`
enforces the `dist/` artifact size budget (150 MB ceiling), and
`.github/workflows/deploy.yml` configures `actions/deploy-pages` with a
14-minute timeout aligned with the 15-minute `deploy` job limit.

Refinery article PRs contain the article Markdown and any new hero image. The
refinery lookup manifest, hero-placeholder allowlist, image-derivative
manifest, and generated metrics are shared sidecars, so Content Guard rebuilds
the required sidecars in its runner before lint. Hero Image Delivery independently
syncs the placeholder allowlist and builds the derivative manifest on PRs and
pushes before checking alt text, placeholder reasons, published sidecars and
image hashes. Neither job needs R2 credentials. The `sync-manifest` check
validates generated derivatives in its own workspace and does not push a
manifest commit onto the article branch. Production builds still regenerate
the image-derivative manifest before Astro reads it.

The editorial-field checker and site audit use `glob` 14; the dependency
override selects `minimatch` 11 for the development toolchain. These versions
require a compatible Node release; the project uses Node 24.

The root dependency override also pins `css-what` to 8.1.0, the upstream-fixed
release for selector parsing and serialization stack exhaustion. This single
override covers the older 6.x and 7.x ranges selected by Cheerio and Astro's
SVG optimizer; keep it while those dependency chains still resolve to affected
versions.

Cheerio 1.2.0 and its HTML adapter and stream parser request `parse5` 7.x.
The root override resolves those requests to 8.1.1 for GHSA-wp8c-jm64-5g84.
Remove it once all three resolve to patched versions on their own. Verify
with `npm ls parse5`, `npm audit --include=dev --audit-level=low` and the
dist and social tests on Node 24.

Cheerio 1.2.0 (`cheerio-select`, `css-select`, `htmlparser2`) and Astro's
`svgo` 4.1.0 (`css-select` 6.0.0) also resolve `domutils` 3.x, while
`@tailwindcss/typography` and `eslint-plugin-astro` resolve
`postcss-selector-parser` 7.x. The root overrides pin `postcss-selector-parser`
to 7.2.1 (for GHSA-67xj-gfww-g738) and scope `svgo > css-select` to 7.0.0
(which pulls `domutils` 4.1.2), keeping `npm audit --omit=dev --audit-level=low`
at 0 vulnerabilities. Because dev-only `cheerio-select` 2.1.0 still calls
`DomUtils.isTag` (removed in `domutils` 4.x), `scripts/check-npm-audit.js`
(`npm run check:audit` in `.github/workflows/content-guard.yml`) enforces zero
production vulnerabilities while allowing the 6 `domutils` 3.x dev-only GHSAs
(`GHSA-42h4-gpjh-8xhf`, `GHSA-qx47-vpjg-465w`, `GHSA-f3vc-4w2g-4762`,
`GHSA-5pwf-qwq7-cwxj`, `GHSA-pvqx-4ghw-x6gp`, `GHSA-67qx-9g9r-35qr`) under an
explicit expiry date (`2027-01-22`). Remove the override and allowlist once
upstream `svgo` and `cheerio-select` select patched ranges natively.

### Content Guard and external checks

The editorial checks use glob 15.0.20. The Worker pins ws 8.23.4 for Miniflare.

Content Guard runs both dependency audits on code, configuration, mixed and
unknown changes. Only diffs confined to Markdown posts and raster article
images skip these two checks. Installs, lint, build and tests still run.
Dependency Audit checks both default-branch lockfiles daily at 07:23 UTC
and on manual dispatch. It updates one issue on failure and closes it after
both checks pass. A green editorial PR does not certify dependency health.

After retries, changed external links returning only 403, 429, 500, 502,
503 or 504 produce a warning. These responses cannot establish whether a
reader can access the source. Review the job summary. Weekly Link Audit
tracks persistent failures. Other errors (including 400, 404 and 410),
mixed failures and unreadable failure reports still block publication.

### Search Flow

1. `src/pages/search.json.js` reads `getCollection('posts')` during build.
2. It uses `src/utils/build-search-index.ts` to strip Markdown, normalize, build a serialized MiniSearch index, and emit a versioned artifact `{ version, index, store }` to `/search.json`. Version 3 maps short numeric document IDs to compact result entries containing canonical URLs. Titles, excerpts, tags, and the complete article body are indexed; common Spanish function words are filtered. The 150 KiB gzip guard remains enforced by `scripts/check-search-budget.js`.
3. `src/pages/buscar.astro` composes `src/components/common/SearchInterface.astro`.
4. `src/utils/browser/search-index.ts` loads MiniSearch lazily, fetches the versioned `/search.json` artifact, deserializes it, and shares the in-memory index between the header and `/buscar/` page.
5. `src/utils/search.ts` owns pure search normalization.
6. `src/utils/browser/search-url.ts` owns browser-only URL query synchronization for the search page.

## Responsibility Boundaries

### `src/pages/`

May:

- fetch collections
- call `getStaticPaths()`
- assemble page-specific metadata
- compose layouts and presentational components

Must not:

- become the long-term home for reusable inline browser logic
- normalize malformed content that should have been fixed upstream
- duplicate canonical URL logic from the shared helpers

### `src/layouts/`

May:

- compose page chrome
- forward metadata
- own global document-level wrappers

Must not:

- query collections
- repair content
- duplicate taxonomy or permalink normalization

### `src/components/ds/`

Owns reusable Noticiencias design-system primitives.

Rules:

- route-agnostic
- typed props
- no import from `src/components/template/`

### `src/components/template/` (retired)

Plan 183 moved the last live surfaces into `src/components/common/` and
`src/layouts/`, and deleted `PageLayout`/`LandingLayout`. No files remain. The
freeze guard is intentionally still in place until the superseding ADR (plan
060 §9.5) removes the layer; do not add files under this path.

### `src/components/common/`

Owns site-specific shared fragments that are not Noticiencias design-system primitives,
including the Astrowind-derived shell. The former two-layer structure is retired by
[ADR-0014](adr/0014-retire-two-ui-layers.md): `ds` owns primitives, `common` site
fragments, and `layouts` page chrome; the template paths are gone.

### `src/utils/`

Owns narrow helpers.

Current important files:

- `blog.ts`
- `permalinks.ts`
- `search.ts`
- `src/utils/browser/search-url.ts`
- `images.ts`
- `normalizeImage.ts`
- `safeFs.ts`

The Astro configuration reads the site's trailing-slash policy from
`src/config.yaml` before integrations initialize. This keeps the development
image endpoint aligned with the URLs generated by Astro's image service.

`src/utils/utils.ts` is legacy generic surface area and should not be used as the default destination for new unrelated helpers.

## Metadata Contract

The metadata path is:

1. route computes metadata
2. `BaseLayout.astro` or `MarkdownLayout.astro` receives it
3. `src/layouts/Layout.astro` renders document shell
4. `src/components/common/Metadata.astro` emits SEO tags

Canonical URLs should resolve through `getCanonical()` in `src/utils/permalinks.ts` or through metadata that ultimately lands in that shared path.

## URL And Taxonomy Contract

- Canonical site and path prefixes come from `src/config.yaml`.
- Current configured archive bases are:
  - blog: `blog`
  - category: `categorias`
  - tag: `temas`
- Post permalinks currently derive from `/%category%/%slug%` unless a frontmatter `permalink` overrides them.
- Reusable route generation belongs in `src/utils/permalinks.ts` and `src/utils/blog.ts`.
- `/llm-md/*` (`src/pages/llm-md/[...slug].md.ts`) is a build-time backing
  artifact namespace for Accept-based Markdown negotiation (see
  `docs/adr/0008-markdown-for-agents.md`) and the read-only MCP server — one
  static Markdown file per `schema_version >= 2` article plus institutional
  trust pages (`/nosotros/`, `/metodologia/`, `/transparencia/`,
  `/recursos/detector-de-hype/`), at the same path as their canonical
  permalink. It is not a second canonical URL: excluded from the sitemap
  (`astro.config.mjs`'s `sitemap.filter`) and disallowed in
  `public/robots.txt`. The Cloudflare Worker in `workers/` fetches it
  internally when a request's `Accept` header prefers `text/markdown` (and
  serves `/llms.txt` with Search-for-Agents YAML frontmatter for `/`).
- Agent, MCP, and API discovery endpoints (`POST /mcp`, `GET /mcp/server-card`,
  `/.well-known/api-catalog`, `/openapi.json`, `/.well-known/ai-catalog.json`,
  `/.well-known/agent-skills/index.json`, its research skill artifact,
  and `/.well-known/search`) are served at the edge by
  `workers/src/handlers/mcp.ts`, `workers/src/handlers/agentDiscovery.ts`,
  and `workers/src/handlers/search.ts`
  so they carry exact RFC media types, CORS headers, and `Accept-Query` headers
  that GitHub Pages cannot emit. `workers/src/index.ts` advertises them via
  RFC 8288 `Link` headers on `/`, and `src/components/common/CommonMeta.astro`
  emits the matching `agent:*` search discovery meta tags.
- `/social-manifest.json` (`src/pages/social-manifest.json.ts`) is a
  build-time operational snapshot of every article route with its normalized
  `social` opt-in and canonical URL, plus build provenance (non-null only
  inside the `Deploy to GitHub Pages` workflow). Consumed by the
  social-distribution publisher, not by the site. Also excluded from the
  sitemap (`astro.config.mjs`'s `sitemap.filter` — `@astrojs/sitemap` does
  emit JSON endpoint routes); `scripts/dist-sanity.js` asserts the manifest
  matches the built routes and stays out of the sitemap.
- `/reportar-problema/` and thin category archives with fewer than
  `MIN_INDEXABLE_CATEGORY_POSTS` (4) posts (`src/utils/categorySections.ts`,
  `src/pages/categorias/[category]/[...page].astro`) deliberately use `noindex`
  and are excluded from the sitemap (`astro.config.mjs`'s `sitemap.filter`).
  The dist sanity check also compares sitemap HTML pages with their emitted
  robots directives so other `noindex` pages cannot silently leak in.
- Social publishing (`scripts/social/publish.js`, admin CLI
  `scripts/social/operate.js`, Buffer adapter
  `scripts/social/providers/buffer.js`, Bluesky adapter
  `scripts/social/providers/bluesky.js`) runs from
  `.github/workflows/social-distribution.yml` on manual `workflow_dispatch`
  only while dormant: every dispatch runs the read-only dry-run job, and the
  publish job only runs when `mode=publish` and the `SOCIAL_PUBLISH_ENABLED`
  repository variable is `'true'`.
  Publisher state lives in the state.json file on the social-state branch,
  never in src/content/posts/.

## Browser-Side Behavior

The frontend is not a client-heavy app, but it does have controlled browser behavior:

- `ClientRouter` view transitions in `src/layouts/Layout.astro`
- theme and common template scripts
- search UI in `src/components/common/SearchInterface.astro`

Rules:

- keep browser code local to the owning page or component
- do not move DOM code into generic `src/utils/` modules unless the module is explicitly browser-only and has real reuse
- treat Astro page transitions as the default navigation model when writing scripts

## Known Compatibility Debt

These behaviors exist today and are allowed only as documented compatibility:

- `src/layouts/PostLayout.astro` contains defensive title cleanup for malformed legacy title strings. Do not expand that pattern; fix content or the publishing contract instead.
- `src/pages/search.json.js` contains local fallback permalink logic when `data.permalink` is absent. Shared permalink generation should remain the target direction.
- `src/layouts/PostLayout.astro` emits JSON-LD with `set:html` for structured data. That is acceptable because the payload is locally constructed, not raw frontmatter HTML.

## Extension Rules

- New article-facing UI should prefer `ds` or `common` unless it is clearly part of the Astrowind shell.
- New route families should keep pathname ownership in `src/config.yaml` and URL generation in shared helpers.
- New validation or content-policy behavior should live close to schema or content checks, not in rendering components.
- If a change affects `src/content.config.ts`, `src/config.yaml`, or permalink generation, treat it as a cross-repo contract change with the backend.

## Visual review

`npm run test:visual` runs the local Playwright smoke checks at mobile (375 × 812) and desktop (1280 × 900) sizes. `NOTICIENCIAS_VISUAL_ROUTES` selects origin-relative paths for a focused review; `NOTICIENCIAS_VISUAL_DIR` saves the screenshots. See `docs/VISUAL_QUALITY_PROCESS.md` for the comparison loop and `docs/VISUAL_QUALITY_LOG.md` for completed iterations.
