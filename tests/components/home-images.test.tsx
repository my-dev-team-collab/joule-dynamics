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
    "case-studies/humanitarian-overview-640.webp",
    "case-studies/humanitarian-overview-1280.webp",
    "case-studies/humanitarian-displacement-640.webp",
    "case-studies/humanitarian-displacement-1280.webp",
    "case-studies/humanitarian-gaps-640.webp",
    "case-studies/humanitarian-gaps-1280.webp",
    "case-studies/humanitarian-command-640.webp",
    "case-studies/humanitarian-command-1280.webp",
    "case-studies/nexus-findings-640.webp",
    "case-studies/nexus-findings-1280.webp",
    "case-studies/nexus-summary-640.webp",
    "case-studies/nexus-summary-1280.webp",
    "case-studies/nexus-new-crawl-640.webp",
    "case-studies/nexus-new-crawl-1280.webp",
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

  it("renders a swipeable carousel when a case study has a screenshot gallery", () => {
    const useCase = data.useCases.find((item) => item.id === "humanitarian-data-pipeline");
    if (!useCase) throw new Error("Expected the humanitarian-data-pipeline case study.");
    const { container } = render(<HomeArtifactFrame useCase={useCase} />);
    const images = container.querySelectorAll(".home-carousel-slide img");
    expect(images).toHaveLength(4);
    expect(images[0].getAttribute("src")).toBe("/images/case-studies/humanitarian-overview-1280.webp");
    expect(images[3].getAttribute("src")).toBe("/images/case-studies/humanitarian-command-1280.webp");
    expect(screen.getByText("1 of 4").textContent).toBe("1 of 4");
    expect((screen.getByRole("button", { name: "Previous screenshot" }) as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Next screenshot" }));
    expect(screen.getByText("2 of 4").textContent).toBe("2 of 4");
    expect(container.querySelector("figcaption")?.textContent).toBe("Displacement and IDPs");
    fireEvent.click(screen.getByRole("button", { name: "Show screenshot 4: Command centre dashboard" }));
    expect(screen.getByText("4 of 4").textContent).toBe("4 of 4");
    expect((screen.getByRole("button", { name: "Next screenshot" }) as HTMLButtonElement).disabled).toBe(true);
  });

  it("renders a swipeable carousel for the Nexus console screenshots", () => {
    const useCase = data.useCases.find((item) => item.id === "site-audit-crawler");
    if (!useCase) throw new Error("Expected the site-audit-crawler case study.");
    const { container } = render(<HomeArtifactFrame useCase={useCase} />);
    const images = container.querySelectorAll(".home-carousel-slide img");
    expect(images).toHaveLength(3);
    expect(images[0].getAttribute("src")).toBe("/images/case-studies/nexus-findings-1280.webp");
    expect(images[1].getAttribute("src")).toBe("/images/case-studies/nexus-summary-1280.webp");
    expect(images[2].getAttribute("src")).toBe("/images/case-studies/nexus-new-crawl-1280.webp");
    expect(screen.getByText("1 of 3").textContent).toBe("1 of 3");
    expect(container.querySelector("figcaption")?.textContent).toBe("Findings review");
  });
});
