import path from "path"
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"
import tailwindcss from '@tailwindcss/vite'

export function assetManifestPlugin() {
  const prefix = "virtual:config/asset-manifest";
  const resolved = `\0${prefix}`;
  const imagesDir = path.resolve(__dirname, "./public/images");

  function listImages(dir: string, base: string): string[] {
    if (!existsSync(dir)) return [];
    const out: string[] = [];
    for (const entry of readdirSync(dir)) {
      const full = path.join(dir, entry);
      const rel = base ? `${base}/${entry}` : entry;
      if (statSync(full).isDirectory()) out.push(...listImages(full, rel));
      else out.push(rel);
    }
    return out.sort();
  }

  return {
    name: "joule-asset-manifest",
    resolveId(id: string) {
      return id === prefix ? resolved : undefined;
    },
    load(id: string) {
      if (id !== resolved) return undefined;
      return `export const assetFiles = ${JSON.stringify(listImages(imagesDir, ""))};`;
    },
  };
}

export function configSlicesPlugin() {
  const prefix = "virtual:config/";
  const resolvedPrefix = `\0${prefix}`;
  const configPath = path.resolve(__dirname, "./src/data/config.json");

  function readConfig() {
    return JSON.parse(readFileSync(configPath, "utf8")) as Record<string, unknown>;
  }

  return {
    name: "joule-config-slices",
    resolveId(id: string) {
      if (id === "virtual:config/asset-manifest") return undefined;
      return id.startsWith(prefix) ? `${resolvedPrefix}${id.slice(prefix.length)}` : undefined;
    },
    load(id: string) {
      if (!id.startsWith(resolvedPrefix)) return undefined;
      const slice = id.slice(resolvedPrefix.length);
      if (slice === "asset-manifest") return undefined;
      const config = readConfig();

      if (slice === "portfolio") {
        const keys = [
          "projects", "experience", "education", "certifications", "groupedSkills",
          "socialProof", "profile", "site", "languages", "memberships", "awards",
          "community", "experienceGroups", "portfolioNav", "skillsEvidence",
        ];
        return keys.map((key) => {
          if (key === "socialProof") {
            const socialProof = config.socialProof as Record<string, unknown>;
            const testimonials = Array.isArray(socialProof?.testimonials)
              ? (socialProof.testimonials as Array<Record<string, unknown>>)
                .map((testimonial) => {
                  const copy = { ...testimonial };
                  delete copy.relatedUseCaseIds;
                  return copy;
                })
              : socialProof?.testimonials;
            return `export const socialProof = ${JSON.stringify({ ...socialProof, testimonials })};`;
          }
          return `export const ${key} = ${JSON.stringify(config[key])};`;
        }).join("\n");
      }

      if (slice === "seo") {
        const keys = ["profile", "site", "links", "seo"];
        return keys.map((key) => `export const ${key} = ${JSON.stringify(config[key] ?? null)};`).join("\n");
      }

      if (slice === "portfolio-enquiry") {
        const home = config.home as Record<string, unknown>;
        return [
          `export const portfolioSolutions = ${JSON.stringify(home.solutions)};`,
          `export const portfolioContactUi = ${JSON.stringify(home.ui)};`,
          `export const portfolioContactForm = ${JSON.stringify((home.contact as Record<string, unknown>).form)};`,
        ].join("\n");
      }

      if (slice === "project-dates") {
        const projects = Array.isArray(config.projects) ? config.projects as Array<Record<string, unknown>> : [];
        const projectDates = projects
          .filter((project) => {
            const visibility = project.visibility as Record<string, unknown> | undefined;
            return project.published !== false
              && project.hidden !== true
              && project.needsConfirmation !== true
              && visibility?.home !== false;
          })
          .map((project) => ({
            id: project.id,
            period: project.period,
          }));
        return `export const projectDates = ${JSON.stringify(projectDates)};`;
      }

      if (!Object.hasOwn(config, slice)) {
        throw new Error(`Unknown config slice: ${slice}`);
      }
      return `export const ${slice} = ${JSON.stringify(config[slice])};`;
    },
    handleHotUpdate(ctx: { file: string; server: { ws: { send: (message: unknown) => void } } }) {
      if (ctx.file === configPath) {
        ctx.server.ws.send({ type: "full-reload", path: "*" });
      }
    },
  };
}

export default defineConfig({
  json: {
    stringify: false,
  },
  plugins: [react(), tailwindcss(), configSlicesPlugin(), assetManifestPlugin()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  // Dev only: proxy /api/v1 to the Render host, the same route Vercel
  // serves in vercel.json, so local dev calls the backend same-origin
  // too and never hits the backend allowlist from localhost.
  server: {
    proxy: {
      "/api/v1": {
        target: "https://joule-dynamics-server.onrender.com",
        changeOrigin: true,
      },
    },
  },
})
