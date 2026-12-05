# Plan 031: Route Bluesky safe-retry proposals to the Bluesky adapter instead of Buffer

> **Executor instructions**: Follow this plan step by step. Run every
> verification command and confirm the expected result before moving to the
> next step. If anything in the "STOP conditions" section occurs, stop and
> report — do not improvise. When done, update the status row for this plan
> in `plans/README.md` — unless a reviewer dispatched you and told you they
> maintain the index.
>
> **Drift check (run first)**: `git diff --stat 9bac3364..HEAD -- scripts/social/publish.js tests/social/publish-orchestration.test.ts docs/runbooks/social-distribution.md`
> If any in-scope file changed since this plan was written, compare the
> "Current state" excerpts against the live code before proceeding; on a
> mismatch, treat it as a STOP condition.

## Status

- **Priority**: P2
- **Effort**: M
- **Risk**: MED
- **Depends on**: none
- **Category**: bug
- **Planned at**: commit `9bac3364`, 2026-12-04

## Why this matters

When Bluesky reconciliation classifies an ambiguous prior attempt as `retry-safe`, `scripts/social/publish.js` creates a proposal with `platform: 'bluesky'`, `resume: true`, and `_existingEntry`. However, inside `sendOneCandidate()`, the `if (isSafeBlueskyRetry)` branch skips the `if (platform === 'bluesky')` block and falls straight through to `sendReservedCandidate()`, which unconditionally calls `bufferClient.create({ channelId: accountKey, post: framedPost })` — sending a Bluesky ATProto record to the Buffer API instead of `blueskyClient.putRecord(...)`. Fixing and testing this recovery path is required before social distribution is re-enabled or graduated.

## Current state

- `scripts/social/publish.js:694-706` creates the safe-retry proposal:

```js
if (recon.decision === 'retry-safe') {
  safeBlueskyRetryProposals.push({
    social_id: socialId,
    collection_id: article.collection_ids?.[0],
    platform: 'bluesky',
    canonical_url: article.canonical_urls?.[0],
    resume: true,
    deploy_proof: null,
    _existingEntry: entry,
  });
  rows.push({ social_id: socialId, platform, result: 'RETRY_PROPOSED' });
  continue;
}
```

- `scripts/social/publish.js:748-812` routes `isSafeBlueskyRetry` into `sendReservedCandidate`:

```js
  const isSafeBlueskyRetry = candidate.resume === true && candidate._existingEntry != null;
  ...
  if (isSafeBlueskyRetry) {
    const entry = candidate._existingEntry;
    post = null;
    payloadInput = {
      frozenPayload: entry.frozen_payload,
      payloadHash: entry.payload_hash,
      generatorVersion: entry.generator_version,
    };
    resume = { safeBlueskyRetry: true };
  } else {
    ...
    if (platform === 'bluesky') {
      ...
      return sendBlueskyFirstAttempt({ ... });
    }
  }

  return sendReservedCandidate({
    candidate,
    accountKey,
    payloadInput,
    resume,
    post,
    platform,
    stateStore,
    session,
    bufferClient,
    blueskyClient,
    fetchManifest,
    originalDigest,
    now,
  });
```

- `scripts/social/publish.js:942-980` already implements the Bluesky `putRecord` + `bluesky.toRecordResult` + `recordResult` persistence flow inside `sendBlueskyFirstAttempt`.
- `scripts/social/publish.js:983-1047`: `sendReservedCandidate` does not even destructure `blueskyClient` and unconditionally calls `bufferClient.create({ channelId: accountKey, post: framedPost })`.
- `tests/social/publish-orchestration.test.ts` — orchestration tests with in-memory `stateStore`, `bufferClient`, and `blueskyClient`.
- `docs/runbooks/social-distribution.md` — operational runbook; check lines 35-55 to ensure any prerequisites/behavior match reality.

## Commands you will need

| Purpose      | Command                                        | Provenance | Expected on success |
| ------------ | ---------------------------------------------- | ---------- | ------------------- |
| Social tests | `npx vitest run tests/social/`                 | executed   | all pass            |
| Lint         | `npm run lint`                                 | executed   | exit 0              |
| Typecheck    | `ASTRO_TELEMETRY_DISABLED=1 npm run typecheck` | executed   | exit 0              |

## Scope

**In scope**:

- `scripts/social/publish.js`
- `tests/social/publish-orchestration.test.ts`
- `docs/runbooks/social-distribution.md` (only if runbook text misstates retry/activation prerequisites)

**Out of scope**:

- Do NOT modify `scripts/social/providers/bluesky.js`, `scripts/social/providers/buffer.js`, or `scripts/social/state.js` unless a STOP condition arises.
- Do NOT enable `SOCIAL_PUBLISH_ENABLED` or touch `.github/workflows/social-distribution.yml`.

## Git workflow

- Branch: `advisor/031-bluesky-retry-routing`
- Commit style: conventional commits (e.g. `fix(social): route bluesky safe-retry proposals to bluesky adapter`)
- Do NOT push or open a PR unless instructed.

## Steps

### Step 0: Establish a green baseline

Run `npx vitest run tests/social/` and `npm run lint`.

**Verify**: both exit 0.

### Step 1: Inspect `entry` fields and Bluesky reservation/send flow in `scripts/social/publish.js`

Read `scripts/social/publish.js` lines `814-985` and `scripts/social/state.js` around `safeBlueskyRetry` to confirm the exact properties stored on `entry` (`frozen_payload`, `rkey`, `created_at`, `bluesky_micros`, `payload_hash`, `generator_version`).

**Verify**: confirm `entry.rkey` and `entry.frozen_payload` are preserved on the reconciled entry for `retry-safe`. `bluesky_micros` is not a per-entry field; state keeps a top-level `last_allocated_bluesky_micros` counter. A retry uses the frozen `rkey` and does not allocate a new TID.

### Step 2: Dispatch `platform === 'bluesky'` safe-retry to `blueskyClient.putRecord`

1. In `scripts/social/publish.js`, extract or share the post-reservation Bluesky publish/persist tail (`manifestUnchanged` check → `releaseUnsentReservation` on drift → `blueskyClient.putRecord({ rkey, record })` → `bluesky.toRecordResult` → `recordResult`) so both first-attempt Bluesky sends and `isSafeBlueskyRetry` sends use the same verified Bluesky path.
2. When `isSafeBlueskyRetry` is true (and `platform === 'bluesky'`):
   - Reserve via `recordIntent` with `resume: { safeBlueskyRetry: true }` and the entry's preserved `rkey`, `createdAt`, `frozenPayload`, `payloadHash`, and `generatorVersion`. The safe retry must not allocate a new TID or alter the top-level micros counter.
   - Call `blueskyClient.putRecord({ rkey: entry.rkey, record: entry.frozen_payload })` — NEVER `bufferClient.create`.
3. Add a defensive guard in `sendReservedCandidate`: if `platform === 'bluesky'`, throw an explicit internal error rather than ever calling `bufferClient.create`.

**Verify**: `npx vitest run tests/social/` → all existing tests pass.

### Step 3: Add regression tests for Bluesky safe-retry recovery

In `tests/social/publish-orchestration.test.ts`, add tests covering:

- A reconciled `retry-safe` Bluesky entry calls `blueskyClient.putRecord` with the preserved `rkey` and `frozen_payload`, does NOT call `bufferClient.create`, and records the published result in `stateStore`.
- Manifest drift between reservation and `putRecord` releases the unsent reservation and returns `MANIFEST_CHANGED` without calling `blueskyClient.putRecord` or `bufferClient.create`.

**Verify**: `npx vitest run tests/social/` → all pass, including the new Bluesky retry recovery tests.

### Step 4: Verify runbook accuracy and lint

Inspect `docs/runbooks/social-distribution.md` around line 42: if it presents credentials as the sole prerequisite while `SOCIAL_PUBLISH_ENABLED` repository variable is also required (per `docs/ARCHITECTURE.md:199-200`), note both clearly. Run `npm run lint`.

**Verify**: `npm run lint` → exit 0.

## Test plan

- File: `tests/social/publish-orchestration.test.ts` (matching existing in-memory store/provider fixtures).
- Cases:
  - `retry-safe` Bluesky proposal routes to `blueskyClient.putRecord` with preserved `rkey` + `frozen_payload` and zero `bufferClient.create` calls.
  - `retry-safe` Bluesky proposal aborts cleanly on manifest digest change.
- Verification: `npx vitest run tests/social/` → all pass.

## Done criteria

- [x] `npx vitest run tests/social/` exits 0 with new Bluesky safe-retry tests passing
- [x] `npm run lint` exits 0
- [x] `ASTRO_TELEMETRY_DISABLED=1 npm run typecheck` exits 0
- [x] `git diff --name-only 776941ce...HEAD` lists only the in-scope files
- [x] `plans/README.md` status row updated

## STOP conditions

Stop and report back if:

- `recordIntent` in `scripts/social/state.js` rejects `resume: { safeBlueskyRetry: true }` or requires modifying `state.js` state-machine transitions.
- `entry.rkey` is not stored on the state entry when `recon.decision === 'retry-safe'`.

## Maintenance notes

- Both Buffer channels (X, LinkedIn, Facebook) and direct Bluesky ATProto publishing share `sendOneCandidate`; keep the explicit platform guard in `sendReservedCandidate` so a future direct adapter cannot silently fall through to Buffer.
- **Deferred:** Live social graduation / enabling `SOCIAL_PUBLISH_ENABLED` — tracked separately in `plans/006-social-graduation-spike.md` and `docs/BACKLOG.md`.

## Execution receipt (2026-12-04)

- Isolated commit: `5533daca` (`fix(social): route bluesky safe retries to Bluesky adapter`); patch applied to the checkout with existing WIP preserved. No merge, PR, or social publishing activation.
- Regression coverage seeds an ambiguous state entry through the real state API, verifies the frozen rkey/record go to `putRecord` (and never Buffer), verifies PUBLISHED ledger persistence, and checks manifest drift releases the reservation without either provider call.
- `npx vitest run tests/social/` passed (11 suites, 357/357 tests); `npm run lint` passed; `ASTRO_TELEMETRY_DISABLED=1 npm run typecheck` passed (294 files, 0 errors/warnings/hints).
- The isolated diff from `776941ce` contains only the three in-scope files. The runbook now states both platform and global publishing gates. `bluesky_micros` remains a top-level allocation counter, not a per-entry retry field.
