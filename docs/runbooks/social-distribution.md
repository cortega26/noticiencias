# Runbook — Social distribution (Buffer MVP + deferred Bluesky)

Status: operational. Buffer pipeline (facebook/x/linkedin) live since
2026-09-14; Bluesky code-ready, credentials deferred (see below).
Plan 112 closed the reconcile-dispatch gap and wrote this page.

## How it flows

1. `social-distribution.yml` runs on an hourly `schedule`
   (`17 * * * *`; minute 17 avoids GitHub's top-of-hour scheduling
   congestion) as the primary heartbeat, plus a `workflow_run` trigger for a
   successful `Deploy to GitHub Pages` on `main` in this repository. Article
   deploys can happen many times a day; they cannot burst the backlog because
   the publisher enforces its own budget and 180-minute cooldown below.
   Manual `workflow_dispatch` remains available. The `publish` job runs
   `scripts/social/publish.js --execute` only when
   `vars.SOCIAL_PUBLISH_ENABLED == 'true'` and the event is the schedule, a
   successful main-branch deploy, or a manual dispatch with `mode=publish`.
2. Pacing is enforced by the publisher, not only by the cron: the publish
   job sets `SOCIAL_MAX_NEW_ARTICLES_PER_RUN=1` and
   `SOCIAL_MIN_NEW_ARTICLE_INTERVAL_MINUTES=180`. A new article is deferred
   while the ledger shows a dispatch in the last 180 minutes (or another new
   article was already sent in this run), so a delayed/dropped tick is
   recovered by the next hourly run without bursts and a manual `publish`
   inside the cooldown sends nothing. Each selected article is sent to all
   its enabled platforms (oldest pending first).
3. Publisher reads `/social-manifest.json`, sends once per opted-in
   article/platform (`social: {publish:true}` set at backend stamping),
   polls ACCEPTED states, persists proof, reconciles the `social-state`
   ledger branch. Re-runs never duplicate.
4. Before any `createPost`, the publisher runs a read-only Buffer GraphQL
   schema preflight (`checkSchema`); a missing expected input field halts the
   run with `BUFFER_SCHEMA_INCOMPATIBLE` (exit 1) instead of creating
   ambiguous ledger rows. A candidate that fails public-page verification
   (`CHECK_FAILED`) does not consume the per-run budget: later pending
   articles can still publish and the failed article is retried next run.
5. Manual `workflow_dispatch` modes: `dry-run` (default, zero mutations; reads
   the real ledger when a GitHub token is available and verifies each
   candidate article once), `reconcile` (ledger writes, no sends), `publish`
   (gated like the schedule, same 180-minute cooldown), and `doctor`
   (read-only provider check in CI: configured channel IDs versus Buffer's
   live channels, plus the createPost schema contract).

## Normal operations

- Pre-flight: `node scripts/social/operate.js doctor` (state, Buffer
  org + channels + schema contract, Bluesky). In CI, dispatch the workflow
  with `mode: doctor` (read-only) and compare the reported organizations
  and channels with the `BUFFER_*` repository variables; `buffer.schema.ok`
  must be true. Non-zero = fix before dispatching.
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
