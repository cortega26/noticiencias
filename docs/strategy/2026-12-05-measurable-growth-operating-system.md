# Measurable growth and monetization operating system

**Plan:** 010  
**Status:** Proposed operating design; no experiment, account change, spend,
newsletter activation, ad placement, social publish or deployment is authorized
by this document.  
**Snapshot date:** 2026-12-05

This document turns the [2026-12-02 long-term strategy](2026-12-02-long-term-operating-strategy.md)
into a repeatable review system. It complements the existing
[`GROWTH_OPERATIONS.md`](../products/adsense-2026-10/GROWTH_OPERATIONS.md)
and [`EDITORIAL_METRICS.md`](../EDITORIAL_METRICS.md); it does not replace
their editorial or privacy rules.

## Decision and evidence rules

- North star: **Returning Engaged Readers over 28 days (RER28)**, as defined
  in [the metrics contract](../EDITORIAL_METRICS.md#3a-returning-engaged-readers-over-28-days-rer28-v1).
- Editorial trust and reader safety are gates. A failed gate freezes volume
  expansion even when reach or revenue rises.
- For every metric record its source, exact window, extraction date,
  definition, coverage and consent limits. Use **VERIFIED**, **INFERRED** or
  **UNKNOWN**. Missing, stale or inaccessible data is never zero.
- Separate implementation evidence (events emitted, request accepted) from
  provider reporting and from actual reader outcomes.
- All financial results mean settled, reportable revenue less direct costs.
  Traffic, estimated RPM, ads.txt, an account application or a sponsor lead
  is not revenue.
- The September 29, 2026 portfolio-control-plane report
  advisor-plans/spike-reports/006-distribution-findings.md is historical.
  Its assumptions about absent GA instrumentation, newsletter activation and
  social distribution were reconciled against the current site: GA4 is
  configured, newsletter signup is disabled, and the social publish flag is
  active. Do not use that report as a current baseline.

## Baseline snapshot

| Area                | Snapshot at 2026-12-05                                                                                                                                                           | Status and limit                                                                                                                                                                                                                  |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Frontend delivery   | main at d6365cc1; clean before this plan branch.                                                                                                                                 | **VERIFIED** local Git state. PR #468 is merged; post-merge Actions succeeded. This does not establish public analytics ingestion.                                                                                                |
| Collector boundary  | Collector main at 47e7cbbd; clean when checked.                                                                                                                                  | **VERIFIED** dated checkout snapshot; no backend work is part of this plan.                                                                                                                                                       |
| GA4 code and stream | Configured web-stream ID matches the Noticiencias stream. In a live browser automation check, a consented collection request returned HTTP 204.                                  | **VERIFIED** config match and endpoint response. GA4 Realtime still showed 0 active users and no events after the test; report ingestion and cause are **UNKNOWN**. The automation browser is not a representative-reader sample. |
| Search Console      | Domain property sc-domain:noticiencias.com is verified; the GA4 home page recommended linking it to this property.                                                               | Verification is **VERIFIED**; current search and Discover metrics and the account link are **UNKNOWN**. The connector refused reads because its trial/subscription is inactive; no upgrade was made.                              |
| Cloudflare          | The site is configured to load Cloudflare Web Analytics. Zone-level Analytics showed 4.84k requests, 765 visits, 5.88% cache hit and 0.00% 5xx over the displayed last 24 hours. | The snapshot is **VERIFIED** as edge/zone telemetry only. It is not a human-audience count and does not prove Web Analytics beacon ingestion.                                                                                     |
| Newsletter          | Signup endpoint is empty; signup forms are disabled; RSS and the archive remain available.                                                                                       | **VERIFIED** public/config state. Subscriber count, delivery and return behavior are **UNKNOWN**, not zero.                                                                                                                       |
| Social distribution | The repository publish flag is active. The latest observed workflow run completed its publish execution step successfully.                                                       | **VERIFIED** workflow state only. Provider acknowledgement, ledger reconciliation and externally delivered posts were not established; delivery outcomes are **UNKNOWN**.                                                         |
| AdSense and revenue | The public ads.txt file is available.                                                                                                                                            | Current account approval, ad serving, costs, revenue and net contribution are **UNKNOWN**. A public file is not proof of any of them. No ads or billing changes are authorized here.                                              |
| Editorial and UX    | No current code change or experiment is adopted by this proposal. Existing readiness and correction records remain their own sources of truth.                                   | Current quality rates, active audience and content-format outcomes are **UNKNOWN** until a dated export is attached.                                                                                                              |

Historical Search Console figures in
[`GROWTH_OPERATIONS.md`](../products/adsense-2026-10/GROWTH_OPERATIONS.md)
retain their original dates and are not current baseline values. The
Cloudflare edge figures above must never be mixed into GA4 reader metrics.

## Versioned measurement contract

[`EDITORIAL_METRICS.md`](../EDITORIAL_METRICS.md) is contract **1.0**,
effective 2026-12-05. It defines RER28 v1 and the existing article, source,
related-content, search, social and newsletter events. The contract version
rules are documented at the top of that file.

Use the existing events first:

| Decision metric                    | Definition/source                                                                                             | Availability now                                                               |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| RER28                              | Distinct consented browser identities meeting the v1 return and engagement rule.                              | **UNKNOWN** until GA4 reports enough event/session detail.                     |
| Second-article rate                | Sessions with at least two distinct article_view paths divided by sessions with at least one.                 | Event defined; report access **UNKNOWN**.                                      |
| Article completion                 | article_50 and article_90 divided by article_view, with same path/window.                                     | Event defined; report access **UNKNOWN**.                                      |
| Primary-source interaction         | primary_source_click divided by article_view; not proof that the source was read.                             | Event defined; report access **UNKNOWN**.                                      |
| Newsletter funnel                  | Impression → start → submit → provider acceptance → confirmed subscriber. Keep these stages separate.         | Inactive until destination and double opt-in are verified.                     |
| 7/28-day return                    | GA4 cohort return for the same identity and exact complete date window.                                       | **UNKNOWN**.                                                                   |
| Branded/direct share               | GA4 channel/session source plus visible GSC query classification; never infer non-brand by subtraction.       | **UNKNOWN**.                                                                   |
| Revenue per 1,000 engaged sessions | Actual net revenue ÷ engaged sessions × 1,000.                                                                | **UNKNOWN** until both provider revenue and a valid session denominator exist. |
| Revenue per returning reader       | Actual net revenue ÷ observed RER28 identities for the same window.                                           | **UNKNOWN**.                                                                   |
| Format comparison                  | Join page-path reports to a dated editorial registry of news, state_of_evidence, paper_vs_hype or experiment. | No format labels are added to the sealed content schema by this plan.          |

No PII is needed. Search events send results_count, not search text. Any
proposal to add an event or parameter must explain the decision it enables,
remain PII-free, update the versioned contract and its tests, and ship through
a separate implementation change.

## Editorial quality gates

Apply these gates before increasing article or social volume:

1. **Primary source coverage:** at least 95% when a primary source exists;
   record exceptions and why no primary source is available.
2. **Evidence-type completeness:** at least 95% of sampled claims identify
   what kind of evidence supports them when applicable.
3. **Fabricated source or metadata:** target 0. Any occurrence blocks scale
   until corrected and the affected flow is rechecked.
4. **Materially unsupported claim:** target 0 in the reviewed sample. A
   failure blocks volume growth and triggers correction review.
5. **Correction disclosure:** material correction is visible at the affected
   page and recorded in the correction workflow.

Report numerator, denominator, sample window, reviewer and failures. These
are gates, not a weighted score that stronger traffic can offset.

## Controlled AdSense experiment design

This is a design only. The account/readiness state is currently unknown, so the
experiment cannot start.

**Entry gates:** current eligibility and account status are verified; editorial
and image-rights gates pass; GA4 report ingestion and Core Web Vitals baseline
are accessible; the placement and its disclosures receive owner approval.

**Smallest valid test:** one clearly labeled, low-density placement outside
the Evidence Passport, source list, limitations and corrections. No sticky,
interstitial or autoplay placement. Select comparable eligible pages and
record the pre-test and test windows before starting. Use 28 complete days for
each window when volume permits; if the sample is too small, report
**INCONCLUSIVE** rather than extend indefinitely.

**Primary outcomes:** actual Page RPM and net revenue per 1,000 engaged
sessions. **Guardrails:** RER28, article completion, second-article rate,
newsletter funnel when active, and mobile/desktop Core Web Vitals. Separate
gross provider revenue from serving and production costs.

**Stop rule:** the plan's roughly 10% sustained reader-outcome decline is an
initial working threshold, not a proven causal boundary. Confirm it before a
test; reduce or remove the placement when the decline persists across two
comparable weekly reads, or immediately after a quality, privacy or critical
Core Web Vitals failure. AdSense is not a Search or Google News ranking
advantage.

## 90-day experiment registry

The clock starts only after an owner approves a selected experiment and its
baseline. These candidates are alternatives inside a fixed capacity envelope;
do not run all of them concurrently.

| Candidate                         | Hypothesis and cheapest valid test                                                                                                                                           | Sample/window                                                                                                                           | Success condition                                                                                                                                                | Stop or rework condition                                                                                                                   | Proposed maximum                                                                 |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------- |
| Evidence Layer v1                 | Reuse the existing article source/limits treatment to make evidence type, support and unresolved questions easier to inspect. No new schema or component for the first test. | Five eligible articles, at most six weeks.                                                                                              | Every sampled article passes the quality gates; once GA4 is reportable, compare completion and second-article behavior against a dated matched baseline.         | Any fabricated/unsupported material claim, gate below 95%, or inaccessible outcome data prevents expansion.                                | 6 editorial hours; 5 articles.                                                   |
| Newsletter product v1             | A short weekly edition with one useful return path may build habit. Cheapest first step is one offline sample using RSS links.                                               | One sample now; only after destination and double opt-in are verified, a four-issue pilot and all confirmed subscribers in that cohort. | Pilot has verified delivery and confirmations, with a reportable return measure compared to its predeclared baseline.                                            | No endpoint, failed confirmation, unreportable result or capacity overrun means do not send or reactivate forms.                           | 2 hours for the offline design; separate approval and budget for any live pilot. |
| Internal Radar v0                 | A small manually maintained source/topic sheet may improve selection traceability without a new platform.                                                                    | Four weekly editorial cycles.                                                                                                           | Each cycle records candidate, primary source, evidence limit and decision; compare actual owner minutes with a baseline recorded first.                          | Stop if it lacks an owner, repeats existing records, misses sources, or takes over 30 minutes per week after setup.                        | 2 hours setup + 30 minutes per week for four weeks.                              |
| Three State-of-the-Evidence pages | A small reference portfolio may help readers return to a useful explanation. The current three /recursos/ pages are not counted as these pages.                              | Three pages over the 90-day window.                                                                                                     | All three pass editorial gates, have a named update owner and receive measurable qualified entrances or second actions once reporting works.                     | Do not expand past three if traffic remains unmeasurable or any page duplicates the existing resource library.                             | 9.6 editorial hours total; three pages.                                          |
| Paper-vs-Hype items               | Short comparisons may explain the difference between a headline and the underlying evidence in a format suitable for reader sharing.                                         | Start with five items; review after five before considering up to ten.                                                                  | Each item retains source and limitation; if distribution reporting becomes reliable, compare qualified site visits and saves/shares with a predeclared baseline. | No publication/scheduling without the normal authorization; no extension if source fidelity fails or delivery/outcomes cannot be verified. | 4.8 hours total for the 90-day experiment bucket; at most ten concise items.     |

All sample counts and caps are proposals for owner review, not commitments.
Record actual hours. If a cap cannot support the quality bar, reduce scope or
defer; do not compensate with unreviewed volume. Build follow-up plans only
for experiments selected by the owner after evidence review.

## Capacity rule

The existing operating note describes a 4-hour weekly capacity ceiling. Its
availability is not reconfirmed by this document. If the owner reconfirms that
ceiling, reserve it as follows:

| Share           | Weekly cap | 12-week cap | Use                                                      |
| --------------- | ---------: | ----------: | -------------------------------------------------------- |
| 70% core        | 2 h 48 min |      33.6 h | Proven editorial work, corrections and evidence quality. |
| 20% adjacent    |     48 min |       9.6 h | Related formats and the three-page evidence portfolio.   |
| 10% experiments |     24 min |       4.8 h | One selected test at a time, including Paper-vs-Hype.    |

This allocation is a scheduling proposal, not booked capacity. A larger
initiative must displace work or receive a separate owner decision. No agent
or tool may treat the 4-hour note as infinite capacity.

## Review cadence

### Weekly tactical review

Record: week ending and extraction date; decision requested; quality-gate
numerators, denominators and reviewer; RER28 and exact complete window;
completion, second-article and primary-source outcomes; Search, Discover,
social, referral and direct values separately; newsletter status; actual
revenue and costs; owner hours by capacity bucket; one repair or experiment
decision with owner and date; evidence links and unresolved causes.

Reuse the detailed weekly table in
[`GROWTH_OPERATIONS.md`](../products/adsense-2026-10/GROWTH_OPERATIONS.md);
do not replace its evidence notes with this shorter prompt.

### Monthly business review

| Section        | Required record                                                                         |
| -------------- | --------------------------------------------------------------------------------------- |
| Reader value   | RER28, completion, second-article rate and exact coverage/window.                       |
| Distribution   | Search/Discover, social, referral and direct separately; no edge totals as people.      |
| Owned audience | Confirmed active subscribers only when the funnel is operational; RSS remains separate. |
| Revenue        | Actual cash by source, direct costs, net contribution and provider report.              |
| Quality        | Gate coverage, material corrections, rights/image issues and open failures.             |
| Efficiency     | Actual owner hours, exception count, reversals and rework.                              |
| Decision       | One change to continue, hold, repair or stop; assign owner and due date.                |

### Quarterly thesis review

1. Did readers use the work and return, based on complete and reportable
   windows?
2. Which distribution path produced qualified actions, and which only
   impressions or unknown outcomes?
3. Did actual net revenue improve without harming reader or quality metrics?
4. Did owner time and exception rate move in the intended direction?
5. Should each format be scaled, held, redesigned or killed? Record evidence
   and uncertainty before changing strategy.
6. Does any proposed product require a customer-demand signal beyond
   technical feasibility? No B2B, API, knowledge graph or platform build is
   promoted without that evidence.

## Event-driven triggers

These are initial hypotheses. Confirm data completeness and comparable windows
before acting.

| Trigger                                                                                  | Review action                                                                                                |
| ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Search or Discover changes by about ±30% for roughly two comparable weeks.               | Check GSC data freshness, country/device mix, page changes and seasonality before changing editorial volume. |
| A format is about 30% above its relevant baseline across at least ten comparable pieces. | Consider a bounded scale test; preserve the same quality gates and denominator.                              |
| A format is persistently about 20% below its baseline.                                   | Inspect the sample and reader path; rework or stop if the decline is confirmed.                              |
| Reader outcomes fall about 10% after an ad test across two comparable weekly reads.      | Reduce or remove the placement; treat 10% as a preapproved working threshold, not a universal rule.          |
| Any quality gate fails or a material correction is required.                             | Freeze volume expansion; repair, disclose and recheck before resuming.                                       |
| A source stops reporting, the event contract changes, or coverage cannot be reproduced.  | Mark the affected metric UNKNOWN; pause decisions that depend on it.                                         |

## 90-day decision memo

Record the decision date and exact observation window; owner and reviewers;
selected experiments and actual hours used; data sources, extraction dates and
coverage; quality-gate results and unresolved failures; then decide **Scale /
Hold / Redesign / Kill** for each experiment with evidence, uncertainty,
reader outcomes, net revenue/cost, owner time, next action, owner and date.
Record strategy changes, any follow-up implementation plans requested by the
owner, and every material UNKNOWN with its reason.

The decision memo must not treat an emitted event, successful workflow step,
edge visit, search impression or estimated rate as a reader outcome or
revenue. Any implementation plan created after the review remains bounded and
requires owner selection before work begins.
