import { z } from "zod";

export type ContactPreference = "email" | "whatsapp" | "either";

const phonePattern = /^[+()\d\s.-]+$/;

export function isValidEmail(value: string): boolean {
  const email = value.trim();
  if (email.length > 254) return false;
  if ((email.match(/@/g) ?? []).length !== 1) return false;
  const [local, domain] = email.split("@");
  if (!local || !domain || local.length > 64) return false;
  if (local.startsWith(".") || local.endsWith(".") || local.includes("..")) return false;
  if (/[^A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]/.test(local)) return false;

  const labels = domain.split(".");
  if (labels.length < 2) return false;
  if (!/^[A-Za-z]{2,}$/.test(labels.at(-1) ?? "")) return false;
  return labels.every((label) =>
    label.length > 0
    && label.length <= 63
    && /^[A-Za-z0-9-]+$/.test(label)
    && !label.startsWith("-")
    && !label.endsWith("-"),
  );
}

export function normalizeWhatsApp(value: string, defaultCountryCode: string): string | null {
  const cleaned = value.trim();
  if (!cleaned || !phonePattern.test(cleaned)) return null;

  let digits = cleaned.replace(/[+()\s.-]/g, "").replace(/^0{2}/, "");
  if (cleaned.startsWith("++")) return null;
  if (cleaned.startsWith("00")) {
    digits = cleaned.replace(/[^0-9]/g, "").replace(/^00/, "");
  }

  if (!/^\d+$/.test(digits)) return null;

  if (cleaned.trim().startsWith("00")) {
    if (digits.length < 10 || digits.length > 15) return null;
  } else if (cleaned.trim().startsWith("+")) {
    if (digits.length < 10 || digits.length > 15) return null;
  } else if (/^0\d{9,11}$/.test(cleaned.trim().replace(/[()\s.-]/g, ""))) {
    const national = cleaned.trim().replace(/[()\s.-]/g, "");
    digits = `${defaultCountryCode}${national.slice(1)}`;
  } else if (/^\d{8,15}$/.test(digits) && /^[1-9]/.test(digits)) {
    // International number without a plus sign.
  } else {
    return null;
  }

  if (!/^[1-9]\d{7,14}$/.test(digits)) return null;
  return `+${digits}`;
}

export const enquirySchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().max(254),
  whatsapp: z.string().trim().max(40),
  contactPreference: z.enum(["email", "whatsapp", "either"]),
  problem: z.string().min(1),
  message: z.string().max(1000),
  company: z.string(),
}).superRefine((value, context) => {
  const emailValid = value.email === "" || isValidEmail(value.email);
  const whatsappValid = value.whatsapp === "" || phonePattern.test(value.whatsapp);

  if (value.email !== "" && !emailValid) {
    context.addIssue({ code: "custom", path: ["email"], message: "Enter a valid email address." });
  }
  if (value.whatsapp !== "" && !whatsappValid) {
    context.addIssue({ code: "custom", path: ["whatsapp"], message: "Enter a valid WhatsApp number." });
  }
  if (value.contactPreference === "email" && value.email === "") {
    context.addIssue({ code: "custom", path: ["email"], message: "Add an email address for email contact." });
  }
  if (value.contactPreference === "whatsapp" && value.whatsapp === "") {
    context.addIssue({ code: "custom", path: ["whatsapp"], message: "Add a WhatsApp number for WhatsApp contact." });
  }
  if (value.contactPreference === "either" && value.email === "" && value.whatsapp === "") {
    context.addIssue({ code: "custom", path: ["email"], message: "Add an email address or WhatsApp number." });
  }
});

export type EnquiryValues = z.infer<typeof enquirySchema>;
