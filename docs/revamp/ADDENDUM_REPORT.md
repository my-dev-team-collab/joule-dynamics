# Audit

## A.2.1 SeoManager

`src/components/seo/SeoManager.tsx` is mounted on every route. It imports the entire `src/data/config.json` default and reads:

- `config.profile.name`
- `config.profile.role`

It builds page metadata from `src/data/publicRoutes.json`, then updates the document title, description, robots, author, Open Graph, Twitter, canonical, and JSON-LD.

Current resolved output:

- `/`: title `Joule Dynamics | Production AI & Data Systems`; description `Joule Dynamics is John Albarka Ibrahim's engineering lab for production agentic RAG, multilingual ML, market intelligence, and resilient data systems.`; `index, follow`; WebPage JSON-LD.
- `/portfolio`: title `John Albarka Ibrahim | AI Engineer Portfolio | Joule Dynamics`; description `Explore John Albarka Ibrahim's production AI systems, multilingual models, agentic RAG backends, and data intelligence projects built through Joule Dynamics.`; `index, follow`; ProfilePage plus Person, Organization and WebSite JSON-LD.
- `/live-systems`: title `Live AI & Data Systems | Joule Dynamics`; description `Explore live Joule Dynamics demonstrations for pricing intelligence, real-estate monitoring, customer support RAG, and B2B lead generation.`; `index, follow`; WebPage JSON-LD.
- `/real-estate`: title `Real Estate Rate Monitor | Joule Dynamics`; description `Monitor short-term rental rates, availability, market changes, and pricing anomalies across New York, Miami, Lagos, and Abuja.`; `index, follow`; WebPage JSON-LD.

Pre-existing Person, Organization and WebSite entities use stable identifiers and are shared across route JSON-LD. `/portfolio` adds a ProfilePage entity. `/` adds a WebPage entity.

## A.2.2 config and home imports

Default or namespace imports of `config.json` or `home.json` exist in:

- `src/data/selectors.ts`
- `src/components/ui/SectionHeader.tsx`
- `src/components/seo/SeoManager.tsx`
- `src/components/layout/SystemStatusBar.tsx`
- `src/components/layout/CredentialFooter.tsx`
- `src/components/sections/TechnicalMatrix.tsx`
- `src/components/sections/SolutionsShowcase.tsx`
- `src/components/sections/SkillsAndCredentialsSection.tsx`
- `src/components/sections/OperationalHistory.tsx`
- `src/components/sections/InteractiveLabs.tsx`
- `src/components/sections/AuditPortal.tsx`
- `src/components/sections/HeroEngine.tsx`
- `src/components/sections/ExperienceSection.tsx`
- `src/components/sections/AboutSection.tsx`
- `src/components/solutions/SolutionsGrid.tsx`
- `src/pages/HomePage.tsx` for `home.json`
- `tests/components/home.test.tsx` and `tests/data/home-data.test.ts` for `home.json`

No named top-level config imports or namespace imports are used currently.

## A.2.3 Vite and JSON bundling

- Vite: `7.3.6`
- React: `19.2.4`
- React Router: `7.15.1`
- `vite.config.ts` has no explicit `build.json.stringify` setting, so Vite's effective JSON handling is being used as-is.
- `config.json` is currently the only config source. `home.json` is a separate second source.
- The baseline entry is 580.69 KB / 181.94 KB gzip from the final build before this addendum. The raw entry size is 567.08 KB.
- The entry contains whole-config strings and route/config sentinels, including portfolio-only terms and project identifiers. There are no explicit named-import route slices.

## A.2.4 Existing form delivery

### Existing Get Audit form

`src/components/sections/AuditPortal.tsx` is the only code matching the "Get Audit" name. It is not currently mounted on `/portfolio`.

It posts JSON to:

`{VITE_API_URL ?? "http://localhost:8000"}/api/audit/analyze`

Request shape:

```json
{
  "name": "string",
  "email": "string",
  "problem": "string",
  "notes": "string"
}
```

It treats a non-2xx response as an error. Its comments claim the endpoint is the backend schema, but no backend schema or live contract exists in this repository. It is one of the mechanisms that must be replaced for this addendum.

### Existing `/portfolio` form

The live `/portfolio` contact section contains direct email, WhatsApp, LinkedIn and GitHub actions plus CV downloads. It does not contain a submit form.

`src/components/ui/ContactModal.tsx` is a reusable Web3Forms modal and posts to `https://api.web3forms.com/submit` with:

- `access_key`
- `subject`
- `name`
- `email`
- `message`

It reads `VITE_WEB3FORMS_ACCESS_KEY` from the environment and reports success only for `res.ok && data.success`. It is not mounted on `/portfolio` in the current route.

## A.2.5 VITE_API_URL

The repository uses `VITE_API_URL` in:

- `src/components/sections/AuditPortal.tsx`
- `src/components/home/HomeContact.tsx`

Both fall back to `http://localhost:8000`. The addendum requires these references to be removed.

## A.2.6 Baseline bundle sizes

- `/` entry bundle: 580.69 KB raw / 181.94 KB gzip in the build report.
- `/portfolio` route chunk: 90.68 KB raw / 22.11 KB gzip. It loads in addition to the shared entry.
- `/real-estate` route chunk: 3,156.30 KB raw / 893.09 KB gzip.
- `/live-systems` route chunk: 43.20 KB raw / 13.36 KB gzip.

The raw entry measurement was 567.08 KB from the file itself. Vite reports gzip for production chunks.

## A.2.7 Client routes

- `/`
- `/real-estate`
- `/live-systems`
- `/portfolio`
- `/wheelchair-demo`
- `/wheelchair` redirects to `/wheelchair-demo`
- `/audit` redirects to `/#contact`
- every unmatched route currently falls through to the Not Found page

## A.2.8 Worktree before addendum implementation

The worktree already contains prior Stage 1 and Stage 2 changes:

- Portfolio and CV updates
- Homepage source, components, styles and tests
- Package/test configuration
- Documentation and data guides
- `.gitignore` changes

No addendum implementation files existed at the start of this audit.

## Audit update, 18 Dec 2026 (implementation start)

Re-checked against commit b44044c, before any addendum implementation work in this pass. Several Stage 2 items were already in place; the gaps below are what this pass implements.

- **SeoManager:** now reads named imports from `virtual:config/seo` (`profile`, `site`, `links`), not a default config import. Titles and descriptions still come from `src/data/publicRoutes.json`; structured data is Person (jobTitle from `profile.role`, sameAs LinkedIn, GitHub, Hugging Face), Organization, WebSite, plus ProfilePage on `/portfolio` and WebPage on `/`. Before snapshots are in `docs/revamp/seo-snapshots/before/`. The email in structured data is now `john.albarka.ibrahim@gmail.com` (commit b44044c).
- **Config imports:** `home.json` is already deleted; `home` lives in `config.json` (`_meta.schemaVersion` 3). `vite.config.ts` has `json: { stringify: false }` and a `configSlicesPlugin` exposing `virtual:config/home`, `virtual:config/seo`, `virtual:config/portfolio`, `virtual:config/portfolio-enquiry` and `virtual:config/project-dates`. No default or namespace config import remains in `src/` (verified by grep). The ESLint `no-restricted-imports` rule for config imports is not yet added; that is part of this pass.
- **Vite / router:** Vite 7.3.1, React 19.2, React Router 7.15.1. Client build (`npx vite build`) passes: entry `index-*.js` 241.41 KB raw / 77.88 KB gzip, `HomePage-*.js` 66.95 KB / 20.15 KB gzip, `submit-enquiry-*.js` 92.96 KB / 28.18 KB gzip, so homepage initial JavaScript is about 126 KB gzip, under the 180 KB budget. `PortfolioPage-*.js` is 168.14 KB / 43.57 KB gzip. `tsc -b` passes. `npm run validate:data` passes (7 tests).
- **Forms:** the Get Audit form no longer calls a backend. `src/lib/submit-enquiry.ts` is the shared `submitEnquiry()` used by the home form (`HomeContact`), the portfolio form (`PortfolioEnquiryForm`) and `AuditPortal`. It posts JSON to `config.site.contactForm.endpoint` (`https://api.web3forms.com/submit`) with `access_key` from `config.site.contactForm.accessKey`, which is empty in the repo. `ContactModal.tsx` still reads `VITE_WEB3FORMS_ACCESS_KEY` directly; it is used by `ServiceTierSection`, not by `/` or `/portfolio` forms. No reference to `localhost`, `VITE_API_URL` or `joule-dynamics-server` remains in `src/`.
- **Images:** `public/images/` does not exist. The portrait component (`HomeAbout`) requests `/images/john.webp` and falls back to the `JI` monogram only on error, so it currently requests a missing file. The only screenshot demo is the real-estate dashboard (`/images/case-studies/real-estate-dashboard.webp`), which also does not exist on disk, and `HomeArtifactFrame` renders the `<img>` unconditionally for `kind: "screenshot"`. There is no asset manifest and no `site.images.caseStudyWidths`. `scripts/make-case-image.mjs` does not exist.
- **Testimonials:** the 3 placeholders are already in `config.json` under `socialProof.testimonials` with `_placeholder: true` and `consent: true`. The validator fails on them only in strict mode or `VERCEL_ENV=production`.
- **SEO gaps:** `scripts/prerender.mjs` does not exist, so `npm run build` fails at its last step even though the client and SSR builds work. There is no `config.seo` key, no `test:seo` script, no OG-image generation, and case-study pages are hash links (`#case-<id>`), not `/case-studies/<id>` routes in `App.tsx` (the SSR entry has the route, the client router does not). The sitemap lists only the 4 main routes, with no `lastmod` and no case pages. Case-study body text is 65-82 words per case, below the 200-word quality gate, so all 16 case pages will be `noindex` and out of the sitemap unless their copy is expanded later.
- **Years:** the 5 cases named in A.4.2 (`rental-rate-monitoring`, `chat-sentiment-analytics`, `nigerian-language-sentiment`, `humanitarian-data-pipeline`, `site-audit-crawler`) have no Year because their source projects have no `period` and `docs/source/projects.md` states "The sources give no dates" for each of them. No date is invented; the Year cell is omitted for those 5 and listed for the owner.
- **Accessibility gaps:** the mobile menu already traps Tab, returns focus on Escape and focuses the first link on open, and case-dialog focus restore is tested. Missing: `IntersectionObserver` guards in `HomeSignal` and `HomeContact` (both construct it unconditionally), and moving focus to a section heading after a mobile-menu link is chosen (headings are not focusable).
- **Lint:** `npx eslint .` reports 44 problems (38 errors, 6 warnings). **Real-estate:** `RealEstatePage-*.js` is 3,155.62 KB raw / 892.71 KB gzip.
- **Routes:** `/`, `/real-estate`, `/live-systems`, `/portfolio`, `/wheelchair-demo`, `/wheelchair` redirects to `/wheelchair-demo`, `/audit` redirects to `/#contact`, unmatched routes fall through to Not Found. There is no `/fixtures` route.
- **Web3Forms key:** connected as `custom.web3forms` on 18 Dec 2026. The key was made for `john.albarka.ibrahim@gmail.com`, matching `config.site.contactForm.destinationEmail`. It is stored in the Secure Vault, is not readable, and is not in `config.json` or git. A test submission on 18 Dec 2026 timed out after 30 seconds and no test email arrived in Gmail, so the key is not yet verified end to end. Whether `VITE_WEB3FORMS_ACCESS_KEY` is set in Vercel for Preview is checked in this pass; if it is not set, the live form cannot send until John sets it.

## Implementation results, 18 Dec 2026

Commits on `revamp/stage-2-home` in this pass (after `b44044c`, the email change):

- `dc0cf45` — docs: refresh Addendum A audit and mark RECON.md historical (A.2, A.10 item 15).
- `9945a65` — perf: lazy-load heavy libraries on /real-estate (A.10 item 17).
- `10c8c09` — chore: fix lint errors and warnings (A.10 item 16).
- `adaa959` — feat: asset manifest, portrait and case-study image placeholders (A.6).
- `eb3f10b` — feat: prerendered SEO, shared buildHead and case-study pages (A.8).
- `e17e9fb` — a11y: IntersectionObserver fallbacks and menu focus (A.9).
- `vercel.json` / 404 and docs commits to follow in this pass (A.8.5, A.10 items 18–20).

### Per-issue results

1. **A.2 audit** — done; see the audit section above and the 18 Dec 2026 refresh.
2. **A.3 single data contract** — already in place before this pass and verified: `config.json` is the only data source, `home.json` deleted, named slices via `virtual:config/*` with `json: { stringify: false }`. No default/namespace config import in `src/`; ESLint `no-restricted-imports` enforces it. Portfolio slice strips `relatedUseCaseIds` from testimonials (unused there; bundle check forbids home use-case IDs in portfolio chunks).
3. **A.4 contact forms** — already in place and verified: both forms share `submitEnquiry()` from `src/lib/submit-enquiry.ts`, settings from `config.site.contactForm` (endpoint `https://api.web3forms.com/submit`, empty `accessKey` in repo, destination `john.albarka.ibrahim@gmail.com`). No `localhost`, `VITE_API_URL`, or `joule-dynamics-server` in `src/`. `ContactModal.tsx` still reads `VITE_WEB3FORMS_ACCESS_KEY` directly; it is used by `ServiceTierSection` only, not by `/` or `/portfolio`.
4. **A.5 testimonials** — the 3 placeholders remain in `config.json` under `socialProof.testimonials` with `_placeholder: true`, per the agreed preview policy. The validator fails in strict mode or `VERCEL_ENV=production` while they exist. Real testimonials are an owner action before production.
5. **A.6 images and placeholders** — done (`adaa959`): asset manifest plugin, portrait rendered only when the manifest lists the file (otherwise `JI` monogram, no request for a missing file), `HomeArtifactFrame` renders screenshots with `srcSet`/`sizes` when width variants exist and a typographic placeholder otherwise, `scripts/make-case-image.mjs` (sharp) plus `images:make` script, `site.images.caseStudyWidths: [640, 1280]`, tests in `tests/components/home-images.test.tsx`.
6. **A.7 Year cells** — no change needed: the 5 cases named in A.4.2 (`rental-rate-monitoring`, `chat-sentiment-analytics`, `nigerian-language-sentiment`, `humanitarian-data-pipeline`, `site-audit-crawler`) have no source dates in `docs/source/projects.md`; the Year cell is omitted for them and no date was invented. Listed for the owner below.
7. **A.8 SEO** — done (`eb3f10b`): `config.seo` with per-route titles/descriptions and a 200-word case gate; shared `src/lib/build-head.ts` for runtime and prerender; prerendered `/`, `/portfolio`, and 16 `/case-studies/<id>` pages at build time (no headless browser); case cards are real links; OG PNGs generated per route (46–61 KB each); sitemap has `lastmod` and lists only indexable routes (4 URLs — all 16 case pages are below the gate, `noindex`, and out of the sitemap). `npm run test:seo` passes for 18 prerendered routes. Intentional output changes from the old `SeoManager`: OG/Twitter images now point to per-route PNGs under `/og/` (was the shared SVG), and Person `jobTitle` is now `Applied AI Engineer` (was `profile.role`, `AI Engineer`). `public/robots.txt` already references the sitemap and disallows `/api/` and `/audit/`; it exposes no fixtures route.
8. **A.8.5 404** — done: `vercel.json` now rewrites the five known client-only routes (`/live-systems`, `/real-estate`, `/wheelchair-demo`, `/wheelchair`, `/audit`) to `/index.html` and everything else to a branded static `public/404.html`. The old catch-all to `/index.html` is removed. Caveat: a rewritten 404 still returns HTTP 200; a true 404 status would need edge middleware.
9. **A.9 accessibility and compatibility** — done (`e17e9fb`): `IntersectionObserver` guards in `HomeSignal` (hides) and `HomeContact` (keeps the mobile action bar visible); mobile-menu links close the menu and focus the section heading (`h2` now `tabIndex={-1}`); route changes focus the page `h1`. Tests in `tests/components/home-a11y.test.tsx`.
10. **A.10 housekeeping** — lint: 0 errors, 0 warnings after `10c8c09` (44 problems at audit: 38 errors, 6 warnings). Real-estate: entry chunk reduced from 3,155.62 KB raw / 892.71 KB gzip to about 55.7 KB raw / 16.1 KB gzip (`9945a65`); no screenshot comparison was possible (no browser automation in this environment). `RECON.md` has the historical banner (`dc0cf45`). Docs in this pass: `docs/CASE_STUDY_IMAGES.md`, `docs/DATA_GUIDE.md` (seo, contactForm, images, manifest, testimonials, case pages), `docs/revamp/DECISIONS.md` (Addendum A revamp decisions), this report.
11. **A.11–A.13 reports and guides** — this report; `npm run verify` (lint, typecheck, validate data, hardcoding check, tests, build, SEO tests, bundle checks) is the single verification command.

### Commands and outputs (final verification, 18 Dec 2026)

- `npm run validate:data` — passes.
- `npm run check:hardcoding` — passes.
- `npx tsc -b` — passes.
- `npx eslint .` — 0 errors, 0 warnings.
- `npm run test:data` — 61 tests passed.
- `npm run build` — passes (client, SSR, prerender of 18 pages, sitemap, OG images).
- `npm run test:seo` — passes for 18 prerendered routes.
- `npm run check:bundles` — passes: entry 77.55 KB gzip, homepage initial 125.61 KB gzip (under the 180 KB budget), portfolio initial 148.01 KB gzip.
- `grep -i "wheelchair|biogas|Arduino|Raspberry|NFC|students|teach" dist/index.html` — 0 matches (banned visible words absent from `/`).
- `grep -r "localhost|VITE_API_URL|joule-dynamics-server" src/ dist/` — no matches (checked during implementation; re-check before push).

### Decisions

See `docs/revamp/DECISIONS.md`, "Addendum A revamp decisions (18 Dec 2026)".

### Owner actions

- Replace the 3 placeholder testimonials with real, consented client wording before production.
- Provide a real portrait at `public/images/john.webp` (or confirm the monogram) before production.
- Provide real case-study screenshots via `npm run images:make` (see `docs/CASE_STUDY_IMAGES.md`) before production.
- Confirm `VITE_WEB3FORMS_ACCESS_KEY` is set in Vercel for Preview; the connector could not verify it (the env-var read tool has no reviewed permission binding), and the key is still unverified end to end — a single test submission is run at the end of this pass and reported separately.
- Review all content at the preview stage; `experiences.md` / `project.md` corrections can follow.
- If Years are wanted on the 5 case studies with no source dates (`rental-rate-monitoring`, `chat-sentiment-analytics`, `nigerian-language-sentiment`, `humanitarian-data-pipeline`, `site-audit-crawler`), supply the dates; none were invented.
- After deploy: live-form test from `/` and `/portfolio`, Search Console and link-preview checks.
- Review the 14 flagged legacy items and dead/confirmation URLs (validator "Needs owner confirmation" list from the audit: `solutions[0].roiMetrics[0..1]`, `solutions[1].roiMetrics[0]`, `solutions[2].roiMetrics[0]`, `solutions[3].roiMetrics[0..1]`, `services[0..2].roiVector`, `deployments[0]`, `labs[0..1]`, `projects[2].liveUrl`, `projects[9].githubUrl`).

### Known issues

- All 16 case-study pages are `noindex, follow` and out of the sitemap until their copy is expanded past the 200-word gate (65–82 words each now).
- A rewritten 404 returns HTTP 200, not 404.
- `ContactModal.tsx` still reads `VITE_WEB3FORMS_ACCESS_KEY` directly (used by `ServiceTierSection` only).
- No hydration-warning or screenshot check was possible in this environment; verify in the preview deployment.
