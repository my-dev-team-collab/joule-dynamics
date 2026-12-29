import { describe, expect, it, vi } from "vitest";
import { isCaseHash, scrollHomeHash } from "../../src/lib/home-scroll";

describe("homepage hash navigation", () => {
  it("recognizes case detail hashes only", () => {
    expect(isCaseHash("#case-rental-rate-monitoring")).toBe(true);
    expect(isCaseHash("#case-unknown")).toBe(true);
    expect(isCaseHash("#case_legacy")).toBe(false);
    expect(isCaseHash("#contact")).toBe(false);
    // The Work orders section anchor shares the "#case-<slug>" shape
    // but is a section link, not a case detail link.
    expect(isCaseHash("#case-studies")).toBe(false);
    expect(isCaseHash("#CASE-STUDIES")).toBe(false);
  });

  it("resolves section anchors with the sticky-header offset and reduced motion", () => {
    const target = document.createElement("div");
    target.id = "contact";
    document.body.append(target);
    vi.spyOn(target, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 200, 0, 0));
    const header = document.createElement("header");
    header.className = "home-header";
    document.body.append(header);
    vi.spyOn(header, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 0, 0, 56));
    vi.spyOn(window, "scrollTo").mockImplementation(() => undefined);

    expect(scrollHomeHash("#contact")).toBe(true);
    expect(window.scrollTo).toHaveBeenCalledWith({ top: 136, behavior: "auto" });
    expect(scrollHomeHash("#missing")).toBe(false);
    header.remove();
    target.remove();
  });

  it("uses smooth scrolling only when reduced motion is not requested", () => {
    const target = document.createElement("div");
    target.id = "solutions";
    document.body.append(target);
    vi.spyOn(target, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 200, 0, 0));
    const header = document.createElement("header");
    header.className = "home-header";
    document.body.append(header);
    vi.spyOn(header, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 0, 0, 56));
    vi.spyOn(window, "scrollTo").mockImplementation(() => undefined);
    vi.spyOn(window, "matchMedia").mockReturnValue({
      matches: false,
      media: "",
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    });

    scrollHomeHash("#solutions");

    expect(window.scrollTo).toHaveBeenCalledWith({ top: 136, behavior: "smooth" });
    header.remove();
    target.remove();
  });
});
