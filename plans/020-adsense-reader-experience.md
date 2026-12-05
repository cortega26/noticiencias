# AdSense-first reader experience

Status: DONE (2026-12-05; independent production verification recorded below). Base: `5ab658a9`.
Risk: Critical configuration change plus High shared presentation changes.

## Contract and decisions

- Preserve the current brand, serif headings, static Astro rendering, consent and article URLs. No post schema or dependency changes.
- Promote the existing featured selection and the single approved reader guide: `/recursos/detector-de-hype/`. Owner direction on 2026-12-05 keeps this as the only page under `/recursos/`; the carbon and exoplanet companion pages are retired.
- Internal `confirmed`/`verified` statuses mean source support, never independent scientific confirmation. Unknown statuses remain unverified. Human reviewer identity requires a recorded review.
- Newsletter public page returned HTTP 404 on read-only GET 2026-10-22. Remove forms and subscription promises, park the endpoint empty, retain RSS/archive. Reactivation requires a recorded successful destination and double-opt-in check before restoring code and promises. Do not send a test signup without operator authorization.
- All configured category sections currently have posts; retain established navigation and link to the single approved guide.

## Acceptance and verification

- Clear evidence-first homepage, visible guides, controlled long headings and readable article measure at 375/1280, light/dark.
- Source support labels and limitations remain visible, one source panel per article, no fabricated reviews or changed status enums.
- No rendered newsletter form or active signup promise in home, legacy landing page, footer, taxonomy or institutional copy; no conversion event on fallback visits.
- Required checks: lint, typecheck, content validation, build, dist sanity and audit tests. Browser checks cover keyboard, images, console, canonical metadata and layout.
- Baseline before edits: lint and typecheck passed (0 errors, 7 existing hints); content validation/build/dist passed; audit passed (93 files / 1007 tests). Work is tracked in claude-mem `growth-experience-20261022`.
- This plan verifies the reader experience and public behavior. It does not establish AdSense account approval, ad delivery, revenue, or completion of the separate owner-led factual review in backlog G1.

## Completion evidence — 2026-12-05

- **Local gates:** `npm run lint`, `npm run typecheck` (296 files, 0 errors/warnings/hints), `npm run validate:content` (296 files, 0 diagnostics), `npm run build` (400 pages, 68 image sources, `github-local-only`), `npm run test:dist` (422 files), and `npm run test:audit` (103 files, 1,077 tests) passed. `npm run test:visual` passed all 16 route/viewport checks.
- **Production smoke:** `npm run test:deploy -- https://noticiencias.com` passed. Home, 3 representative articles and their 3 hero images, `/buscar/`, `/search.json` (68 items), and `/rss.xml` returned HTTP 200; 3 configured retired routes returned HTTP 404. Security-header checks passed.
- **Responsive and theme review:** the live home, one article with its source panel, and `/newsletter/` were inspected at 375 × 812 and 1280 × 900, with light/dark coverage on the home. The public article displayed one source-and-limits panel, with explicit wording that source support is not independent scientific confirmation or a human review of every claim. All 68 built article pages contain exactly one such panel; the reviewed content has no fabricated reviewer metadata.
- **Newsletter and metadata:** the live `/newsletter/` route showed RSS/archive actions and no email field or subscription promise; the inspected article and newsletter pages emitted no newsletter/signup conversion event. Unique title/canonical metadata was checked on the home, newsletter, category, tag, privacy, methodology, transparency, retained guide, and representative article routes.
- **Keyboard and assets:** on the mobile home, Tab reached the skip link and site controls; Enter opened and closed the navigation disclosure. The visual smoke reported no broken images, browser/page errors, canonical failures, or horizontal overflow.
- **Screenshots:** [home, mobile light](../docs/visual-evidence/2026-12-05/plan-020/home-mobile-light.png), [home, mobile dark](../docs/visual-evidence/2026-12-05/plan-020/home-mobile-dark.png), [home guide, mobile dark](../docs/visual-evidence/2026-12-05/plan-020/home-guide-mobile-dark.png), [home, desktop light](../docs/visual-evidence/2026-12-05/plan-020/home-desktop-light.png), [home, desktop dark](../docs/visual-evidence/2026-12-05/plan-020/home-desktop-dark.png), [source panel, mobile light](../docs/visual-evidence/2026-12-05/plan-020/source-panel-mobile-light.png), [source panel, desktop dark](../docs/visual-evidence/2026-12-05/plan-020/source-panel-desktop-dark.png), and [newsletter, mobile light](../docs/visual-evidence/2026-12-05/plan-020/newsletter-mobile-light.png).
- **Limits:** public page inspection and screenshots cover representative routes, not independent scientific review or a line-by-line factual audit of all articles. AdSense approval, delivery and revenue remain unknown. GA4 Realtime ingestion remains tracked separately under Plan 009.
