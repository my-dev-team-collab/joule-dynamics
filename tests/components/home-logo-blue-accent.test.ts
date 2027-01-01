import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const indexCss = readFileSync("src/index.css", "utf8");
const homeCss = readFileSync("src/pages/HomePage.css", "utf8");
const overlaysCss = readFileSync("src/pages/HomeOverlays.css", "utf8");
const logoSvg = readFileSync("public/joule-dynamics.svg", "utf8");

// John's choice: keep the blue logo, bring a little blue back as a
// secondary accent on home only. Amber stays primary; blue appears
// in exactly three home places, and the token is the logo's own fill.
describe("home logo blue secondary accent", () => {
  it("defines the logo blue token from the logo artwork", () => {
    expect(logoSvg).toContain("#3b82f6");
    expect(indexCss).toContain("--jd-logo-blue: #3b82f6");
  });

  it("uses the logo blue only for the live dot and the footer nav links on home", () => {
    expect(homeCss).toContain(".home-page .home-task-card .home-mono-label::before");
    expect(homeCss).toContain("background: var(--jd-logo-blue, #3b82f6)");
    expect(homeCss).toContain(".home-page .home-footer-inner > nav a");
    expect(homeCss).toContain("color: var(--jd-logo-blue, #3b82f6)");
    const logoBlueUses = homeCss.match(/var\(--jd-logo-blue, #3b82f6\)/g) ?? [];
    expect(logoBlueUses.length).toBe(3);
  });

  it("uses the logo blue for the side signal rail fill on home", () => {
    expect(overlaysCss).toContain(".home-page .home-signal-fill");
    expect(overlaysCss).toContain("background: var(--jd-logo-blue, #3b82f6)");
  });

  it("keeps the sticky mobile bar and primary buttons amber, not blue", () => {
    expect(homeCss).not.toMatch(/home-mobile-action-bar[^}]*jd-logo-blue/s);
    expect(homeCss).toContain(".home-page .home-proof-item dt");
  });
});
