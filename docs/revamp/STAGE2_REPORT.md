# Summary

- Redesigned `/` as a client-facing software-services homepage while preserving the engineering portfolio and other public page content.
- Added validated, editable homepage data, reusable sections, case-study details, contact flows, responsive styles, and route-aware hash handling.
- `npm run test:data`: 8 test files passed, 50 tests passed; the final production build and targeted Stage 2 lint passed.
- Generated assets confirm route-level splitting and no isometric module in the homepage entry bundle; the entry bundle is 181.94 KB gzipped.
- Stage 2 is implemented, with the inherited SEO config bundle, API compatibility, and owner-confirmation items recorded below for review.

# Checklist with evidence

- [x] Created `src/data/home.json`; `npm run validate:data` passed schema/data checks and reported 6 solutions, 16 case studies (9 built, 1 pilot, 6 on request), 7 FAQs, and no eligible testimonials. Legacy config validation also passed.
- [x] Preserved the existing public URLs and CV paths. No `index.html`, SEO component/data, sitemap, robots, or `vercel.json` changes; route-level page content outside `/` was not redesigned.
- [x] Added text-content, one-`h1`, name/brand, internal-link, and FAQ DOM checks in `tests/components/home.test.tsx`; data tests also prohibit unverified claims and generic marketing language.
- [x] Sections are data-driven and omitted when empty; the testimonials section is absent. Tests cover section availability, the legacy `#proof` anchor, FAQ answers in the DOM, case-study deep links, and cross-route hash navigation.
- [x] Implemented the problem chips, work-order case cards, deep-linkable case modal, evidence/status chips, scroll signal, technical disclosure, mobile action bar, real dashboard artifact/typographic fallbacks, portrait monogram fallback, and consent-gated testimonial rendering. The missing portrait and two missing UI screenshots were not fabricated.
- [x] Case title blocks omit unavailable cells; on-request cases have no evidence or linked project/testimonial claims. Data validation and component tests cover status filtering, solution filtering, eligibility, and title-block cells. Seed counts and statuses are confirmed above.
- [x] Component tests cover modal Escape and history-back closing, deep-link state, focus restoration, status/solution filters, and case discussion prefill.
- [x] Test fixtures cover zero, one, three, and seven eligible testimonials, consent exclusion, expansion, and a linked testimonial in a case detail.
- [x] Tests verify `/images/john.webp` and the monogram fallback when the image errors.
- [ ] The software-only copy checks pass for homepage data, but the built initial entry bundle contains unrelated legacy portfolio/config strings (including wheelchair, biogas, NFC, student, and teaching terms). They are pulled in by the existing global SEO manager's import of `config.json`. Removing them would require changing the frozen SEO/data architecture; this is left for owner direction.
- [x] Homepage copy/data checks found none of the listed prohibited metrics or generic marketing phrases; no testimonials or empty content sections are rendered. Data and component tests verify this.
- [x] Unit tests cover reduced-motion and smooth scrolling, hash resolution on initial and cross-route navigation, contact submission payloads, WhatsApp URL construction, and preservation of the portfolio form schema. Direct UI verification of every problem-prefill path is not exhaustive.
- [x] `npm run test:data` passed all 8 test files and 50 tests. `docs/DATA_GUIDE.md` documents the homepage data model and editing workflow.
- [x] No automated browser, screenshot, visual-regression, or Lighthouse testing was run, per the brief; visual review is left to the owner.
- [x] Production output separates the portfolio, live-systems, real-estate, and wheelchair route chunks. Isometric component identifiers and Three.js code are absent from the homepage entry bundle; no Three.js dependency or import exists in source/manifests. The homepage entry bundle is 181.94 KB gzipped, slightly above the “about 180 KB” goal; Vite also reports the existing very large real-estate chunk.
- [ ] No rendered-browser contrast, responsive geometry, keyboard-trap, or mobile-device review was performed, as required by the owner’s no-browser-testing instruction.

# Files changed

- `.gitignore` — selectively allow the Stage 2 report and data guide within ignored documentation.
- `package.json`, `package-lock.json`, `vitest.config.ts`, `tests/setup.ts` — add and configure the existing test-only Vitest/Testing Library/jsdom stack.
- `src/App.tsx`, `src/components/portfolio/ScrollToHash.tsx` — route-level lazy loading and homepage-specific hash behavior; existing page content remains unchanged.
- `src/pages/HomePage.tsx`, `src/pages/HomePage.css`, `src/pages/HomeCaseStudies.css`, `src/pages/HomeContent.css`, `src/pages/HomeOverlays.css`, `src/pages/HomeResponsive.css` — homepage composition, navigation state, layout, and responsive presentation.
- `src/components/home/HomeAbout.tsx`, `HomeArtifactFrame.tsx`, `HomeCaseCard.tsx`, `HomeCaseDialog.tsx`, `HomeCaseStudies.tsx`, `HomeContact.tsx`, `HomeContactField.tsx`, `HomeContactPanel.tsx`, `HomeFaq.tsx`, `HomeFooter.tsx`, `HomeHeader.tsx`, `HomeHero.tsx`, `HomeMobileActionBar.tsx`, `HomeProcess.tsx`, `HomeSectionHeading.tsx`, `HomeSignal.tsx`, `HomeSolutions.tsx`, `HomeTestimonials.tsx` — reusable homepage sections, dialogs, contact, navigation, and presentation.
- `src/data/home.json`, `src/data/home.schema.ts`, `src/data/home-selectors.ts` — editable source content, type/schema validation, visibility, filtering, and ordering.
- `src/lib/home-scroll.ts`, `src/lib/validations/home-contact.ts` — reduced-motion-aware hash scrolling and homepage contact validation/payload construction.
- `scripts/validate-data.mjs`, `tests/data/home-data.test.ts`, `tests/components/home.test.tsx`, `tests/lib/home-contact.test.ts`, `tests/lib/home-scroll.test.ts` — data rules and focused behavioral coverage.
- `public/images/case-studies/real-estate-dashboard.webp` — compressed real project artifact for the relevant case study.
- `docs/DATA_GUIDE.md`, `docs/revamp/DECISIONS.md`, `docs/revamp/STAGE2_REPORT.md` — data editing guidance, recorded scope decisions, and this acceptance report.

# Decisions and deviations

1. **Unavailable homepage artifacts:** The repository contains a real-estate dashboard capture but no Nexus console or SentimentScope UI capture. Use the real dashboard image where relevant and typographic artifact panels elsewhere; do not fabricate screenshots or use stock/AI imagery.
2. **No portrait asset:** `public/images/john.webp` is absent. Keep the approved image path and use the required monogram fallback; do not create or substitute a portrait.
3. **Homepage contact API contract:** The brief requires the homepage to submit solution IDs plus `source: "home"`, `useCaseId`, and contact preference to `/api/audit/analyze`. The repository contains no backend schema, and the existing portfolio validator still uses a legacy problem enum. Implement the brief's distinct homepage payload without changing the portfolio form; owner confirmation of backend compatibility remains required.
4. **Future case studies:** The current 16-case seed is validated as a minimum, not a fixed maximum, so adding eligible homepage use cases in JSON does not require changing the validator or components.

# Data corrections made

No new factual corrections were made to the portfolio source data during Stage 2. See [Stage 1 data reconciliation](./DATA_RECONCILIATION.md) for verified corrections and their source evidence.

# Needs the owner's confirmation

- `$.solutions[0].roiMetrics[0]` and `[1]` (pricing monitor: margin recovery and annual upside): confirm evidence and permitted wording, or keep these figures suppressed.
- `$.solutions[1].roiMetrics[0]` (real-estate monitor occupancy uplift): confirm evidence and permitted wording, or keep it suppressed.
- `$.solutions[2].roiMetrics[0]` (lead-generator close-rate comparison): confirm evidence and permitted wording, or keep it suppressed.
- `$.solutions[3].roiMetrics[0]` and `[1]` (support-bot market growth and estimated hours saved): confirm evidence and permitted wording, or keep them suppressed.
- `$.services[0].roiVector`, `$.services[1].roiVector`, and `$.services[2].roiVector`: confirm the underlying ROI inputs and basis, or leave these values suppressed.
- `$.deployments[0]` (REAL-M role, dates, and described work): confirm each claim and whether it may be published.
- `$.labs[0]` (agentic-RAG demo, metrics, and live URL): confirm the demo and claims, or leave the entry hidden.
- `$.labs[1]` (scraper demo, performance/security claims, and repository URL): confirm the claims and URL, or leave the entry hidden.
- `$.projects[2].liveUrl`: verify the current destination or remove it.
- `$.projects[9].githubUrl`: verify the current destination or remove it.
- Homepage contact backend: confirm `/api/audit/analyze` accepts the new solution ID and `source`, `useCaseId`, and `contactPreference` fields.
- Initial bundle legacy strings: authorize a targeted change to the shared SEO/config import architecture if the software-only restriction must be enforced across every downloaded bundle without changing the SEO behavior.

# Known issues

- The homepage contact form contract has only been verified with a mocked request; there is no backend schema or live API available in this repository to confirm compatibility.
- `dist/assets/index-B0Rr88aB.js` is 181.94 KB gzipped, slightly above the approximate 180 KB target. Existing route-specific chunks remain separate; the real-estate route chunk is about 893 KB gzipped.
- Existing `npm run lint` fails repository-wide with 38 errors and 5 warnings in pre-existing files. Targeted ESLint on Stage 2 source and tests passes.
- The global SEO manager currently imports the full portfolio `config.json`, causing unrelated portfolio terms to ship in the homepage entry bundle. The SEO implementation was frozen for this stage, so the import was not changed.
- No browser/visual review was performed. The owner should review the site and provide feedback on appearance, responsive behavior, color contrast, and keyboard interaction.
- No changes were committed or pushed. The worktree also contains prior Stage 1 and CV edits; these were preserved and are not represented as Stage 2 changes here.
