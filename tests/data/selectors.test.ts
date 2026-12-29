import { describe, expect, it } from "vitest";
import { createSelectors } from "../../src/data/selectors";
import { createPortfolioFixture } from "../fixtures/portfolio";

describe("portfolio selectors", () => {
  it("omits unpublished, hidden, unconfirmed, and portfolio-hidden projects", () => {
    const selectors = createSelectors(createPortfolioFixture("flags"));

    expect(selectors.getProjects().map((project) => project.id)).toEqual(["p1"]);
    expect(selectors.getSkills()).toEqual([]);
    expect(selectors.getRecommendations().map((item) => item.id)).toEqual(["t1"]);
  });

  it("sorts projects by rank and derives category counts", () => {
    const selectors = createSelectors(createPortfolioFixture("reordered"));

    expect(selectors.getProjects().map((project) => project.id)).toEqual([
      "rank-one",
      "rank-two",
      "rank-three",
    ]);
    expect(selectors.getTowerCounts()).toEqual({
      "Agentic RAG": 3,
      "Model Training & Fine-Tuning": 0,
      "Data & Web Intelligence": 0,
      "Embedded & Robotics": 0,
    });
  });

  it("groups current work first, sorts entries, and sends unknown groups to Other", () => {
    const selectors = createSelectors(createPortfolioFixture("unknown-values"));
    const [group] = selectors.getExperienceGroups();

    expect(group.id).toBe("other");
    expect(group.items.map((item) => item.id)).toEqual(["e1"]);
  });

  it("keeps unknown categories in project data without adding a fixed tower", () => {
    const selectors = createSelectors(createPortfolioFixture("unknown-values"));

    expect(selectors.getProjects()[0].category).toBe("Unlisted practice");
    expect(selectors.getProjectCategories()).toEqual(["Unlisted practice"]);
    expect(selectors.getTowerCounts()["Agentic RAG"]).toBe(0);
  });

  it("handles empty and thirty-item fixtures without hard-coded counts", () => {
    const empty = createSelectors(createPortfolioFixture("empty"));
    const many = createSelectors(createPortfolioFixture("many"));

    expect(empty.getProjects()).toHaveLength(0);
    expect(empty.getExperienceGroups()).toHaveLength(0);
    expect(empty.getPortfolioNav()).toHaveLength(0);
    expect(many.getProjects()).toHaveLength(30);
    expect(many.getExperienceGroups().flatMap((group) => group.items)).toHaveLength(30);
    expect(many.getSkills()[0].skills).toHaveLength(30);
    expect(many.getRecommendations()).toHaveLength(30);
    expect(many.getRecommendationsToShow()).toHaveLength(6);
  });

  it("preserves long copy and one-item data", () => {
    const selectors = createSelectors(createPortfolioFixture("long-text"));

    expect(selectors.getProjects()).toHaveLength(1);
    expect(selectors.getProjects()[0].title).toHaveLength(1600);
    expect(selectors.getExperienceGroups()[0].items).toHaveLength(1);
  });

  it("sorts navigation data and prioritizes current experience", () => {
    const selectors = createSelectors(createPortfolioFixture("reordered"));

    expect(selectors.getPortfolioNav().map((item) => item.id)).toEqual(["early", "late"]);
    expect(selectors.getExperienceGroups()[0].items[0].id).toBe("current");
    expect(selectors.getExperienceGroups()[1].items.map((item) => item.id)).toEqual([
      "newer",
      "older",
    ]);
  });

  it("exposes profile and site details from the same selector source", () => {
    const selectors = createSelectors(createPortfolioFixture("one"));

    expect(selectors.getProfile()?.title).toBe("Applied AI Engineer");
    expect(selectors.getSite()?.cvPdf).toBe("/cv/example.pdf");
  });

  it("removes navigation items when their data-driven sections are empty", () => {
    const data = createPortfolioFixture("one");
    data.portfolioNav = [
      { id: "projects", label: "Projects", target: "#projects", order: 1 },
      { id: "experience", label: "Experience", target: "#experience", order: 2 },
      { id: "skills", label: "Skills", target: "#skills", order: 3 },
      { id: "education", label: "Education", target: "#education", order: 4 },
      { id: "contact", label: "Contact", target: "#contact", order: 5 },
    ];
    data.projects = [];
    data.experience = [];
    data.experienceGroups = [];
    data.community = [];
    data.groupedSkills = [];
    data.skillsEvidence = [];
    data.languages = [];
    data.education = undefined;
    data.certifications = [];
    data.awards = [];
    data.memberships = [];
    data.socialProof!.testimonials = [];

    expect(createSelectors(data).getPortfolioNav().map((item) => item.target)).toEqual([
      "#contact",
    ]);
  });

  it("places eligible community roles inside their configured experience group", () => {
    const data = createPortfolioFixture("one");
    data.experienceGroups = [
      { id: "current", label: "Current", order: 1 },
      { id: "community", label: "Community", order: 4 },
    ];
    const groups = createSelectors(data).getExperienceGroups();

    expect(groups.map((group) => group.id)).toEqual(["current", "community"]);
    expect(groups[1].communityItems.map((item) => item.id)).toEqual(["co1"]);
  });
});
