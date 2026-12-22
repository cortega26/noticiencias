# Frontend Source Of Truth

Status: Active and binding  
Scope: the `noticiencias` repository

## Purpose

This document defines which files are authoritative for the frontend repo, how this repo relates to the backend repo, and which documents are binding versus informative.

This file governs documentation hierarchy. It does not replace code-owned contracts.

## Reality Snapshot

The frontend is a static Astro site with:

- published content in `src/content/posts/`
- one content collection contract in `src/content.config.ts`
- site and blog path configuration in `src/config.yaml`
- route entrypoints in `src/pages/`
- shared layout and metadata plumbing in `src/layouts/`
- one UI layer, `components/ds/`, plus site-specific `components/common/` fragments (the `template/` layer is retired, plan 183)
- scoped browser behavior with global Astro `ClientRouter` navigation
- a separate Cloudflare Worker under `workers/` for API routes and Markdown content negotiation

The sibling backend repo `../noticiencias_news_collector` may generate and publish Markdown into this repo, but it does not own frontend routing, metadata emission, or render-time behavior.

## Authority Model

Authority is split by concern.

### Code-Owned Authority

These files are the source of truth for the exact contract they implement:

1. `src/content.config.ts`
   - authoritative post frontmatter schema
2. `src/config.yaml`
   - authoritative site metadata defaults, canonical site URL, and blog pathname configuration
3. `src/utils/permalinks.ts`
   - canonical permalink and canonical URL helper behavior
4. `src/utils/blog.ts`
   - normalized post loading, taxonomy extraction, and duplicate permalink detection
5. `src/components/common/Metadata.astro`
   - final SEO tag emission path
6. `.github/workflows/*.yml` and `package.json`
   - authoritative CI and validation commands

If prose disagrees with one of the files above about a field name, route base, or validation command, the code file wins and the documentation must be updated.

### Documentation Authority

For repo governance and contributor behavior, authority is:

1. `AGENTS.md`
2. `docs/SOURCE_OF_TRUTH.md`
3. `docs/ARCHITECTURE.md`
4. `docs/tagging.md`
5. `README.md`

`README.md` is a starting point, not a substitute for the binding docs above.

## Repo Boundary With The Backend

The backend repo owns:

- ingestion
- scoring
- editorial automation
- publication orchestration
- the mirrored frontend contract in `news_collector/contracts/frontend_schema.py`

The frontend repo owns:

- the actual render schema in `src/content.config.ts`
- page routes, canonical pathnames, and metadata emission
- image rendering rules
- search UI and search index shape
- build and deploy behavior

Cross-repo rule:

- Any change to the post frontmatter schema, permalink assumptions, category/tag expectations, or publication file location is a cross-repo contract change and must be treated as such in both repos.

## Binding Current Truths

- The only content collection in active use for published articles is `posts`.
- The `posts` frontmatter contract includes an optional `social` object (`{ publish: boolean = false, id?: 64-char lowercase hex }`) for social-distribution opt-in — mirror of `SocialConfig` in the backend `news_collector/contracts/frontend_schema.py`. Absent by default; an explicit `social: null` is rejected on both sides; unknown keys inside `social` are rejected.
- New contributor guidance must reference `src/content/posts/`, not legacy \_posts or src/content/post/ (deprecated path, does not exist).
- Category and tag archive pathnames come from `src/config.yaml`, currently `categorias` and `temas`.
- Metadata flows through page/layout props into `src/components/common/Metadata.astro`; pages should not bypass that path for normal SEO.
- Search is implemented as:
  - build-time serialized MiniSearch index + compact result store in `src/pages/search.json.js` (via `src/utils/build-search-index.ts`); v3 uses numeric document IDs mapped to canonical URLs and indexes full article text with Spanish stop-word filtering
  - browser-only, lazy MiniSearch deserialization in `src/utils/browser/search-index.ts`; the 150 KiB gzip ceiling is enforced by `scripts/check-search-budget.js`
- View transitions are globally enabled in `src/layouts/Layout.astro`; routed page scripts must therefore be idempotent across Astro navigations.
- `src/pages/social-manifest.json.ts` builds `/social-manifest.json` — a public, operational JSON snapshot of every article route this build publishes with its normalized `social` config and canonical URL, plus build provenance. It is not linked from the site and is excluded from the sitemap (an explicit `/social-manifest.json` filter in `astro.config.mjs`, since `@astrojs/sitemap` does emit JSON endpoint routes — cf. the `/search.json` exclusion); `scripts/dist-sanity.js` asserts both.
- Tag archive pages under `/temas/[tag]/` are `robots: { index: false }` (`src/pages/temas/[tag]/[...page].astro`); the sitemap filter in `astro.config.mjs` excludes them, reading the tag base path from `src/config.yaml`'s `apps.blog.tag.pathname` at build time (the same source `TAG_BASE` in `src/utils/permalinks.ts` derives from) rather than a hardcoded `/temas/` literal, so the exclusion still holds if the taxonomy pathname is ever renamed (Ahrefs Site Audit flagged 150 `/temas/` URLs as "noindex page in sitemap" before this filter existed).
- Thin category archive pages under `/categorias/[category]/` with fewer than `MIN_INDEXABLE_CATEGORY_POSTS` (4) posts (`src/utils/categorySections.ts`, `src/pages/categorias/[category]/[...page].astro`) emit `robots: { index: false, follow: true }` and are excluded from the sitemap in `astro.config.mjs` so thin taxonomy archives stay out of Google's index until they reach critical mass.
- `/reportar-problema/` is also intentionally `noindex` and excluded by the sitemap filter. `scripts/dist-sanity.js` checks emitted HTML for robots or Googlebot `noindex`/`none` directives on sitemap URLs.
- Legacy and hub URLs that no longer have a page redirect through `data/legacy-redirects.json` (source → target, both absolute paths with a trailing slash), loaded by `astro.config.mjs` into Astro's `redirects`. The host is static (GitHub Pages), so these are instant meta-refresh pages (`noindex`, canonical to the target), not HTTP 301s; they never enter the sitemap. Unpublishing a post must retarget or remove its entries in the same change — `tests/legacy-redirects.test.ts` fails when a target is not built or is itself a redirect.

## Fact Ownership

Each cross-cutting fact type has one owning file (or pair of files, when a
backend/frontend mirror exists). When that fact changes, the owner is
responsible for updating the active docs that repeat it — and the doc-drift
gates (`npm run check:doc-drift`, backend `make docs-check`) check selected
references and invariants. They are not a semantic audit of every document.

| Fact                          | Owning file(s)                                                                                           | Repeaters to keep in sync                                                 |
| ----------------------------- | -------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| Post frontmatter schema       | `src/content.config.ts` (render authority); backend mirror `news_collector/contracts/frontend_schema.py` | `README.md`, `CONTRIBUTING.md`, `docs/ARCHITECTURE.md`, `docs/tagging.md` |
| Site metadata and pathnames   | `src/config.yaml`                                                                                        | `README.md`, `docs/ARCHITECTURE.md`, `docs/tagging.md`                    |
| Framework/runtime versions    | `package.json` (dependencies, engines)                                                                   | `README.md`, `docs/supported-dependency-matrix.md`                        |
| CI and validation commands    | `.github/workflows/*.yml` + `package.json` scripts                                                       | `README.md`, `docs/supported-dependency-matrix.md`                        |
| Visual smoke runner           | `scripts/visual-smoke.mjs` + `package.json` `test:visual`                                                | `README.md`, `CONTRIBUTING.md`, `docs/ARCHITECTURE.md`                    |
| Search implementation         | `src/pages/search.json.js` + `src/utils/build-search-index.ts`                                           | `docs/ARCHITECTURE.md`, `docs/SOURCE_OF_TRUTH.md`                         |
| Deployment host/URLs          | `astro.config.mjs` / `src/config.yaml`                                                                   | `README.md`, backend `docs/PRODUCT_FLOW.md`                               |
| Publication callback identity | `scripts/utils/publication-ids.js` + `scripts/backend-notify.js` + backend webhook contract              | `docs/webhook-integration.md`, backend `docs/PIPELINE_CONTRACTS.md`       |
| Report-pipeline contract      | `workers/src/handlers/report.ts` + `workers/src/utils/validate.ts`                                       | `docs/report-pipeline-setup.md`, `docs/webhook-integration.md`            |

## Non-Authoritative Material

The following are useful context but not operational source of truth:

- `docs/migration/**`
- `docs/logs/MIGRATION_LOG.md`
- `docs/audits/**`
- one-off plans, diagnoses, and implementation notes in the repo root

Historical docs must not be used to justify current architecture if they conflict with the active files above.

## Historical Boundaries

Files under `docs/migration/`, `docs/logs/`, `docs/audits/`, `docs/adr/`, and the
repo-root `CHANGELOG.md` are **historical evidence**, not active documentation. Rules:

- They document what was decided or observed when they were written.
- Do not bulk-edit them to match current behavior; preserve them as the record they are.
- If a current doc conflicts with a historical record, the active doc wins.
- `npm run check:doc-drift` checks only active docs; historical scopes are deliberately excluded.
- A PR that only edits historical scopes does not need an active-doc review.

## Reader experience and newsletter status

The frontend retains the existing article schema and source status values. The
reader-facing `confirmed`/`verified` labels express support by the supplied
sources, not independent scientific confirmation or individual human review.
The source panel explains that distinction and links the correction channel.

The newsletter has no endpoint setting: `form.newsletter_endpoint` had no
reader left and was removed (plan 038). The public Buttondown
destination returned HTTP 404 on a read-only check on 2026-10-22; the site removes
subscription forms and promises across homepage, taxonomy, footer and trust
pages. A public GET of `/newsletter/` on 2026-12-03 returned HTTP 200 and
exposed RSS links without an email field or newsletter subscription form.
The Buttondown destination check above is historical.
Reactivation requires a recorded verified destination and confirmation flow,
followed by restoration of the form and matching public/privacy copy. A nonempty
endpoint alone is not sufficient evidence. Existing analytics event handlers
remain dormant without form markup; no confirmed subscription is inferred.
