import path from "path"
import { readFileSync } from "node:fs"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"
import tailwindcss from '@tailwindcss/vite'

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
      return id.startsWith(prefix) ? `${resolvedPrefix}${id.slice(prefix.length)}` : undefined;
    },
    load(id: string) {
      if (!id.startsWith(resolvedPrefix)) return undefined;
      const slice = id.slice(resolvedPrefix.length);
      const config = readConfig();

      if (slice === "portfolio") {
        const keys = [
          "projects", "experience", "education", "certifications", "groupedSkills",
          "socialProof", "profile", "site", "languages", "memberships", "awards",
          "community", "experienceGroups", "portfolioNav", "skillsEvidence",
        ];
        return keys.map((key) => `export const ${key} = ${JSON.stringify(config[key])};`).join("\n");
      }

      if (slice === "seo") {
        const keys = ["profile", "site", "links"];
        return keys.map((key) => `export const ${key} = ${JSON.stringify(config[key])};`).join("\n");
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
  plugins: [react(), tailwindcss(), configSlicesPlugin()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
})
