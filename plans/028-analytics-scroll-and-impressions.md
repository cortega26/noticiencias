# Plan 028: Fix analytics scroll listener leak, double page-load bind, and tall-block impression math

> **Executor instructions**: Follow this plan step by step. Run every
> verification command and confirm the expected result before moving to the
> next step. If anything in the "STOP conditions" section occurs, stop and
> report — do not improvise. When done, update the status row for this plan
> in `plans/README.md` — unless a reviewer dispatched you and told you they
> maintain the index.
>
> **Drift check (run first)**: `git diff --stat 9bac3364..HEAD -- src/components/ds/templates/AnalyticsEventsScript.astro src/utils/browser/analytics-events.ts tests/analytics-events.test.ts`
> If any in-scope file changed since this plan was written, compare the
> "Current state" excerpts against the live code before proceeding; on a
> mismatch, treat it as a STOP condition.

## Status

- **Priority**: P1
- **Effort**: S
- **Risk**: LOW
- **Depends on**: none
- **Category**: perf / bug
- **Planned at**: commit `9bac3364`, 2026-12-04

## Why this matters

`AnalyticsEventsScript.astro` attaches a `window` `scroll` listener via `bindImpressionSignals()` on every page of the site and never detaches it — even on pages with zero newsletter forms and zero `[data-analytics-related]` blocks, or after every impression has already fired. That schedules a `requestAnimationFrame` callback plus two DOM queries on every scroll frame across the entire site. In addition, `onPageLoad()` is invoked both directly and on `astro:page-load` (which Astro's `ClientRouter` also fires on initial load), and `checkRelatedImpression()` requires 50% of `rect.height` to be visible at once — mathematically impossible on mobile viewports when the related-reading block is taller than `2 × window.innerHeight`, causing `related_impression` to silently undercount while `related_article_click` still fires.

## Current state

- `src/components/ds/templates/AnalyticsEventsScript.astro` — owns client-side GA4 event listeners across Astro `ClientRouter` page transitions.
- `src/utils/browser/analytics-events.ts` — pure browser-safe helper module (100% Vitest coverage floor in `vitest.config.ts:68-73`) containing `trackEvent`, `externalHost`, and `readProgress`.
- `tests/analytics-events.test.ts` — unit tests for `analytics-events.ts`.

Current code in `src/components/ds/templates/AnalyticsEventsScript.astro:101-156`:

```ts
const checkRelatedImpression = () => {
  const block = document.querySelector<HTMLElement>(
    '[data-analytics-related]:not([data-related-seen])'
  );
  if (!block) return;
  const rect = block.getBoundingClientRect();
  if (rect.height <= 0) return;
  const visible =
    (Math.min(rect.bottom, window.innerHeight) - Math.max(rect.top, 0)) / rect.height;
  if (visible < 0.5) return;
  block.dataset.relatedSeen = 'true';
  trackEvent('related_impression', {
    related_kind: block.getAttribute('data-analytics-related') ?? '',
  });
};

const bindImpressionSignals = () => {
  stopImpressions?.();
  stopImpressions = null;
  ...
  let queued = false;
  const onScroll = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      checkNewsletterImpressions();
      checkRelatedImpression();
    });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  stopImpressions = () => window.removeEventListener('scroll', onScroll);

  checkNewsletterImpressions();
  checkRelatedImpression();
};
```

And lines `240-241`:

```ts
document.addEventListener('astro:page-load', onPageLoad);
onPageLoad();
```

Repo conventions and constraints:

- `AGENTS.md` LAW-F3: scripts on routed pages must be idempotent across Astro `ClientRouter` page transitions; browser-only pure helpers belong in `src/utils/browser/`.
- `vitest.config.ts:68-73`: `src/utils/browser/analytics-events.ts` has a **100% statements/branches/functions/lines** coverage floor. Every new helper and branch added to it must be 100% covered in `tests/analytics-events.test.ts`.
- Notice `bindArticleReadDepth` in `AnalyticsEventsScript.astro:66-69` already models the cleanup pattern: once all thresholds fire, call `stopScroll?.(); stopScroll = null;`.

## Commands you will need

| Purpose       | Command                                                                                     | Provenance | Expected on success                   |
| ------------- | ------------------------------------------------------------------------------------------- | ---------- | ------------------------------------- |
| Lint          | `npm run lint`                                                                              | executed   | exit 0                                |
| Typecheck     | `ASTRO_TELEMETRY_DISABLED=1 npm run typecheck`                                              | executed   | exit 0, 0 errors                      |
| Unit tests    | `npx vitest run tests/analytics-events.test.ts tests/analytics-wiring.test.ts`              | executed   | all pass                              |
| Coverage      | `npm run test:coverage`                                                                     | declared   | exit 0, 100% on `analytics-events.ts` |
| Build         | `npm run build`                                                                             | declared   | exit 0                                |
| Dist sanity   | `npm run test:dist`                                                                         | declared   | exit 0                                |
| E2E analytics | `npx playwright test tests/playwright/analytics.test.ts tests/playwright/lifecycle.test.ts` | declared   | all pass                              |

## Scope

**In scope**:

- `src/utils/browser/analytics-events.ts`
- `src/components/ds/templates/AnalyticsEventsScript.astro`
- `tests/analytics-events.test.ts`

**Out of scope**:

- Do NOT modify `src/components/common/RelatedReading.astro` markup or CSS.
- Do NOT change GA4 event names or parameter schemas (`related_impression`, `newsletter_impression`, `article_view`, etc.).
- Do NOT introduce `IntersectionObserver` (the lifecycle Playwright suite guards observer counts per swap; see comment at `AnalyticsEventsScript.astro:132-134`).

## Git workflow

- Branch: `advisor/028-analytics-scroll-and-impressions`
- Commit style: conventional commits (e.g. `fix(analytics): detach impression scroll listener and handle tall blocks`)
- Do NOT push or open a PR unless instructed.

## Steps

### Step 0: Establish a green baseline

Run `npm run lint`, `ASTRO_TELEMETRY_DISABLED=1 npm run typecheck`, and `npx vitest run tests/analytics-events.test.ts tests/analytics-wiring.test.ts`.

**Verify**: all three commands exit 0.

### Step 1: Add pure `isImpressionVisible` helper to `src/utils/browser/analytics-events.ts`

Add and export a pure helper:

```ts
/**
 * True when an element meets the 50% visibility threshold for impression
 * tracking. For blocks taller than the viewport (e.g. stacked mobile related
 * reading), compares visible pixels against 50% of the viewport height so the
 * block remains measurable instead of mathematically unreachable.
 */
export function isImpressionVisible(
  rect: { top: number; bottom: number; height: number },
  viewportHeight: number,
  threshold = 0.5
): boolean {
  if (rect.height <= 0 || viewportHeight <= 0) return false;
  const visiblePx = Math.min(rect.bottom, viewportHeight) - Math.max(rect.top, 0);
  if (visiblePx <= 0) return false;
  const denominator = Math.min(rect.height, viewportHeight);
  return visiblePx / denominator >= threshold;
}
```

Add unit tests in `tests/analytics-events.test.ts` covering: zero height, zero viewport, off-screen element, normal element below/at/above 50%, and a tall mobile block (`height: 1800`, `viewportHeight: 800`, `top: 0, bottom: 1800` → `true`; `top: 500, bottom: 2300` → `300/800 < 0.5` → `false`).

**Verify**: `npx vitest run tests/analytics-events.test.ts` → all tests pass.

### Step 2: Update `AnalyticsEventsScript.astro` to use `isImpressionVisible`, auto-detach scroll listener, and avoid double initial bind

1. Import `isImpressionVisible` from `~/utils/browser/analytics-events`.
2. Replace the inline `visible < 0.5` math in both `checkNewsletterImpressions()` and `checkRelatedImpression()` with `!isImpressionVisible(rect, window.innerHeight)`.
3. In `bindImpressionSignals()`:
   - Add a helper `hasPendingImpressions()` that returns `Boolean(document.querySelector('[data-newsletter-form]:not([data-newsletter-seen]), [data-analytics-related]:not([data-related-seen])'))`.
   - Run `checkNewsletterImpressions()` and `checkRelatedImpression()` **first** before attaching the scroll listener.
   - Only attach `window.addEventListener('scroll', onScroll, { passive: true })` if `hasPendingImpressions()` is still `true`.
   - Inside the `requestAnimationFrame` callback, after running both checks, if `!hasPendingImpressions()`, call `stopImpressions?.(); stopImpressions = null;`.
4. Guard initial binding at the bottom of the script so `onPageLoad()` does not run twice on initial `ClientRouter` load: rely on `document.addEventListener('astro:page-load', onPageLoad)` if `ClientRouter` is active, OR track a `let initializedPath` / `document.readyState` check only if `astro:page-load` is not guaranteed in non-router contexts. Check `tests/playwright/analytics.test.ts` and `tests/playwright/lifecycle.test.ts` to confirm `astro:page-load` fires on initial load in all test scenarios; if so, removing the redundant direct `onPageLoad()` call (or guarding with a `let pageLoaded = false` flag flipped inside `astro:page-load`) prevents duplicate listener churn.

**Verify**:

- `ASTRO_TELEMETRY_DISABLED=1 npm run typecheck` → exit 0, 0 errors.
- `npm run lint` → exit 0.

### Step 3: Full verification

Run build, dist sanity, coverage, and analytics/lifecycle Playwright suites:

```bash
npm run build && npm run test:dist && npx vitest run tests/analytics-events.test.ts tests/analytics-wiring.test.ts --coverage
```

And if Playwright Chromium is available locally:

```bash
npx playwright test tests/playwright/analytics.test.ts tests/playwright/lifecycle.test.ts
```

**Verify**: all commands exit 0; `src/utils/browser/analytics-events.ts` reports 100% coverage across statements, branches, functions, and lines.

## Test plan

- File: `tests/analytics-events.test.ts` (modeled after existing `describe('readProgress', ...)` block).
- Cases:
  - `isImpressionVisible` returns `false` for `height <= 0` or `viewportHeight <= 0`.
  - `isImpressionVisible` returns `false` when element is completely above or below the viewport.
  - `isImpressionVisible` enforces 50% of `rect.height` for elements shorter than the viewport.
  - `isImpressionVisible` enforces 50% of `viewportHeight` for tall blocks (`rect.height > viewportHeight`, e.g. mobile `RelatedReading`).
- Verification: `npx vitest run tests/analytics-events.test.ts tests/analytics-wiring.test.ts` → all pass, including new `isImpressionVisible` cases.

## Done criteria

- [x] `npm run lint` exits 0
- [x] `ASTRO_TELEMETRY_DISABLED=1 npm run typecheck` exits 0
- [x] `npx vitest run tests/analytics-events.test.ts tests/analytics-wiring.test.ts` exits 0 with new `isImpressionVisible` tests passing
- [x] `npm run build && npm run test:dist` exits 0
- [x] The isolated plan commit changes only in-scope files.
- [x] `plans/README.md` status row updated

## STOP conditions

Stop and report back if:

- `AnalyticsEventsScript.astro` no longer matches the excerpts in "Current state".
- Removing the synchronous `onPageLoad()` call causes `tests/playwright/analytics.test.ts` or `tests/playwright/lifecycle.test.ts` to miss `article_view` on initial load (if so, keep `onPageLoad()` or guard with a single-run flag rather than breaking initial `article_view`).
- `npm run test:coverage` drops below 100% on `src/utils/browser/analytics-events.ts`.

## Maintenance notes

- Changing `related_impression` for tall mobile blocks fixes an undercount; note the date of deployment when comparing `related_article_click / related_impression` CTR in GA4 across that boundary (`docs/EDITORIAL_METRICS.md`).
- **Deferred:** Measuring historical mobile CTR shift in live GA4 — depends on operator GA4 access after deploy.
