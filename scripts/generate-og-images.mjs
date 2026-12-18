import { mkdir, readFile } from "node:fs/promises";
import { resolve } from "node:path";
import sharp from "sharp";

const root = resolve(import.meta.dirname, "..");
const config = JSON.parse(await readFile(resolve(root, "src/data/config.json"), "utf8"));
const seo = config.seo ?? {};
const siteName = seo.siteName ?? "Joule Dynamics";

function escapeXml(value) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function svgFor(title, subtitle) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#0b0f14"/>
  <rect x="0" y="0" width="1200" height="8" fill="#f59e0b"/>
  <text x="80" y="120" font-family="sans-serif" font-size="42" font-weight="bold" fill="#f59e0b">// ${escapeXml(siteName)}</text>
  <text x="80" y="300" font-family="sans-serif" font-size="64" font-weight="bold" fill="#f8fafc">${escapeXml(title.slice(0, 60))}</text>
  <text x="80" y="380" font-family="sans-serif" font-size="30" fill="#94a3b8">${escapeXml(subtitle.slice(0, 90))}</text>
  <text x="80" y="560" font-family="sans-serif" font-size="28" fill="#f8fafc">John Albarka Ibrahim — Applied AI Engineer</text>
  <text x="80" y="600" font-family="sans-serif" font-size="24" fill="#94a3b8">jouledynamics.me</text>
</svg>`;
}

const outDir = resolve(root, "public/og");
await mkdir(outDir, { recursive: true });

const pages = [
  { slug: "home", title: "Joule Dynamics", subtitle: "Production AI and data systems" },
  { slug: "portfolio", title: "John Albarka Ibrahim", subtitle: "AI Engineer Portfolio — Joule Dynamics" },
  { slug: "live-systems", title: "Live AI and Data Systems", subtitle: "Joule Dynamics demonstrations" },
  { slug: "real-estate", title: "Real Estate Rate Monitor", subtitle: "Joule Dynamics" },
];
for (const useCase of config.home.useCases ?? []) {
  if (useCase.published === false || useCase.hidden === true || useCase.needsConfirmation === true) continue;
  if (useCase.visibility?.home === false) continue;
  pages.push({ slug: `case-studies-${useCase.id}`, title: useCase.title, subtitle: useCase.plainSummary });
}

for (const page of pages) {
  const out = resolve(outDir, `${page.slug}.png`);
  await sharp(Buffer.from(svgFor(page.title, page.subtitle))).png().toFile(out);
  const { size } = await import("node:fs/promises").then((fs) => fs.stat(out));
  console.log(`Wrote og/${page.slug}.png (${(size / 1024).toFixed(1)} KB)`);
}
