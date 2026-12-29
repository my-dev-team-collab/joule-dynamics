import { describe, expect, it } from "vitest";
import { home as homeJson, projects as portfolioProjects } from "../../src/data/config.json";
import { createHomeSelectors } from "../../src/data/home-selectors";
import { homeSchema } from "../../src/data/home.schema";

const home = homeSchema.parse(homeJson);

function collectStrings(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap(collectStrings);
  if (value && typeof value === "object") return Object.values(value).flatMap(collectStrings);
  return [];
}

describe("homepage data contract", () => {
  it("validates the homepage schema and required seed counts", () => {
    expect(home.solutions.length).toBeGreaterThanOrEqual(6);
    expect(home.useCases.length).toBe(19);
    expect(createHomeSelectors(home).getUseCases()).toHaveLength(19);
    expect(home.useCases.filter((item) => item.status !== "on-request").length).toBeGreaterThanOrEqual(10);
    expect(home.useCases.filter((item) => item.status === "on-request").length).toBe(9);
    // No testimonials in config yet: the placeholder layout samples were
    // removed on 29 Dec 2026 because the production build rejects them.
    // Real ones go in when John sends them; the section renders its
    // "Your story next?" empty state until then.
    expect(home.testimonials).toHaveLength(0);
  });

  it("features exactly six case studies, the strongest proof first", () => {
    const featured = home.useCases
      .filter((item) => item.featured === true)
      .map((item) => item.id);
    expect([...featured].sort()).toEqual([
      "accountants-records-chaser",
      "progress-report-automation",
      "real-estate-market-intelligence",
      "rfp-bid-intelligence",
      "site-audit-crawler",
      "website-answer-assistant",
    ].sort());
    // The ZIT assistant is delivered, so it is featured 3rd; the
    // conveyancing AML proposal drops out of featured and stays in the
    // full list. Display order comes from the `order` field, not the
    // raw array, so assert it through the selectors.
    expect(createHomeSelectors(home).getUseCases()
      .filter((item) => item.featured === true)
      .map((item) => item.id)).toEqual([
      "accountants-records-chaser",
      "rfp-bid-intelligence",
      "website-answer-assistant",
      "site-audit-crawler",
      "real-estate-market-intelligence",
      "progress-report-automation",
    ]);
    expect(featured).not.toContain("compliance-audit-engine");
  });

  it("gives every proposal case the full skeleton", () => {
    const proposals = home.useCases.filter((item) => item.status === "on-request");
    expect(proposals).toHaveLength(9);
    for (const useCase of proposals) {
      const proposal = useCase.proposal;
      expect(proposal, `${useCase.id} must carry a proposal`).toBeDefined();
      expect(proposal?.deliveryScope.length).toBeGreaterThan(0);
      expect(proposal?.timeline.length).toBeGreaterThan(0);
      expect(proposal?.challengeSolution.length).toBeGreaterThan(0);
      expect(proposal?.architecture.length).toBeGreaterThan(0);
      expect(proposal?.guardrails.length).toBeGreaterThan(0);
      expect(proposal?.capabilities.length).toBeGreaterThan(0);
      expect(proposal?.phases.length).toBeGreaterThan(0);
      expect(proposal?.impact.length).toBeGreaterThan(0);
    }
  });

  it("names no versioned model in a displayed tech label", () => {
    const labels = [
      ...home.useCases.flatMap((item) => item.techForYourTeam.stack),
      ...portfolioProjects.flatMap((project) => project.techStack ?? []),
    ];
    expect(labels).not.toContain("Gemini 2.5 Flash");
    expect(labels).not.toContain("Qwen2.5-1.5B-Instruct");
    expect(labels.every((label) => !/\b(Gemini|GPT|Claude|Qwen|Llama|Mistral)\s*\d/.test(label))).toBe(true);
  });

  it("keeps all case-study references resolvable and on-request claims evidence-free", () => {
    const solutionIds = new Set(home.solutions.map((item) => item.id));
    const projectIds = new Set(portfolioProjects.map((item) => item.id));
    const testimonialIds = new Set(home.testimonials.map((item) => item.id));

    for (const useCase of home.useCases) {
      expect(useCase.solutionIds.every((id) => solutionIds.has(id))).toBe(true);
      expect((useCase.proofProjectIds ?? []).every((id) => projectIds.has(id))).toBe(true);
      expect((useCase.testimonialIds ?? []).every((id) => testimonialIds.has(id))).toBe(true);
      if (useCase.status === "on-request") {
        expect(useCase.evidence ?? []).toHaveLength(0);
        expect(useCase.proofProjectIds ?? []).toHaveLength(0);
        expect(useCase.testimonialIds ?? []).toHaveLength(0);
        const buyerFacingCopy = [
          useCase.niche,
          useCase.industry,
          useCase.title,
          useCase.plainSummary,
          useCase.challenge,
          useCase.howThisWorks,
          useCase.before,
          useCase.after,
          ...useCase.youGet,
        ].join("\n");
        expect(buyerFacingCopy).not.toMatch(/\d|\b(?:I|we)\s+(?:have\s+)?built\b|haven't built|delivered|we tracked/i);
      } else {
        expect(useCase.proofProjectIds?.length).toBeGreaterThan(0);
      }
    }
  });

  it("keeps restricted and generic marketing language out of homepage content", () => {
    const text = collectStrings(home).join("\n");
    expect(text).toContain("John Albarka Ibrahim");
    expect(text).toMatch(/agentic RAG/i);
    // The proof strip used to carry "5 languages in one RAG system"; it was
    // replaced by the 1,000-page item in Dec 2026. The multilingual claim is
    // still on the page, in the Pidgin card's "five languages" wording.
    expect(text).toMatch(/five languages/i);
    expect(text).not.toMatch(
      /wheelchair|biogas|Arduino|Raspberry|NFC|students|teach|Datadome|PerimeterX|bypass rate|99\.8|\$250K|3\.4×/i,
    );
    expect(text).not.toMatch(
      /\b(unlock|supercharge|leverage|seamless|cutting-edge|revolutionize|game-changing|empower|elevate|holistic|robust|next-generation)\b|in today's fast-paced world|take your business to the next level|AI-powered solutions/i,
    );
  });

  it("filters and sorts homepage content from data flags and order", () => {
    const fixture = structuredClone(home);
    fixture.solutions[0].order = 99;
    fixture.solutions[1].published = false;
    fixture.solutions[2].hidden = true;
    fixture.solutions[3].needsConfirmation = true;
    fixture.solutions[4].visibility = { home: false };

    const selectors = createHomeSelectors(fixture);
    const visibleIds = selectors.getSolutions().map((item) => item.id);

    expect(visibleIds).not.toContain(fixture.solutions[1].id);
    expect(visibleIds).not.toContain(fixture.solutions[2].id);
    expect(visibleIds).not.toContain(fixture.solutions[3].id);
    expect(visibleIds).not.toContain(fixture.solutions[4].id);
    expect(visibleIds.at(-1)).toBe(fixture.solutions[0].id);
  });

  it("removes unavailable sections and navigation entries", () => {
    const fixture = structuredClone(home);
    fixture.useCases = [];
    fixture.testimonials = [];
    fixture.faq = [];

    const selectors = createHomeSelectors(fixture);

    expect(selectors.getSectionAvailability()["case-studies"]).toBe(false);
    expect(selectors.getSectionAvailability().testimonials).toBe(false);
    expect(selectors.getSectionAvailability().faq).toBe(false);
    expect(selectors.getNav().map((item) => item.target)).not.toContain("#case-studies");
    expect(selectors.getNav().map((item) => item.target)).not.toContain("#testimonials");
    expect(selectors.getNav().map((item) => item.target)).not.toContain("#faq");
  });

  it("derives years from the last year in the linked project's period", () => {
    const fixture = structuredClone(home);
    const caseIndex = fixture.useCases.findIndex((item) =>
      item.proofProjectIds?.includes("rfp-intelligence-bluesheet"),
    );
    if (caseIndex < 0) throw new Error("Expected an RFP case study linked to its source project.");
    fixture.useCases[caseIndex].year = undefined;

    const selectors = createHomeSelectors(fixture, [
      { id: "rfp-intelligence-bluesheet", period: "2024 - 2025" },
    ]);
    expect(selectors.getYear(fixture.useCases[caseIndex])).toBe("2025");
  });

  it("requires descriptive alt text for real case-study screenshots", () => {
    const screenshotIndex = home.useCases.findIndex((item) => item.demo.kind === "screenshot");
    if (screenshotIndex < 0) throw new Error("Expected the real-estate case-study screenshot.");
    const fixture = structuredClone(home);
    fixture.useCases[screenshotIndex].demo.alt = "";

    expect(() => homeSchema.parse(fixture)).toThrow(/alternative text/);
  });
});
