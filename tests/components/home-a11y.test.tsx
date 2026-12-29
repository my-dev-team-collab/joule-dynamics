import { fireEvent, render } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { home as homeJson } from "../../src/data/config.json";
import { homeSchema } from "../../src/data/home.schema";
import { HomeContact } from "../../src/components/home/HomeContact";
import { HomeSignal } from "../../src/components/home/HomeSignal";
import { HomeCaseStudies } from "../../src/components/home/HomeCaseStudies";
import { createHomeSelectors } from "../../src/data/home-selectors";

const data = homeSchema.parse(homeJson);

describe("homepage accessibility fallbacks", () => {
  it("still renders the signal line when IntersectionObserver is unavailable", () => {
    // The signal markup must be identical on server and client, or
    // hydration fails with React error #418. Without the observer the
    // line simply never tracks progress; it is aria-hidden either way.
    vi.stubGlobal("IntersectionObserver", undefined);
    const { container } = render(
      <HomeSignal sectionIds={["solutions", "case-studies"]} onActiveChange={() => undefined} />,
    );
    const signal = container.querySelector(".home-signal");
    expect(signal).not.toBeNull();
    expect(signal?.getAttribute("aria-hidden")).toBe("true");
  });

  it("keeps the mobile action bar visible when IntersectionObserver is unavailable", () => {
    vi.stubGlobal("IntersectionObserver", undefined);
    const onContactVisible = vi.fn();
    render(
      <MemoryRouter>
        <HomeContact
          data={data}
          solutions={createHomeSelectors(data).getSolutions()}
          number={1}
          onContactVisible={onContactVisible}
        />
      </MemoryRouter>,
    );
    expect(onContactVisible).toHaveBeenCalledWith(false);
  });

  it("links case cards to real case-study URLs", () => {
    const selectors = createHomeSelectors(data);
    const cases = selectors.getUseCases();
    const onOpen = vi.fn();
    const { container } = render(
      <MemoryRouter>
        <HomeCaseStudies
          data={data}
          cases={cases}
          solutions={selectors.getSolutions()}
          number={2}
          filters={{ solutionId: "", status: "" }}
          onFiltersChange={() => undefined}
          getYear={selectors.getYear}
          onOpen={onOpen}
        />
      </MemoryRouter>,
    );
    const link = container.querySelector<HTMLAnchorElement>(".home-case-card a");
    if (!link) throw new Error("Expected a case-study link.");
    expect(link.getAttribute("href")).toBe(`/case-studies/${cases[0].id}`);
    fireEvent.click(link);
    expect(onOpen).toHaveBeenCalledWith(cases[0]);
  });
});
