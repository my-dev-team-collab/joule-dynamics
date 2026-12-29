import { useState, type ReactNode } from "react";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { home as homeJson } from "../../src/data/config.json";
import { HomeAbout } from "../../src/components/home/HomeAbout";
import { HomeCaseDialog } from "../../src/components/home/HomeCaseDialog";
import { HomeCaseStudies } from "../../src/components/home/HomeCaseStudies";
import { HomeContact } from "../../src/components/home/HomeContact";
import { HomeFaq } from "../../src/components/home/HomeFaq";
import { HomeHero } from "../../src/components/home/HomeHero";
import { HomeMobileActionBar } from "../../src/components/home/HomeMobileActionBar";
import { HomeProcess } from "../../src/components/home/HomeProcess";
import { HomeSolutions } from "../../src/components/home/HomeSolutions";
import { HomeTestimonials } from "../../src/components/home/HomeTestimonials";
import { HomePage } from "../../src/pages/HomePage";
import { createHomeSelectors } from "../../src/data/home-selectors";
import { homeSchema } from "../../src/data/home.schema";
import { ThemeProvider } from "../../src/components/theme-provider";
import { ThemeToggle } from "../../src/components/ui/ThemeToggle";
import { Drawer, DrawerContent } from "../../src/components/ui/drawer";
import { auditFormSchema } from "../../src/lib/validations/audit";
import { submitEnquiry } from "../../src/lib/submit-enquiry";

vi.mock("../../src/lib/submit-enquiry", async () => {
  const actual = await vi.importActual<typeof import("../../src/lib/submit-enquiry")>(
    "../../src/lib/submit-enquiry",
  );
  return { ...actual, submitEnquiry: vi.fn().mockResolvedValue(undefined) };
});

const data = homeSchema.parse(homeJson);

function homeFixture(useCaseId: string) {
  const fixture = structuredClone(data);
  fixture.useCases = fixture.useCases.filter((item) => item.id === useCaseId);
  return fixture;
}

function renderWithRouter(element: ReactNode) {
  return render(<MemoryRouter>{element}</MemoryRouter>);
}

function BrowserBackButton() {
  const navigate = useNavigate();
  return <button aria-label="browser-back" onClick={() => navigate(-1)}>Back</button>;
}

function LocationProbe() {
  const location = useLocation();
  return <span data-testid="location">{`${location.pathname}${location.hash}`}</span>;
}

describe("homepage components", () => {
  it("filters case studies by their data-derived status and omits empty title-block cells", () => {
    const selectors = createHomeSelectors(data);
    const allCases = selectors.getUseCases();
    const deliveredCase = allCases.find((item) => item.status === "built");
    const onRequestCase = allCases.find((item) => item.status === "on-request");
    if (!deliveredCase || !onRequestCase) throw new Error("Expected both delivered and on-request cases.");
    const [firstSolution, secondSolution] = selectors.getSolutions();
    if (!firstSolution || !secondSolution) throw new Error("Expected at least two solutions.");
    const fixtureCases = [
      { ...deliveredCase, solutionIds: [firstSolution.id] },
      { ...onRequestCase, solutionIds: [secondSolution.id] },
    ];
    const onOpen = vi.fn();
    function CaseStudiesHarness() {
      const [filters, setFilters] = useState({ solutionId: "", status: "" });
      return (
        <HomeCaseStudies
          data={data}
          cases={fixtureCases}
          solutions={selectors.getSolutions()}
          number={1}
          filters={filters}
          onFiltersChange={setFilters}
          getYear={selectors.getYear}
          onOpen={onOpen}
        />
      );
    }

    const { container } = render(<CaseStudiesHarness />);
    fireEvent.click(screen.getByRole("button", { name: "Proposal" }));
    expect(container.querySelectorAll(".home-case-card")).toHaveLength(1);
    expect(container.querySelectorAll(".home-title-block dt")).toHaveLength(2);
    expect(container.textContent).not.toContain("source notes");
    expect(container.textContent).not.toContain("N/A");

    fireEvent.click(screen.getByRole("button", { name: "Delivered" }));
    expect(container.querySelectorAll(".home-case-card")).toHaveLength(1);

    const solutionFilters = within(
      screen.getByRole("group", { name: data.ui.filterBySolution }),
    );
    fireEvent.click(solutionFilters.getByRole("button", { name: firstSolution.title }));
    expect(container.querySelectorAll(".home-case-card")).toHaveLength(1);
    fireEvent.click(solutionFilters.getByRole("button", { name: secondSolution.title }));
    expect(container.querySelectorAll(".home-case-card")).toHaveLength(0);
    fireEvent.click(screen.getByRole("button", { name: "Proposal" }));
    expect(container.querySelectorAll(".home-case-card")).toHaveLength(1);
  });

  it("renders consented testimonials and leaves the section absent when none are eligible", () => {
    const testimonials = [
      { id: "private", consent: false, quote: "Private", role: "Client" },
      { id: "approved", consent: true, quote: "Approved words.", role: "Project lead", source: "Email" },
    ];
    const fixture = homeSchema.parse({ ...data, testimonials });
    const selectors = createHomeSelectors(fixture);
    const { container, rerender } = render(
      <HomeTestimonials data={fixture} testimonials={selectors.getTestimonials()} number={1} />,
    );
    expect(container.querySelectorAll("figure")).toHaveLength(1);
    expect(container.textContent).toContain("Approved words.");
    expect(container.textContent).not.toContain("Private");

    const threeTestimonials = Array.from({ length: 3 }, (_, index) => ({
      id: `three-${index}`,
      consent: true,
      quote: `Approved recommendation ${index}.`,
      role: "Project lead",
    }));
    const threeData = homeSchema.parse({ ...data, testimonials: threeTestimonials });
    rerender(
      <HomeTestimonials
        data={threeData}
        testimonials={createHomeSelectors(threeData).getTestimonials()}
        number={1}
      />,
    );
    expect(container.querySelectorAll("figure")).toHaveLength(3);

    const manyTestimonials = Array.from({ length: 7 }, (_, index) => ({
      id: `many-${index}`,
      consent: true,
      quote: `Approved recommendation ${index}.`,
      role: "Project lead",
    }));
    const manyData = homeSchema.parse({ ...data, testimonials: manyTestimonials });
    rerender(
      <HomeTestimonials
        data={manyData}
        testimonials={createHomeSelectors(manyData).getTestimonials()}
        number={1}
      />,
    );
    expect(container.querySelectorAll("figure")).toHaveLength(6);
    fireEvent.click(screen.getByRole("button", { name: data.ui.showMore }));
    expect(container.querySelectorAll("figure")).toHaveLength(7);

    rerender(
      <HomeTestimonials data={fixture} testimonials={[]} number={1} />,
    );
    expect(container.querySelectorAll("figure")).toHaveLength(0);
  });

  it("steps through the six-step process without navigating", () => {
    const { container } = render(
      <MemoryRouter>
        <HomeProcess data={data} number={1} />
        <LocationProbe />
      </MemoryRouter>,
    );
    expect(data.howItWorks.steps).toHaveLength(6);
    expect(screen.getByRole("heading", { name: "Free 10-minute audit" })).toBeTruthy();
    expect(container.textContent).toContain("We look at one workflow");
    fireEvent.click(screen.getByRole("button", { name: /Design/ }));
    expect(screen.getByRole("heading", { name: "Design" })).toBeTruthy();
    expect(container.textContent).toContain("I design the solution");
    expect(container.textContent).toContain("03 / 06");
    fireEvent.click(screen.getByRole("button", { name: data.ui.stepperNext }));
    expect(screen.getByRole("heading", { name: "Build" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: data.ui.stepperPrevious }));
    expect(screen.getByRole("heading", { name: "Design" })).toBeTruthy();
    expect(screen.getByTestId("location").textContent).toBe("/");
  });

  it("shows the booking checklist beside the contact form without changing the fields", () => {
    const selectors = createHomeSelectors(data);
    renderWithRouter(
      <HomeContact
        data={data}
        solutions={selectors.getSolutions()}
        number={1}
        onContactVisible={() => undefined}
      />,
    );
    expect(screen.getByRole("heading", { name: data.contact.coverHeading })).toBeTruthy();
    for (const item of data.contact.coverItems) {
      expect(screen.getByText(item)).toBeTruthy();
    }
    expect(screen.getByText(data.contact.coverNote)).toBeTruthy();
    expect(screen.getByPlaceholderText(data.ui.contactEmailPlaceholder)).toBeTruthy();
    expect(screen.getByPlaceholderText(data.ui.contactWhatsAppPlaceholder)).toBeTruthy();
  });

  it("shows the call booking button with the live booking URL, and hides it until a booking URL is set", () => {
    const selectors = createHomeSelectors(data);
    const unbooked = structuredClone(data);
    delete unbooked.contact.bookingUrl;
    const { unmount } = renderWithRouter(
      <HomeContact
        data={unbooked}
        solutions={selectors.getSolutions()}
        number={1}
        onContactVisible={() => undefined}
      />,
    );
    expect(screen.queryByRole("link", { name: data.contact.bookingLabel })).toBeNull();
    unmount();

    renderWithRouter(
      <HomeContact
        data={data}
        solutions={selectors.getSolutions()}
        number={1}
        onContactVisible={() => undefined}
      />,
    );
    const link = screen.getByRole("link", { name: data.contact.bookingLabel });
    expect(link.getAttribute("href")).toBe("https://calendar.app.google/TnUuKsrS6d1ooN1k7");
    expect(link.getAttribute("target")).toBe("_blank");
  });

  it("toggles between dark and light only, defaulting to dark", () => {
    localStorage.clear();
    const { unmount } = render(
      <ThemeProvider defaultTheme="dark" storageKey="joule-ui-theme">
        <ThemeToggle />
      </ThemeProvider>,
    );
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    const button = screen.getByRole("button", { name: "Toggle theme" });
    expect(screen.queryByText("LIGHT_MODE")).toBeNull();
    expect(screen.queryByText("DARK_MODE")).toBeNull();
    expect(screen.queryByText("SYSTEM_DEFAULT")).toBeNull();
    fireEvent.click(button);
    expect(document.documentElement.classList.contains("light")).toBe(true);
    expect(localStorage.getItem("joule-ui-theme")).toBe("light");
    fireEvent.click(button);
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(localStorage.getItem("joule-ui-theme")).toBe("dark");
    unmount();
    document.documentElement.classList.remove("dark", "light");
  });

  it("keeps a rounded top on the bottom sheet", () => {
    render(
      <Drawer open>
        <DrawerContent>Sheet</DrawerContent>
      </Drawer>,
    );
    const content = screen.getByText("Sheet").closest("[data-slot='drawer-content']");
    expect(content?.className).toContain("rounded-t-[0.5rem]");
    expect(content?.className).not.toContain(
      "data-[vaul-drawer-direction=bottom]:rounded-none",
    );
  });

  it("scrolls the case inside the bottom sheet on a narrow screen", async () => {
    const useCase = data.useCases.find((item) => item.id === "accountants-records-chaser");
    if (!useCase) throw new Error("Expected the accountants proposal case.");
    render(
      <HomeCaseDialog
        data={data}
        useCase={useCase}
        testimonial={() => undefined}
        onOpenChange={vi.fn()}
        onDiscuss={vi.fn()}
      />,
    );
    // The sheet is the mobile branch: matchMedia reports a narrow viewport
    // in tests, so the drawer mounts after the mount effect runs.
    const scroller = await waitFor(() => {
      const element = document.querySelector(".home-case-sheet-scroll");
      if (!element) throw new Error("Expected the sheet scroll container.");
      return element;
    });
    // Vaul sets touch-action: none on [data-vaul-drawer], which kills
    // native touch scrolling of the drawer element itself, so the sheet
    // never scrolled on a phone. The scrollable area must be this inner
    // element: constrained height, overflow-y auto, and the drawer
    // content itself must not be the scroller.
    expect(scroller.className).toContain("overflow-y-auto");
    expect(scroller.className).toContain("flex-1");
    expect(scroller.className).toContain("min-h-0");
    const drawerContent = scroller.closest("[data-slot='drawer-content']");
    expect(drawerContent?.className).not.toContain("overflow-y-auto");
    expect(drawerContent?.className).toContain("overflow-hidden");
    // Drag handle, backdrop dismiss and close button are untouched.
    expect(document.querySelector("[data-slot='drawer-content']")).not.toBeNull();
    expect(screen.getByRole("button", { name: "Close" })).toBeTruthy();
  });

  it("scrolls the case inside the desktop dialog", async () => {
    vi.spyOn(window, "matchMedia").mockImplementation((query: string) => ({
      matches: true,
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));
    const useCase = data.useCases.find((item) => item.id === "accountants-records-chaser");
    if (!useCase) throw new Error("Expected the accountants proposal case.");
    render(
      <HomeCaseDialog
        data={data}
        useCase={useCase}
        testimonial={() => undefined}
        onOpenChange={vi.fn()}
        onDiscuss={vi.fn()}
      />,
    );
    const content = await waitFor(() => {
      const element = document.querySelector("[data-slot='dialog-content']");
      if (!element) throw new Error("Expected the dialog content.");
      return element;
    });
    expect(content.className).toContain("overflow-y-auto");
    expect(content.className).toContain("max-h-[92dvh]");
  });

  it("heads the case studies with the outcomes line", () => {
    const selectors = createHomeSelectors(data);
    renderWithRouter(
      <HomeCaseStudies
        data={data}
        cases={selectors.getUseCases()}
        solutions={selectors.getSolutions()}
        number={1}
        filters={{ solutionId: "", status: "" }}
        onFiltersChange={() => undefined}
        getYear={selectors.getYear}
        onOpen={() => undefined}
      />,
    );
    expect(screen.getByRole("heading", { name: "Real systems. Real outcomes." })).toBeTruthy();
    expect(screen.getByText(data.sections.caseStudies.intro)).toBeTruthy();
  });

  it("tags each problem with the tech from its linked case studies", () => {
    const selectors = createHomeSelectors(data);
    const { container } = renderWithRouter(
      <HomeSolutions
        data={data}
        solutions={selectors.getSolutions()}
        cases={selectors.getUseCases()}
        number={1}
        onChoose={() => undefined}
      />,
    );
    expect(container.querySelectorAll(".home-solution-tags")).toHaveLength(6);
    expect(screen.getAllByText("Python").length).toBeGreaterThan(0);
    expect(screen.getAllByText("FastAPI").length).toBeGreaterThan(0);
    expect(screen.getByText("Google Maps")).toBeTruthy();
  });

  it("never renders placeholder testimonials and always offers the next story", () => {
    const selectors = createHomeSelectors(data);
    // The placeholder layout samples were removed on 29 Dec 2026 because
    // the production build rejects them; nothing placeholder may reach
    // the page, and the section renders its empty state until real
    // testimonials arrive.
    expect(data.testimonials.filter((item) => item._placeholder)).toHaveLength(0);
    expect(selectors.getTestimonials()).toHaveLength(0);
    const { container } = render(
      <HomeTestimonials data={data} testimonials={selectors.getTestimonials()} number={1} />,
    );
    expect(container.querySelectorAll("figure")).toHaveLength(0);
    expect(container.textContent).not.toContain("Sample Client");
    expect(container.textContent).not.toContain("5.0");
    expect(screen.getByRole("heading", { name: data.ui.yourStoryNextHeading })).toBeTruthy();
    expect(screen.getByText(data.ui.noTestimonialLabel)).toBeTruthy();
    const storyLink = screen.getByRole("link", { name: new RegExp(data.ui.yourStoryNextCta) });
    expect(storyLink.getAttribute("href")).toBe("#contact");
  });

  it("shows the verified proof strip and the curated stack marquee under the hero", () => {
    const selectors = createHomeSelectors(data);
    const { container } = renderWithRouter(
      <HomeHero data={data} solutions={selectors.getSolutions()} />,
    );
    for (const item of data.hero.proofStrip) {
      expect(screen.getByText(item.label)).toBeTruthy();
    }
    expect(screen.getByText("19")).toBeTruthy();
    expect(screen.getByText("1,000")).toBeTruthy();
    expect(screen.getByText("4")).toBeTruthy();
    expect(container.querySelectorAll(".home-stack-track ul")).toHaveLength(2);
    const firstList = container.querySelector(".home-stack-track ul");
    const items = firstList
      ? Array.from(firstList.querySelectorAll("li")).map((item) => item.textContent)
      : [];
    expect(items).toEqual(data.hero.stackStrip);
    expect(items).toEqual([
      "Python",
      "FastAPI",
      "PostgreSQL",
      "Supabase",
      "Redis",
      "Claude",
      "OpenAI",
      "MCP",
      "Agent Tools",
      "Agent Orchestration",
      "n8n",
      "Docker",
      "Azure",
      "GCP",
      "RAG",
      "Embeddings",
    ]);
    expect(container.textContent).not.toContain("Gemini 2.5 Flash");
  });

  it("shows a linked, consented testimonial in the case-study detail", () => {
    const testimonial = {
      id: "approved",
      consent: true,
      quote: "The handover was clear.",
      role: "Project lead",
    };
    const fixture = homeSchema.parse({ ...data, testimonials: [testimonial] });
    const useCase = { ...fixture.useCases[0], testimonialIds: [testimonial.id] };
    const onDiscuss = vi.fn();

    render(
      <HomeCaseDialog
        data={fixture}
        useCase={useCase}
        testimonial={(id) => fixture.testimonials.find((item) => item.id === id)}
        onOpenChange={vi.fn()}
        onDiscuss={onDiscuss}
      />,
    );

    expect(screen.getByText(/The handover was clear/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: data.ui.discussCase }));
    expect(onDiscuss).toHaveBeenCalledWith(useCase);
  });

  it("shows a proposal case with its full design and the Proposal badge only", () => {
    const useCase = data.useCases.find((item) => item.id === "accountants-records-chaser");
    if (!useCase || !useCase.proposal) throw new Error("Expected the accountants proposal case.");
    const onDiscuss = vi.fn();

    render(
      <HomeCaseDialog
        data={data}
        useCase={useCase}
        testimonial={() => undefined}
        onOpenChange={vi.fn()}
        onDiscuss={onDiscuss}
      />,
    );

    expect(screen.getByText("Proposal")).toBeTruthy();
    expect(screen.getByRole("heading", { name: data.ui.deliveryScopeHeading })).toBeTruthy();
    expect(screen.getByRole("heading", { name: data.ui.challengeSolutionHeading })).toBeTruthy();
    expect(screen.getByText(useCase.proposal.challengeSolution[0].challenge)).toBeTruthy();
    expect(screen.getByRole("heading", { name: data.ui.architectureHeading })).toBeTruthy();
    expect(screen.getByText(useCase.proposal.architecture[0])).toBeTruthy();
    expect(screen.getByRole("heading", { name: data.ui.guardrailsHeading })).toBeTruthy();
    expect(screen.getByRole("heading", { name: data.ui.capabilitiesHeading })).toBeTruthy();
    expect(screen.getByRole("heading", { name: data.ui.phasesHeading })).toBeTruthy();
    expect(screen.getByRole("heading", { name: data.ui.impactHeading })).toBeTruthy();
    // The badge alone carries the proposal disclaimer: no proposal note,
    // no per-item illustrative labels, and no all-figures note.
    expect(screen.queryByText(/this system is not built yet/)).toBeNull();
    expect(screen.queryByText("Illustrative target")).toBeNull();
    expect(screen.queryByText(/illustrative targets, not measured results/)).toBeNull();
    expect(screen.getByText(useCase.proposal.impact[0].value)).toBeTruthy();
  });

  it("shows the try-it link in the case detail for a link demo", () => {
    const useCase = data.useCases.find((item) => item.id === "website-answer-assistant");
    if (!useCase) throw new Error("Expected the website-answer-assistant case study.");
    if (useCase.demo.kind !== "link") throw new Error("Expected a link demo for the ZIT assistant case study.");
    const onDiscuss = vi.fn();

    render(
      <HomeCaseDialog
        data={data}
        useCase={useCase}
        testimonial={() => undefined}
        onOpenChange={vi.fn()}
        onDiscuss={onDiscuss}
      />,
    );

    const link = screen.getByRole("link", { name: useCase.demo.label });
    expect((link as HTMLAnchorElement).getAttribute("href")).toBe(useCase.demo.url);
    expect(link.getAttribute("target")).toBe("_blank");
    expect(link.getAttribute("rel")).toContain("noopener");
    // The discuss action stays beside it, unchanged.
    expect(screen.getByRole("button", { name: data.ui.discussCase })).toBeTruthy();
  });

  it("shows the portrait now that the portrait file exists", () => {
    const { container } = renderWithRouter(<HomeAbout data={data} number={1} />);
    const image = container.querySelector("img");
    if (!image) throw new Error("Expected the profile image when the portrait file exists.");
    expect(image.getAttribute("src")).toBe("/images/john.webp");
    expect(image.getAttribute("alt")).toBe(data.about.photo.alt);
  });

  it("hides the mobile contact bar while the contact section is visible", () => {
    const { rerender } = render(<HomeMobileActionBar data={data} contactVisible={false} />);
    expect(data.ui.mobileWhatsAppLabel).toBe("WhatsApp me");
    expect(screen.getByRole("link", { name: data.ui.mobileWhatsAppLabel })).toBeTruthy();

    rerender(<HomeMobileActionBar data={data} contactVisible />);
    expect(screen.queryByRole("complementary", { name: "Contact shortcuts" })).toBeNull();
  });

  it("renders one main heading, links to the portfolio, and opens FAQ answers", async () => {
    vi.spyOn(window, "scrollTo").mockImplementation(() => undefined);
    const fixture = homeFixture("real-estate-market-intelligence");
    render(
      <ThemeProvider defaultTheme="dark">
        <MemoryRouter initialEntries={["/"]}>
          <HomePage sourceData={fixture} />
        </MemoryRouter>
      </ThemeProvider>,
    );

    expect(document.querySelectorAll("h1")).toHaveLength(1);
    expect(screen.getAllByText(data.footer.brand).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/John Albarka Ibrahim/).length).toBeGreaterThan(0);
    expect(screen.getAllByRole("link", { name: /Engineering portfolio/i }).length).toBeGreaterThan(0);
    expect(screen.queryByRole("link", { name: "Live systems" })).toBeNull();
    expect(screen.getByRole("link", { name: "Real-estate monitor" }).getAttribute("href")).toBe("/real-estate");
    await waitFor(() => expect(document.querySelector("#testimonials")).not.toBeNull());
    expect(document.getElementById(`faq-answer-${data.faq[0].id}`)?.hasAttribute("hidden")).toBe(true);
  });

  it("opens a case detail from its deep link and closes it with Escape", async () => {
    vi.spyOn(window, "scrollTo").mockImplementation(() => undefined);
    const fixture = homeFixture("real-estate-market-intelligence");
    render(
      <ThemeProvider defaultTheme="dark">
        <MemoryRouter initialEntries={["/#case-real-estate-market-intelligence"]}>
          <HomePage sourceData={fixture} />
        </MemoryRouter>
      </ThemeProvider>,
    );

    expect(await screen.findByRole("dialog")).toBeTruthy();
    fireEvent.keyDown(document, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("filters the grid and scrolls to it without rewriting the section hash", async () => {
    const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => undefined);
    const fixture = homeFixture("real-estate-market-intelligence");
    render(
      <ThemeProvider defaultTheme="dark">
        <MemoryRouter initialEntries={["/"]}>
          <HomePage sourceData={fixture} />
          <LocationProbe />
        </MemoryRouter>
      </ThemeProvider>,
    );

    // The fixture case is featured and belongs to lead generation and
    // data collection.
    expect(document.querySelectorAll(".home-case-card")).toHaveLength(1);
    const relatedWork = screen.getAllByRole("button", { name: /see related work/i });
    if (relatedWork.length < 2) throw new Error("Expected several related-work buttons.");
    scrollTo.mockClear();
    // Answers from your documents: the fixture case belongs to another
    // problem, so the grid empties and the filter is visible.
    fireEvent.click(relatedWork[1]);
    await waitFor(() => expect(screen.getByTestId("location").textContent).toBe("/#case-studies"));
    expect(document.querySelectorAll(".home-case-card")).toHaveLength(0);
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.getElementById("case-studies")).not.toBeNull();
    // The test environment reports reduced motion, so the section scroll
    // runs with behavior "auto" there; the smooth path is covered by
    // the scrollHomeHash unit tests.
    await waitFor(() => expect(scrollTo).toHaveBeenCalled());
  });

  it("closes a case detail and restores focus when browser history goes back", async () => {
    vi.spyOn(window, "scrollTo").mockImplementation(() => undefined);
    const fixture = homeFixture("real-estate-market-intelligence");
    const { container } = render(
      <ThemeProvider defaultTheme="dark">
        <MemoryRouter initialEntries={["/"]}>
          <HomePage sourceData={fixture} />
          <BrowserBackButton />
        </MemoryRouter>
      </ThemeProvider>,
    );
    const trigger = container.querySelector(".home-case-card a");
    if (!trigger) throw new Error("Expected a case-study trigger.");
    trigger.focus();
    fireEvent.click(trigger);
    expect(await screen.findByRole("dialog")).toBeTruthy();

    const backButton = container.querySelector<HTMLButtonElement>('[aria-label="browser-back"]');
    if (!backButton) throw new Error("Expected the browser-back test control.");
    fireEvent.click(backButton);
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(document.activeElement).toBe(trigger));
  });

  it("returns to the exact scroll position after closing a case opened from a scrolled page", async () => {
    const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => undefined);
    const fixture = homeFixture("real-estate-market-intelligence");
    const { container } = render(
      <ThemeProvider defaultTheme="dark">
        <MemoryRouter initialEntries={["/"]}>
          <HomePage sourceData={fixture} />
          <LocationProbe />
        </MemoryRouter>
      </ThemeProvider>,
    );
    scrollTo.mockClear();
    try {
      Object.defineProperty(window, "scrollY", { value: 1234, configurable: true });
      const trigger = container.querySelector(".home-case-card a");
      if (!trigger) throw new Error("Expected a case-study trigger.");
      trigger.focus();
      fireEvent.click(trigger);
      expect(await screen.findByRole("dialog")).toBeTruthy();
      fireEvent.keyDown(document, { key: "Escape" });
      await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
      expect(screen.getByTestId("location").textContent).toBe("/");
      expect(scrollTo).toHaveBeenCalledWith({ top: 1234, behavior: "auto" });
    } finally {
      Reflect.deleteProperty(window, "scrollY");
    }
  });

  it("returns to the deep grid position after closing a case opened from the Work orders grid", async () => {
    const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => undefined);
    const fixture = homeFixture("real-estate-market-intelligence");
    const { container } = render(
      <ThemeProvider defaultTheme="dark">
        <MemoryRouter initialEntries={["/"]}>
          <HomePage sourceData={fixture} />
          <LocationProbe />
        </MemoryRouter>
      </ThemeProvider>,
    );

    // The fixture case belongs to lead generation, the fourth problem.
    const relatedWork = screen.getAllByRole("button", { name: /see related work/i });
    fireEvent.click(relatedWork[3]);
    await waitFor(() => expect(screen.getByTestId("location").textContent).toBe("/#case-studies"));
    expect(document.querySelectorAll(".home-case-card")).toHaveLength(1);
    await waitFor(() => expect(scrollTo).toHaveBeenCalled());
    scrollTo.mockClear();
    try {
      Object.defineProperty(window, "scrollY", { value: 2345, configurable: true });
      const trigger = container.querySelector(".home-case-card a");
      if (!trigger) throw new Error("Expected a case-study trigger.");
      trigger.focus();
      fireEvent.click(trigger);
      expect(await screen.findByRole("dialog")).toBeTruthy();
      fireEvent.keyDown(document, { key: "Escape" });
      await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
      expect(screen.getByTestId("location").textContent).toBe("/#case-studies");
      // The close restores the exact spot, not the top of the grid.
      expect(scrollTo).toHaveBeenCalledWith({ top: 2345, behavior: "auto" });
    } finally {
      Reflect.deleteProperty(window, "scrollY");
    }
  });

  it("scrolls to a homepage anchor when navigating from another route", async () => {
    const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => undefined);
    function PortfolioPageHarness() {
      const navigate = useNavigate();
      return (
        <button onClick={() => navigate("/#contact")}>
          Navigate to homepage contact
        </button>
      );
    }

    render(
      <ThemeProvider defaultTheme="dark">
        <MemoryRouter initialEntries={["/portfolio"]}>
          <Routes>
            <Route path="/portfolio" element={<PortfolioPageHarness />} />
            <Route path="/" element={<HomePage sourceData={homeFixture("real-estate-market-intelligence")} />} />
          </Routes>
        </MemoryRouter>
      </ThemeProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Navigate to homepage contact" }));
    await waitFor(() => expect(scrollTo).toHaveBeenCalled());
  });

  it("returns focus to the case card after closing with Escape", async () => {
    vi.spyOn(window, "scrollTo").mockImplementation(() => undefined);
    const fixture = homeFixture("real-estate-market-intelligence");
    const { container } = render(
      <ThemeProvider defaultTheme="dark">
        <MemoryRouter initialEntries={["/"]}>
          <HomePage sourceData={fixture} />
        </MemoryRouter>
      </ThemeProvider>,
    );
    const trigger = container.querySelector(".home-case-card a");
    if (!trigger) throw new Error("Expected a case-study trigger.");
    trigger.focus();
    fireEvent.click(trigger);
    expect(await screen.findByRole("dialog")).toBeTruthy();
    fireEvent.keyDown(document, { key: "Escape" });

    await waitFor(() => expect(document.activeElement).toBe(trigger));
  });

  it("submits a prefilled case-study enquiry with the homepage payload", async () => {
    vi.mocked(submitEnquiry).mockResolvedValue(undefined);
    const prefill = {
      problem: "lead-generation",
      useCaseId: "real-estate-market-intelligence",
      caseTitle: "Ask your market anything, grounded in live listing data",
      message: "Ask your market anything, grounded in live listing data",
    };
    render(
      <HomeContact
        data={data}
        solutions={createHomeSelectors(data).getSolutions()}
        number={1}
        prefill={prefill}
        onContactVisible={vi.fn()}
      />,
    );

    fireEvent.change(screen.getByLabelText(data.ui.contactName), { target: { value: "Alex Doe" } });
    fireEvent.change(screen.getByLabelText(data.ui.contactEmail), { target: { value: "alex@example.com" } });
    fireEvent.click(screen.getByRole("button", { name: data.contact.form.submitLabel }));

    await waitFor(() => expect(submitEnquiry).toHaveBeenCalledOnce());
    const [, payload] = vi.mocked(submitEnquiry).mock.calls[0];
    expect(payload).toMatchObject({
      problem: prefill.problem,
      useCaseId: prefill.useCaseId,
      contactPreference: "either",
    });
    expect(await screen.findByText(data.contact.form.successMessage)).toBeTruthy();
  });

  it("submits a WhatsApp preference through the shared email provider", async () => {
    vi.mocked(submitEnquiry).mockResolvedValue(undefined);
    render(
      <HomeContact
        data={data}
        solutions={createHomeSelectors(data).getSolutions()}
        number={1}
        prefill={{ problem: "lead-generation", caseTitle: "Ask your market anything, grounded in live listing data" }}
        onContactVisible={vi.fn()}
      />,
    );
    fireEvent.change(screen.getByLabelText(data.ui.contactName), { target: { value: "Alex Doe" } });
    fireEvent.change(screen.getByLabelText(data.ui.contactWhatsApp), {
      target: { value: "+234 810 134 4101" },
    });
    fireEvent.change(screen.getByLabelText(data.ui.contactPreference), {
      target: { value: "whatsapp" },
    });
    fireEvent.click(screen.getByRole("button", { name: data.contact.form.submitLabel }));
    await waitFor(() => expect(submitEnquiry).toHaveBeenCalledOnce());
    const [, payload] = vi.mocked(submitEnquiry).mock.calls[0];
    expect(payload).toMatchObject({
      whatsapp: "+2348101344101",
      contactPreference: "whatsapp",
      useCaseTitle: "Ask your market anything, grounded in live listing data",
    });
  });

  it("keeps the existing portfolio contact request shape", () => {
    expect(auditFormSchema.parse({
      name: "Alex Doe",
      email: "alex@example.com",
      problem: "Something else",
      notes: "",
    })).toEqual({
      name: "Alex Doe",
      email: "alex@example.com",
      problem: "Something else",
      notes: "",
    });
  });

  it("opens and closes the selected FAQ answer", () => {
    const faqData = { ...data, faq: data.faq.slice(0, 2) };
    render(<HomeFaq data={faqData} number={1} />);
    const question = document.getElementById(`faq-question-${faqData.faq[0].id}`);
    if (!question) throw new Error("Expected the first FAQ question to be rendered.");
    fireEvent.click(question);
    expect(screen.getByText(data.faq[0].a)).toBeTruthy();
    expect(question.getAttribute("aria-expanded")).toBe("true");
    fireEvent.click(question);
    expect(document.getElementById(`faq-answer-${faqData.faq[0].id}`)?.hasAttribute("hidden")).toBe(true);
    expect(question.getAttribute("aria-expanded")).toBe("false");
  });
});
