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
