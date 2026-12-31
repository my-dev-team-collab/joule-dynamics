import { fireEvent, render, screen, within } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { home as homeJson } from "../../src/data/config.json";
import { homeSchema } from "../../src/data/home.schema";

vi.mock("virtual:config/asset-manifest", () => ({
  assetFiles: [
    "john.webp",
    "case-studies/real-estate-dashboard-640.webp",
    "case-studies/real-estate-dashboard-1280.webp",
    "case-studies/real-estate-pulse-chat-640.webp",
    "case-studies/real-estate-pulse-chat-1280.webp",
    "case-studies/real-estate-alert-email-640.webp",
    "case-studies/real-estate-alert-email-1280.webp",
    "case-studies/real-estate-miami-snapshot-640.webp",
    "case-studies/real-estate-miami-snapshot-1280.webp",
    "case-studies/real-estate-report-export-640.webp",
    "case-studies/real-estate-report-export-1280.webp",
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
    "case-studies/accountants-records-chaser-concept-640.webp",
    "case-studies/accountants-records-chaser-concept-1280.webp",
    "case-studies/insurance-renewal-chasing-concept-640.webp",
    "case-studies/insurance-renewal-chasing-concept-1280.webp",
    "case-studies/mortgage-document-chasing-concept-640.webp",
    "case-studies/mortgage-document-chasing-concept-1280.webp",
    "case-studies/progress-report-automation-concept-640.webp",
    "case-studies/progress-report-automation-concept-1280.webp",
    "case-studies/compliance-audit-engine-concept-640.webp",
    "case-studies/compliance-audit-engine-concept-1280.webp",
    "case-studies/whatsapp-catalogue-assistant-concept-640.webp",
    "case-studies/whatsapp-catalogue-assistant-concept-1280.webp",
    "case-studies/lettings-agent-chaser-concept-640.webp",
    "case-studies/lettings-agent-chaser-concept-1280.webp",
    "case-studies/invoice-receipt-extraction-concept-640.webp",
    "case-studies/invoice-receipt-extraction-concept-1280.webp",
    "case-studies/b2b-lead-list-concept-640.webp",
    "case-studies/b2b-lead-list-concept-1280.webp",
  ],
}));

import { HomeAbout } from "../../src/components/home/HomeAbout";
import { HomeArtifactFrame } from "../../src/components/home/HomeArtifactFrame";

const data = homeSchema.parse(homeJson);

describe("homepage images with files present in the manifest", () => {
  it("renders the portrait and falls back to the monogram on error", () => {
    const { container } = render(<MemoryRouter><HomeAbout data={data} number={1} /></MemoryRouter>);
    // The section photograph leads the section now, so the first img in
    // the section is the stock placeholder; the portrait is the image
    // inside the profile frame.
    const image = container.querySelector(".home-profile-image img");
    if (!image) throw new Error("Expected the profile image when the manifest lists it.");
    expect(image.getAttribute("src")).toBe("/images/john.webp");
    fireEvent.error(image);
    expect(screen.getByRole("img", { name: data.ui.profileImageLabel }).textContent)
      .toBe(data.ui.profileImageFallback);
  });

  it("renders a case-study screenshot with srcSet from the manifest", () => {
    const useCase = data.useCases.find((item) => item.id === "real-estate-market-intelligence");
    if (!useCase) throw new Error("Expected the real-estate-market-intelligence case study.");
    const { container } = render(<HomeArtifactFrame useCase={useCase} ui={data.ui} />);
    const image = container.querySelector("img");
    if (!image) throw new Error("Expected a screenshot image when the manifest lists it.");
    expect(image.getAttribute("src")).toBe("/images/case-studies/real-estate-dashboard-1280.webp");
    expect(image.getAttribute("srcset")).toContain("real-estate-dashboard-640.webp 640w");
    expect(image.getAttribute("srcset")).toContain("real-estate-dashboard-1280.webp 1280w");
  });

  it("shows the typographic placeholder when a screenshot has no files", () => {
    const useCase = data.useCases.find((item) => item.id === "rfp-bid-intelligence");
    if (!useCase) throw new Error("Expected the rfp-bid-intelligence case study.");
    const { container } = render(<HomeArtifactFrame useCase={useCase} ui={data.ui} />);
    expect(container.querySelector("img")).toBeNull();
    expect(container.textContent).toContain(useCase.title);
  });

  it("renders a try-it link for a link demo instead of the placeholder", () => {
    const useCase = data.useCases.find((item) => item.id === "website-answer-assistant");
    if (!useCase) throw new Error("Expected the website-answer-assistant case study.");
    if (useCase.demo.kind !== "link") throw new Error("Expected a link demo for the ZIT assistant case study.");
    const { container } = render(<HomeArtifactFrame useCase={useCase} ui={data.ui} />);
    expect(container.querySelector("img")).toBeNull();
    const link = screen.getByRole("link", { name: useCase.demo.label });
    expect((link as HTMLAnchorElement).getAttribute("href")).toBe(useCase.demo.url);
    expect(link.getAttribute("target")).toBe("_blank");
    expect(link.getAttribute("rel")).toContain("noopener");
  });

  it("keeps the typographic placeholder for a demo with kind none", () => {
    const useCase = data.useCases.find((item) => item.id === "sensor-data-backend");
    if (!useCase) throw new Error("Expected the sensor-data-backend case study.");
    if (useCase.demo.kind !== "none") throw new Error("Expected a none demo for the sensor case study.");
    const { container } = render(<HomeArtifactFrame useCase={useCase} ui={data.ui} />);
    expect(container.querySelector("img")).toBeNull();
    expect(container.querySelector("a")).toBeNull();
    expect(container.textContent).toContain(useCase.title);
  });

  it("renders a swipeable carousel when a case study has a screenshot gallery", () => {
    const useCase = data.useCases.find((item) => item.id === "humanitarian-data-pipeline");
    if (!useCase) throw new Error("Expected the humanitarian-data-pipeline case study.");
    const { container } = render(<HomeArtifactFrame useCase={useCase} ui={data.ui} />);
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
    const { container } = render(<HomeArtifactFrame useCase={useCase} ui={data.ui} />);
    const images = container.querySelectorAll(".home-carousel-slide img");
    expect(images).toHaveLength(3);
    expect(images[0].getAttribute("src")).toBe("/images/case-studies/nexus-findings-1280.webp");
    expect(images[1].getAttribute("src")).toBe("/images/case-studies/nexus-summary-1280.webp");
    expect(images[2].getAttribute("src")).toBe("/images/case-studies/nexus-new-crawl-1280.webp");
    expect(screen.getByText("1 of 3").textContent).toBe("1 of 3");
    expect(container.querySelector("figcaption")?.textContent).toBe("Findings review");
  });

  it("never forces a screenshot into a fixed-ratio box", () => {
    const useCase = data.useCases.find((item) => item.id === "humanitarian-data-pipeline");
    if (!useCase) throw new Error("Expected the humanitarian-data-pipeline case study.");
    const { container } = render(<HomeArtifactFrame useCase={useCase} ui={data.ui} />);
    // The old width/height attributes forced a 4:3 box, and object-fit:
    // cover cropped the image to fill it — KPI tiles were cut off on
    // mobile. The image now keeps its natural ratio with object-fit:
    // contain, so nothing is cropped at any viewport.
    for (const image of container.querySelectorAll(".home-carousel-slide img")) {
      expect(image.getAttribute("width")).toBeNull();
      expect(image.getAttribute("height")).toBeNull();
    }
  });

  it("renders no lightbox on the server and opens one on tap", () => {
    const useCase = data.useCases.find((item) => item.id === "humanitarian-data-pipeline");
    if (!useCase) throw new Error("Expected the humanitarian-data-pipeline case study.");
    const serverHtml = renderToString(<HomeArtifactFrame useCase={useCase} ui={data.ui} />);
    // The overlay itself must be absent; the trigger buttons
    // (home-lightbox-trigger) are meant to be in the server HTML.
    expect(serverHtml).not.toContain('class="home-lightbox"');

    render(<HomeArtifactFrame useCase={useCase} ui={data.ui} />);
    expect(document.querySelector(".home-lightbox")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Enlarge screenshot: Executive overview" }));
    const lightbox = document.querySelector(".home-lightbox");
    if (!lightbox) throw new Error("Expected the lightbox after tapping a screenshot.");
    // getByRole scoped to the lightbox cannot match the lightbox
    // element itself, so the dialog role is queried from the screen.
    expect(screen.getByRole("dialog")).toBeTruthy();
    expect((within(lightbox).getByRole("img") as HTMLImageElement).getAttribute("src"))
      .toBe("/images/case-studies/humanitarian-overview-1280.webp");
    expect(within(lightbox).getByText("1 of 4").textContent).toBe("1 of 4");

    fireEvent.click(within(lightbox).getByRole("button", { name: "Next screenshot" }));
    expect((within(lightbox).getByRole("img") as HTMLImageElement).getAttribute("src"))
      .toBe("/images/case-studies/humanitarian-displacement-1280.webp");
    expect(within(lightbox).getByText("2 of 4").textContent).toBe("2 of 4");

    fireEvent.keyDown(document, { key: "Escape" });
    expect(document.querySelector(".home-lightbox")).toBeNull();
  });

  it("renders a proposal concept mock with its caption", () => {
    const useCase = data.useCases.find((item) => item.id === "accountants-records-chaser");
    if (!useCase) throw new Error("Expected the accountants-records-chaser case study.");
    const { container } = render(<HomeArtifactFrame useCase={useCase} ui={data.ui} />);
    const image = container.querySelector("img");
    if (!image) throw new Error("Expected the concept mock image when the manifest lists it.");
    expect(image.getAttribute("src")).toBe("/images/case-studies/accountants-records-chaser-concept-1280.webp");
    expect(image.getAttribute("srcset")).toContain("accountants-records-chaser-concept-640.webp 640w");
    expect(container.querySelector("figcaption")?.textContent).toBe("Concept mock, not a live product");
  });

  it("opens the lightbox from the first carousel screenshot and closes it", () => {
    const useCase = data.useCases.find((item) => item.id === "real-estate-market-intelligence");
    if (!useCase) throw new Error("Expected the real-estate-market-intelligence case study.");
    render(<HomeArtifactFrame useCase={useCase} ui={data.ui} />);
    fireEvent.click(screen.getByRole("button", { name: "Enlarge screenshot: Real-estate dashboard capture" }));
    const lightbox = document.querySelector(".home-lightbox");
    if (!lightbox) throw new Error("Expected the lightbox after tapping a screenshot.");
    expect((within(lightbox).getByRole("img") as HTMLImageElement).getAttribute("src"))
      .toBe("/images/case-studies/real-estate-dashboard-1280.webp");
    fireEvent.click(within(lightbox).getByRole("button", { name: "Close screenshot viewer" }));
    expect(document.querySelector(".home-lightbox")).toBeNull();
  });
});
