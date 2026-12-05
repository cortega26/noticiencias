# Plan 032: Fix stale search-index caching and static build-time relative card dates

> **Executor instructions**: Follow this plan step by step. Run every
> verification command and confirm the expected result before moving to the
> next step. If anything in the "STOP conditions" section occurs, stop and
> report — do not improvise. When done, update the status row for this plan
> in `plans/README.md` — unless a reviewer dispatched you and told you they
> maintain the index.
>
> **Drift check (run first)**: `git diff --stat 9bac3364..HEAD -- src/utils/browser/search-index.ts src/components/ds/organisms/ArticleCard.astro tests/date.test.ts tests/search-integration.test.ts`
> If any in-scope file changed since this plan was written, compare the
> "Current state" excerpts against the live code before proceeding; on a
> mismatch, treat it as a STOP condition.

## Status

- **Priority**: P2
- **Effort**: S
- **Risk**: LOW
- **Depends on**: none
- **Category**: bug / perf
- **Planned at**: commit `9bac3364`, 2026-12-04

## Why this matters

Two reader-facing freshness defects exist in the static frontend:

1. `src/utils/browser/search-index.ts` fetches `/search.json?v=3` with `{ cache: 'force-cache' }`. Because `SEARCH_ARTIFACT_VERSION` (`3`) only changes on schema migrations — not when articles are published or retired — returning browsers can serve a stale search corpus across deploys even on a new page load.
2. `src/components/ds/organisms/ArticleCard.astro` renders `getFormattedDate(post.publishDate, 'relative')` at static build time. Phrases like "hace 2 horas" or "ayer" get baked into static HTML and become progressively wrong until the next site deploy.

## Current state

- `src/utils/browser/search-index.ts:21-26`:

```ts
/** Loads the static index once, shared by the header and /buscar/ page. */
async function fetchIndex(): Promise<SearchIndex> {
  const response = await fetch(`/search.json?v=${SEARCH_ARTIFACT_VERSION}`, {
    cache: 'force-cache',
  });
```

In-memory deduplication is already handled by `indexPromise` at `src/utils/browser/search-index.ts:49-62`, so `fetchIndex()` runs at most once per document session regardless of the HTTP cache mode.

- `src/components/ds/organisms/ArticleCard.astro:135-137`:

```astro
<time datetime={post.publishDate.toISOString()}>
  {getFormattedDate(post.publishDate, 'relative')}
</time>
```

- `src/utils/date.ts:19-40`: `getFormattedDate(date, 'compact')` already exists and formats dates in UTC (`Intl.DateTimeFormat(I18N?.language, { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' })`). Note: `src/utils/date.ts` has a coverage floor of 100/92/100/100 in `vitest.config.ts:81` — do NOT delete the `'relative'` branch from `date.ts` unless you also update `tests/date.test.ts`, as keeping `date.ts` untouched avoids unnecessary churn.

## Commands you will need

| Purpose       | Command                                                                                        | Provenance | Expected on success |
| ------------- | ---------------------------------------------------------------------------------------------- | ---------- | ------------------- |
| Lint          | `npm run lint`                                                                                 | executed   | exit 0              |
| Typecheck     | `ASTRO_TELEMETRY_DISABLED=1 npm run typecheck`                                                 | executed   | exit 0, 0 errors    |
| Unit tests    | `npx vitest run tests/date.test.ts tests/search-integration.test.ts tests/search-card.test.ts` | executed   | all pass            |
| Build         | `npm run build`                                                                                | declared   | exit 0              |
| Dist sanity   | `npm run test:dist`                                                                            | declared   | exit 0              |
| Search budget | `npm run check:search-budget`                                                                  | declared   | exit 0              |
| E2E search    | `npx playwright test tests/playwright/search.test.ts`                                          | declared   | all pass            |

## Scope

**In scope**:

- `src/utils/browser/search-index.ts`
- `src/components/ds/organisms/ArticleCard.astro`
- `tests/search-integration.test.ts` (or a small new unit test for `search-index.ts` fetch options if cleaner)

**Out of scope**:

- Do NOT modify `src/utils/search-config.ts` or bump `SEARCH_ARTIFACT_VERSION`.
- Do NOT add client-side JS to hydrate relative dates on cards (AGENTS.md LAW-F3: server-first static HTML is preferred).
- Do NOT modify `src/utils/date.ts` (keep `'relative'` backward-compatible with `tests/date.test.ts`).

## Git workflow

- Branch: `advisor/032-search-cache-and-static-dates`
- Commit style: conventional commits (e.g. `fix(search,ui): revalidate search index cache and use absolute card dates`)
- Do NOT push or open a PR unless instructed.

## Steps

### Step 0: Establish a green baseline

Run `npm run lint`, `ASTRO_TELEMETRY_DISABLED=1 npm run typecheck`, and `npx vitest run tests/date.test.ts tests/search-integration.test.ts`.

**Verify**: all exit 0.

### Step 1: Switch search-index fetch cache mode from `force-cache` to `default` (or `no-cache`)

In `src/utils/browser/search-index.ts:23-25`, replace:

```ts
const response = await fetch(`/search.json?v=${SEARCH_ARTIFACT_VERSION}`, {
  cache: 'force-cache',
});
```

with:

```ts
const response = await fetch(`/search.json?v=${SEARCH_ARTIFACT_VERSION}`, {
  cache: 'no-cache',
});
```

(`cache: 'no-cache'` allows conditional `ETag`/`If-None-Match` 304 revalidation against GitHub Pages/Cloudflare once per document session while still avoiding full re-downloads when unchanged, and `indexPromise` already deduplicates within the session.)

Add a unit test verifying `fetch` is NOT called with `cache: 'force-cache'` (asserting `cache: 'no-cache'`).

**Verify**: `npx vitest run tests/search-integration.test.ts` → all pass.

### Step 2: Use `'compact'` absolute dates in `ArticleCard.astro`

In `src/components/ds/organisms/ArticleCard.astro:135-137`, change:

```astro
<time datetime={post.publishDate.toISOString()}>
  {getFormattedDate(post.publishDate, 'relative')}
</time>
```

to:

```astro
<time datetime={post.publishDate.toISOString()}>
  {getFormattedDate(post.publishDate, 'compact')}
</time>
```

Check with `grep -rn "'relative'" src/` whether any other component bakes relative dates into static HTML; if another component appears, STOP and report before expanding scope.

**Verify**: `ASTRO_TELEMETRY_DISABLED=1 npm run typecheck` → exit 0; `grep -rn "getFormattedDate(.*'relative')" src/components/` → 0 matches.

### Step 3: Build and verify

Run:

```bash
npm run lint && npm run build && npm run test:dist && npm run check:search-budget && npm run test:audit
```

And check mobile (375px) & desktop (1280px) card rendering via `npm run test:visual` or Playwright (`tests/playwright/search.test.ts`) if Chromium is available.

**Verify**: all commands exit 0.

## Test plan

- Unit test in `tests/search-integration.test.ts` (or `tests/search-index.test.ts`): stub `globalThis.fetch`, invoke `loadIndex()`, assert `cache: 'no-cache'` (not `'force-cache'`).
- Dist verification: `npm run build && npm run test:dist && npm run test:audit` confirms built cards render cleanly without relative-time strings like `hace ` baked into static card `<time>` tags.

## Done criteria

- [x] `grep -rn "force-cache" src/utils/browser/search-index.ts` returns 0 matches
- [x] `grep -rn "'relative'" src/components/ds/organisms/ArticleCard.astro` returns 0 matches
- [x] `npm run lint && ASTRO_TELEMETRY_DISABLED=1 npm run typecheck` exits 0
- [x] `npm run build && npm run test:dist && npm run check:search-budget && npm run test:audit` exits 0
- [x] `git diff --name-only 5533daca...HEAD` lists only the in-scope files
- [x] `plans/README.md` status row updated

## STOP conditions

Stop and report back if:

- Another component outside `ArticleCard.astro` uses `getFormattedDate(..., 'relative')`.
- Any existing test explicitly asserts a relative date string (`hace ...` / `ayer`) on built card HTML.

## Maintenance notes

- `ArticleCard.astro` now emits deterministic static dates across rebuilds regardless of build timestamp.
- **Deferred:** Content-hashed `/search.<hash>.json` URLs — `cache: 'no-cache'` with HTTP 304 ETag revalidation + in-memory `indexPromise` already solves staleness without changing the `/search.json` public endpoint contract.

## Execution receipt (2026-12-04)

- Isolated commit: `3b10d2d1` (`fix(search,ui): revalidate search cache and use static card dates`); patch applied to the checkout with existing WIP preserved. No merge or deployment.
- `search-index.ts` now requests `/search.json?v=3` with `cache: 'no-cache'`; a unit test verifies revalidation mode and one fetch across concurrent `loadIndex()` calls. `ArticleCard` now formats dates with the existing UTC compact formatter; `date.ts` and its relative-date API remain unchanged.
- Baseline and final targeted checks passed: lint, typecheck (295 files, 0 errors/warnings/hints), 23 date/search/card tests. Full build generated 402 pages; `test:dist` verified 424 files; search budget passed (68 entries, 69,554 bytes gzip); `test:audit` passed 1,061 tests.
- Playwright search passed 22/22 across 375px and 1280px projects. A scan of the built output found 424 HTML files and 848 `<time>` elements with no baked relative-time labels. Only `ArticleCard.astro` uses relative formatting in components.
- The isolated diff from `5533daca` contains the two planned source files and the focused `tests/search-index.test.ts`. The preview server required expanded local execution permission because the default sandbox disallows listening on loopback; no external site was contacted.
