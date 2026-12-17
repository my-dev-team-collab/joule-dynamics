import { fireEvent, render, screen } from "@testing-library/react";
import { Link, MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { ScrollToHash } from "../../src/components/portfolio/ScrollToHash";
import { scrollToHash } from "../../src/lib/portfolio-scroll";

describe("portfolio hash navigation", () => {
  it("resolves a target and applies the sticky-header offset with reduced motion", () => {
    const target = document.createElement("div");
    target.id = "contact";
    document.body.append(target);
    vi.spyOn(target, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 120, 0, 0));
    vi.spyOn(window, "scrollTo").mockImplementation(() => undefined);

    expect(scrollToHash("#contact")).toBe(true);
    expect(window.scrollTo).toHaveBeenCalledWith({ top: 48, behavior: "auto" });
    expect(scrollToHash("#missing")).toBe(false);
  });

  it("scrolls to a hash when navigating from another route", () => {
    vi.spyOn(window, "scrollTo").mockImplementation(() => undefined);
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect")
      .mockReturnValue(new DOMRect(0, 172, 0, 0));

    render(
      <MemoryRouter initialEntries={["/"]}>
        <ScrollToHash />
        <Routes>
          <Route path="/" element={<Link to="/portfolio#contact">Open portfolio contact</Link>} />
          <Route path="/portfolio" element={<div id="contact">Contact section</div>} />
        </Routes>
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole("link", { name: "Open portfolio contact" }));
    expect(screen.getByText("Contact section")).toBeTruthy();
    expect(window.scrollTo).toHaveBeenLastCalledWith({ top: 100, behavior: "auto" });
  });
});
