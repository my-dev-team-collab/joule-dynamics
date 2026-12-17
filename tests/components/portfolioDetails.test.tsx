import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { createSelectors } from "../../src/data/selectors";
import { createPortfolioFixture } from "../fixtures/portfolio";
import { ExperienceTimeline } from "../../src/components/portfolio/ExperienceTimeline";
import { SkillsEvidenceSection } from "../../src/components/portfolio/SkillsEvidenceSection";
import { EducationCredentialsSection } from "../../src/components/portfolio/EducationCredentialsSection";
import { RecommendationsSection } from "../../src/components/portfolio/RecommendationsSection";

describe("portfolio detail sections", () => {
  it("omits empty experience, skills, and education sections", () => {
    const { container } = render(
      <>
        <ExperienceTimeline
          groups={[]}
          projects={[]}
          experienceYears="4+ since 2022"
          onProjectNavigate={vi.fn()}
        />
        <SkillsEvidenceSection groups={[]} getEvidence={() => undefined} languages={[]} />
        <EducationCredentialsSection
          certifications={[]}
          awards={[]}
          memberships={[]}
        />
      </>,
    );

    expect(container.querySelectorAll("section")).toHaveLength(0);
  });

  it("renders grouped work and navigates to a related project without changing filters", () => {
    const data = createPortfolioFixture("one");
    data.experience[0].myScope = "I built the API.";
    data.experience[0].relatedProjectIds = ["p1"];
    const selectors = createSelectors(data);
    const onProjectNavigate = vi.fn();

    render(
      <ExperienceTimeline
        groups={selectors.getExperienceGroups()}
        projects={selectors.getProjects()}
        experienceYears="4+ since 2022"
        onProjectNavigate={onProjectNavigate}
      />,
    );

    expect(screen.getByText("Current")).toBeTruthy();
    expect(screen.getByText("I built the API.")).toBeTruthy();
    fireEvent.click(screen.getByRole("link", { name: /project p1/i }));
    expect(onProjectNavigate).toHaveBeenCalledWith("p1");
  });

  it("shows skill evidence through a touch-friendly toggle", () => {
    const selectors = createSelectors(createPortfolioFixture("one"));

    render(
      <SkillsEvidenceSection
        groups={selectors.getSkills()}
        getEvidence={selectors.getSkillEvidence}
        languages={selectors.getLanguages()}
      />,
    );

    const toggle = screen.getByRole("button", { name: /where i used python/i });
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(toggle);
    expect(screen.getByText("Built the API.")).toBeTruthy();
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    fireEvent.click(toggle);
    expect(screen.queryByText("Built the API.")).toBeNull();
  });

  it("renders degree and credentials without grade-point figures", () => {
    const selectors = createSelectors(createPortfolioFixture("one"));

    render(
      <EducationCredentialsSection
        education={selectors.getEducation()}
        certifications={selectors.getCertifications()}
        awards={selectors.getAwards()}
        memberships={selectors.getMemberships()}
      />,
    );

    expect(screen.getByText("First Class")).toBeTruthy();
    expect(screen.getByText("Certificate")).toBeTruthy();
    expect(screen.getByText("Since 1 Jan 2025")).toBeTruthy();
    expect(screen.queryByText(/CGPA|GPA/i)).toBeNull();
  });

  it("omits recommendations when none are eligible and renders consented items", () => {
    const empty = createSelectors(createPortfolioFixture("empty"));
    const one = createSelectors(createPortfolioFixture("one"));

    const { rerender } = render(
      <RecommendationsSection recommendations={empty.getRecommendations()} maxToShow={6} />,
    );
    expect(screen.queryByRole("region", { name: /recommendations/i })).toBeNull();

    rerender(
      <RecommendationsSection recommendations={one.getRecommendations()} maxToShow={6} />,
    );
    expect(document.querySelector("blockquote")?.textContent).toContain("A useful recommendation.");
    expect(screen.getByText("Email")).toBeTruthy();
  });

  it("keeps recommendations available when there are no experience entries", () => {
    const selectors = createSelectors(createPortfolioFixture("one"));

    render(
      <ExperienceTimeline
        groups={[]}
        projects={[]}
        experienceYears="4+ since 2022"
        onProjectNavigate={vi.fn()}
        recommendations={selectors.getRecommendations()}
      />,
    );

    expect(screen.getByRole("region", { name: /recommendations/i })).toBeTruthy();
    expect(screen.queryByText("Work Experience")).toBeNull();
  });

  it("supports three-item grids and expands longer recommendation lists", () => {
    const data = createPortfolioFixture("many");
    const selectors = createSelectors(data);
    const { rerender } = render(
      <RecommendationsSection recommendations={selectors.getRecommendations().slice(0, 3)} maxToShow={6} />,
    );
    expect(document.querySelectorAll("blockquote")[0].textContent).toContain("Recommendation 0.");
    expect(document.querySelectorAll("blockquote")[2].textContent).toContain("Recommendation 2.");
    expect(screen.getByRole("region", { name: /recommendations/i })).toBeTruthy();

    rerender(
      <RecommendationsSection recommendations={selectors.getRecommendations()} maxToShow={6} />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Show more" }));
    expect(document.querySelectorAll("blockquote")).toHaveLength(30);
    expect(document.querySelectorAll("blockquote")[29].textContent).toContain("Recommendation 29.");
    expect(screen.getByRole("button", { name: "Next recommendation" })).toBeTruthy();
    expect(screen.getAllByRole("button", { name: /show recommendation/i })).toHaveLength(30);
  });
});
