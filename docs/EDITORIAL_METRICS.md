# Editorial metrics (GA4)

Status: Measurement contract. See below for channel availability and reporting evidence.
Scope: Noticiencias frontend (GA4 `G-BP9KG11S3W`) + newsletter backend (Buttondown)
Source of truth for events: `src/utils/browser/analytics-events.ts`

**Contract version:** 1.0 — effective 2026-12-05. This version records the
current event names, parameters and KPI definitions without changing
instrumentation. Increment the major version when an existing event or KPI
meaning, window or formula changes; increment the minor version for a new
event or additive parameter; use a patch for wording that does not change
measurement. Update this document and the consuming dashboard/report in the
same change. Record the effective date and migration rule for any changed
definition; never compare unlike versions as one trend.

This document defines the retention and editorial KPIs of the program and how
each one is reconstructed from the site's custom events. The newsletter rows
apply after verified reactivation. The public newsletter page offered RSS with
no signup form on 2026-12-03. See [operating status](SOURCE_OF_TRUTH.md#reader-experience-and-newsletter-status).
Event names and params
are the contract: if an event is renamed, this document moves with it in the
same change.

## Funnel events

| Event                   | Fires when                                                 | Key params                                    |
| ----------------------- | ---------------------------------------------------------- | --------------------------------------------- |
| `article_view`          | an article page loads (once per article per session)       | `article_path`                                |
| `article_50`            | 50 % of the article body scrolled past the viewport bottom | `article_path`                                |
| `article_90`            | 90 % of the article body scrolled past the viewport bottom | `article_path`                                |
| `primary_source_click`  | click on a primary-source link                             | `link_domain`, `article_path`                 |
| `outbound_source_click` | click on a coverage/secondary source link                  | `link_domain`, `link_url`                     |
| `related_impression`    | the related block is at least 50 % visible                 | `related_kind`                                |
| `related_article_click` | click inside the related block                             | `article_path`, `target_path`, `related_kind` |
| `newsletter_impression` | the capture form is at least 50 % visible                  | `form_id`                                     |
| `newsletter_start`      | first focus or keystroke in the email field                | `form_id`                                     |
| `newsletter_submit`     | form submit (intent; not a confirmed subscription)         | `method`, `form_id`                           |
| `newsletter_success`    | the provider accepted the request (pending double opt-in)  | `form_id`                                     |
| `newsletter_error`      | the subscription request failed                            | `form_id`, `error_type`                       |
| `series_click`          | click on a series link                                     | `series_slug`                                 |
| `topic_click`           | click on a topic link                                      | `topic_slug`                                  |
| `topic_follow_click`    | click on a topic RSS follow link                           | `topic_slug`                                  |
| `category_click`        | click on a category link (card, hub area, home sections)   | `category_slug`                               |
| `share_click`           | click on a share/copy control                              | `network`, `article_path`                     |
| `search`                | a search is executed                                       | `results_count`                               |
| `search_result_click`   | a search result is opened                                  | `target_path`, `position`                     |

Reconstruction order (funnel exploration): `article_view` → `article_50` →
`article_90` → `primary_source_click` / `related_impression` →
`related_article_click` →
`newsletter_impression` → `newsletter_start` → `newsletter_submit` →
`newsletter_success`.

Discovery funnel: `search` → `search_result_click` → `article_view`;
amplification: `share_click`; topic retention: `topic_follow_click`.

## KPIs

### 1. Returning visitor rate

- **Definition**: share of users with at least one prior session in the window.
- **Formula**: returning users ÷ total users (GA4 retention report).
- **Source**: GA4 user identity; no custom event.
- **Interpretation**: loyalty signal. Compare month over month, never as an
  absolute quality score.
- **Limitations**: device-scoped identity; cross-device and cookie-cleared
  users count as new; consent-denied users are not identified.

### 2. 7-day return

- **Definition**: share of a user cohort that starts a session within 7 days of
  their first session.
- **Formula**: cohort users with a session in days 1–7 ÷ cohort size (GA4
  retention report, "Week 1").
- **Source**: GA4 retention cohorts.
- **Interpretation**: whether the weekly edition brings people back inside the
  publishing rhythm.
- **Limitations**: needs cohort volume; GA4 hides small cohorts; identity
  caveats as in KPI 1.

### 3. 28-day return

- **Definition**: same as KPI 2 with days 1–28.
- **Formula**: cohort users with a session in days 1–28 ÷ cohort size ("Week 4"
  column or a custom cohort).
- **Limitations**: same as KPI 2; a 28-day window needs ~2 months of data
  before it is readable.

### 3a. Returning Engaged Readers over 28 days (RER28), v1

- **Unit and window:** count distinct observed, consented GA4 browser identities across the latest 28 complete calendar days in the property's reporting time zone. Record the exact dates and use the same window length for comparisons.
- **Qualifying return:** within that window the identity must have an earlier session with an `article_view` and a separate, later session with an `article_view` plus at least one of `article_90`, `primary_source_click`, or views of two distinct article paths in that later session. Count the identity once even if several sessions qualify.
- **Examples:** two visits with 90% scroll on the second count once. Two articles in the only visit, engagement confined to the first visit, or a first visit outside the window each count zero toward the observed total.
- **Coverage:** use session-level evidence with enough identity and event coverage to reproduce the calculation. GA4's aggregate returning-user and engaged-session totals cannot establish that the same readers performed both. Report **UNKNOWN** when access, data completeness, or event coverage cannot be verified. The newsletter remains a separate metric in this version. Consent, device identity and scroll behavior limit interpretation.

### 4. Newsletter conversion

Status: inactive while the signup form remains unavailable.

- **Definition**: share of sessions that saw the capture and completed it.
- **Formula**: sessions with `newsletter_success` ÷ sessions with
  `newsletter_impression`. Split by `form_id` (hero, final, landing).
- **Source events**: `newsletter_impression`, `newsletter_submit`,
  `newsletter_success`, `newsletter_error`.
- **Interpretation**: three stages — intent (`newsletter_submit`), accepted
  by the provider (`newsletter_success`, still pending double opt-in), and
  confirmed subscription (Buttondown only). Pair the last stage with the
  Buttondown subscriber count; GA4 cannot see the confirmation email click.
- **Limitations**: impression requires the form to be at least half visible; a
  session can see several forms (dedupe by session before dividing);
  consent-denied traffic is missing; `newsletter_error` explains lost
  conversion (network vs provider error).

### 5. Related-content CTR

- **Definition**: clicks on the related block per impression of that block.
- **Formula**: `related_article_click` ÷ `related_impression`.
- **Source events**: `related_impression` and `related_article_click`
  (`related_kind` splits `related` from `recent`).
- **Interpretation**: whether the related/“Más reciente” block actually moves
  readers to a second story, and whether real relations beat the fallback.
- **Limitations**: an impression requires the block to be at least half
  visible; readers who never reached it are excluded by design. Compare with
  KPI 8 for the session-level effect.

### 6. Primary-source CTR

- **Definition**: clicks on primary sources per article view.
- **Formula**: `primary_source_click` ÷ `article_view`.
- **Source events**: `primary_source_click`, `article_view`.
- **Interpretation**: trust proxy — how often readers open the paper or
  original source. Coverage clicks are `outbound_source_click` and are not
  part of this KPI.
- **Limitations**: only sources marked `role: primary` produce the event;
  legacy posts with a flat source list have no primary link to click.

### 7. Article completion

- **Definition**: share of article views that reach 90 % of the body.
- **Formula**: `article_90` ÷ `article_view`, per `article_path` for
  per-article reads.
- **Source events**: `article_view`, `article_50`, `article_90`.
- **Interpretation**: body length versus real interest; compare within similar
  lengths and categories, not across the whole corpus.
- **Limitations**: scrolling is not reading; short articles that already fit
  the viewport never fire the thresholds (deliberate: no immediate check on
  load); a fast scroll to the footer counts as completion.

### 8. Second-article rate

- **Definition**: share of sessions with an article view that view a second
  article.
- **Formula**: sessions with ≥ 2 distinct `article_view` events ÷ sessions
  with ≥ 1 `article_view` (GA4 exploration, event count per session).
- **Source events**: `article_view`.
- **Interpretation**: discovery health — whether related, topics and series
  produce a second read.
- **Limitations**: `article_view` is deduplicated per article per session by
  design, so revisiting the same story does not inflate the rate;
  consent-denied sessions are missing.

## GA4 caveats (apply to every KPI)

- **Consent Mode v2 advanced**: users who deny consent send cookieless pings;
  their event-level data is unavailable and GA4 may model it. Every total is a
  floor, not a census.
- **Retention**: 14 months (operator checklist). Comparisons older than that
  are impossible in-product.
- **No PII**: events carry paths, slugs, domains, form ids and aggregate counts.
  Search events send only `results_count`; raw query text stays in the browser
  and is not sent to GA4.
- **Thresholds and sampling**: GA4 hides low-volume segments; use Explorations
  with enough date range before drawing conclusions from small numbers.
- **Provider authority**: Buttondown is the authority for confirmed
  subscriptions; GA4 measures intent.

## Event decisions (2026-09-23)

Added to close the measurement gaps, each with a consuming KPI:

- `newsletter_success` / `newsletter_error` — the capture script owns the
  request, so it emits the outcome (KPI 4, two-stage conversion).
- `share_click` — amplification signal per network (growth; read in
  Explorations).
- `search_result_click` — completes the search→read funnel (`search` alone
  only measured demand).
- `category_click` — section interest, distinct from `topic_click` (tag
  interest) for editorial strategy.
- `topic_follow_click` — adoption of the P2-05 topic RSS follow.

Rejected on purpose (no event sprawl):

- `content_click` / surface attribution: GA4 `page_referrer` plus the
  specific click events (related/topic/series/category/search) already
  attribute the main surfaces; a generic event would duplicate them.
- `newsletter_confirmed`: the double opt-in happens on Buttondown; the site
  cannot observe it (operator metric).
- generic `rss_click`: `topic_follow_click` covers the actionable follow;
  site-wide RSS links are low-signal.
- `search_no_results`: derivable from `search` with `results_count = 0`.
- scroll depth outside articles: no KPI consumes it.
