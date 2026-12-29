import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const config = JSON.parse(await readFile(resolve(root, "src/data/config.json"), "utf8"));
const seo = config.seo ?? {};
const siteUrl = (seo.siteUrl ?? "https://www.jouledynamics.me").replace(/\/$/, "");
const lastmod = new Date().toISOString().slice(0, 10);
const minWords = seo.caseStudyMinWords ?? 200;

function caseWordCount(useCase) {
  return [useCase.challenge, useCase.howThisWorks, useCase.before, useCase.after, ...(useCase.youGet ?? [])]
    .join(" ")
    .split(/\s+/)
    .filter(Boolean).length;
}

const urls = [];
for (const route of seo.routes ?? []) {
  if (!route.indexable) continue;
  urls.push(`  <url>\n    <loc>${siteUrl}${route.path === "/" ? "" : route.path}</loc>\n    <lastmod>${lastmod}</lastmod>\n  </url>`);
}
const belowGate = [];
for (const useCase of config.home?.useCases ?? []) {
  if (useCase.published === false || useCase.hidden === true || useCase.needsConfirmation === true) continue;
  if (useCase.visibility?.home === false) continue;
  const words = caseWordCount(useCase);
  if (words < minWords) {
    belowGate.push(`${useCase.id} (${words} words)`);
    continue;
  }
  urls.push(`  <url>\n    <loc>${siteUrl}/case-studies/${useCase.id}</loc>\n    <lastmod>${lastmod}</lastmod>\n  </url>`);
}
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`;

await mkdir(resolve(root, "public"), { recursive: true });
await writeFile(resolve(root, "public/sitemap.xml"), sitemap);
console.log(`Sitemap written with ${urls.length} URLs.`);
if (belowGate.length) {
  console.log(`Case pages below the ${minWords}-word gate (noindex, out of sitemap): ${belowGate.join(", ")}`);
}
