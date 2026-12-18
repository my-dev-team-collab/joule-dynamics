# Stage 1 Decisions

## Recon conflicts and scope

1. **Portfolio contact form:** The current `/portfolio` contact section has direct links and CV actions, not a form. Keep that section and its current actions; do not add a new form or change the homepage audit endpoint/payload.
2. **Existing case-study modal:** `CaseStudyModal` exists but is not mounted by `/real-estate`. Leave it and that route unchanged.
3. **Stage 2 data:** `home.json` is explicitly Stage 2-only, although the shared validator checklist mentions it. The Stage 1 validator will validate it only if the file exists.
4. **Homepage metric flags:** The brief requires unsupported `solutions[].roiMetrics` to be flagged and never rendered on `/` or `/portfolio`, while Stage 1 otherwise leaves `/` unchanged. Apply only the minimal visibility filter to those flagged metric rows; do not change homepage layout or copy.
5. **Unavailable links:** The Homa Hugging Face URL requires authorization, and the wheelchair GitHub URL currently returns 404. Use the verified Homa repository URL. Preserve the wheelchair's legacy URL value additively, flag it for confirmation, and suppress that link in the revised portfolio until it is verified. Do not modify `/wheelchair-demo`.
6. **Testing environment:** React Testing Library requires a DOM implementation for Vitest. Add `jsdom` as a development dependency alongside the allowed Vitest and Testing Library dependencies; it is test-only and does not enter the production bundle.
7. **No visual automation:** Do not add or run browser automation, screenshots, visual-regression checks or Lighthouse, per the owner's updated testing policy.

## Implementation boundaries

- Preserve all existing config keys and their types. Add new items and optional fields only.
- Do not edit SEO, sitemap/robots, deployment rewrites, `/real-estate`, `/live-systems`, or `/wheelchair-demo`.
- Keep the four isometric categories fixed. Unknown project categories remain eligible in the project list but do not add a tower.
- Do not create a portrait asset. Use the configured photo path only with a monogram fallback when the file is absent.

## Stage 2 decisions

1. **Unavailable homepage artifacts:** The repository contains a real-estate dashboard capture but no Nexus console or SentimentScope UI capture. Use the real dashboard image where relevant and typographic artifact panels elsewhere; do not fabricate screenshots or use stock/AI imagery.
2. **No portrait asset:** `public/images/john.webp` is absent. Keep the approved image path and use the required monogram fallback; do not create or substitute a portrait.
3. **Homepage contact API contract:** The brief requires the homepage to submit solution IDs plus `source: "home"`, `useCaseId`, and contact preference to `/api/audit/analyze`. The repository contains no backend schema, and the existing portfolio validator still uses a legacy problem enum. Implement the brief's distinct homepage payload without changing the portfolio form; owner confirmation of backend compatibility remains required.
4. **Future case studies:** The current 16-case seed is validated as a minimum, not a fixed maximum, so adding eligible homepage use cases in JSON does not require changing the validator or components.

## Addendum A revamp decisions (18 Dec 2026)

1. **Data slices (A.3):** Option B, named per-route slices from `virtual:config/*`, implemented before this pass and kept. No default or namespace config import remains in `src/`; the ESLint `no-restricted-imports` rule now enforces it. One exception: the portfolio slice strips `relatedUseCaseIds` from testimonials, because `/portfolio` never uses that field and the bundle check forbids home use-case IDs in portfolio chunks.
2. **Prerender tool (A.8):** `scripts/prerender.mjs` renders pages in Node with `renderToString` (no headless browser), matching the existing SSR entry. `main.tsx` hydrates with `hydrateRoot` when the root already has children. Vite puts the entry script and stylesheet links inside `<head>`, so the prerender script preserves those asset tags when replacing the head; replacing the whole head without them silently produced unhydrated pages.
3. **Case-page quality gate (A.8):** All 16 case pages are 65–82 words of body text, below the 200-word gate in `config.seo.caseStudyMinWords`, so all 16 render `noindex, follow` and stay out of the sitemap. The gate is kept, not lowered; expanding case copy is an owner content task, not a build change.
4. **SEO head (A.8):** One shared `src/lib/build-head.ts` drives runtime (`SeoManager`) and prerender head output. Intentional changes from the old output: OG/Twitter images are per-route PNGs under `/og/` instead of the shared SVG, and the Person `jobTitle` is `Applied AI Engineer` instead of `profile.role` (`AI Engineer`). The Hugging Face URL stays a literal in `build-head.ts` (Person `sameAs` only) and is allowlisted.
5. **404 (A.8.5):** The old catch-all rewrite to `/index.html` meant unknown routes served the SPA. `vercel.json` now rewrites the five known client-only routes to `/index.html` and everything else to a branded static `public/404.html`. Prerendered files (`/`, `/portfolio`, `/case-studies/*`) are served from the filesystem before rewrites apply. A rewritten 404 still returns HTTP 200; a true 404 status would need edge middleware, which is out of scope.
6. **Images (A.6):** The asset manifest (`virtual:config/asset-manifest`) is the single source for whether a portrait or screenshot file exists; components never request a file the manifest does not list.
7. **Lint (A.10 item 16):** Lint fixes were done in a parallel pass and committed separately; this pass did not re-do them.
8. **Real-estate bundle (A.10 item 17):** Done in a parallel pass; heavy libraries are lazy-loaded. No screenshot comparison was possible (no browser automation in this environment).
