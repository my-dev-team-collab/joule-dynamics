import { readFile, readdir } from "node:fs/promises";
import { resolve, relative } from "node:path";

const root = resolve(import.meta.dirname, "..");
const config = JSON.parse(await readFile(resolve(root, "src/data/config.json"), "utf8"));

const allowPath = resolve(root, "scripts/hardcode-allowlist.json");
let allowlist = [];
try {
  allowlist = JSON.parse(await readFile(allowPath, "utf8"));
} catch {
  allowlist = [];
}
const allowed = new Set(allowlist.map((item) => item.text));

const keyPattern = /email|phone|whatsapp|url|href|link|github|linkedin|name|title|organization|company|label|endpoint|key/i;
const literals = new Set();

function collect(value, key = "") {
  if (typeof value === "string") {
    if (value.length >= 20 || (keyPattern.test(key) && value.length >= 4)) {
      literals.add(value);
    }
  } else if (Array.isArray(value)) {
    value.forEach((item) => collect(item, key));
  } else if (value && typeof value === "object") {
    Object.entries(value).forEach(([childKey, child]) => collect(child, childKey));
  }
}

collect(config);
if (typeof config.profile?.name === "string") literals.add(config.profile.name);
if (typeof config.site?.brand === "string") literals.add(config.site.brand);

async function walk(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = resolve(directory, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "data" || entry.name === "tests") continue;
      files.push(...await walk(full));
    } else if (/\.(ts|tsx|css)$/.test(entry.name)) {
      files.push(full);
    }
  }
  return files;
}

const failures = [];
for (const file of await walk(resolve(root, "src"))) {
  const text = await readFile(file, "utf8");
  for (const literal of literals) {
    if (!allowed.has(literal) && text.includes(literal)) {
      failures.push(`${relative(root, file)}: ${literal}`);
    }
  }
}

if (failures.length) {
  console.error("Hardcoded config data found:");
  failures.forEach((failure) => console.error(`- ${failure}`));
  process.exit(1);
}

console.log("Hardcoding check passed.");
