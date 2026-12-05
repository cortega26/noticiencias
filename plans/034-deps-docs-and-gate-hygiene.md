# Plan 034: Root dependency hygiene, operational/agent docs sync, pre-publish gate tests, and root debris cleanup

> **Executor instructions**: Follow this plan step by step. Run every
> verification command and confirm the expected result before moving to the
> next step. If anything in the "STOP conditions" section occurs, stop and
> report — do not improvise. When done, update the status row for this plan
> in `plans/README.md` — unless a reviewer dispatched you and told you they
> maintain the index.
>
> **Drift check (run first)**: `git diff --stat 9bac3364..HEAD -- package.json CLAUDE.md docs/EDITORIAL_METRICS.md docs/ANALYTICS_OPERATOR_CHECKLIST.md .env.example scripts/pre-publish-gate.js`
> If any in-scope file changed since this plan was written, compare the
> "Current state" excerpts against the live code before proceeding; on a
> mismatch, treat it as a STOP condition.

## Status

- **Priority**: P2
- **Effort**: M
- **Risk**: LOW
- **Depends on**: none
- **Category**: dx / docs / tech-debt / tests
- **Planned at**: commit `9bac3364`, 2026-12-04

## Why this matters

Several small hygiene, documentation, and test-coverage gaps have accumulated at the root of the repository:

1. **Root dependency mismatch & dead dep**: `package.json` declares `"@types/node": "^26.6.5"` while `"engines": { "node": ">=24.0.0 <25" }` (so TypeScript allows Node 25/26-only APIs on a Node 24 runtime), and `"tailwind-merge": "^3.4.0"` is in `dependencies` with zero imports anywhere in the codebase.
2. **Operational & agent docs drift**: `CLAUDE.md:20` still instructs agents about the retired `template` → `ds` UI layer (retired by ADR-0014); `docs/EDITORIAL_METRICS.md:160-161` still claims search emits free-text query terms, although `SearchInterface.astro` sends only the aggregate `results_count` (no query text or length bucket); `docs/ANALYTICS_OPERATOR_CHECKLIST.md:32,89-93` still instructs testing `newsletter_submit` while the form is parked and treats the HTML verification meta tag as required even though domain DNS verification is also valid; `.env.example:5-6` documents `IMAGE_DELIVERY_MODE=local` instead of `data/image-delivery-mode.json` (`github`/`r2`).
3. **Untested critical gate & tracked root debris**: `scripts/pre-publish-gate.js` (invoked before every production deploy) has no unit tests, and two April 2026 audit files (`article_images_audit.md`, `heroimage_diagnosis.md`) plus two unreferenced legacy Python scripts (`scripts/audit/audit_tags.py`, `scripts/audit/audit_tags_v2.py`) sit tracked outside `docs/archive/`. `tools/backfill_tags.py` is referenced in an archived backlog and is not an unreferenced deletion candidate.

## Baseline state at `9bac3364`

- `package.json:6-8, 80, 122`:
  - `"engines": { "node": ">=24.0.0 <25" }`
  - `"tailwind-merge": "^3.4.0"` (0 grep hits in `src/`, `scripts/`, `tests/`, configs)
  - `"@types/node": "^26.6.5"`
- `CLAUDE.md:20`:
  - `- Pages compose layouts/components; \`template\` may import \`ds\`, while \`ds\` must not import \`template\`. Shared image behavior lives in \`common\`.`
- `docs/EDITORIAL_METRICS.md:160-161`:
  - `- **No PII**: events carry paths, slugs, domains and form ids. The only free-text param is the search term, disclosed in \`privacidad.md\`.`
  - Current `src/components/common/SearchInterface.astro` sends only `results_count` for `search`; raw query text and a length bucket are not sent. The original Step 2 proposal to document `search_length` was corrected after source inspection.
- `docs/ANALYTICS_OPERATOR_CHECKLIST.md:89-93`:
  - Line 89: Run `curl -s "$SITE_URL" | grep -c google-site-verification` with `SITE_URL` set to the [production home page](https://noticiencias.com/); the expected result is `1`.
  - Line 93: `5. En **Explorar** o **DebugView**, dispara un envío del boletín, un clic a una fuente, un scroll y una búsqueda, y confirma \`newsletter_submit\`, ...`
- `.env.example:5-6`:
  - `# Set to "r2" to enable CDN delivery; defaults to "local"`
  - `# IMAGE_DELIVERY_MODE=local`
- `src/utils/image-delivery-mode.js:4-14`: mode is controlled by `data/image-delivery-mode.json` (`'github' | 'r2'`), NOT an `IMAGE_DELIVERY_MODE=local` env var.
- `scripts/pre-publish-gate.js`: top-level executable script (no exported pure runner function yet; runs `CHECKS` via `spawnSync('node', [scriptPath, '--json'])` and writes diagnostics).
- Tracked legacy files: `article_images_audit.md`, `heroimage_diagnosis.md`, `scripts/audit/audit_tags.py`, `scripts/audit/audit_tags_v2.py`, `tools/backfill_tags.py`. The two audit scripts have no references; the backfill script is named in `docs/archive/backlogs/source-of-truth-backlog.md` and is retained to keep that historical recommendation resolvable.
- **Governance rule (`AGENTS.md` §8)**: touching `package.json` requires keeping `npm run check:doc-drift` green (and updating `docs/supported-dependency-matrix.md` if it lists `@types/node` or `tailwind-merge`).

## Commands you will need

| Purpose          | Command                                                       | Provenance | Expected on success           |
| ---------------- | ------------------------------------------------------------- | ---------- | ----------------------------- |
| Lint + doc drift | `npm run lint`                                                | executed   | exit 0 (14 docs green)        |
| Typecheck        | `ASTRO_TELEMETRY_DISABLED=1 npm run typecheck`                | executed   | exit 0, 0 errors              |
| Unit tests       | `npm run test:audit`                                          | executed   | all pass (after build)        |
| Doc drift only   | `npm run check:doc-drift`                                     | executed   | exit 0                        |
| Build & sanity   | `npm run build && npm run test:dist`                          | executed   | exit 0 (402 pages; 424 files) |
| Dependency audit | `npm audit --audit-level=high`                                | executed   | exit 0 (0 vulnerabilities)    |
| Gate unit tests  | `npx vitest run tests/pre-publish-gate.test.ts`               | executed   | 4/4 pass                      |
| Gate CLI         | `env -u BACKEND_WEBHOOK_URL node scripts/pre-publish-gate.js` | executed   | 9/9 checks pass               |

## Scope

**In scope**:

- `package.json`, `package-lock.json`
- `docs/supported-dependency-matrix.md` (only if it references `tailwind-merge` or `@types/node`)
- `CLAUDE.md`
- `docs/EDITORIAL_METRICS.md`
- `docs/ANALYTICS_OPERATOR_CHECKLIST.md`
- `.env.example`
- `scripts/pre-publish-gate.js` (minimal refactor to export a testable runner helper while keeping CLI behavior identical)
- `tests/pre-publish-gate.test.ts` (create)
- Move `article_images_audit.md` and `heroimage_diagnosis.md` to `docs/archive/audits/` after confirming there are no active links.
- Remove the unreferenced `scripts/audit/audit_tags.py` and `scripts/audit/audit_tags_v2.py`.
- Retain `tools/backfill_tags.py`: `docs/archive/backlogs/source-of-truth-backlog.md` explicitly references it, so the archived recommendation remains resolvable.

**Out of scope**:

- Do NOT modify `workers/package.json` (Plan 030).
- Do NOT modify `src/content.config.ts` or `src/config.yaml`.
- Do NOT change the list of `CHECKS` in `scripts/pre-publish-gate.js`.

## Git workflow

- Branch: `advisor/034-deps-docs-and-gate-hygiene`
- Commit style: conventional commits (e.g. `chore(deps,docs): align @types/node, sync operational docs, test pre-publish gate`)
- Do NOT push or open a PR unless instructed.

## Steps

### Step 0: Establish a green baseline

Run:

```bash
npm run lint && ASTRO_TELEMETRY_DISABLED=1 npm run typecheck
grep -rnE "tailwind-merge|article_images_audit|heroimage_diagnosis|audit_tags|backfill_tags" . --exclude-dir=node_modules --exclude-dir=dist --exclude-dir=.git
```

**Verify**: lint and typecheck exit 0; record any doc references to the legacy files before moving/deleting them.

### Step 1: Fix root `package.json` dependencies

1. Remove `"tailwind-merge"` from `dependencies` in `package.json`.
2. Align `"@types/node"` in `devDependencies` to `"^24.0.0"` (matching `"engines": { "node": ">=24.0.0 <25" }`).
3. Run `npm install` to update `package-lock.json` cleanly without introducing audit advisories.
4. If `docs/supported-dependency-matrix.md` mentions either package, update it to match.

**Verify**: `ASTRO_TELEMETRY_DISABLED=1 npm run typecheck` → exit 0, 0 errors.

### Step 2: Sync operational and agent docs

1. `CLAUDE.md:20`: update to match ADR-0014 and `AGENTS.md` — `ds` owns primitives, `common` owns site fragments, `layouts` owns page chrome; `template/` is retired and must not be recreated.
2. `docs/EDITORIAL_METRICS.md:160-161`: update the `No PII` bullet to reflect current source — search events send only the aggregate `results_count`, never free-text query strings or a length bucket.
3. `docs/ANALYTICS_OPERATOR_CHECKLIST.md:89-93`:
   - Note that domain-level Search Console verification may be used instead of the `<meta name="google-site-verification">` tag.
   - Note that `newsletter_submit` verification applies only when newsletter forms are re-enabled (currently parked on `/newsletter/` with RSS links); remove its stale instruction from the analytics event-key checklist as well.
4. `.env.example:5-6`: replace the stale `IMAGE_DELIVERY_MODE=local` comment with an accurate note pointing to `data/image-delivery-mode.json` (`github` committed default, `r2` for CDN uploads).

**Verify**: `npm run check:doc-drift && npm run format:check` → exit 0.

### Step 3: Add unit tests for `scripts/pre-publish-gate.js`

1. In `scripts/pre-publish-gate.js`, extract a pure/injectable `runPrePublishChecks(checks, { runCheck })` function (keeping CLI entrypoint guarded with `process.argv[1] === fileURLToPath(import.meta.url)` so importing it in tests does not execute the gate or write files).
2. Create `tests/pre-publish-gate.test.ts` covering:
   - All checks return `{ status: 'pass', ... }` → `hasFailures === false`.
   - One check returns `{ status: 'fail', errors: [...] }` → `hasFailures === true` and diagnostics capture the error.
   - One check returns malformed JSON stdout → recorded as `status: 'error'` and `hasFailures === true`.
   - One check returns `result.error` (e.g. spawn timeout) → recorded as `status: 'error'` and `hasFailures === true`.

**Verify**: `npx vitest run tests/pre-publish-gate.test.ts` → all pass.

### Step 4: Archive/clean tracked legacy debris

1. If Step 0 grep found zero active links to `article_images_audit.md` and `heroimage_diagnosis.md`, move them to `docs/archive/audits/` (or update any archive index reference if one exists).
2. Delete the two unreferenced audit scripts. Keep `tools/backfill_tags.py` because the archived backlog names and documents it.

**Verify**: `npm run lint && npm run build && npm run test:dist && npm run test:audit` → exit 0.

## Test plan

- New file: `tests/pre-publish-gate.test.ts` (modeled after `tests/dist-sanity.test.ts`).
- Cases: all-pass, single check failure, malformed JSON output, spawn error/timeout.
- Verification: `npx vitest run tests/pre-publish-gate.test.ts` → all pass; `npm run lint` → exit 0.

## Done criteria

- [x] `package.json` aligns `@types/node` to `^24` and removes unused `tailwind-merge`; `npm audit --audit-level=high` reports 0 vulnerabilities.
- [x] `CLAUDE.md`, `docs/EDITORIAL_METRICS.md`, `docs/ANALYTICS_OPERATOR_CHECKLIST.md`, and `.env.example` match current code. Search documentation says only `results_count` is sent.
- [x] `tests/pre-publish-gate.test.ts` passes 4/4; the guarded CLI run passes all 9 checks.
- [x] Audit files are archived, two unreferenced audit scripts are removed, and `tools/backfill_tags.py` is retained because an archived backlog references it; `npm run check:doc-drift` is green.
- [x] Full lint, typecheck, content validation, build, dist sanity, and audit suite pass in the isolated branch; canonical integrated validation is recorded in the execution receipt.
- [x] The isolated diff from `2570e444` contains only plan-scope files; the canonical checkout retains its pre-existing WIP and is not committed.
- [x] `plans/README.md` status row and execution receipt are updated.

## STOP conditions

Stop and report back if:

- Downgrading `@types/node` to `^24` surfaces a real TypeScript error in `src/` or `scripts/` (that means Node 25/26-only types were actually being relied on — report the exact file and line!).
- `npm run check:doc-drift` fails because an active governance doc references one of the legacy root files or Python scripts.

## Maintenance notes

- Keep `@types/node` major version matched to `package.json` `engines.node` whenever Node is upgraded.
- **Deferred:** Adding unit tests for `scripts/publish-image-derivatives.js` CLI orchestration (its core logic in `scripts/utils/image-derivatives.js` and `src/utils/image-derivatives.ts` already has 98% coverage in `tests/image-derivatives.test.ts`).
