# Runbook — Social distribution (Buffer MVP + deferred Bluesky)

Status: operational. Buffer pipeline (facebook/x/linkedin) live since
2026-09-14; Bluesky code-ready, credentials deferred (see below).
Plan 112 closed the reconcile-dispatch gap and wrote this page.

## How it flows

1. `social-distribution.yml` runs on a 3-hourly `schedule`
   (`17 */3 * * *`; minute 17 avoids GitHub's top-of-hour scheduling
   congestion) and on manual `workflow_dispatch`. There is no
   `workflow_run` trigger: article deploys can happen many times a day and
   would burst the backlog. The `publish` job runs
   `scripts/social/publish.js --execute` only when
   `vars.SOCIAL_PUBLISH_ENABLED == 'true'` and the event is either the
   schedule or a manual dispatch with `mode=publish`.
2. Pacing: the publish job sets `SOCIAL_MAX_NEW_ARTICLES_PER_RUN=1`, so each
   run sends at most one pending article to all of its enabled platforms
   (oldest pending article first). With the 3-hourly schedule this drains a
   backlog at ~8 articles/day and then publishes each new opted-in article
   within the next slot.
3. Publisher reads `/social-manifest.json`, sends once per opted-in
   article/platform (`social: {publish:true}` set at backend stamping),
   polls ACCEPTED states, persists proof, reconciles the `social-state`
   ledger branch. Re-runs never duplicate.
4. Manual `workflow_dispatch` modes: `dry-run` (default, zero mutations),
   `reconcile` (ledger writes, no sends), `publish` (gated like the
   schedule, also one article per run), and `doctor` (read-only provider
   check in CI, for comparing configured channel IDs with Buffer's live
   channels).

## Normal operations

- Pre-flight: `node scripts/social/operate.js doctor` (state, Buffer
  org + channels, Bluesky). In CI, dispatch the workflow with
  `mode: doctor` (read-only) and compare the reported organizations and
  channels with the `BUFFER_*` repository variables. Non-zero = fix before
  dispatching.
- Dry check: dispatch the workflow with `mode: dry-run`.
- Settle ACCEPTED states: dispatch with `mode: reconcile`
  (runs `publish.js --execute --reconcile`; writes ledger only).
- Manual conflict (duplicate id, disputed intent):
  `node scripts/social/operate.js resolve-state --social-id <hex64>
--platform <facebook|x|linkedin|bluesky> --intent-id <id>
--expected-revision <n> --action <adopt|block|authorize-retry>
--actor <name> --reason <text> --evidence-file <path>`.
  No `--force-publish` exists by design.

## Kill switch (one page)

1. Set repo variable `SOCIAL_PUBLISH_ENABLED=false`, and/or cancel the
   active `Social Distribution` run (concurrency group
   `social-distribution`, `cancel-in-progress: false` protects history).
2. Limit blast radius with `SOCIAL_PLATFORMS` (subset of channels).
3. Verify: latest run summary shows no new mutations; ledger branch
   `social-state` revision unchanged.

## Bluesky — deferred, not broken (decision record)

Provider code (`scripts/social/providers/bluesky.js`) is implemented and
tested, but no account exists: `BLUESKY_DID` / `BLUESKY_PDS_URL` /
`BLUESKY_APP_PASSWORD` are unset. Activation requires those account values,
a successful `doctor`, and a reviewed read-only `dry-run`. To allow sends,
`SOCIAL_PLATFORMS` must include `bluesky` and the `SOCIAL_PUBLISH_ENABLED`
repository variable must be `'true'`; credentials alone do not enable the
publish job. No code change needed.

## Names only (values live in CI secrets/vars, never in repo)

Secrets: `BUFFER_API_KEY`, `BLUESKY_APP_PASSWORD`.
Vars: `SOCIAL_PUBLISH_ENABLED`, `SOCIAL_PLATFORMS`,
`SOCIAL_MANIFEST_URL`, `BUFFER_ORGANIZATION_ID`,
`BUFFER_FACEBOOK_CHANNEL_ID`, `BUFFER_X_CHANNEL_ID`,
`BUFFER_LINKEDIN_CHANNEL_ID`, `BLUESKY_DID`, `BLUESKY_PDS_URL`.

## Validation after any change here

`npm run test:audit` (covers `tests/social/`), `npm run check:contract-sync
--strict`, and a `dry-run` dispatch. Never validate with a real publish.
