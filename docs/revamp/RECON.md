# Stage 1 Reconnaissance

## Scope and baseline

- Stage: `/portfolio` only. Stage 2 has not started.
- Branch: `revamp/stage-1-portfolio`.
- Baseline snapshot: `baseline/config.baseline.json` and `baseline/config.keys.txt` (156 key paths).
- The worktree already contained a user change to `.gitignore` adding `docs/`. It remains untouched and is not part of the baseline commit.
- The source of truth for verified career and project facts is `docs/source/Experiences.md` and `docs/source/projects.md`, as required by the brief.

## Application and deployment

- React 19, TypeScript, Vite, Tailwind CSS v4 and React Router. Page content is local JSON/config plus React components; there is no CMS or database-backed portfolio content.
- `src/App.tsx` uses `BrowserRouter`. Current routes are `/`, `/real-estate`, `/live-systems`, `/portfolio`, `/wheelchair-demo`, `/wheelchair` (redirect), `/audit` (redirect to `/#contact`) and a not-found route.
- Vercel rewrites paths to `/index.html` in `vercel.json`.
- `src/data/publicRoutes.json`, `src/components/seo/SeoManager.tsx` and `scripts/generate-sitemap.mjs` manage route metadata and sitemap generation. SEO and deployment files are frozen by the brief and are out of scope.
- Routes are statically imported in `App.tsx`; there is no route-level lazy loading. The baseline build's main JavaScript bundle is about 4,447.64 kB minified / 1,272.38 kB gzip.
- `ThemeProvider` persists the selected theme in local storage. `App.tsx` already sets the app-wide default to dark; light mode remains available.

## Portfolio content and rendering

- `src/data/config.json` currently contains 10 projects: 4 `Agentic RAG`, 2 `Model Training & Fine-Tuning`, 3 `Data & Web Intelligence`, and 1 `Embedded & Robotics`.
- `PortfolioPage.tsx` splits projects using `isFeatured` and sorts both lists by `rank`; it derives category tabs and filtered counts from project data. Four projects are featured and the remaining six render in `WorkshopFloorFigure`.
- `PortfolioIsoFigure.tsx` draws four fixed category towers. Its projects and floors are data-derived, but it forces a one-floor minimum for an empty category and has no maximum/compression rule. Current fixed geometry is 26 px per floor plus a 5 px gap.
- `WorkshopFloorFigure.tsx` is an inline SVG/React renderer, not a 3D-library scene. It hides when the filtered project list is empty, uses project `chassisTiers` when present, and otherwise creates generic tiers. `workshopMotif` is not currently consumed; `shortName`/`bladeCode` affect its label.
- Existing project-detail cards and modal render copy from project records. No separate project CMS or page-specific content file exists.
- The existing work history is a flat four-entry list. Education and certifications are read from the same config. The config has no `awards`, `community`, `languages`, `skillsEvidence`, `memberships` or `experienceGroups` arrays; testimonials are empty.
- `public/images/` does not exist. `public/screenshots/` contains only real-estate screenshots. The CV PDF and DOCX are in `public/cv/`.
- The existing portfolio contact section has direct contact/CV actions but no form or submit handler. The homepage's `AuditPortal` form posts to `${VITE_API_URL ?? "http://localhost:8000"}/api/audit/analyze`; a separate `ContactModal` posts to Web3Forms. Neither is mounted as the portfolio contact form.

## Interaction, accessibility and mobile risks

- `App.tsx` has a global hash-scroll effect; `PortfolioPage.tsx` has a second hash-scroll effect with a 72 px offset. They can race on portfolio deep links, including navigation from another route.
- Project category selection, search, project modal, tower keyboard interaction and project-stack interaction are implemented in React. The four tower categories are intentionally fixed; unknown categories can remain in cards/tabs but must not break the figure.
- The growing project count needs empty-category handling and floor compression. The floor figure must not be enlarged or shifted to fit six projects.
- The brief's reported contact form on `/portfolio` is not present in the current page; do not invent a replacement form or change the homepage's form payload during Stage 1. Preserve the existing direct contact actions and record this discrepancy.
- No browser, screenshot or Lighthouse validation is permitted. The owner will review the rendered page.

## Existing case-study modal reference

`src/components/ui/CaseStudyModal.tsx` accepts one case study or an array and renders challenge, solution, before/after and results sections. It includes a Pulse-specific title for arrays. No current `RealEstatePage.tsx` usage was found, so the brief's statement that this is an existing modal on `/real-estate` does not match the mounted route. Stage 1 does not modify or reuse it.

## External URL check

Checked the 23 unique HTTP(S) URLs found in `config.json` with GET requests (redirects followed). Most returned 200. Microsoft credential URLs returned 200 on GET despite HEAD returning 404; LinkedIn returned 999 to the automated GET (not evidence of a dead profile). Follow-up items:

- `https://sentimentscope.demo` did not resolve; it is in legacy lab data, not the current SentimentScope project card.
- The configured Homa Hugging Face URL returned 401; the verified source's `https://github.com/fallback-ai/homa` returned 200.
- `https://github.com/JohnJodinho/smart-assistive-wheelchair` returned 404. Keep the case study, but do not expose this unverified repository link in the revised portfolio until confirmed.

## Baseline verification

- `npm run build`: passed.
- `npm run lint`: failed before Stage 1 on existing lint violations, including unused variables in `check_db.ts` and React hook lint violations in `LiveSystemsNav.tsx`.
- No `test` script or existing unit/component test suite is configured.
- The build command is `tsc -b && vite build`; the available type/build check is therefore the normal production build.
- `npm run prebuild` currently only generates the sitemap. The Stage 1 data validator and test command do not exist yet.

## Do-not-break map

| Area | Files | Guardrail |
|---|---|---|
| Routes and theme | `src/App.tsx`, `src/components/theme-provider.tsx` | Preserve all routes, redirects and dark default. |
| SEO/deployment | `src/data/publicRoutes.json`, `src/components/seo/SeoManager.tsx`, `scripts/generate-sitemap.mjs`, `public/robots.txt`, `public/sitemap.xml`, `vercel.json` | Read-only for this stage. |
| Shared content and types | `src/data/config.json`, `src/types/data.d.ts` | Preserve every existing key and its type; only add fields/items. |
| Portfolio page and visualizations | `src/pages/PortfolioPage.tsx`, `src/components/portfolio/PortfolioIsoFigure.tsx`, `src/components/portfolio/WorkshopFloorFigure.tsx`, `src/components/portfolio/ProjectCard.tsx`, `src/components/portfolio/ProjectDetailModal.tsx` | Keep layout, isometric look and interactions; derive new content from selectors. |
| Portfolio navigation/contact | `src/components/portfolio/PortfolioNav.tsx`, `src/components/portfolio/PortfolioFooter.tsx` | Keep the current header nav labels/order and contact actions; add only the specified business cross-link. |
| Other public routes | `src/pages/RealEstatePage.tsx`, `src/pages/LiveSystems.tsx`, `src/pages/WheelchairDemoPage.tsx` | Do not redesign or change route behavior. |
| Source evidence | `docs/source/Experiences.md`, `docs/source/projects.md` | Use for facts; preserve anonymity and claim limits. |

## Recon conflicts to resolve in `DECISIONS.md`

1. The described portfolio contact form is absent. Preserve the existing contact section/actions; do not add a different form or modify the homepage handler.
2. The case-study modal exists as a component but is not mounted by `/real-estate`; do not change it during Stage 1.
3. `home.json` is Stage 2-only, while the general validator checklist asks to validate it. Make that validator check conditional until Stage 2 adds the file.
4. The user requested no automated browser/screenshot checks; the updated brief agrees. Use normal data, unit, component, lint and build checks only.
