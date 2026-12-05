# Contributing to Noticiencias (Front-End)

## Prerequisites

- Node.js 24.x (`nvm use` picks the right version from `.nvmrc`)
- npm (bundled with Node.js — do **not** use pnpm or yarn; see `docs/adr/0004-npm-over-pnpm.md`)
- Optional: Cloudflare R2 credentials for CDN image mode (see `.env.example`)

## First-time setup

```bash
npm ci                # install exact deps from package-lock.json
test -f .env || cp .env.example .env  # preserve existing local settings
```

## Daily development

```bash
npm run dev               # start local dev server at http://localhost:4321
npm run lint              # all content + code checks (ESLint, frontmatter, images)
npm run validate:content  # full frontmatter + TypeScript + schema pass
npm run build             # production build (image derivatives + astro build; run `npm run validate:content` separately first if you want the full content-quality gate)
npm run test:audit        # Vitest unit tests
npm run test:coverage     # Vitest with coverage report in reports/coverage/
npm run test:dist         # dist sanity checks (run after build)
npm run test:visual       # local Playwright smoke at mobile and desktop widths
```

## Before opening a PR

1. Consult the **Change Matrix** in `AGENTS.md §9` and run the minimum required
   commands for your change class.
2. Run the aggregate local gate for changes requiring the full validation suite:
   ```bash
   npm run verify:ci
   ```
   This approximates the CI PR checks in one local command (lint, content
   validation, build, dist sanity, unit tests, search budget, browser tests,
   contract sync). CI additionally runs a default-depth dependency-graph
   sanity check (`npm ls --omit=dev`, not a full recursive peer audit), a Worker
   test suite, and coverage-threshold unit tests and explicit-viewport
   Playwright projects not reproduced here — see
   `.github/workflows/content-guard.yml` for the authoritative CI step list.
   External links are checked only in the posts a change adds or modifies;
   the whole archive is audited weekly by `.github/workflows/link-audit.yml`,
   which keeps one non-blocking issue updated. Hosts that permanently reject
   automated checks go in `.lycheeignore` (never a site that is merely down).
3. For dependency changes, inspect `npm ls --omit=dev --all` separately
   and triage nested peer errors before deciding whether a fix is needed.
   Where registry access exists, run `npm audit` in both the root and `workers/`
   (including development dependencies), then `npm audit --omit=dev`, and assess actual
   exposure. If the registry or a clean install is unavailable, mark that
   check as unverified rather than passed.
4. The aggregate command already includes build, dist and unit tests; do not
   repeat them unless a change or failure warrants another run.
5. For visual or interaction changes, verify at 375 px and 1280 px — no console errors, no broken images, no broken
   canonical metadata.
6. No "we'll fix it later" workarounds. If the change needs a follow-up to be safe,
   the task is not complete.

## Fork and Dependabot behavior

- `content-guard.yml` fetches the backend contract schema with a
  least-privilege read token. On fork or Dependabot PRs (where secrets are
  unavailable) it falls back to the committed snapshot
  (`.contract-snapshots/frontend_schema.snapshot.json`) instead of failing.
- `npm run check:contract-sync` is the local equivalent of the contract
  parity gate; it compares `src/content.config.ts` against the backend
  `news_collector/contracts/frontend_schema.py` when the sibling repo is
  present.
- The browser suite always runs against a local build
  (`PLAYWRIGHT_BASE_URL=http://localhost:4321`) — never the live site —
  so fork PRs get the same coverage as main-branch PRs.

## Scheduled maintenance workflows

CI runner baseline: all workflows pin `runs-on: ubuntu-24.04` (pinned ahead of
GitHub's `ubuntu-latest` → Ubuntu 26 migration on 2026-10-19). Rollback is a
revert of the pin commit; unpin deliberately only after a trial run validates
CI on Ubuntu 26.

- `perf-monitor.yml` runs Lighthouse monthly (15th, 09:37 UTC, plus manual
  dispatch): it builds the site, serves `dist/` locally, and writes the
  report under the runtime `reports/` directory (the job creates it
  first — Lighthouse fails if the output directory does not exist).
- Scores below 80 in any category (performance, accessibility, SEO,
  best-practices) raise a `::warning::` annotation and open a
  `performance`-labeled issue automatically.

## Key directories

| Path                     | Purpose                                                   |
| ------------------------ | --------------------------------------------------------- |
| `src/content/posts/`     | Content source of truth (MDX articles)                    |
| `src/content.config.ts`  | Frontmatter schema — do not change without reading LAW-F1 |
| `src/pages/`             | Route entrypoints and `getStaticPaths`                    |
| `src/layouts/`           | Page chrome and metadata plumbing                         |
| `src/components/ds/`     | Noticiencias design-system primitives                     |
| `src/components/common/` | Site-specific fragments and shell/metadata helpers        |
| `src/utils/`             | Pure data and URL helpers                                 |
| `docs/`                  | Architecture, editorial policy, decision records          |

## Env vars

See `.env.example`. The committed `data/image-delivery-mode.json` selects
`github`; `src/utils/image-delivery-mode.js` owns mode resolution. R2 delivery
and upload behavior depend on mode as well as credentials, not credentials alone.

## Architecture and governance

- `AGENTS.md` — binding engineering governance (read before any edit)
- `docs/ARCHITECTURE.md` — per-layer responsibilities and dependency rules
- `docs/SOURCE_OF_TRUTH.md` — which files win when docs and code disagree
- `docs/adr/` — architecture decision records explaining major trade-offs

## Full system setup

This repository is the front-end of a two-repo product. To run the complete system
locally — including the collection pipeline and Refinery editorial UI — follow the
unified setup guide in the back-end repo:

**[`../noticiencias_news_collector/docs/RUNBOOK_LOCAL_DEV.md`](../noticiencias_news_collector/docs/RUNBOOK_LOCAL_DEV.md)**

That document covers:

- back-end bootstrap (`make bootstrap`) and `.env` configuration
- front-end bootstrap (`npm ci`)
- collector dry-run behavior and its initialization/network/output limits
- current Astro admin launch (`make admin`) and legacy Streamlit fallback
- validation commands by change type (including cross-repo schema changes)
- common failure modes and their fixes

If you are working on front-end content, layout, or components only, the setup steps
in this file are sufficient. If your change touches the publication contract, frontmatter
schema, permalink helpers, category/tag taxonomy, or any cross-repo behavior, use the
full runbook and run validation in both repos.

## Security dependency overrides

The security refresh of 2026-10-25 aligns Vitest and coverage at 4.1.12 and
removes the unnecessary fast-uri major override and advances vulnerable
brace-expansion, sharp and Undici pins. Workers also override Zod 4.4.3
to 4.6.6 for the constrained-collection memory-exhaustion advisory.
Typography's pinned selector-parser 6.0.10 is overridden to 7.1.6; validate
compatibility with the full build and tests when updating it. Keep overrides
under review: a historical override can prevent a patched transitive update.
See [the security record](docs/audits/2026-10-25-security-quality.md).

Worker tests use `@cloudflare/vitest-plugin` with Vitest 4.1.12. The Worker
package declares TypeScript 5.9 and uses Istanbul coverage; keep its compiler
aligned with the root TypeScript minor version.

Content Guard runs `npm audit --include=dev --audit-level=low` for both the root and workers,
including development dependencies. Audit failures block the workflow.
