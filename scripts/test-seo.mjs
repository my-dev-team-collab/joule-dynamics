import { readFile, readdir } from "node:fs/promises";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const dist = resolve(root, "dist");
const config = JSON.parse(await readFile(resolve(root, "src/data/config.json"), "utf8"));
const failures = [];

function count(html, pattern) {
  return [...html.matchAll(new RegExp(pattern, "gi"))].length;
}
function textOf(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

const routes = ["/", "/portfolio"];
for (const useCase of config.home.useCases ?? []) {
  if (useCase.published === false || useCase.hidden === true || useCase.needsConfirmation === true) continue;
  if (useCase.visibility?.home === false) continue;
  routes.push(`/case-studies/${useCase.id}`);
}

for (const route of routes) {
  const file = route === "/" ? resolve(dist, "index.html") : resolve(dist, route.slice(1), "index.html");
  let html;
  try {
    html = await readFile(file, "utf8");
  } catch {
    failures.push(`${route}: prerendered file missing at ${file}`);
    continue;
  }
  const label = route;
  if (count(html, "<h1[ >]") !== 1) failures.push(`${label}: expected exactly one h1, found ${count(html, "<h1[ >]")}`);
  if (count(html, "<title>") !== 1) failures.push(`${label}: expected exactly one title`);
  const desc = html.match(/<meta name="description" content="([^"]*)"/);
  if (!desc || !desc[1]) failures.push(`${label}: missing meta description`);
  const canonical = html.match(/<link rel="canonical" href="([^"]*)"/);
  const expectedCanonical = `https://www.jouledynamics.me${route === "/" ? "" : route}`;
  if (!canonical || canonical[1] !== expectedCanonical) {
    failures.push(`${label}: canonical is ${canonical?.[1] ?? "missing"}, expected ${expectedCanonical}`);
  }
  const ogImage = html.match(/<meta property="og:image" content="([^"]*)"/);
  if (!ogImage || !ogImage[1].startsWith("https://")) failures.push(`${label}: og:image is not an absolute URL`);
  const twImage = html.match(/<meta name="twitter:image" content="([^"]*)"/);
  if (!twImage || !twImage[1].startsWith("https://")) failures.push(`${label}: twitter:image is not an absolute URL`);
  const jsonLdMatch = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  if (!jsonLdMatch) {
    failures.push(`${label}: missing JSON-LD`);
  } else {
    try {
      const parsed = JSON.parse(jsonLdMatch[1]);
      const types = (parsed["@graph"] ?? []).map((item) => item["@type"]);
      if (!types.includes("Person")) failures.push(`${label}: JSON-LD has no Person`);
      if (!types.includes("Organization")) failures.push(`${label}: JSON-LD has no Organization`);
      if (!types.includes("WebSite")) failures.push(`${label}: JSON-LD has no WebSite`);
    } catch {
      failures.push(`${label}: JSON-LD does not parse`);
    }
  }
  const isCase = route.startsWith("/case-studies/");
  const robots = html.match(/<meta name="robots" content="([^"]*)"/)?.[1] ?? "";
  if (isCase && robots.includes("noindex")) {
    // Below-gate case pages are expected to be noindex.
  } else if (robots.includes("noindex")) {
    failures.push(`${label}: unexpected noindex (${robots})`);
  }
  const words = textOf(html).split(" ").filter(Boolean).length;
  if ((route === "/" || route === "/portfolio") && words < 300) {
    failures.push(`${label}: only ${words} words of text, expected at least 300`);
  }
  if (!html.includes("John Albarka Ibrahim")) failures.push(`${label}: name is missing from the prerendered text`);
}

// Sitemap: every indexable route, nothing else. Case pages graduate into the
// sitemap when their copy passes the same word gate the sitemap generator
// uses (challenge + how-it-works + before + after + you-get >= 200 words).
const sitemap = await readFile(resolve(root, "public/sitemap.xml"), "utf8");
const sitemapUrls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const expectedUrls = (config.seo.routes ?? [])
  .filter((route) => route.indexable)
  .map((route) => `https://www.jouledynamics.me${route.path === "/" ? "" : route.path}`);
const minWords = config.seo.caseStudyMinWords ?? 200;
function caseWordCount(useCase) {
  return [useCase.challenge, useCase.howThisWorks, useCase.before, useCase.after, ...(useCase.youGet ?? [])]
    .join(" ")
    .split(/\s+/)
    .filter(Boolean).length;
}
for (const useCase of config.home?.useCases ?? []) {
  if (useCase.published === false || useCase.hidden === true || useCase.needsConfirmation === true) continue;
  if (useCase.visibility?.home === false) continue;
  if (caseWordCount(useCase) < minWords) continue;
  expectedUrls.push(`https://www.jouledynamics.me/case-studies/${useCase.id}`);
}
for (const url of expectedUrls) {
  if (!sitemapUrls.includes(url)) failures.push(`Sitemap is missing ${url}`);
}
for (const url of sitemapUrls) {
  if (!expectedUrls.includes(url)) failures.push(`Sitemap lists unexpected URL ${url}`);
}

// Preservation: pre-existing titles, descriptions and JSON-LD entities still present.
// Intentional changes, per Addendum A.8: og:image is now a per-route PNG instead of the
// shared SVG, and Person jobTitle is now "Applied AI Engineer" (A.8.4).
const before = JSON.parse(await readFile(resolve(root, "docs/revamp/seo-snapshots/before/seo-output.json"), "utf8"));
for (const route of before.routes) {
  const file = route.path === "/" ? resolve(dist, "index.html") : resolve(dist, route.path.slice(1), "index.html");
  let html;
  try {
    html = await readFile(file, "utf8");
  } catch {
    continue;
  }
  if (!html.includes(route.title)) failures.push(`Preservation: ${route.path} lost its title`);
  if (!html.includes(route.description)) failures.push(`Preservation: ${route.path} lost its description`);
  if (!html.includes("John Albarka Ibrahim")) failures.push(`Preservation: ${route.path} lost the Person name`);
  if (!html.includes("Joule Dynamics")) failures.push(`Preservation: ${route.path} lost the Organization name`);
}

if (failures.length) {
  console.error("SEO checks failed:");
  failures.forEach((failure) => console.error(`- ${failure}`));
  process.exit(1);
}
console.log(`SEO checks passed for ${routes.length} prerendered routes.`);
