import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const { renderPage } = await import(resolve(root, "dist/server/entry-server.js"));
const config = JSON.parse(await readFile(resolve(root, "src/data/config.json"), "utf8"));

const routes = ["/", "/portfolio"];
for (const useCase of config.home.useCases ?? []) {
  if (useCase.published === false || useCase.hidden === true || useCase.needsConfirmation === true) continue;
  if (useCase.visibility?.home === false) continue;
  routes.push(`/case-studies/${useCase.id}`);
}

const template = await readFile(resolve(root, "dist/index.html"), "utf8");

// Vite puts the entry script and stylesheet links inside <head>, so keep
// those asset tags when the head is replaced with the prerendered SEO head.
// A <script> tag must keep its closing </script>: capturing only the opening
// tag left an unclosed script in <head>, which made browsers swallow the
// <body> (including <div id="root">) as script text, so the app never mounted
// and the page was blank with "Cannot read properties of null (reading
// 'hasChildNodes')". Capture the whole script element, link tags as-is.
const assetTags = [
  ...template.matchAll(/<script[^>]*\/assets\/[^>]*>[\s\S]*?<\/script>/g),
  ...template.matchAll(/<link[^>]*\/assets\/[^>]*>/g),
]
  .map((match) => match[0])
  .join("\n    ");

for (const route of routes) {
  const { body, head } = renderPage(route);
  const html = template
    .replace(/<head>[\s\S]*?<\/head>/, `<head>\n    ${head}\n    ${assetTags}\n  </head>`)
    .replace('<div id="root"></div>', () => `<div id="root">${body}</div>`);
  const outPath = route === "/"
    ? resolve(root, "dist/index.html")
    : resolve(root, "dist", route.slice(1), "index.html");
  await mkdir(resolve(outPath, ".."), { recursive: true });
  await writeFile(outPath, html);
  console.log(`Prerendered ${route} -> ${outPath.replace(root, "")} (${(html.length / 1024).toFixed(1)} KB)`);
}
