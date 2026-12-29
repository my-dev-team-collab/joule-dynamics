import { afterEach, describe, expect, it, vi } from "vitest";
import { submitEnquiry, buildEnquiryPayload } from "../../src/lib/submit-enquiry";
import type { SiteConfig } from "../../src/types/data";

const site: SiteConfig = {
  brand: "Joule Dynamics",
  email: "john.albarka.ibrahim@gmail.com",
  whatsapp: "https://wa.me/2348101344101",
  linkedin: "https://www.linkedin.com/in/john-albarka-ibrahim/",
  github: "https://github.com/JohnJodinho",
  cvPdf: "/cv/John_Albarka_Ibrahim_CV.pdf",
  cvDocx: "/cv/John_Albarka_Ibrahim_CV.docx",
  contactForm: {
    provider: "web3forms",
    endpoint: "https://api.web3forms.com/submit",
    accessKey: "test-public-key",
    destinationEmail: "john.albarka.ibrahim@gmail.com",
    subjectTemplate: "New enquiry: {problem} ({page})",
    defaultCountryCallingCode: "234",
    fallbackText: "Email or WhatsApp me.",
    timeoutMs: 100,
  },
};

const payload = buildEnquiryPayload({
  name: "Alex Doe",
  email: "alex@example.com",
  whatsapp: "",
  contactPreference: "email",
  problem: "price-tracking",
  message: "Please call.",
  company: "",
}, site, {
  problemLabel: "Price and rate tracking",
  useCaseId: "rental-rate-monitoring",
  useCaseTitle: "Rental rate monitoring",
  sourcePage: "/",
})!;

afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe("shared enquiry delivery", () => {
  it("sends success for the Web3Forms documented success response", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      ok: true,
      json: vi.fn().mockResolvedValue({ success: true }),
    }));
    await expect(submitEnquiry(site, payload)).resolves.toBeUndefined();
  });

  it("rejects HTTP 4xx and 5xx responses", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      ok: false,
      json: vi.fn().mockResolvedValue({ success: false, message: "Bad request" }),
    }));
    await expect(submitEnquiry(site, payload)).rejects.toThrow("Bad request");

    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      ok: false,
      json: vi.fn().mockResolvedValue({ success: false, message: "Server error" }),
    }));
    await expect(submitEnquiry(site, payload)).rejects.toThrow("Server error");
  });

  it("rejects success false", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      ok: true,
      json: vi.fn().mockResolvedValue({ success: false, message: "Rejected" }),
    }));
    await expect(submitEnquiry(site, payload)).rejects.toThrow("Rejected");
  });

  it("rejects network failures", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("Network failure")));
    await expect(submitEnquiry(site, payload)).rejects.toThrow("Network failure");
  });

  it("rejects timeouts", async () => {
    vi.useFakeTimers();
    vi.stubGlobal("fetch", vi.fn().mockImplementation((_input, init) =>
      new Promise((_resolve, reject) => {
        init.signal.addEventListener("abort", () => {
          reject(new DOMException("Aborted", "AbortError"));
        });
      }),
    ));
    const request = submitEnquiry(site, payload);
    const rejection = expect(request).rejects.toThrow("The enquiry timed out.");
    await vi.advanceTimersByTimeAsync(100);
    await rejection;
  });
});
