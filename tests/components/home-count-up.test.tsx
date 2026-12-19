import { render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { HomeCountUp } from "../../src/components/home/HomeCountUp";

function stubMotionOff() {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }));
}

describe("evidence count-up", () => {
  it("renders the final value immediately (reduced motion is stubbed on)", () => {
    const { container } = render(<HomeCountUp text="113 pages processed from www.zibeh.ng" />);
    expect(container.textContent).toBe("113 pages processed from www.zibeh.ng");
    const { container: percent } = render(<HomeCountUp text="99.7% successful processing" />);
    expect(percent.textContent).toBe("99.7% successful processing");
    const { container: grouped } = render(<HomeCountUp text="1,598 rate changes since August 2026" />);
    expect(grouped.textContent).toBe("1,598 rate changes since August 2026");
  });

  it("leaves text without a leading number unchanged", () => {
    const { container } = render(<HomeCountUp text="Six MCP tools for AI agents" />);
    expect(container.textContent).toBe("Six MCP tools for AI agents");
  });

  it("shows the final value when there is no IntersectionObserver", () => {
    stubMotionOff();
    vi.stubGlobal("IntersectionObserver", undefined);
    const { container } = render(<HomeCountUp text="65 properties across four markets" />);
    expect(container.textContent).toBe("65 properties across four markets");
  });

  it("counts up to the final value when the item scrolls into view", async () => {
    stubMotionOff();
    class FiringObserver implements IntersectionObserver {
      readonly root = null;
      readonly rootMargin = "";
      readonly thresholds: readonly number[] = [];
      private callback: IntersectionObserverCallback;
      constructor(callback: IntersectionObserverCallback) {
        this.callback = callback;
      }
      observe(target: Element) {
        this.callback(
          [{ isIntersecting: true, target } as IntersectionObserverEntry],
          this,
        );
      }
      unobserve() {}
      disconnect() {}
      takeRecords(): IntersectionObserverEntry[] { return []; }
    }
    vi.stubGlobal("IntersectionObserver", FiringObserver);
    const { container } = render(<HomeCountUp text="113 pages processed" />);
    await new Promise((resolve) => setTimeout(resolve, 1100));
    expect(container.textContent).toBe("113 pages processed");
  });
});
