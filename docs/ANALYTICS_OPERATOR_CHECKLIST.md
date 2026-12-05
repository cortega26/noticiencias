# Analytics operator checklist

Status snapshot: 2026-12-05. The front-end measurement code is configured
and deployed. This checklist separates code delivery, consent behavior,
provider transport and report ingestion; one does not prove the next.

## Current evidence

| Area              | Verified                                                                                                                                                                                                                                                    | Still unknown or pending                                                                                                                                                                                                                        |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| GA4 configuration | The configured Measurement ID matches the `Noticiencias` web stream for `https://noticiencias.com`. `googleSiteVerificationId` is blank by design because the verified Search Console property is domain-scoped.                                            | Search Console is not linked to this GA4 property; the GA4 home page recommended linking it on 2026-12-05. No Search/Discover report was read in this check.                                                                                    |
| Consent behavior  | On the live site, a fresh browser context had no `_ga` cookies before a choice. Accept stored `granted`, created GA cookies, and a collection request returned HTTP 204. Reject stored `denied`; after reload the bootstrap queued only the denied default. | A cookie created after acceptance remained in that browser context after the later rejection. The test verified denied state and subsequent denied-mode collection, not cookie deletion. Do not describe rejection as erasing existing cookies. |
| GA4 reports       | The live GA4 Realtime report showed 0 active users and no events after the browser automation test.                                                                                                                                                         | Report ingestion is **not verified**. The test browser is automated; the HTTP 204 only proves endpoint transport, not that GA4 records or reports the event. Cause remains unknown.                                                             |
| GA4 settings      | The stream ID matched the front-end ID. The data-filters screen showed no filter rows during this check.                                                                                                                                                    | Effective event retention, Google Signals setting, and the Realtime report after a normal consented visit remain unverified.                                                                                                                    |
| Cloudflare        | The Cloudflare beacon is configured and the public page requests it.                                                                                                                                                                                        | Cloudflare zone Analytics is not the Cloudflare Web Analytics product report and is not an audience substitute. Web Analytics ingestion remains unverified.                                                                                     |
| Newsletter        | The public route offers RSS and the archive; the newsletter endpoint is empty and signup forms are disabled.                                                                                                                                                | Subscriber count and email delivery are unknown, not zero.                                                                                                                                                                                      |

Consent test scope: one page view on the public site, no search query or form
submission. The live result does not authorize account changes or establish
reporting reliability for real readers.

## Post-deploy verification

Use a clean private browser context at `https://noticiencias.com/` and record
the date, browser type and exact result. Do not use a search term or submit a
form as a tracking test.

1. Before choosing, inspect cookies: `_ga` and `_ga_<ID>` must be absent. The
   advanced Consent Mode bootstrap may load and send a denied-mode request;
   the privacy policy explains this behavior.
2. Choose **Aceptar**. Confirm `analytics_storage=granted`, then check that a
   GA cookie appears and the collection request completes. Record the HTTP
   result as transport evidence only.
3. Open **Preferencias de privacidad** and choose **Rechazar**. Confirm the
   stored choice is `denied`. Reload and check the initial consent default and
   the request state. Existing cookies may remain until they expire; this
   checklist does not claim that rejection deletes them.
4. In GA4 → **Reports → Realtime**, look for the consented `page_view` within
   the 30-minute window. Record the visible result. A 204 response without a
   corresponding report is not a pass for ingestion.
5. If Realtime is still empty, compare the web-stream ID, confirm the tag is
   present on the deployed page, inspect the account's data filters and wait
   for normal processing. Do not change filters, retention or account links
   as part of this checklist; record the remaining cause as **UNKNOWN** and
   scope a separate operator decision.
6. After the consented event is visible, inspect DebugView and the expected
   event names in [`EDITORIAL_METRICS.md`](EDITORIAL_METRICS.md). Do not use
   `search_term`; search events intentionally send `results_count` only.

## Search Console and retention

- Keep `googleSiteVerificationId` empty for the existing verified domain
  property. Only a URL-prefix property that uses the HTML-tag method needs
  the value in `src/config.yaml`.
- The GA4 home page recommended linking the verified domain property to this
  GA4 property on 2026-12-05. Linking is an account-level action and is not
  included in a code change. Until an operator completes and verifies it,
  Search Console query metrics remain unavailable through GA4 reports.
- The privacy policy declares a 14-month retention period. Confirm the actual
  GA4 property setting in **Admin → Data collection and modification → Data
  retention**; the declaration is not proof of the account value.
- Google Signals is expected to remain off. Confirm it in the property before
  relying on the corresponding privacy statement.

## Cloudflare Web Analytics

The site config includes a Web Analytics token and loads the beacon
independently of GA consent. Verify the site's domain and data in the
**Cloudflare Web Analytics** dashboard. The zone-level Analytics totals
(requests, visits, cache and status codes) describe edge traffic; they do not
prove beacon ingestion or identify human readers.

## Newsletter and monetization guardrails

- Do not restore signup forms until the endpoint, destination, double-opt-in
  flow and confirmation handling are tested end to end.
- A successful form submit would mean intent or provider acceptance, not a
  confirmed subscriber. Buttondown remains the authority for confirmation.
- `ads.txt` availability is not evidence of AdSense approval, ad delivery or
  revenue. Keep those account and revenue fields **UNKNOWN** until the
  provider reports them.

## Evidence to attach to the next review

- Exact report window, extraction time and visible Realtime result.
- Measurement ID match, without copying browser client IDs or cookie values.
- Consent behavior before choice, after acceptance and after rejection.
- Separate screenshots or exports for GA4 and Cloudflare Web Analytics.
- Any operator-owned changes made to property links, filters, retention or
  Signals, recorded with the responsible role and date.
