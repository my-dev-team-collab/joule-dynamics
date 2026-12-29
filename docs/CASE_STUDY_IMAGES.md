# Case-study images

Case-study screenshots are optional. When no screenshot files exist for a
case, the case card renders a typographic placeholder panel instead of an
`<img>` tag, so nothing requests a missing file.

## Adding a screenshot

1. Start from a real capture of the system, dashboard, or document output.
   Do not fabricate screenshots and do not use stock or AI-generated imagery.
2. Run:

   ```sh
   npm run images:make -- <input-file> <name>
   ```

   This uses `sharp` to write WebP width variants (640 and 1280, from
   `site.images.caseStudyWidths`) to `public/images/case-studies/<name>-<width>.webp`
   and prints the `demo` JSON snippet to paste into `config.json`.
3. Set the case's `demo` in `src/data/config.json` to the A.6 shape:

   ```json
   {
     "kind": "screenshot",
     "image": "case-studies/<name>",
     "url": "",
     "label": "<short label>",
     "alt": "<descriptive alt text>",
     "caption": "<short caption>"
   }
   ```

   `image` is the path under `public/images/` without the width suffix or
   extension. The component builds `srcSet`/`sizes` from the width variants
   that the build-time asset manifest (`virtual:config/asset-manifest`)
   confirms exist, and uses the largest variant as `src`.
4. Validate with `npm run validate:data` and rebuild; check the card shows
   the image rather than the placeholder.

## Portrait

The about-section portrait uses the configured `home.about.photo.src`
(`/images/john.webp`). It renders only when the asset manifest lists that
file; otherwise the `JI` monogram shows immediately without requesting a
missing file. To add a real portrait, drop the file at
`public/images/john.webp` and rebuild. No code change is needed.

## Placeholder policy

Placeholders are deliberate and approved for the preview build: typographic
panels for screenshots, the `JI` monogram for the portrait, and the three
`_placeholder: true` testimonials in `config.json`. Real portraits,
testimonials, and screenshots are required before production only. The
validator fails in strict mode or when `VERCEL_ENV === "production"` while
placeholder testimonials exist, so a production build is blocked until they
are replaced.
