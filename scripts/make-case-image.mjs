import { mkdir, stat } from "node:fs/promises";
import { basename, resolve } from "node:path";
import sharp from "sharp";

const root = resolve(import.meta.dirname, "..");
const [input, name] = process.argv.slice(2);
if (!input || !name) {
  console.error("Usage: npm run images:make -- <input-file> <name>");
  console.error("Example: npm run images:make -- ./capture.png real-estate-dashboard");
  process.exit(1);
}

const config = JSON.parse(
  await import("node:fs/promises").then((fs) => fs.readFile(resolve(root, "src/data/config.json"), "utf8")),
);
const widths = config.site?.images?.caseStudyWidths ?? [640, 1280];
const outDir = resolve(root, "public/images/case-studies");
await mkdir(outDir, { recursive: true });

const source = sharp(resolve(root, input));
const metadata = await source.metadata();
console.log(`Source: ${basename(input)} ${metadata.width}x${metadata.height} ${metadata.format}`);

for (const width of widths) {
  const out = resolve(outDir, `${name}-${width}.webp`);
  await sharp(resolve(root, input)).resize(width).webp({ quality: 82 }).toFile(out);
  const size = (await stat(out)).size;
  console.log(`Wrote ${name}-${width}.webp (${(size / 1024).toFixed(1)} KB)`);
}

console.log("\nPaste this demo snippet into the use case in src/data/config.json:");
console.log(JSON.stringify({
  kind: "screenshot",
  image: `case-studies/${name}`,
  url: "",
  label: "Short caption for the screenshot.",
  alt: "Describe what the screenshot shows, in one sentence.",
  caption: "Short caption for the screenshot.",
}, null, 2));
