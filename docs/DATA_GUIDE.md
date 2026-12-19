# Joule Dynamics data guide

The public portfolio data lives in [`src/data/config.json`](../src/data/config.json). The portfolio page reads it through [`src/data/selectors.ts`](../src/data/selectors.ts); keep content in the data file rather than copying it into components. Verified career and project facts belong to [`docs/source/Experiences.md`](source/Experiences.md) and [`docs/source/projects.md`](source/projects.md), which take precedence over older config copy.

Run `npm run validate:data` after editing data and `npm run test:data` before handing off changes. `npm run build` runs the validator before generating the sitemap and building the app.

## Client-facing homepage (`/`)

Homepage content is maintained at `config.home` in [`src/data/config.json`](../src/data/config.json) and validated by [`src/data/home.schema.ts`](../src/data/home.schema.ts). Keep copy and list items in the `home` object; components should render the data rather than define additional content. The homepage selectors in [`src/data/home-selectors.ts`](../src/data/home-selectors.ts) apply publication flags, ordering, section availability, and filters.

For list entries, `published: false`, `hidden: true`, `needsConfirmation: true`, or `visibility: { "home": false }` prevents an item from appearing. Use `order` to reorder solutions, cases, and FAQ entries. IDs are stable references; when updating a case or a project, keep IDs and update references rather than duplicating content.

### `solutions[]`

Each solution needs a unique `id`, `order`, `visitorSays`, `title`, `plainSummary`, `examples[]`, and `cta.label`. The hero problem chips and solution cards are derived from this array; case-study filters derive from the solution IDs referenced by eligible cases.

```json
{
  "id": "price-tracking",
  "order": 1,
  "published": true,
  "visitorSays": "Competitors change prices before I notice.",
  "title": "Price and rate tracking",
  "plainSummary": "Collect public prices on a schedule and flag changes.",
  "examples": ["Keep a history of price changes."],
  "cta": { "label": "See related case studies" }
}
```

### `useCases[]`

Each case needs a unique `id`, `order`, `status`, `origin`, buyer `niche`, `industry`, `solutionIds[]`, title and explanatory copy, `youGet[]`, `demo`, `techForYourTeam`, and a CTA. `built` and `pilot` cases must reference existing `config.json` project IDs in `proofProjectIds[]`. `on-request` cases are proposals: do not add `evidence`, proof IDs, testimonials, figures, results, or past-tense delivery claims. Add metric evidence only as `{ "text", "basis", "source" }`, using `measured`, `documented`, `design`, or `simulated`.

```json
{
  "id": "example-case",
  "published": true,
  "order": 17,
  "status": "built",
  "origin": "own-product",
  "niche": "A specific buyer",
  "industry": "Industry",
  "solutionIds": ["price-tracking"],
  "title": "A clear case-study title",
  "plainSummary": "A concise, accurate summary.",
  "challenge": "The buyer's problem.",
  "howThisWorks": "What the system does.",
  "before": "The previous workflow.",
  "after": "What changes.",
  "youGet": ["A concrete deliverable"],
  "evidence": [{ "text": "A verified result.", "basis": "documented", "source": "Project notes" }],
  "proofProjectIds": ["existing-config-project-id"],
  "testimonialIds": [],
  "demo": { "kind": "none", "url": "", "label": "" },
  "techForYourTeam": { "stack": [], "note": "" },
  "cta": { "label": "Discuss this for my business" }
}
```

The case title block always shows status and buyer; evidence and year appear only when present. Set `year` if the project period cannot supply one. For `built` and `pilot`, year can otherwise be derived from the last year in the first linked project's `period`. On-request cases omit the year. Five cases have no source date at all (`rental-rate-monitoring`, `chat-sentiment-analytics`, `nigerian-language-sentiment`, `humanitarian-data-pipeline`, `site-audit-crawler`); their Year cell is omitted and no date is invented.

Set `featured: true` on five or six cases (the validator enforces the range). First load with no filter shows only the featured cards, with a "Show all work" button revealing the rest; once a filter is active, every matching card shows.

### Case-study demo images

A case `demo` is either `{ "kind": "none", "url": "", "label": "" }` or the
screenshot shape `{ "kind": "screenshot", "image": "case-studies/<name>", "url": "", "label": "", "alt": "", "caption": "" }`. `image` is the path under `public/images/` without the width suffix or extension. Width variants are generated with `npm run images:make -- <input-file> <name>` (see [`docs/CASE_STUDY_IMAGES.md`](CASE_STUDY_IMAGES.md)). The component renders the image only when the build-time asset manifest (`virtual:config/asset-manifest`) lists the width-variant files; otherwise it renders a typographic placeholder and requests nothing. Screenshots are always shown whole, never cropped: the image keeps its natural ratio with `object-fit: contain`. Tapping a screenshot opens a full-screen lightbox (Escape or the close button dismisses it) with prev/next through the gallery.

### Case-study pages

Each eligible case has a standalone URL `/case-studies/<id>`, prerendered at build time by `scripts/prerender.mjs`. The case card on `/` is a real link to that URL; clicking it opens the existing dialog over the home page, while a direct visit or shared link renders the standalone page. Old `#case-<id>` hashes redirect to the path. Case pages are `noindex, follow` and excluded from the sitemap unless their body text passes the 200-word gate in `config.seo.caseStudyMinWords` (see SEO below).

### Testimonials, sections, and other homepage arrays

- `testimonials[]` requires unique `id`, `consent`, `quote` (400 characters maximum), and `role`. Only consented, eligible entries render. Add optional `name`, `company`, `source`, `sourceUrl`, `rating`, and `relatedUseCaseIds[]` only when verified and approved. An empty eligible list removes the section and navigation item.
- `nav.items[]` uses `label` and `target`; `sections{}` stores section IDs, labels, headings, and introductions. Keep targets aligned with section IDs. Empty content sections automatically drop from navigation.
- `hero.trustItems[]` uses `label` and optional ISO `expires`. Expired credentials are not shown.
- `howItWorks.steps[]` entries use `n`, `title`, `body`, `youProvide`, and `youGet`; `engagement[]` uses `id`, `title`, and `body`.
- `about.story[]`, `about.credentials[]`, and `about.languages[]` hold the profile story, verified credentials, and language levels. `about.photo.src` points to the photo; the component renders the photo only when the build-time asset manifest lists the file, and otherwise shows the `JI` monogram immediately without requesting a missing file.
- `faq[]` entries use unique `id`, `order`, `q`, and `a`; only eligible entries render.
- `contact.channels[]` uses `id`, `label`, and `href`; `contact.form` stores its field list, labels, success/error copy, and trust/privacy lines. Do not change the homepage source or payload contract without checking the API.
- `footer.links[]` uses `id`, `label`, and `href`; `ui` contains accessible labels and shared interface copy.

Validate changes with `npm run validate:data`; run `npm run test:data` for selectors and component behavior. Do not add a route or separate sitemap entry when adding homepage data.

## Profile and site details

`profile` holds the person's name, visible title, plain-language summary, experience line, and availability. `site` holds the public contact destinations and CV download paths used by the revised portfolio header, contact block, and footer. Edit the existing values rather than adding profile or contact copy to a component. The legacy `profile.role` and CV fields remain for older consumers.

### `site.contactForm`

Both forms (`/` and `/portfolio`) send through the shared `submitEnquiry()` in `src/lib/submit-enquiry.ts` and take their settings from `site.contactForm`: `endpoint` (`https://api.web3forms.com/submit`), `accessKey` (empty in the repo; set in Vercel as `VITE_WEB3FORMS_ACCESS_KEY` for Preview/Production), `destinationEmail`, `subjectPrefix`, `successMessage`, `errorMessage`, and `timeoutMs`. Never put a real access key in `config.json` or git. `ContactModal.tsx` (used by `ServiceTierSection`, not by `/` or `/portfolio`) still reads `VITE_WEB3FORMS_ACCESS_KEY` directly.

### `site.images`

`site.images.caseStudyWidths` lists the pixel widths generated for case-study screenshots (currently `[640, 1280]`). The build-time asset manifest (`virtual:config/asset-manifest`, exposed by `assetManifestPlugin()` in `vite.config.ts`) lists every file under `public/images/` so components render an image only when its files exist.

### `seo`

`config.seo` holds `siteName`, `siteUrl`, `caseStudyMinWords` (200), and `routes` — the per-route title, description, and `indexable` flag, copied from `src/data/publicRoutes.json`. `src/lib/build-head.ts` is the single shared head builder used by the prerender script and by `SeoManager.tsx`; do not add per-route head logic elsewhere. The Person entity uses job title `Applied AI Engineer`. Open Graph images are per-route PNGs generated at build time into `public/og/` by `scripts/generate-og-images.mjs` (gitignored; regenerate with `npm run generate:og-images`).

## Publishing, hiding, and ordering

Portfolio items are eligible unless `published` is `false`, `hidden` or `needsConfirmation` is `true`, or `visibility.portfolio` is `false`. For home-only data, use `visibility.home`. Items needing verification stay in the file with a `needsConfirmation` flag; they are not rendered where the relevant renderer checks that flag.

Use `rank` to order projects, `order` to order arrays that support it, and `experienceGroups[].order` for experience sections. Projects sort by rank. Experience entries sort by current status, end date, then start date. `groupedSkills[]` follows its array order. Do not remove legacy keys or rename stable IDs; other routes may still read them.

## Portfolio arrays

### `projects[]`

Required: `id`, `rank`, `title`, `subtitle`, `category`, `status`, `highlightMetric`, `githubUrl`, `techStack`, `challenge`, `solutionLabel`, `solution`, `beforeAfter.before`, `beforeAfter.after`, `resultsLabel`, and `results`.

```json
{
  "id": "sample-project",
  "rank": 15,
  "title": "Project title",
  "subtitle": "A concise, accurate summary.",
  "category": "Agentic RAG",
  "status": "In Development",
  "highlightMetric": "A documented result",
  "githubUrl": "",
  "techStack": ["Python", "FastAPI"],
  "challenge": "The concrete problem this project addresses.",
  "solutionLabel": "How it works",
  "solution": "What was built and how it works.",
  "beforeAfter": { "before": "Previous workflow.", "after": "What changed." },
  "resultsLabel": "Evidence",
  "results": ["One source-supported result."],
  "resultsDetailed": [
    { "text": "One source-supported result.", "basis": "documented", "source": "Project README" }
  ],
  "published": true,
  "visibility": { "portfolio": true, "home": true }
}
```

Keep `results` identical to `resultsDetailed[].text`. Each numeric performance or scale claim needs an allowed basis (`measured`, `documented`, `design`, or `simulated`) and source. `rank` controls display order; `isFeatured` controls which project grid receives the item. Unknown categories remain in the project list but do not add a figure tower. `workshopMotif`, `bladeCode`, `shortName`, and `chassisTiers` are optional visual hints; unknown or absent hints use the generic visual.

### `experience[]`

Required: `id`, `role`, `organization`, `location`, `timeline`, and `achievements`. Use `group` to connect an entry to an `experienceGroups[].id`. Prefer `achievementDetails[]` when an individual bullet needs its own `hidden` or `needsConfirmation` flag. Keep `myScope`, `stack`, `metrics`, and related project IDs fact-based.

```json
{
  "id": "sample-role",
  "role": "Engineer",
  "organization": "Organisation",
  "location": "Remote",
  "timeline": "Jan 2025 : Present",
  "start": "2025-01",
  "end": null,
  "group": "current",
  "myScope": "I owned the API and data pipeline.",
  "achievements": ["A specific, verified contribution."],
  "achievementDetails": [{ "text": "A specific, verified contribution." }],
  "stack": ["Python", "PostgreSQL"],
  "relatedProjectIds": ["sample-project"],
  "published": true
}
```

Each `metrics[]` item uses `{ "label", "value", "basis", "source" }`. Dates and team sizes are not performance metrics and do not need a chip. Related project IDs must resolve to `projects[].id`.

### `experienceGroups[]`

Required: `id`, `label`, `order`; optionally `collapsedByDefault`.

```json
{ "id": "early", "label": "Early engineering background", "order": 5, "collapsedByDefault": true }
```

Empty groups are omitted. An entry with an unknown group is placed in a trailing “Other” group and the validator warns.

### `groupedSkills[]` and `skillsEvidence[]`

`groupedSkills[]` is the display order and requires `category` and `skills`. A skill appears only when it has eligible supporting evidence. `skillsEvidence[]` requires a unique `id`, exact `skill` name, `usedIn` IDs, and a short `proof`.

```json
{ "category": "Data engineering", "skills": ["Python", "PostgreSQL"] }
```

```json
{ "id": "python-evidence", "skill": "Python", "usedIn": ["sample-project"], "proof": "Built the project's ingestion and API code." }
```

Do not add skill levels, scores, bars, stars, or percentages.

### `certifications[]`

Required: `id`, `title`, `issuer`, and `year`. Optional fields include `code`, `credentialUrl`, `issued`, `expires`, `renewedUntil`, and `renewalNote`.

```json
{ "id": "sample-cert", "title": "Certificate title", "issuer": "Issuer", "year": "2025", "credentialUrl": "https://example.org/credential" }
```

Dates are ISO dates where available. The page labels expired credentials factually; do not extend an expiry without evidence.

### `education`

This is an object, not an array. Preserve `degree`, `honors`, `institution`, and `timeline`. Optional `distinctions[]` and `finalProject.metrics[]` extend it. Do not store or display a grade-point figure. Each final-project metric needs `text`, `basis`, and a source.

### `awards[]`

Required: `id`, `title`, and `year`; optional `placement`, `context`, and `metrics[]`.

```json
{ "id": "sample-award", "title": "Award name", "placement": "Finalist", "year": "2025", "context": "Project and team context." }
```

Keep the NSE Kenol Creativity Challenge as an award; NSE membership is not published.

### `community[]`

Required: `id`, `role`, `organization`, `start`, and `summary`; optional `end` and `metrics[]`.

```json
{ "id": "sample-community-role", "role": "Volunteer", "organization": "Organisation", "start": "2024-01", "end": "2025-01", "summary": "A verified contribution." }
```

### `languages[]`

Required: `name` and `level`.

```json
{ "name": "English", "level": "Fluent" }
```

### `memberships[]`

Required: `id`, `organization`, `grade`, and `since`. Only the verified Graduate Member NiMechE record is eligible in the current portfolio.

```json
{ "id": "nimech-e", "organization": "Nigerian Institution of Mechanical Engineers (NiMechE)", "grade": "Graduate Member", "since": "2026-02" }
```

### `portfolioNav[]`

Required: `id`, `label`, `target`, and `order`. Use the real section anchor (for example `#projects`). The selector removes entries whose content section is empty; keep the five existing labels and their order.

```json
{ "id": "projects", "label": "Projects", "target": "#projects", "order": 1 }
```

### `socialProof.testimonials[]`

This nested array currently holds three placeholders (`_placeholder: true`), approved for the preview build only. Replace them with exact client wording with permission before production. Required fields: `id`, `consent` (boolean), `quote` (at most 400 characters), and `role`. The selector additionally requires consent; never create placeholder recommendations. The validator fails in strict mode or when `VERCEL_ENV === "production"` while `_placeholder: true` entries exist.

```json
{ "id": "recommendation-001", "published": true, "consent": true, "quote": "Exact approved words.", "name": "Anonymous client", "role": "Project lead", "source": "Email", "visibility": { "portfolio": true } }
```

Optional fields include `company`, `sourceUrl`, `date`, `rating`, `featured`, `relatedProjectIds`, and `relatedUseCaseIds`. Related project IDs must resolve.

## Other existing config arrays

These legacy arrays remain in `config.json` because other routes consume them. Stage 1 changes only the visibility flags noted here; keep their shape and IDs stable.

| Array | Required fields / template | Notes |
|---|---|---|
| `services[]` | Required: `id`, `title`, `description`, `stack[]`, `roiVector`. Template: `{"id":"rag","title":"Agentic RAG","description":"Grounded answers over documents.","stack":["Python"],"roiVector":"Unverified claim","roiVectorNeedsConfirmation":true}` | Set `roiVectorNeedsConfirmation: true` until verified; flagged vectors are not rendered. |
| `solutions[]` | Required: `id`, `order`, `isPublished`, `category`, `title`, `problemStatement`, `solutionDescription`, `demo`, `roiMetrics[]`, `techStackTags[]`, `ctaLabel`, `ctaLink`. Template: `{"id":"sample","order":5,"isPublished":true,"category":"RAG","title":"A specific solution","problemStatement":"The buyer's problem.","solutionDescription":"What it does.","demo":{"kind":"interactive","url":"","altText":"Demo description"},"roiMetrics":[{"label":"Unverified","value":"TBD","metricType":"other","isBenchmark":false,"needsConfirmation":true}],"techStackTags":["Python"],"ctaLabel":"Learn more","ctaLink":"/"}` | A metric needing verification keeps `needsConfirmation: true`; do not present it as a measured result. |
| `labs[]` | Required: `id`, `title`, `category`, `description`, `metrics[]`, `liveUrl`, `buttonLabel`, `architecture[]`, `terminalPayload`. Template: `{"id":"sample","title":"Demo","category":"Agentic RAG","description":"Demo summary.","metrics":[],"liveUrl":"","buttonLabel":"Open demo","architecture":["Python"],"terminalPayload":"Example output","needsConfirmation":true}` | Whole unverified demos are flagged with `needsConfirmation: true` and hidden. |
| `deployments[]` | Required: `id`, `role`, `organization`, `timeline`, `metrics[]`. Template: `{"id":"sample","role":"Engineer","organization":"Verified organisation","timeline":"2025","metrics":["Verified contribution."],"needsConfirmation":true}` | Unverified entries stay flagged and hidden. |
| `howItWorks[]` | Required: `step`, `title`, `description`. Template: `{"step":4,"title":"Review","description":"A concrete step."}` | Keep ordering in the array. |
| `sections[]` | Required: `id`, `label`. Template: `{"id":"contact","label":"CONTACT"}` | Existing homepage section labels. |
| `links[]` | Required: `id`, `label`, `href`. Template: `{"id":"portfolio","label":"Portfolio","href":"/portfolio"}` | Preserve IDs and destinations used by existing navigation. |

For Stage 2, homepage copy lives in `config.home` inside `src/data/config.json`; the old `src/data/home.json` file no longer exists. Do not add a second route/content registry or duplicate project descriptions there.

Other nested arrays currently used include `contact.fields[]` (`name`, `label`, `type`, `required`, optional `options`), `about.credentials[]` (plain strings), `education.distinctions[]` (plain strings), and `solutions[].roiMetrics[]` (`label`, `value`, `metricType`, `isBenchmark`, optional `context`). Preserve their existing shape when editing them.
