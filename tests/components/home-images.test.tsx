import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { home as homeJson } from "../../src/data/config.json";
import { homeSchema } from "../../src/data/home.schema";

vi.mock("virtual:config/asset-manifest", () => ({
  assetFiles: [
    "john.webp",
    "case-studies/real-estate-dashboard-640.webp",
    "case-studies/real-estate-dashboard-1280.webp",
  ],
}));

import { HomeAbout } from "../../src/components/home/HomeAbout";
import { HomeArtifactFrame } from "../../src/components/home/HomeArtifactFrame";

const data = homeSchema.parse(homeJson);

describe("homepage images with files present in the manifest", () => {
  it("renders the portrait and falls back to the monogram on error", () => {
    const { container } = render(<MemoryRouter><HomeAbout data={data} number={1} /></MemoryRouter>);
    const image = container.querySelector("img");
    if (!image) throw new Error("Expected the profile image when the manifest lists it.");
    expect(image.getAttribute("src")).toBe("/images/john.webp");
    fireEvent.error(image);
    expect(screen.getByRole("img", { name: data.ui.profileImageLabel }).textContent)
      .toBe(data.ui.profileImageFallback);
  });

  it("renders a case-study screenshot with srcSet from the manifest", () => {
    const useCase = data.useCases.find((item) => item.id === "rental-rate-monitoring");
    if (!useCase) throw new Error("Expected the rental-rate-monitoring case study.");
    const { container } = render(<HomeArtifactFrame useCase={useCase} />);
    const image = container.querySelector("img");
    if (!image) throw new Error("Expected a screenshot image when the manifest lists it.");
    expect(image.getAttribute("src")).toBe("/images/case-studies/real-estate-dashboard-1280.webp");
    expect(image.getAttribute("srcset")).toContain("real-estate-dashboard-640.webp 640w");
    expect(image.getAttribute("srcset")).toContain("real-estate-dashboard-1280.webp 1280w");
  });

  it("shows the typographic placeholder when a screenshot has no files", () => {
    const useCase = data.useCases.find((item) => item.id === "rfp-bid-intelligence");
    if (!useCase) throw new Error("Expected the rfp-bid-intelligence case study.");
    const { container } = render(<HomeArtifactFrame useCase={useCase} />);
    expect(container.querySelector("img")).toBeNull();
    expect(container.textContent).toContain(useCase.title);
  });
});
