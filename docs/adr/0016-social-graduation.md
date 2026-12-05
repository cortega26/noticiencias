# ADR-0016: Social distribution graduation readiness

- **Date**: 2026-12-05
- **Status**: Proposed

## Context

The social publisher is an implemented pilot, but publication must remain
explicitly gated until its first live run can be bounded and observed.

As of 2026-12-05, the repository variable
SOCIAL_PUBLISH_ENABLED is false. The GitHub repository settings page was
checked after the value was saved. The workflow runs a read-only dry-run by
default; a successful GitHub Pages deployment on main can also reach the
publish job when the variable is true. Manual dispatch accepts a mode, but
does not accept an article selector.

The source currently has 56 schema-v2 articles; 29 set
social.publish: true, including 6 dated in the most recent 30 days. The
candidate selector has no age cutoff and the publisher defaults to a
20-article per-run budget. With the current three-platform allow-list, the
first enabled run could therefore attempt multiple old articles across
multiple destinations. A manual mode=publish dispatch is not a one-article
safety control.

The code has two provider adapters: Bluesky's direct AT Protocol adapter and
Buffer's adapter for Facebook, X, and LinkedIn. The repository's current
SOCIAL_PLATFORMS variable lists Facebook, X, and LinkedIn; Bluesky is not
currently enabled. These are configured routes, not evidence of active readers
or successful provider delivery. The GA4 Realtime report showed no active
users or events during the 2026-12-05 check, so there is no verified
per-channel audience baseline. Reach, engagement, and account costs remain
unknown.

Publisher state is kept on the social-state branch. The static editorial
dashboard has no social status surface; it currently composes
DashboardMetrics and DashboardHealthList for content and backend health.
No social-state or provider credential should be exposed to browser code.

The original plan targeted ADR-0012, but that identifier is already assigned
to docs/adr/0012-ga4-consent-mode.md; ADR-0015 is the latest existing
decision. This deliverable uses the next unique number, ADR-0016.

## Decision

**Recommend keeping SOCIAL_PUBLISH_ENABLED=false and not graduating the
pilot yet.** This ADR makes no publisher, workflow, permission, credential,
channel, or content changes. New networks and routine automatic publishing
remain deferred until the owner accepts the gates below.

### Enablement checklist

Every gate is independently checkable. Passing dry-runs does not authorize
publication.

1. **Assign one operator role.** The repository owner names one human as
   social operator. That role owns the flag, the workflow run review, the
   provider contact path, and the rollback.
2. **Build a clean dry-run record.** Collect 10 consecutive successful
   deployment-triggered Social Distribution dry-run jobs spanning at least
   14 days. Save each run URL and verify its JSON summary has
   mode: "dry-run", trust: "verified", no trust_reasons, no warnings,
   mutation_count: 0, and empty reconciliation. A dry-run sent array means
   “would publish” candidates; it is never proof of a provider send.
3. **Bound the first article.** Before any publish run, the deployed manifest
   must contain exactly one opted-in article. Set `SITE_ORIGIN` to the
   canonical production origin, then run:
   curl -fsS "${SITE_ORIGIN}/social-manifest.json" | jq '[.articles[] | select(.social.publish == true)] | length'
   It must print 1. Verify that article's canonical URL, title, description,
   social ID, and destination allow-list in the manifest and the successful
   deploy. The current count is 29, so this gate fails today. If the workflow
   later supports an explicit article selector, test that selector instead of
   relying on content cleanup.
4. **Verify credentials without exposing values.** Confirm the required
   secret names exist with gh secret list --repo cortega26/noticiencias.
   BUFFER_API_KEY is required for Buffer destinations;
   BLUESKY_APP_PASSWORD is required only if Bluesky is enabled. Rotate
   credentials every 90 days as an operational target and immediately after
   suspected exposure or an operator handover. Never print or commit values.
   The Buffer subscription and any added-network fee are unknown; confirm
   them before accepting a paid change.
5. **Preview and dispatch under a deployment freeze.** Do not enable the flag
   while a Pages deployment is in progress. With exactly one opted-in article,
   dispatch Social Distribution in dry-run mode and confirm exactly that
   article is selected, all intended destinations pass public-page
   verification, and trust is verified. Then, during business hours, dispatch
   mode=publish for the first live run and monitor the run and provider results
   until they are resolved. The current workflow has no article selector, so
   the one-article manifest gate is mandatory. Keep the flag false after the
   pilot until a separate owner decision accepts ongoing deployment-triggered
   publishing.
6. **Rollback and reconcile deliberately.** Set the repository variable to
   false and verify the publish job is skipped on the next applicable
   workflow. If the last provider outcome is accepted or ambiguous, reconcile
   the ledger only after all main-branch deployments are idle. The current
   workflow also gates mode=reconcile on the same variable: temporarily set it
   to true, manually dispatch mode=reconcile (the publish job is skipped for
   that mode), verify reconciliation, and restore false immediately. Do not
   perform this temporary change while a deployment could complete. If safe
   ordering cannot be guaranteed, stop and investigate; never retry an
   uncertain send blindly.

### Network coverage and candidates

| Route or candidate               | Current evidence and incremental cost                                                                                                                                                                                                        | Verdict                                                           |
| -------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| Facebook, X, LinkedIn via Buffer | Existing adapter and channel variables; allow-listed today. Audience, provider delivery, and Buffer plan cost are not established by this repository.                                                                                        | Keep as the pilot routes; no expansion or paid-plan assumption.   |
| Bluesky, direct AT Protocol      | Adapter exists, but Bluesky is absent from the current platform allow-list. Enabling it also requires valid credentials, a dry-run, per-network monitoring, and reconciliation checks.                                                       | Keep disabled until explicitly tested and approved.               |
| Instagram                        | **Audience fit is a hypothesis**, not a measured result. The current text-first pipeline would need a visual asset/rights/alt-text path, provider/API support, tests, and delivery monitoring. Any Buffer inclusion or added fee is unknown. | Defer until a safe one-article pilot and audience evidence exist. |
| Mastodon / ActivityPub           | **Audience fit is a hypothesis**, not a measured result. It adds adapter/authentication work plus instance selection, moderation, and per-instance failure handling; no current route is implemented.                                        | Defer until audience evidence and an operator are available.      |

Do not add an adapter before the existing pilot meets its gates. GA4 ingestion
and channel-level reach must be verified before spending on a new network.

### Observability sketch

Keep the existing DashboardMetrics and DashboardHealthList layout.
A future typed, read-only summary should show:

- last workflow conclusion and link, separated by dry-run, publish, and
  reconcile mode;
- count of opted-in manifest articles, with the manifest commit and deploy
  provenance;
- per-platform counts for published, accepted/pending, failed, ambiguous,
  and blocked states, sourced from a redacted projection of
  social-state/state.json;
- ledger revision/head compared with the manifest's build provenance; and
- an explicit warning when the manifest changed after the latest verified
  deploy or a provider outcome is unresolved.

Use social-manifest.json for the public article and build snapshot,
GitHub Actions conclusions for job state, and the social-state ledger for
provider transitions. Feed only an aggregate, typed projection into the
existing dashboard health/metrics path; do not add GitHub or provider
credentials to static pages, expose raw API responses, or infer a pass from a
missing record. An absent source is unknown.

## Consequences

- The production publisher remains off while the broad opt-in set and the
  missing one-article selector remain unresolved.
- A future first publish must be a bounded, operator-monitored pilot; the
  current dispatch interface alone cannot guarantee that bound.
- Social reach, engagement, and provider delivery remain unknown until real
  reports and provider outcomes are observed.
- Buffer remains the single point of failure for three listed destinations;
  Bluesky stays outside the current allow-list.
- The dashboard proposal requires a future redacted data contract and does
  not authorize a dashboard or backend implementation.
- No credentials, provider writes, new adapters, or paid subscriptions were
  created by this decision draft.

## Alternatives considered

| Option                                                        | Reason rejected                                                                                                                                           |
| ------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Graduate the current pilot now                                | Rejected: 29 article opt-ins, including older content, can be selected; the workflow has no article selector; audience and delivery evidence are missing. |
| Graduate on a reduced network set                             | Rejected for now: reducing destinations does not bound the number of opted-in articles or solve the observability gap.                                    |
| Keep the flag off until bounded pilot and evidence gates pass | Recommended: preserves the existing safety gate while defining an auditable path to reconsider graduation.                                                |

## Open questions

1. Which human will the repository owner assign as the social operator?
2. Before a one-article pilot, will the owner prefer a content change that
   disables the other 28 opt-ins or a separately reviewed workflow selector?
3. After the bounded pilot, what provider and audience evidence will be enough
   to accept ongoing deployment-triggered publishing?
