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
