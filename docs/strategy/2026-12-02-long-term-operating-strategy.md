# Noticiencias Long-Term Website Strategy

- **Version:** Proposal v2 · **Date:** 2026-12-02
- **Status:** Consolidated direction based on the owner's three goals; proposed for adoption.
- **Scope:** Website, editorial product, audience growth, revenue, and the Community Manager's operating policy.
- **Relationship:** Preserves the evidence-first thesis and RER28 north star from [the 2026-10-03 strategy](2026-10-03-strategic-operating-system-v1.md). If adopted, it supersedes v1's portfolio and sequencing assumptions for future planning. It does not complete [Plan 010](../../plans/010-measurable-growth-monetization-system.md) or authorize account changes, paid spend, ad reapplication, contracts, or public publishing.

## 1. Owner goals and decision rule

Noticiencias pursues these three outcomes together:

1. Create high-quality, useful, engaging science content. Earned virality is a welcome distribution result, not a reason to weaken accuracy.
2. Build sustainable revenue for the owner. Measure money actually earned and the direct cost of earning it; do not mistake traffic, estimated RPM, or a sponsor lead for revenue.
3. Minimize owner intervention by making the Community Manager autonomous for routine work inside explicit, tested policies. The owner sets policy and handles consequential exceptions rather than approving each routine action.

When goals conflict, editorial trust and reader safety are hard constraints. Among work that passes those constraints, prioritize reader value and returning audience, then positive net revenue, while expanding autonomy as repeated evidence shows the policy works. Do not maximize any single metric at the expense of the other two.

## 2. Product thesis

Noticiencias is a Spanish-language science signal filter: explain what changed, what the evidence supports, why it matters, and what remains unknown. It should help a reader understand a consequential finding faster and more accurately than a source headline or feed can.

The durable product is the combination of editorial judgment, clear Spanish explanations, visible evidence and limitations, useful reference material, and a recognizable voice. Search and social platforms help discovery; neither is the product or the business model.

The editorial selection hypothesis is to build recognizable depth in **climate/ecology** and **space**, with other science and technology stories admitted when they have unusually strong evidence, reader relevance, or a clear connection to those subjects. This narrows the default without excluding an exceptional story. Validate or revise the focus with reader behavior, not intuition alone.

## 3. Editorial and engagement policy

### What earns coverage

A candidate should pass a hard evidence and rights check, then score well on:

- **Reader value:** answers a real question or changes how a reader understands an issue.
- **Original contribution:** adds explanation, comparison, context, or a useful correction beyond translating or shortening the source.
- **Evidence clarity:** distinguishes observation, interpretation, causation, uncertainty, and what the study did not test.
- **Audience fit:** serves the site's Spanish-speaking readers and develops the chosen editorial focus.
- **Shareability:** has a clear hook, surprising but verifiable contrast, useful visual, or natural reader question.
- **Durability:** can support a follow-up, update, or reference page without creating an unowned maintenance burden.

Evidence and rights are gates, not items that can be offset by a high engagement score. A large reach number is not a content-quality result.

### Portfolio and formats

Keep the existing portfolio mix as a starting hypothesis, not a quota: **60%** selected science news for discovery, **20%** State-of-the-Evidence pages for durable authority and return, **10%** Paper-vs-Hype explainers for differentiation and sharing, and **10%** experiments. One strong story can feed a concise article, a source-led social explanation, and a maintained reference page when each format adds value.

Use a strong hook to make the reader care, then carry the evidence and limitation with it. Do not manufacture urgency, exaggerate a study, imply consensus from one result, or remove a caveat to fit a platform. Optimize for a reader who understands and chooses to return, not for clicks alone.

Google's current guidance supports this direction: it prioritizes people-first value and identifies mass-produced pages with little original value, including some AI-generated or feed-derived pages, as scaled-content abuse. See [Google Search spam policies](https://developers.google.com/search/docs/essentials/spam-policies) and [people-first content guidance](https://developers.google.com/search/docs/fundamentals/creating-helpful-content).

### Distribution and reader habit

Use search, social/video, referrals, and direct channels as distinct discovery paths. Every distribution format should point back to a useful Noticiencias experience or serve a reader directly without misrepresenting the underlying article. Test native short-form explainers where there is a reachable audience and a low-cost way to produce them; do not build a production operation before the test shows value.

Connect discovery to a second useful action: a related article, an evidence page, RSS, or a working newsletter. Keep the newsletter promise only while its destination and confirmation flow are operational. Chile's 2026 Digital News Report reports that social media remain prominent for news, while 45% of respondents avoid news and 10% pay for online news. Those are market survey figures, not estimates of Noticiencias readers; use them as reasons to test calm, useful packaging and willingness to pay, not as forecasts. [Reuters Institute, Digital News Report 2026: Chile](https://reutersinstitute.politics.ox.ac.uk/es/digital-news-report/2026/chile).

## 4. Audience, revenue, and efficiency scorecard

Keep **Returning Engaged Readers over 28 days (RER28)** as the north star. Use the [versioned RER28 calculation and consent limits](../EDITORIAL_METRICS.md#3a-returning-engaged-readers-over-28-days-rer28-v1) for scorecards, agent instructions, and dashboards.

| Outcome                 | Measures                                                                                                                                                        | Decision use                                                                                       |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Editorial trust         | Primary-source coverage when applicable; evidence-type completeness; material correction rate; image provenance                                                 | A failed quality gate stops volume expansion.                                                      |
| Reader value and habit  | Engaged sessions; article completion; second-article rate; 7/28-day return; branded/direct share                                                                | Choose topics, series, and formats that readers use and return to.                                 |
| Distribution            | Search/Discover, social and referral visits; qualified clicks from a post to the site; share/save behavior where available                                      | Diagnose discovery; reach and impressions alone do not establish value.                            |
| Owned audience          | Confirmed active subscribers; newsletter clicks; unsubscribe rate; RSS engagement where measurable                                                              | Build a relationship the site can reach without a platform ranking.                                |
| Revenue                 | Cash revenue by source; net contribution after direct platform, serving, and production costs; revenue per 1,000 engaged sessions; revenue per returning reader | Scale a revenue path only when it earns money without materially harming trust or reader outcomes. |
| Autonomy and efficiency | Owner minutes per week; eligible routine actions completed without intervention; exceptions, reversals, and rework                                              | Reduce routine effort while keeping exception handling and quality visible.                        |

For every figure, record source, exact window, extraction date, definition, coverage, and known consent or sampling limits. Distinguish **VERIFIED**, **INFERRED**, and **UNKNOWN**. An event being emitted does not prove that its report is accessible; stale or missing data is UNKNOWN, never zero. Do not claim revenue from estimated ad rates, traffic, or pipeline value.

The current site event definitions already cover reading depth, primary-source clicks, related reading, sharing, search, and newsletter steps. Use them first; add instrumentation only where a required decision cannot be made from the existing contract. GA4 does not observe consent-denied readers, so RER28 is an observed-cohort indicator, not a census of all readers.

## 5. Monetization strategy

### Revenue sequence

1. **Establish eligibility and a trustworthy baseline.** Finish the existing content, rights, and AdSense readiness work. Refresh actual revenue and audience figures before making a business claim. Do not treat the historical AdSense rejection or a prior traffic snapshot as current proof of readiness or revenue.
2. **Run a bounded, low-density programmatic-ad test when eligible.** Treat AdSense as an experiment, not an SEO tactic. Protect reading flow and the evidence sections; compare actual net revenue with RER28, article completion, second-article rate, newsletter conversion, and Core Web Vitals. Reduce or remove placements after sustained material harm even if gross RPM rises.
3. **Test clearly labeled sponsorships when there is a credible audience proposition.** Start with a newsletter or a focused evidence series, with a written editorial firewall: sponsors cannot buy topic selection, conclusions, or favorable treatment. Report actual delivery and revenue; do not promise reach that has not been measured.
4. **Test voluntary support or membership after repeat use is visible.** Do not start with a hard paywall. The Chile survey's 10% online-news payment figure is a cautious market signal, not a product-specific limit; test willingness to support Noticiencias directly.
5. **Consider grants or institutional support only when independence can be protected.** Consider B2B products only after repeated customer discovery shows a specific buyer problem and willingness to pay. No API, knowledge graph, or new platform build on technical possibility alone.

Google's publisher policies disallow ads on low-value or replicated content without added value and prohibit placements that overwhelm publisher content or interfere with reading. The ad experiment must remain subordinate to reader utility. [Google Publisher Policies](https://support.google.com/adsense/answer/10502938).

### Commercial guardrails

- Keep ads, sponsorship, and editorial conclusions visibly separate; disclose paid relationships in context.
- Do not add paid acquisition, recurring spend, new billing, or a paywall until the relevant experiment has a measured cost and stop rule.
- Compare revenue with direct costs and owner time. Report gross and net separately.
- If the current readiness gate is not satisfied or provider data is unavailable, hold the monetization decision and show the blocker; do not infer approval or invent a zero-revenue baseline.

## 6. Community Manager autonomy policy

The target is **policy-led autonomy**: the owner approves the boundaries once; the Community Manager completes eligible routine work without asking for per-post approval. Its autonomy should increase by expanding a proven policy's scope, not by removing evidence gates.

### Routine work eligible for autonomy after the relevant policy is approved

- Monitor public responses and recurring reader questions; classify and summarize them.
- Select promotion candidates from published, quality-gated Noticiencias content.
- Produce platform-specific copy and visual briefs from the published source; preserve its evidence, uncertainty, links, and disclosures.
- Schedule or publish within an already approved brand, account, format, cadence, and time window.
- Answer narrow factual questions using an existing article or approved public facts; link the source and disclose uncertainty.
- Collect available outcomes, report source/freshness, and recommend a bounded next experiment.

Routine execution should not require owner review every time. The system should retain the policy version, source article/version, destination, intended action, result state, and evidence for later review.

### Owner exception queue

Escalate only when the case falls outside the approved envelope, including:

- conflicting or weak evidence; a new material scientific claim; health, medical, or safety advice;
- corrections, retractions, allegations, crisis response, legal threats, or complaints needing judgment;
- personal, private, or sensitive information; a request to reveal, infer, or retain it;
- sponsorship terms, pricing, contracts, paid spend, or a material commercial promise;
- a new account, channel, community, audience, cadence, or policy;
- an unexplained performance anomaly, uncertain external result, or a quality-gate failure.

Do not optimize the autonomy rate alone. Pair it with material error rate, reversals, reader complaints, and owner time. If the data source is missing, the action is uncertain, or a guardrail fails, hold the affected decision and report why.

## 7. Stage-gated roadmap

The horizons below are planning ranges. Work advances when its exit gate is met, not because a calendar date passed.

### Gate A — Trust and measurement (next 0–3 months)

- Continue only validated editorial and image-rights remediation; retain source evidence and do not make bulk retirements from an unreviewed proposal.
- Verify current event coverage, live GA4/Search Console access, newsletter operation, and actual monetization status. Publish an initial scorecard with explicit UNKNOWN entries where evidence is unavailable.
- Hold topic expansion, paid acquisition, and ad reapplication until their quality/readiness gates are satisfied.

**Exit:** a current baseline has dated evidence; quality controls are operating; the owner can distinguish observed facts from unknowns.

### Gate B — Repeatable reader value (roughly months 3–9)

- Build a small set of maintained reference pages around the anchor lanes.
- Use selected news to bring new readers into those pages and related follow-ups.
- Test one or two low-cost social-native formats; measure qualified visits, reading, second story, and return—not views alone.
- Operate a newsletter only when the signup, confirmation, and unsubscribe path are verified.

**Exit:** comparable content cohorts show which topics and formats create engaged reading or return, and at least one owned channel works end to end.

### Gate C — Revenue proof (roughly months 6–18, after Gate A)

- Run one low-density ad experiment if the current account and site are eligible.
- Test a sponsorship proposition only with an honest audience description and editorial firewall.
- Record net results and reader impact; stop or redesign experiments that fail their prewritten threshold.

**Exit:** at least one revenue path has observed receipts and positive net contribution, or the evidence supports holding monetization while the audience product improves.

### Gate D — Scale and autonomy (roughly months 12–24)

- Scale only formats that retain quality and produce repeat engagement or positive net contribution.
- Automate stable, low-risk editorial and community workflows under versioned policies.
- Expand channels, cadence, or monetization only when the next increment has a measurable case and a recoverable rollback.

**Exit:** the site grows its returning audience and net revenue while owner intervention per routine action falls and quality incidents remain within the approved threshold.

## 8. Experiment and operating cadence

Every experiment states a reader problem, hypothesis, target cohort/channel, success metric, baseline, minimum observation window, effort cap, and stop/rework rule before it begins. Keep the existing provisional trigger—roughly 10 comparable pieces and about 30% outperformance for a scale candidate—as a hypothesis until actual variance is known. Do not change direction based on one post or one noisy week.

- **Weekly:** the Community Manager prepares one brief with verified audience/revenue changes, the strongest and weakest comparable content, unresolved exceptions, source freshness, and at most one recommended decision. The owner handles exceptions; routine actions need no approval.
- **Monthly:** review RER28, revenue and direct costs, focus areas, content quality, and owner time; scale, hold, redesign, or stop one experiment at a time.
- **Quarterly:** revisit the thesis, focus lanes, and monetization sequence. Change metric definitions only with a versioned note so historical comparisons remain interpretable.

Use a 70/20/10 capacity starting point—70% proven/core, 20% adjacent, 10% experiments. Treat it as a limit on distraction, not a production quota. Agents lower execution effort but do not create unlimited editorial capacity.

## 9. Explicit non-goals

- A high-volume, general-topic feed optimized for publishing count.
- Search-engine-first rewrites, scraped summaries, or AI-generated pages without original reader value.
- A hard paywall, B2B service, generic Evidence API, or knowledge graph before site-specific demand exists.
- Maximizing impressions, social reactions, or automation percentage as stand-alone goals.
- Any public, financial, account, or billing action simply because this strategy recommends a direction.

## 10. Decision summary

The recommended long-term path is: **earn trust with distinctive evidence-led explanations; grow repeat readership through focused editorial franchises and useful distribution; monetize only after readiness and reader evidence; automate routine execution behind approved policies; scale only what improves both reader outcomes and net economics.**

This is a strategy proposal. The current verified baseline, the AdSense/readiness decision, and the operational use of autonomous community actions remain separate decisions and must use current evidence.

## Sources and related decisions

- [Prior strategy v1](2026-10-03-strategic-operating-system-v1.md)
- [Editorial metrics and GA4 event definitions](../EDITORIAL_METRICS.md)
- [Editorial and monetization guardrails](../EDITORIAL.md)
- [Growth Operations scorecard and current unknowns](../products/adsense-2026-10/GROWTH_OPERATIONS.md)
- [Plan 010 — measurable growth and monetization](../../plans/010-measurable-growth-monetization-system.md)
- [Reuters Institute Digital News Report 2026: Chile](https://reutersinstitute.politics.ox.ac.uk/es/digital-news-report/2026/chile)
- [Google Search spam policies](https://developers.google.com/search/docs/essentials/spam-policies)
- [Google people-first content guidance](https://developers.google.com/search/docs/fundamentals/creating-helpful-content)
- [Google Publisher Policies](https://support.google.com/adsense/answer/10502938)
