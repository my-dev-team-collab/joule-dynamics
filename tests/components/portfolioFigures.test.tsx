import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { PortfolioIsoFigure } from "../../src/components/portfolio/PortfolioIsoFigure";
import { WorkshopFloorFigure } from "../../src/components/portfolio/WorkshopFloorFigure";
import { getTowerFloorLayout, getWorkshopVisual } from "../../src/data/portfolio-visuals";
import { createPortfolioFixture } from "../fixtures/portfolio";

describe("portfolio figures", () => {
  it("preserves baseline tower heights and compresses expanded stacks", () => {
    expect(getTowerFloorLayout(4).towerHeight).toBe(119);
    expect(getTowerFloorLayout(0).floorCount).toBe(0);
    expect(getTowerFloorLayout(6).towerHeight).toBeLessThanOrEqual(119);
    expect(getTowerFloorLayout(12).towerHeight).toBeLessThanOrEqual(119);
  });

  it("filters by tower, clears on repeated activation, and opens a floor project", () => {
    const project = createPortfolioFixture("one").projects[0];
    const onSelectCategory = vi.fn();
    const onSelectProject = vi.fn();
    const props = {
      projects: [project],
      onSelectCategory,
      onSelectProject,
    };
    const { rerender } = render(<PortfolioIsoFigure {...props} />);
    const tower = screen.getByRole("button", {
      name: "Agentic RAG, 1 project. Filter by domain.",
    });

    fireEvent.keyDown(tower, { key: "Enter" });
    expect(onSelectCategory).toHaveBeenLastCalledWith("Agentic RAG");
    expect(screen.getByText("1 project")).toBeTruthy();

    rerender(<PortfolioIsoFigure {...props} selectedCategory="Agentic RAG" />);
    fireEvent.keyDown(screen.getByRole("button", {
      name: "Agentic RAG, 1 project. Filter by domain.",
    }), { key: " " });
    expect(onSelectCategory).toHaveBeenLastCalledWith("All");

    fireEvent.click(screen.getByRole("button", {
      name: /view project p1 details and filter agentic rag/i,
    }));
    expect(onSelectCategory).toHaveBeenLastCalledWith("All");
    expect(onSelectProject).toHaveBeenCalledWith(project);
  });

  it("uses a generic stack when project visual metadata is missing or unknown", () => {
    const project = createPortfolioFixture("unknown-values").projects[0];
    const visual = getWorkshopVisual(project, 0);

    expect(visual.isGeneric).toBe(true);
    expect(visual.bladeLabel).toBe("PROJECT 1");
    expect(visual.tiers.map((tier) => tier.title)).toEqual([
      "PROJECT INPUT",
      "TECHNICAL APPROACH",
      "PROJECT DETAILS",
    ]);

    render(
      <WorkshopFloorFigure
        projects={[project]}
        onSelectProjectForModal={vi.fn()}
      />,
    );
    expect(screen.getAllByText("PROJECT INPUT")).toHaveLength(2);
  });

  it("does not start idle animation when reduced motion is enabled", () => {
    const setInterval = vi.spyOn(window, "setInterval");
    render(<PortfolioIsoFigure projects={createPortfolioFixture("one").projects} />);
    expect(setInterval).not.toHaveBeenCalled();
  });
});
