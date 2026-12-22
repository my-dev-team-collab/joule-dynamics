import { describe, expect, it, vi } from "vitest";
import { renderToString } from "react-dom/server";
import { hydrateRoot } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import { act } from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { ThemeProvider } from "@/components/theme-provider";
import { HomePage } from "@/pages/HomePage";
import { scrollHomeHash } from "@/lib/home-scroll";

// The collapse scroll is the behaviour under test here; the real helper
// only measures layout, which jsdom cannot do.
vi.mock("@/lib/home-scroll", async (importOriginal) => {
  const original = await importOriginal<typeof import("@/lib/home-scroll")>();
  return { ...original, scrollHomeHash: vi.fn(() => true) };
});

// @ts-expect-error test env flag
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

function visibleCardTitles(): string[] {
  return [...document.querySelectorAll(".home-case-card.is-visible h3")].map(
    (heading) => heading.textContent ?? "",
  );
}

describe("home case-study filters", () => {
  it("shows the featured cards first, then the filtered cards, then all work", async () => {
    render(
      <ThemeProvider defaultTheme="dark" storageKey="joule-ui-theme">
        <MemoryRouter initialEntries={["/"]}>
          <HomePage />
        </MemoryRouter>
      </ThemeProvider>,
    );
    // Reduced-motion is stubbed on in tests/setup.ts, so the reveal
    // observer marks cards visible as soon as they are observed. Before
    // the fix, cards mounted by a later filter were never observed and
    // stayed at opacity 0, so the grid looked empty.
    // First load with no filter shows only the 6 featured cards.
    expect(visibleCardTitles()).toHaveLength(6);
    expect(screen.getByRole("button", { name: "Show all work (19)" })).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Market intelligence from live data" }));
    // Newly mounted cards are revealed by a MutationObserver, which
    // runs asynchronously, so wait for them to become visible.
    // A filter always shows every matching card, not just featured ones.
    // Only the recurring extraction card still reads market data this way;
    // the rental and retail price cards were replaced in the AI-first rewrite.
    await waitFor(() => expect(visibleCardTitles()).toHaveLength(1));

    fireEvent.click(screen.getByRole("button", { name: "Answers from your documents" }));
    // Was 2 while website-answer-assistant was hidden until its widget went
    // live; the widget is integrated at zibeh.ng now, so the card is visible
    // and this filter shows three. Admissions-assistant was dropped in the
    // on-request batch (18 Dec 2026).
    await waitFor(() => expect(visibleCardTitles()).toHaveLength(3));

    fireEvent.click(screen.getByRole("button", { name: "Document reading and extraction" }));
    // Was 4; the three proposal cases from the proposal build all read
    // documents, and the lettings-agent chaser added in the AI-first rewrite
    // reads them too.
    await waitFor(() => expect(visibleCardTitles()).toHaveLength(8));

    fireEvent.click(screen.getAllByRole("button", { name: "All" })[0]);
    await waitFor(() => expect(visibleCardTitles()).toHaveLength(6));

    fireEvent.click(screen.getByRole("button", { name: "Show all work (19)" }));
    await waitFor(() => expect(visibleCardTitles()).toHaveLength(19));

    fireEvent.click(screen.getByRole("button", { name: "Show featured work" }));
    await waitFor(() => expect(visibleCardTitles()).toHaveLength(6));
    // The reveal runs through a MutationObserver, so this test is slow
    // under a loaded suite; give it room instead of timing out at 5s.
  }, 15000);

  it("scrolls back to the case-studies grid when collapsing to featured work", async () => {
    const scrollMock = vi.mocked(scrollHomeHash);
    // The previous test ends by collapsing, which schedules the scroll
    // through requestAnimationFrame; that frame can fire after this test
    // starts. Drain pending frames first, then clear, so its scroll
    // cannot leak into this test's "expanding scrolls nothing" assertion.
    await new Promise<void>((resolve) => {
      window.requestAnimationFrame(() => window.requestAnimationFrame(() => resolve()));
    });
    scrollMock.mockClear();
    render(
      <ThemeProvider defaultTheme="dark" storageKey="joule-ui-theme">
        <MemoryRouter initialEntries={["/"]}>
          <HomePage />
        </MemoryRouter>
      </ThemeProvider>,
    );
    expect(visibleCardTitles()).toHaveLength(6);

    fireEvent.click(screen.getByRole("button", { name: "Show all work (19)" }));
    await waitFor(() => expect(visibleCardTitles()).toHaveLength(19));
    // Expanding only grows the page downward, so nothing scrolls.
    expect(scrollMock).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Show featured work" }));
    await waitFor(() => expect(visibleCardTitles()).toHaveLength(6));
    // Collapsing removes thirteen cards, so the scroll position the
    // button was tapped from no longer exists once the grid re-renders;
    // without an explicit scroll the browser clamps it to the bottom
    // of the shortened page. The collapse must return to the grid top.
    await waitFor(() => expect(scrollMock).toHaveBeenCalledWith("#case-studies"));
  }, 15000);

  it("hydrates the prerendered page without a mismatch", async () => {
    const errors: string[] = [];
    let serverHtml = "";
    const origError = console.error;
    console.error = (...args: unknown[]) => {
      errors.push(args.map(String).join(" "));
    };
    try {
      // Server: no IntersectionObserver in Node, as in prerender.
      vi.unstubAllGlobals();
      serverHtml = renderToString(
        <ThemeProvider defaultTheme="dark" storageKey="joule-ui-theme">
          <MemoryRouter initialEntries={["/"]}>
            <HomePage />
          </MemoryRouter>
        </ThemeProvider>,
      );
      document.body.innerHTML = `<div id="root">${serverHtml}</div>`;
      // Client: the browser has IntersectionObserver. Before the fix,
      // HomeSignal returned null on the server and a div in the browser,
      // which threw React error #418 on hydration.
      class MockIO implements IntersectionObserver {
        readonly root = null;
        readonly rootMargin = "";
        readonly thresholds: readonly number[] = [];
        observe() {}
        unobserve() {}
        disconnect() {}
        takeRecords(): IntersectionObserverEntry[] { return []; }
      }
      vi.stubGlobal("IntersectionObserver", MockIO);
      await act(async () => {
        hydrateRoot(
          document.getElementById("root")!,
          <ThemeProvider defaultTheme="dark" storageKey="joule-ui-theme">
            <MemoryRouter initialEntries={["/"]}>
              <HomePage />
            </MemoryRouter>
          </ThemeProvider>,
          {
            // React reports a hydration failure here, not on console.error.
            onUncaughtError: (error) => errors.push(String(error)),
            onCaughtError: (error) => errors.push(String(error)),
          },
        );
      });
      await new Promise((resolve) => setTimeout(resolve, 50));
    } finally {
      console.error = origError;
    }
    expect(errors.filter((error) => error.includes("Hydration failed"))).toEqual([]);
    // The mismatch itself: on the old code the server HTML had no
    // home-signal element while the client rendered one, so hydration
    // failed. The server render must already contain it.
    expect(serverHtml).toContain("home-signal");
    expect(document.querySelector(".home-signal")).not.toBeNull();
    // First load shows only the 6 featured cards; the rest appear
    // through "Show all work".
    expect(document.querySelectorAll(".home-case-card")).toHaveLength(6);
  });
});
