import { describe, expect, it } from "vitest";
import {
  isValidEmail,
  normalizeWhatsApp,
  enquirySchema,
} from "../../src/lib/validations/enquiry";

const validEmailRequest = enquirySchema.parse({
  name: "Alex Doe",
  email: "alex@example.com",
  whatsapp: "",
  contactPreference: "email",
  problem: "price-tracking",
  message: "Watch competitor prices.",
  company: "",
});

describe("homepage contact data", () => {
  it("requires a reachable contact channel matching the selected preference", () => {
    expect(() => enquirySchema.parse({
      ...validEmailRequest,
      email: "",
    })).toThrow();
    expect(() => enquirySchema.parse({
      ...validEmailRequest,
      contactPreference: "whatsapp",
      whatsapp: "",
    })).toThrow();
    expect(enquirySchema.parse({
      ...validEmailRequest,
      contactPreference: "either",
      whatsapp: "+234 810 134 4101",
      email: "",
    }).whatsapp).toBe("+234 810 134 4101");
  });

  it("validates the exact email vectors", () => {
    ["john@site.com", "john.doe+leads@mail.co.uk", "  a@b.io  "].forEach((value) => {
      expect(isValidEmail(value)).toBe(true);
    });
    ["john@", "john@site", "john@@site.com", "john doe@site.com", "john@site..com",
      ".john@site.com", "john@-site.com"].forEach((value) => {
      expect(isValidEmail(value)).toBe(false);
    });
  });

  it("normalizes the exact WhatsApp vectors", () => {
    expect(normalizeWhatsApp("08012345678", "234")).toBe("+2348012345678");
    expect(normalizeWhatsApp("+2348012345678", "234")).toBe("+2348012345678");
    expect(normalizeWhatsApp("2348012345678", "234")).toBe("+2348012345678");
    expect(normalizeWhatsApp("002348012345678", "234")).toBe("+2348012345678");
    expect(normalizeWhatsApp("+1 (415) 555-2671", "234")).toBe("+14155552671");
    expect(normalizeWhatsApp("415 555 2671", "234")).toBe("+4155552671");
    ["12345", "+0123456789", "0801234", "+234 801 234", "abc",
      "++2348012345678", "0801234567890123"].forEach((value) => {
      expect(normalizeWhatsApp(value, "234")).toBeNull();
    });
  });
});
