import type { SiteConfig } from "@/types/data";
import { isValidEmail, normalizeWhatsApp, type EnquiryValues } from "@/lib/validations/enquiry";

export type EnquiryPayload = {
  name: string;
  email: string;
  whatsapp: string;
  contactPreference: EnquiryValues["contactPreference"];
  problem: string;
  problemLabel: string;
  useCaseId?: string;
  useCaseTitle?: string;
  message: string;
  sourcePage: string;
  sourceUrl: string;
  submittedAt: string;
};

function interpolate(template: string, values: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => values[key] ?? "");
}

export function buildEnquiryPayload(
  values: EnquiryValues,
  site: SiteConfig,
  options: {
    problemLabel: string;
    useCaseId?: string;
    useCaseTitle?: string;
    sourcePage: string;
  },
): EnquiryPayload | null {
  const email = values.email.trim();
  const normalizedWhatsApp = values.whatsapp.trim()
    ? normalizeWhatsApp(values.whatsapp, site.contactForm?.defaultCountryCallingCode ?? "234")
    : "";

  if (values.contactPreference === "email" && !isValidEmail(email)) return null;
  if (values.contactPreference === "whatsapp" && !normalizedWhatsApp) return null;
  if (values.contactPreference === "either" && !isValidEmail(email) && !normalizedWhatsApp) return null;

  return {
    name: values.name.trim(),
    email,
    whatsapp: normalizedWhatsApp ?? "",
    contactPreference: values.contactPreference,
    problem: values.problem,
    problemLabel: options.problemLabel,
    ...(options.useCaseId ? { useCaseId: options.useCaseId } : {}),
    ...(options.useCaseTitle ? { useCaseTitle: options.useCaseTitle } : {}),
    message: values.message.trim(),
    sourcePage: options.sourcePage,
    sourceUrl: typeof window === "undefined" ? "" : window.location.href,
    submittedAt: new Date().toISOString(),
  };
}

export async function submitEnquiry(
  site: SiteConfig,
  payload: EnquiryPayload,
): Promise<void> {
  const settings = site.contactForm;
  if (!settings?.endpoint || !settings.accessKey || !settings.destinationEmail) {
    throw new Error(settings?.fallbackText ?? "The form is unavailable.");
  }

  const subject = interpolate(settings.subjectTemplate, {
    problem: payload.problemLabel,
    page: payload.sourcePage,
  });
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), settings.timeoutMs);

  try {
    const response = await fetch(settings.endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        access_key: settings.accessKey,
        subject,
        from_name: payload.name,
        replyto: payload.email || payload.whatsapp,
        name: payload.name,
        email: payload.email,
        whatsapp: payload.whatsapp,
        contact_preference: payload.contactPreference,
        problem: payload.problem,
        problem_label: payload.problemLabel,
        use_case_id: payload.useCaseId ?? "",
        use_case_title: payload.useCaseTitle ?? "",
        message: payload.message,
        source_page: payload.sourcePage,
        source_url: payload.sourceUrl,
        submitted_at: payload.submittedAt,
      }),
      signal: controller.signal,
    });

    let data: { success?: boolean; message?: string } = {};
    try {
      data = await response.json();
    } catch {
      data = {};
    }

    if (!response.ok || data.success !== true) {
      throw new Error(data.message || "The enquiry could not be sent.");
    }
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new Error("The enquiry timed out.");
    }
    throw error;
  } finally {
    window.clearTimeout(timeout);
  }
}
