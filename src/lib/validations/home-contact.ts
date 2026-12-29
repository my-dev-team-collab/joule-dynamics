import { z } from "zod";

const phonePattern = /^[+()\d\s.-]+$/;

export const homeContactSchema = z.object({
  name: z.string().trim().min(2, "Enter your name.").max(100, "Name is too long."),
  email: z.union([z.string().email("Enter a valid email address."), z.literal("")]),
  whatsapp: z.string().trim().max(40, "WhatsApp number is too long."),
  contactPreference: z.enum(["email", "whatsapp"]),
  problem: z.string().min(1, "Choose what you want to fix."),
  message: z.string().max(1000, "Keep the message under 1,000 characters."),
  company: z.string(),
}).superRefine((data, context) => {
  const digits = data.whatsapp.replace(/\D/g, "");
  const hasValidWhatsApp = phonePattern.test(data.whatsapp) && digits.length >= 8 && digits.length <= 16;

  if (data.contactPreference === "email" && !data.email) {
    context.addIssue({ code: "custom", path: ["email"], message: "Add an email address for email contact." });
  }
  if (data.contactPreference === "whatsapp" && !hasValidWhatsApp) {
    context.addIssue({ code: "custom", path: ["whatsapp"], message: "Add a valid WhatsApp number for WhatsApp contact." });
  }
  if (!data.email && !hasValidWhatsApp) {
    context.addIssue({ code: "custom", path: ["email"], message: "Add an email address or WhatsApp number." });
  }
});

export type HomeContactValues = z.infer<typeof homeContactSchema>;

export function createWhatsAppDraftUrl(
  baseUrl: string,
  values: Pick<HomeContactValues, "problem" | "message">,
  useCaseTitle?: string,
): string {
  const context = useCaseTitle ? `Case study: ${useCaseTitle}` : `Problem: ${values.problem}`;
  const message = [context, values.message.trim()].filter(Boolean).join("\n\n");
  const url = new URL(baseUrl);
  url.searchParams.set("text", message);
  return url.toString();
}

export function createHomeContactPayload(
  values: HomeContactValues,
  useCaseId?: string,
) {
  return {
    name: values.name.trim(),
    email: values.email.trim(),
    problem: values.problem,
    notes: values.message.trim(),
    ...(useCaseId ? { useCaseId } : {}),
    contactPreference: values.contactPreference,
    source: "home" as const,
    ...(values.whatsapp.trim() ? { whatsapp: values.whatsapp.trim() } : {}),
  };
}
