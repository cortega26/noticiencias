# Plan 030: Migrate Worker test runner to @cloudflare/vitest-plugin and declare explicit TypeScript

> **Executor instructions**: Follow this plan step by step. Run every
> verification command and confirm the expected result before moving to the
> next step. If anything in the "STOP conditions" section occurs, stop and
> report — do not improvise. When done, update the status row for this plan
> in `plans/README.md` — unless a reviewer dispatched you and told you they
> maintain the index.
>
> **Drift check (run first)**: `git diff --stat 9bac3364..HEAD -- workers/package.json workers/vitest.config.ts workers/package-lock.json .github/workflows/content-guard.yml`
> If any in-scope file changed since this plan was written, compare the
> "Current state" excerpts against the live code before proceeding; on a
> mismatch, treat it as a STOP condition.

## Status

- **Priority**: P2
- **Effort**: M
- **Risk**: MED
- **Depends on**: `plans/029-worker-http-and-email-hardening.md` (soft sequencing — avoids concurrent edits in `workers/`)
- **Category**: migration / dx
- **Planned at**: commit `9bac3364`, 2026-12-04

## Why this matters

Every `cd workers && npm test` prints a deprecation banner warning that `@cloudflare/vitest-pool-workers` has been renamed to `@cloudflare/vitest-plugin` and will receive no future updates. Additionally, `workers/package.json` runs `"typecheck": "tsc --noEmit"` without declaring `typescript` in `devDependencies` (relying on transitive/parent hoisting that can break in isolated `npm ci`), and installs both `@vitest/coverage-istanbul` and `@vitest/coverage-v8` even though `workers/vitest.config.ts` only uses `istanbul`.

## Current state

- `workers/package.json:1-26`:

```json
{
  "name": "noticiencias-api",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "wrangler dev",
    "deploy": "wrangler deploy",
    "test": "vitest run",
    "test:coverage": "vitest run --coverage",
    "typecheck": "tsc --noEmit"
  },
  "overrides": {
    "sharp": "0.35.5",
    "undici": "7.30.1",
    "ws": "8.23.1",
    "zod": "4.6.6"
  },
  "devDependencies": {
    "@cloudflare/vitest-pool-workers": "^0.23.0",
    "@cloudflare/workers-types": "^5.20261029.1",
    "@vitest/coverage-istanbul": "^4.1.12",
    "@vitest/coverage-v8": "4.1.12",
    "vitest": "4.1.12",
    "wrangler": "4.155.0"
  }
}
```

- `workers/vitest.config.ts:1-25`:

```ts
import { cloudflareTest } from '@cloudflare/vitest-pool-workers';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [
    cloudflareTest({
      miniflare: {
        bindings: { ENVIRONMENT: 'test' },
        r2Buckets: ['REPORT_BUCKET'],
        kvNamespaces: ['RATE_LIMIT_KV'],
      },
      wrangler: {
        configPath: './wrangler.toml',
      },
    }),
  ],
  test: {
    include: ['tests/**/*.test.ts'],
    typecheck: {
      enabled: true,
      tsconfig: './tsconfig.json',
    },
    coverage: {
      provider: 'istanbul',
```

- `.github/workflows/content-guard.yml:209` has a comment mentioning `@cloudflare/vitest-pool-workers`.
- `workers/tsconfig.json` and `workers/tests/*.test.ts` may reference `@cloudflare/vitest-pool-workers` types (check with `grep -rn "vitest-pool-workers" workers/`).

## Commands you will need

| Purpose          | Command                               | Provenance | Expected on success                     |
| ---------------- | ------------------------------------- | ---------- | --------------------------------------- |
| Worker install   | `cd workers && npm ci`                | declared   | exit 0                                  |
| Worker typecheck | `cd workers && npm run typecheck`     | executed   | exit 0, no errors                       |
| Worker tests     | `cd workers && npm test`              | executed   | all 5 files pass, no deprecation banner |
| Worker coverage  | `cd workers && npm run test:coverage` | declared   | exit 0, meets thresholds                |
| Worker audit     | `cd workers && npm audit`             | declared   | 0 high/critical advisories              |
| Root lint        | `npm run lint`                        | executed   | exit 0                                  |

## Scope

**In scope**:

- `workers/package.json`
- `workers/package-lock.json`
- `workers/vitest.config.ts`
- `workers/tsconfig.json` (only if it references `@cloudflare/vitest-pool-workers`)
- `workers/tests/**/*.test.ts` (only import/type paths if they reference `@cloudflare/vitest-pool-workers` or `cloudflare:test`)
- `.github/workflows/content-guard.yml` (comment update only, line ~209)

**Out of scope**:

- Do NOT modify any runtime code in `workers/src/`.
- Do NOT modify root `package.json` or `package-lock.json`.
- Do NOT weaken coverage thresholds in `workers/vitest.config.ts` (80/80/70/80).

## Git workflow

- Branch: `advisor/030-worker-vitest-plugin-migration`
- Commit style: conventional commits (e.g. `chore(workers): migrate to @cloudflare/vitest-plugin and pin typescript`)
- Do NOT push or open a PR unless instructed.

## Steps

### Step 0: Establish a green baseline

Run:

```bash
grep -rn "vitest-pool-workers" workers/ .github/
cd workers && npm run typecheck && npm test
```

**Verify**: baseline typecheck and tests pass; record every file that mentions `vitest-pool-workers`.

### Step 1: Migrate `workers/package.json` and lockfile

In `workers/`:

1. Replace `@cloudflare/vitest-pool-workers` with `@cloudflare/vitest-plugin` (compatible with `vitest` `4.1.12`).
2. Add `"typescript": "^5.9.3"` to `devDependencies` (matching root `package.json:140`).
3. Remove unused `"@vitest/coverage-v8"` from `devDependencies` (since `workers/vitest.config.ts:24` uses `provider: 'istanbul'`).
4. Regenerate `workers/package-lock.json` with `cd workers && npm install` (keeping existing security `overrides` intact).

**Verify**: `cd workers && npm ls typescript @cloudflare/vitest-plugin` exits 0; `npm audit` reports 0 high/critical vulnerabilities.

### Step 2: Update `workers/vitest.config.ts`, tsconfig/test imports, and CI comment

1. Change `import { cloudflareTest } from '@cloudflare/vitest-pool-workers';` in `workers/vitest.config.ts:1` to `import { cloudflareTest } from '@cloudflare/vitest-plugin';` (adjust options if the plugin API differs — check the package's exported types in `workers/node_modules/@cloudflare/vitest-plugin`).
2. Update any remaining `@cloudflare/vitest-pool-workers` references in `workers/tsconfig.json` or `workers/tests/` found in Step 0.
3. Update the comment at `.github/workflows/content-guard.yml:209` from `@cloudflare/vitest-pool-workers` to `@cloudflare/vitest-plugin`.

**Verify**: `grep -rn "vitest-pool-workers" workers/ .github/` returns no matches.

### Step 3: Verify in isolated install

Run:

```bash
cd workers && npm ci && npm run typecheck && npm run test:coverage
```

Then from repo root run `npm run lint`.

**Verify**:

- `npm run typecheck` exits 0.
- `npm run test:coverage` exits 0 with all 5 test files passing and **no** `@cloudflare/vitest-pool-workers` deprecation banner in stdout/stderr.
- `npm run lint` exits 0.

## Test plan

- Existing suite in `workers/tests/` (`accept.test.ts`, `fetch-boundary.test.ts`, `markdown-negotiation.test.ts`, `report.handler.test.ts`, `report.test.ts`) serves as the full regression suite.
- Verification: `cd workers && npm run test:coverage` → all 5 files pass, 0 type errors, coverage thresholds ≥80/80/70/80.

## Done criteria

- [x] `rg -n "vitest-pool-workers" workers/ .github/` returns 0 matches
- [x] `workers/package.json` declares `typescript` and `@cloudflare/vitest-plugin`, and does not declare `@vitest/coverage-v8`
- [x] `cd workers && npm ci && npm run typecheck && npm run test:coverage` exits 0 without deprecation warning
- [x] `npm run lint` exits 0
- [x] `git diff --name-only aa15eae0..HEAD` lists only the six in-scope files
- [x] `plans/README.md` status row updated

## STOP conditions

Stop and report back if:

- `@cloudflare/vitest-plugin` requires a Vitest major version incompatible with `vitest@4.1.12` or breaks Miniflare R2/KV bindings in `workers/tests/`.
- `npm audit` in `workers/` introduces any new HIGH or CRITICAL advisory after regenerating `workers/package-lock.json` that cannot be resolved cleanly.

## Maintenance notes

- Keep `workers/package.json` `typescript` major/minor aligned with root `package.json` when upgrading TypeScript.
- **Deferred:** Enabling ESLint on `workers/` — currently ignored in `eslint.config.mjs:26`; evaluate separately if Worker code grows beyond its current 6 files.

## Execution receipt (2026-12-04)

- Isolated commit: `776941ce` (`chore(workers): migrate to @cloudflare/vitest-plugin and pin typescript`); patch applied to the checkout with existing WIP preserved. No merge or Worker deployment.
- `@cloudflare/vitest-plugin` 1.10.3 declares `vitest: ^4.1.0 || ^5.0.0`; the Worker remains on Vitest 4.1.12. The manifest declares TypeScript 5.9.3 and removes the unused V8 coverage provider.
- Clean install, Worker typecheck and both test commands passed: 5 files, 97/97 tests; coverage 95.33% statements, 91.70% branches, 96.42% functions, 95.04% lines. npm audit reported 0 vulnerabilities. No legacy package references or deprecation banner remain.
- The isolated diff from `aa15eae0` contains the six planned code/config/workflow files. Root `npm run lint`, `npm run typecheck` (294 files, 0 errors/warnings/hints), and `npm run validate:content` passed in the canonical checkout.
