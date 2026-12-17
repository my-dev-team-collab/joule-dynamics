import { readFile, readdir } from "node:fs/promises";
import { resolve, basename } from "node:path";
import { gzipSync } from "node:zlib";

const root = resolve(import.meta.dirname, "..");
const dist = resolve(root, "dist");
const html = await readFile(resolve(dist, "index.html"), "utf8");
const config = JSON.parse(await readFile(resolve(root, "src/data/config.json"), "utf8"));
const files = await readdir(resolve(dist, "assets"));

function findChunk(prefix) {
  return files.find((file) => file.startsWith(prefix) && file.endsWith(".js"));
}

function gzipBytes(file) {
  return gzipSync(file).byteLength;
}

const entryFile = html.match(/src="\/assets\/([^"]+\.js)"/)?.[1];
if (!entryFile) throw new Error("Could not find the production entry JavaScript chunk.");

const entryChunk = resolve(dist, "assets", entryFile);
const homeChunk = findChunk("HomePage-") ? resolve(dist, "assets", findChunk("HomePage-")) : null;
const portfolioChunk = findChunk("PortfolioPage-") ? resolve(dist, "assets", findChunk("PortfolioPage-")) : null;
const enquiryChunk = findChunk("submit-enquiry-") ? resolve(dist, "assets", findChunk("submit-enquiry-")) : null;

const entryText = await readFile(entryChunk, "utf8");
const homeText = homeChunk ? await readFile(homeChunk, "utf8") : "";
const portfolioText = portfolioChunk ? await readFile(portfolioChunk, "utf8") : "";
const enquiryText = enquiryChunk ? await readFile(enquiryChunk, "utf8") : "";
const homeChunksText = `${entryText}\n${homeText}\n${enquiryText}`;
const portfolioChunksText = `${entryText}\n${portfolioText}\n${enquiryText}`;

const hiddenItems = [
  ...(config.projects ?? []),
  ...(config.experience ?? []),
].filter((item) => item?.visibility?.home === false);

const sentinels = [
  ...hiddenItems.flatMap((item) => [item.id, item.title, item.name].filter((value) => typeof value === "string")),
  "isometric",
  "three.js",
];

const failures = [];

for (const sentinel of sentinels) {
  if (sentinel && homeChunksText.includes(sentinel)) {
    failures.push(`Homepage initial chunks contain hidden config sentinel: ${sentinel}`);
  }
}

for (const useCase of config.home?.useCases ?? []) {
  if (useCase?.id && portfolioChunksText.includes(useCase.id)) {
    failures.push(`Portfolio initial chunks contain home use-case id: ${useCase.id}`);
  }
}

const entryGzip = gzipBytes(await readFile(entryChunk));
const homeGzip = homeChunk ? gzipBytes(await readFile(homeChunk)) : 0;
const portfolioGzip = portfolioChunk ? gzipBytes(await readFile(portfolioChunk)) : 0;
const enquiryGzip = enquiryChunk ? gzipBytes(await readFile(enquiryChunk)) : 0;
const homeInitialGzipKb = (entryGzip + homeGzip + enquiryGzip) / 1024;
const portfolioInitialGzipKb = (entryGzip + portfolioGzip + enquiryGzip) / 1024;

if (homeInitialGzipKb > 180) {
  failures.push(`Homepage initial JavaScript is ${homeInitialGzipKb.toFixed(2)} KB gzip; budget is 180 KB.`);
}

if (failures.length) {
  console.error("Bundle checks failed:");
  failures.forEach((failure) => console.error(`- ${failure}`));
  process.exit(1);
}

console.log(`Entry: ${basename(entryChunk)} ${((entryGzip) / 1024).toFixed(2)} KB gzip`);
console.log(`Homepage initial: ${(homeInitialGzipKb).toFixed(2)} KB gzip`);
console.log(`Portfolio initial: ${(portfolioInitialGzipKb).toFixed(2)} KB gzip`);
console.log("Bundle checks passed.");
