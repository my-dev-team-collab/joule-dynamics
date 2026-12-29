# Addendum A: Stage 2 fixes, contact forms, SEO and housekeeping

This addendum amends `JOULE_REVAMP_AGENT_BRIEF.md`. **Where they conflict, this addendum wins.** It answers the 18 issues from your Stage 2 review (numbers below match your list) using the owner's decisions. Work on the current Stage 2 branch. Do not push to production.

## A.0 Owner decisions (final)

1. **`src/data/config.json` is the only data and info contract.** No second data file. No hardcoded data in any `.ts`, `.tsx` or `.css` file: contact details, figures, years, labels, form settings, SEO text, validation messages, destination email. The owner updates `config.json` and nothing else. This supersedes Section 3.3 of the brief: `home.json` content moves into `config.json` under `home`, and `home.json` is deleted.
2. **Forms send to the owner's email. No backend and no database.** The server at `joule-dynamics-server.onrender.com` is not used by `/` or `/portfolio` and must not be called.
3. **The SEO freeze is lifted for improvements.** The owner values SEO. Everything that ranks today must keep working; anything that improves SEO should be done (Section A.8). Rule 13 of the brief is replaced by A.8.
4. **The 14 flagged legacy items are not your concern.** Keep them in `config.json`, keep them hidden while flagged, list them in the report. The owner reviews them after the build.
5. **Testimonials come from `config.json`.** Add clearly fake placeholder testimonials for layout review (A.7), protected by a production guard.
6. **Approved separate work:** lint cleanup (16), `/real-estate` bundle reduction (17), organising uncommitted changes (18), marking `RECON.md` as historical (15).

Do not create any new instruction file for individual issues. Put everything in the reports named in A.12.

## A.1 Order of work

1. Audit (A.2).
2. Single data contract and route slices: issues 4, 5, 6, 7 (A.3, A.4).
3. Contact forms: issues 1, 2, 3 (A.5).
4. Images and placeholders: issues 8, 9 (A.6).
5. Testimonials placeholders (A.7).
6. SEO: issue 14 (A.8).
7. Accessibility and compatibility fixes with tests: issues 10, 11, 12, 13 (A.9).
8. Housekeeping: issues 15, 16, 17, 18 (A.10).
9. Reports and guides (A.12).

Commit after each numbered step.

## A.2 Audit first (read-only; write answers into `docs/revamp/ADDENDUM_REPORT.md`, section "Audit")

1. Which config keys and fields `SeoManager.tsx` reads, and which end up in its output (title, meta, JSON-LD). Save its current output for every route (A.8.1).
2. Every file that imports `config.json` or `home.json`, and whether by default import, named import or `import * as`.
3. Installed Vite and router versions, effective `json` settings, and whether the config is being turned into one `JSON.parse` string. Confirm by build whether the entry chunk contains the whole config.
4. **How the existing "Get Audit" form delivers to the owner's email**: service or endpoint, request shape, any key or variable it needs, where those settings live now, and the success and error responses. Also how the current `/portfolio` form delivers, if at all.
5. How `VITE_API_URL` is used anywhere on `/` and `/portfolio`.
6. Initial JavaScript size (raw and gzip) for `/`, `/portfolio`, `/real-estate`.
7. The full list of client routes, for the SEO and 404 work.
8. Which files differ between Stage 1 and Stage 2 changes in the worktree.

## A.3 Single contract and route slices (issues 4, 5, 6)

**Rule:** no application file may use a default import of the config or `import * as`. Every consumer imports named top-level keys only (for example `import { profile, site, links } from '@/data/config.json'`). Enforce with an ESLint `no-restricted-imports` rule (exceptions: validator and build scripts, tests).

1. **Move `home.json` into `config.json`** under `home`, verbatim, bump `_meta.schemaVersion` to 3, update schema, validator, selectors, fixtures and `docs/DATA_GUIDE.md`, then delete `home.json`. Do not rename or retype any existing key.
2. **Give each route only the data it uses**, from the same file. Pick by the audit and record the choice in `DECISIONS.md`:
   - **Option A (preferred):** named top-level imports; make sure the build really removes unused sections (for example set `json: { stringify: false }` if the audit shows whole-file stringification).
   - **Option B (if a consumer needs a few fields from a large array):** a small local Vite plugin that reads `config.json` at build time and in dev (with hot reload) and exposes **generated slice modules** such as `virtual:config/seo` or `virtual:config/project-dates`. A manifest (`config.slices.ts`) lists key paths only, never values. Generated output is git-ignored and never edited. This is still one source of truth.
3. Selectors, the data provider and test fixtures are organised per route. Keep route-level code splitting: the initial load of `/` has no portfolio data, no isometric code and no three.js; the initial load of `/portfolio` has no `home` data.
4. **SeoManager:** it reads only its slice (`profile`, `site`, `links` and whatever else the audit shows it truly needs). It stays on every route. Its pre-existing output must not change (A.8.1).
5. **Issue 6 (size):** after the split, rebuild and measure. The initial JavaScript for `/` must be at most about 180 KB gzipped. Print before and after numbers for `/` and `/portfolio`. If still over, report the biggest contributors and reduce them without changing behaviour.
6. **Bundle check** `scripts/check-bundles.mjs` (replaces the word-in-bundle grep in the brief): read `dist/index.html`, collect the entry and `modulepreload` chunks for `/` and for `/portfolio`; build sentinel strings from the config automatically (id and name of every project and experience item with `visibility.home === false`, plus isometric and three.js chunk names); assert none appear in the initial chunks for `/`, assert `/portfolio` initial chunks contain no `home.useCases` ids, assert the size budget. The rendered-DOM check stays: the words `wheelchair`, `biogas`, `Arduino`, `Raspberry`, `NFC`, `students`, `teach` must not appear in the visible text of `/` (rendered text with all collapsed sections opened).

## A.4 No hardcoded data, years, labels (issues 4 and 7)

1. Add `scripts/check-no-hardcoding.mjs` (run in `prebuild` and as `npm run check:hardcoding`). It collects data literals from `config.json`: every string value of length 20 or more; every value whose key matches `email|phone|whatsapp|url|href|link|github|linkedin|name|title|organization|company|label|endpoint|key`, length 4 or more; the person name and brand. It searches `src/**/*.{ts,tsx,css}` (excluding `src/data/` and tests) and fails on any match. Generic UI words go in `config.home.ui` or in `scripts/hardcode-allowlist.json` (one entry each, with a reason). List the allowlist in the report.
2. **Issue 4 (case study Year):** the Year cell must come from config only. Supply the selector with project dates through a slice (`virtual:config/project-dates` or equivalent named import) containing only `id` and `period`/date fields of projects, never the whole portfolio dataset. Keep the rule in brief Section 3.4: explicit `year` wins, else the last four-digit year from the first resolving project `period`, else the cell is omitted. After the fix, `rental-rate-monitoring`, `chat-sentiment-analytics`, `nigerian-language-sentiment`, `humanitarian-data-pipeline` and `site-audit-crawler` must show a Year (add a `period` to their projects in `config.json` where it is missing, using dates from `docs/source/projects.md`; if no source date exists, leave the cell omitted and list the case in the report).
3. **Issue 7:** the mobile action button label is "WhatsApp me", stored in `config.home.ui`. Update its test.

## A.5 Contact forms (issues 1, 2, 3)

Applies to the `/` form and the `/portfolio` form (keep the `/portfolio` form's look; change its fields and delivery as below). Do not change the Get Audit form's behaviour; reuse its delivery principle.

### A.5.1 Delivery (issues 1 and 2)
- One shared function `submitEnquiry()` used by both forms. It delivers the message **straight to the owner's email** using the same mechanism the Get Audit form already uses (A.2 item 4). No database, no `joule-dynamics-server`, no `VITE_API_URL`, no `localhost`.
- Everything the delivery needs (provider, endpoint, destination address, public form key, subject template, default country calling code, fallback text) lives in `config.site.contactForm`. If the mechanism needs a **private secret**, it cannot live in browser code: stop, explain in the report, and do not invent a backend.
- If `site.contactForm` is missing or incomplete, the form is replaced by a message with email and WhatsApp links built from `config.site`. The validator fails a production build when the settings are missing.
- The email the owner receives is human-readable: subject from the template (for example "New enquiry: {problem} ({page})"); body lists name, preferred method, the contact value(s) provided, the problem label and id, the case study title if any, the message, the source page and its URL, and the time.
- Show success only when the provider's documented success response arrives. Show a clear error on HTTP errors, `success: false` or a timeout (10 seconds), with email and WhatsApp fallback links. Disable the button while sending. Do not store personal data in localStorage or anywhere else. Keep the honeypot field.
- **Contract tests** (Vitest, mocked `fetch`): success; HTTP 4xx; HTTP 5xx; `success: false`; network failure; timeout. Assert the exact request shape against the provider's documented format (cite the doc in the test).
- **Owner live test** (listed in the report as an owner action): after a preview deploy, submit once from `/` and once from `/portfolio` and confirm both arrive in the inbox.

### A.5.2 Fields and behaviour (issue 3)
Field order: Name; **Best way to reach you**; the contact input(s) that follow; What do you want to fix (options from `home.solutions` plus "Something else"); Message (optional). All labels, options and error texts come from `config.home.ui`.

| "Best way to reach you" | Contact inputs shown | Rule to send |
|---|---|---|
| Email | Email only | Valid email required |
| WhatsApp | WhatsApp number only | Valid number required |
| Either | Both | At least one valid. A filled but invalid value blocks sending. Empty is fine if the other is valid |

- Hidden inputs are neither validated nor sent. Switching method hides the other field, keeps typed text in memory, clears its error and moves no focus. Announce the change with `aria-live="polite"`.
- Send only valid values and the chosen `contactPreference` (`email`, `whatsapp`, `either`).
- Inputs: email uses `type="email"`, `autocomplete="email"`; WhatsApp uses `type="tel"`, `inputmode="tel"`, `autocomplete="tel"`; both at least 16px; each error linked by `aria-describedby`.

### A.5.3 Validation (shared module, with test vectors)
**Email** (after trimming): at most 254 characters; one `@`; local part at most 64 characters, no spaces, no leading, trailing or consecutive dots; domain of dot-separated labels (letters, digits, hyphens, no leading or trailing hyphen) and a final label of at least 2 letters. Plus-addressing allowed.
- Valid: `john@site.com`, `john.doe+leads@mail.co.uk`, `  a@b.io  `.
- Invalid: `john@`, `john@site`, `john@@site.com`, `john doe@site.com`, `john@site..com`, `.john@site.com`, `john@-site.com`.

**WhatsApp** (remove spaces, dashes, dots and parentheses first): accept
- international with or without a leading `+`: 8 to 15 digits, first digit 1 to 9;
- `00` prefix, treated as `+`;
- national format with a trunk zero: `0` then 9 to 11 digits.

Normalise before sending: national numbers become `+{defaultCountryCallingCode}{digits without the 0}` (the default code comes from `config.site.contactForm`); international numbers get a `+`.
- Valid: `08012345678`, `+2348012345678`, `2348012345678`, `002348012345678`, `+1 (415) 555-2671`, `415 555 2671`.
- Invalid: `12345`, `+0123456789`, `0801234`, `+234 801 234`, `abc`, `++2348012345678`, `0801234567890123`, empty when required.

No heavy phone-number library (bundle budget). Both forms share this module and its tests.

## A.6 Images and placeholders (issues 8 and 9)

1. **Asset manifest.** A small build-time step (in the same plugin as the slices, or a script) lists which files actually exist under `public/images/` and exposes the list as a generated module. It is derived, git-ignored, never edited.
2. **Portrait (issue 9).** The component uses `config.profile.photo` only if the manifest says the file exists; otherwise it shows the `JI` monogram **without requesting the missing file**. When the owner drops `public/images/john.webp` in place and rebuilds (or restarts dev), the photo appears with no code or config change. Keep an `onError` fallback as a safety net. Test both states by injecting the manifest.
3. **Case study screenshots (issue 8).** In config, `useCases[].demo` for screenshots is `{ kind: "screenshot", image: "case-studies/<name>", alt, caption }` (base name, no extension). Widths come from `config.site.images.caseStudyWidths` (for example `[640, 1280]`). The component builds `srcSet` and `sizes` from the manifest-confirmed files `public/images/case-studies/<name>-<width>.webp`, uses the largest as `src`, keeps explicit width and height and lazy loading. If no file exists, it shows the typographic placeholder card (no broken image, no request).
4. Add `scripts/make-case-image.mjs` (`npm run images:make -- <input-file> <name>`) using `sharp` (devDependency): creates the width variants as WebP with sensible quality, prints the sizes, and prints the `demo` JSON snippet to paste into `config.json`. It never edits the config itself.
5. **Guide** `docs/CASE_STUDY_IMAGES.md`, written after all fixes are done, covering: which screenshots to capture (Nexus console, SentimentScope UI, real-estate dashboard, and any other case study), recommended capture width and aspect ratio, hiding or blurring real client data, names, emails and prices before capturing, file naming, where files go, how to run the script, how to paste the config snippet, how to write alt text, how to confirm the image shows (placeholder disappears), and target file sizes.

## A.7 Testimonials (placeholders with a guard)

- Add three clearly fake testimonials to `socialProof.testimonials` for layout review: different lengths, one linked through `relatedUseCaseIds` to a delivered case study, one without `sourceUrl`. Names must read as obvious placeholders ("Sample Client"). Each has `"_placeholder": true` and `consent: true`.
- **Production guard:** the validator fails the build when any item with `"_placeholder": true` exists and the environment is production (`VERCEL_ENV === "production"`), with the message "Remove placeholder testimonials from config.json". Also run it with `npm run validate:data -- --strict`.
- The owner replaces them with real testimonials during review.

## A.8 SEO (issue 14): protect what ranks, improve what can be improved

The existing titles, descriptions and structured data that rank today must not change unless the owner changes them in `config.json`. Everything else listed here is approved **additive** work. All SEO text and values come from `config.json` (new key `seo`, per route), never from components.

### A.8.1 Preserve
Before any change, capture for `/`, `/portfolio`, `/live-systems`, `/real-estate`: the head markup and every JSON-LD block, after hydration, into `docs/revamp/seo-snapshots/before/`. After the work, a test checks that every pre-existing tag and JSON-LD property is still present with the same value (a superset is allowed, a change or a loss is a failure).

### A.8.2 Prerender (the main improvement)
The built `index.html` has an empty root; text appears only after JavaScript. Fix it:
- At build time, statically render these routes to real HTML files: `/`, `/portfolio`, and each case study page (A.8.3). Other routes stay client-rendered.
- It must work inside `npm run build` on Vercel **without a headless browser**. Prefer a Node server-render entry with the existing router. Choose the tool from the audit and justify it in `DECISIONS.md`.
- Components must be safe to render on the server (no `window` or `document` during render; browser-only parts such as the isometric figure and observers mount after load and render a stable placeholder on the server). Theme: render deterministically and apply the saved theme in a tiny inline script before paint; no hydration errors.
- The client hydrates where markup matches, and re-renders without errors where it cannot. Zero hydration warnings in the console.
- One shared function `buildHead(route, config)` produces the head for both the build and the runtime `SeoManager`, so they cannot drift.

### A.8.3 Case study pages as real URLs
Each published use case gets `/case-studies/<id>`, prerendered, with its own title, description, canonical, Open Graph tags and breadcrumb data. These are the niche, long-tail pages.
- Case cards are real `<a href="/case-studies/<id>">` links. A normal click opens the existing dialog and updates the URL with `history.pushState`; direct visits, crawlers, new tabs and shared links get the standalone page (same detail component rendered as a page with header, back link, related case studies and the contact call to action). Back and Escape close the dialog and restore the URL and scroll position. The old `#case-<id>` hash redirects to the path with `replaceState`.
- Titles and descriptions: `useCases[].seo.title` and `.description` if set, otherwise derived from `title` and `plainSummary` (title at most about 60 characters, description about 150 to 160).
- **Quality gate:** a case page is indexable and in the sitemap only if its own text (challenge, how this works, before, after, you get) reaches `config.seo.caseStudyMinWords` (default 200). Thinner pages render with `noindex, follow` and stay out of the sitemap. The report lists which pages fall below the gate.

### A.8.4 Structured data (generated from config)
`Person` (name, `sameAs` from GitHub, LinkedIn and Hugging Face links, job title "Applied AI Engineer") and `ProfessionalService` for Joule Dynamics on `/`; `WebSite`; `BreadcrumbList` on case pages; `Person` on `/portfolio`. Merge with, never replace, what exists today. Skip FAQ markup (it no longer produces rich results for most sites).

### A.8.5 Crawl and sharing hygiene
- `sitemap.xml` generated at build from the route list and case pages that pass the quality gate, with `lastmod`; `robots.txt` references it and does not expose the fixtures route.
- Self-referencing absolute canonical on every page; one `title` and one `meta description` per page; `lang="en"`.
- Open Graph and Twitter tags per route with an **absolute** image URL. Generate a 1200x630 PNG per route at build with `sharp` from an SVG template (brand colours, text from config, no stock imagery), under 300 KB so WhatsApp and LinkedIn previews load.
- Real 404s: after listing every client route (A.2 item 7), restrict Vercel's catch-all rewrite to the app's real routes and serve a branded `404.html` with a 404 status for everything else. Test every real route and a made-up one against the preview build. If the route list cannot be proven complete, skip this item and say so.
- Headings, `alt` text, real `<a>` links, `rel="noopener"` on external links, and the performance budgets in the brief remain required.
- You may edit `<head>`, `index.html`, `sitemap.xml`, `robots.txt` and `vercel.json` for this section only.

### A.8.6 SEO tests (`npm run test:seo`, reading the built files, no browser needed)
For each prerendered route in `dist/`: the raw HTML (JavaScript off) contains exactly one `h1`, the section text, one title and one description, a self-referencing absolute canonical, Open Graph and Twitter tags with absolute image URLs, valid JSON-LD that parses, no `noindex` (except pages under the quality gate), and at least 300 words of text on `/` and `/portfolio`. The sitemap lists every indexable route and nothing else. Plus the preservation check in A.8.1.

### A.8.7 Owner checklist after deploy (put in the report; the agent cannot do these)
Check the live pages with Search Console's URL Inspection and request indexing; submit `sitemap.xml`; test link previews in the Facebook Sharing Debugger and LinkedIn Post Inspector and by pasting links into WhatsApp.

## A.9 Accessibility, compatibility and tests (issues 10 to 13)

10. **IntersectionObserver fallback.** Check support in `HomeSignal.tsx`, `HomeContact.tsx` and anywhere else it is used. Without it: hide the signal line, keep the mobile action bar visible (hide it only while the contact section is on screen when the observer exists), reveal content immediately.
11. **Mobile menu focus.** After choosing a section link, close the menu and move focus to that section's heading (make headings focusable with `tabindex="-1"`). After a link to another route, focus the new page's `h1` on load. Escape returns focus to the menu button. Tab and Shift+Tab stay inside the open menu.
12. **CTA-to-form tests (Vitest, jsdom).** Render the real page. Click a hero chip, a solution card button and a case study "Discuss" button; after each, assert the contact form shows the right option selected, the case study title is in the message where applicable, and the submitted payload carries the right `problem` and `useCaseId`.
13. **Accessibility tests (Vitest, jsdom).** Mobile menu focus trap and focus return (Escape, Tab cycling, link selection); active-section indicator with a mocked `IntersectionObserver`; action bar show and hide with a mocked observer; the no-observer fallbacks in item 10; case dialog focus restore (already present).

## A.10 Housekeeping (issues 15 to 18)

15. **`RECON.md`:** add a banner at the top: "Historical: Stage 1 reconnaissance. See docs/revamp/STAGE2_REPORT.md and ADDENDUM_REPORT.md for current status." Change nothing else in the file.
16. **Lint:** in a separate commit, fix the 38 errors and 5 warnings in pre-existing files without changing behaviour. Where a rule cannot be satisfied safely, add a targeted `eslint-disable-next-line` with a reason. Target: zero errors and zero warnings. Then re-run the tests and the 60 isometric comparisons to prove nothing moved. Add `npm run verify` (lint, typecheck, `validate:data`, `check:hardcoding`, `test`, `test:seo`, build, `check:bundles`) and run it at the end.
17. **`/real-estate` bundle (about 893 KB gzipped):** capture before screenshots first (viewports 360x800, 390x844, 768x1024, 1024x768, 1440x900, light and dark; mock network responses so the page is stable). Analyse with `rollup-plugin-visualizer` (devDependency). Reduce initial JavaScript by lazy-loading heavy libraries, charts, maps and modals; manual vendor chunks; removing unused dependencies; image formats. Behaviour and appearance must not change: after screenshots compared with `maxDiffPixelRatio: 0.001` and `threshold: 0.1`. Target: initial JavaScript at most 400 KB gzipped; if that is unreachable without changing behaviour, name the blocking dependencies. Report before and after.
18. **Git:** organise the worktree into separate commits: Stage 1 portfolio and CV changes, Stage 2 homepage, and each numbered step of this addendum. Stage only intended files; no generated slices, no `docs/source/`, no secrets. Do not push. End with a clean `git status` and show the commit list.

## A.11 Leave as is
The 14 flagged legacy items (stay hidden while flagged; list them, plus the two project URLs including the wheelchair repository that returned 404, in the report for the owner), missing screenshots and portrait (placeholders), and the manual design review the owner will do after all fixes.

## A.12 Reports and guides
- `docs/revamp/ADDENDUM_REPORT.md` with the headings: Audit; Per-issue results (1 to 18, each with evidence); Commands run and outputs; Decisions; Owner actions (live form test, Search Console steps, flagged items, dead links, placeholder testimonials); Known issues.
- `docs/CASE_STUDY_IMAGES.md` (A.6.5).
- `docs/DATA_GUIDE.md` updated for `home`, `site.contactForm`, `site.images`, `seo`, testimonials placeholders, and the manifest.

## A.13 Acceptance checklist (evidence in `ADDENDUM_REPORT.md`)

**Contract and bundles**
- [ ] `home.json` deleted; `config.home` equals its former content; no default or namespace config imports (lint rule on, passing).
- [ ] `npm run check:hardcoding` passes; allowlist listed.
- [ ] `npm run check:bundles` passes; sizes before and after for `/` and `/portfolio`; `/` at most about 180 KB gzipped.
- [ ] `wheelchair`, `biogas`, `Arduino`, `Raspberry`, `NFC`, `students`, `teach` absent from the visible text of `/`.
- [ ] The five listed case studies show a Year; no use case shows an empty Year cell.
- [ ] Mobile action button reads "WhatsApp me", from config.

**Forms**
- [ ] No reference to `localhost`, `VITE_API_URL` or `joule-dynamics-server` in `src/` or in `dist/`.
- [ ] All settings come from `config.site.contactForm`; missing settings show the email/WhatsApp fallback and fail a production build.
- [ ] Validation test vectors in A.5.3 pass for email and WhatsApp.
- [ ] The three method options show and require the right inputs; hidden inputs are not validated or sent.
- [ ] Contract tests for success, 4xx, 5xx, `success: false`, network failure and timeout pass.
- [ ] Both forms use the shared function; the Get Audit form is unchanged.

**Images and testimonials**
- [ ] With no portrait file, no request for `/images/john.webp` is made; with it, the photo shows.
- [ ] Case study images use `srcSet` and `sizes`; the placeholder shows when files are missing; `npm run images:make` works on a sample image.
- [ ] Placeholder testimonials render; a production-mode validation fails while they exist.

**SEO**
- [ ] A.8.1 preservation test passes; `npm run test:seo` passes for every prerendered route.
- [ ] Raw HTML of `/` and `/portfolio` contains the visible text, head tags and JSON-LD without running JavaScript.
- [ ] Case study pages exist at `/case-studies/<id>`; cards are real links; dialog and direct-visit behaviours both work; the quality gate result is listed.
- [ ] Sitemap, robots, canonical, Open Graph images and (if kept) 404 behaviour verified against a preview build.
- [ ] No hydration warnings; `/portfolio` isometric comparisons still pass.

**Accessibility and tests**
- [ ] Items 10 to 13 implemented and the new tests pass.

**Housekeeping**
- [ ] `RECON.md` banner added.
- [ ] Lint at zero errors and warnings; `npm run verify` passes.
- [ ] `/real-estate` before and after screenshots match; initial JavaScript at most 400 KB gzipped or the blocker is named.
- [ ] Commits organised as in A.10; `git status` clean; nothing pushed.
- [ ] Reports and guides in A.12 written.

Stop after the report.
