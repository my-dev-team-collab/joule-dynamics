import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { site } from "virtual:config/seo";
import {
  portfolioSolutions,
  portfolioContactUi,
  portfolioContactForm,
} from "virtual:config/portfolio-enquiry";
import { enquirySchema, type EnquiryValues } from "@/lib/validations/enquiry";
import { buildEnquiryPayload, submitEnquiry } from "@/lib/submit-enquiry";

export function PortfolioEnquiryForm() {
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const form = useForm<EnquiryValues>({
    resolver: zodResolver(enquirySchema),
    defaultValues: {
      name: "",
      email: "",
      whatsapp: "",
      contactPreference: "either",
      problem: "",
      message: "",
      company: "",
    },
  });
  // useWatch (rather than form.watch) so the values stay memoizable by the
  // React Compiler: form.watch() returns a function that cannot be memoized.
  const preference = useWatch({ control: form.control, name: "contactPreference" });
  const problem = useWatch({ control: form.control, name: "problem" });

  async function onSubmit(values: EnquiryValues) {
    setError("");
    if (values.company.trim()) {
      setSubmitted(true);
      return;
    }
    if (!site?.contactForm) {
      setError(portfolioContactForm.errorMessage);
      return;
    }
    const problemLabel = portfolioSolutions.find((item) => item.id === values.problem)?.title
      ?? portfolioContactUi.contactSomethingElse;
    const payload = buildEnquiryPayload(values, site, {
      problemLabel,
      sourcePage: "/portfolio",
    });
    if (!payload) {
      setError(portfolioContactUi.contactValidation);
      return;
    }
    try {
      await submitEnquiry(site, payload);
      setSubmitted(true);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : portfolioContactForm.errorMessage);
    }
  }

  if (submitted) {
    return (
      <div className="rounded-sm border border-border bg-background p-4 text-sm" role="status">
        {portfolioContactForm.successMessage}
      </div>
    );
  }

  return (
    <form
      className="grid w-full max-w-xl gap-3 rounded-sm border border-border bg-background p-4"
      onSubmit={form.handleSubmit(onSubmit)}
      noValidate
    >
      <div className="absolute -left-[10000px]" aria-hidden="true">
        <label htmlFor="portfolio-contact-company">{portfolioContactUi.contactHoneypot}</label>
        <input id="portfolio-contact-company" tabIndex={-1} autoComplete="off" {...form.register("company")} />
      </div>

      <label className="grid gap-1 text-sm">
        <span>{portfolioContactUi.contactName}</span>
        <input
          id="portfolio-contact-name"
          className="min-h-11 rounded-sm border border-border bg-card px-3 text-base"
          autoComplete="name"
          aria-describedby={form.formState.errors.name ? "portfolio-contact-name-error" : undefined}
          {...form.register("name")}
        />
        {form.formState.errors.name && (
          <small id="portfolio-contact-name-error" role="alert">{form.formState.errors.name.message}</small>
        )}
      </label>

      <label className="grid gap-1 text-sm">
        <span>{portfolioContactUi.contactPreference}</span>
        <select
          className="min-h-11 rounded-sm border border-border bg-card px-3 text-base"
          {...form.register("contactPreference")}
        >
          <option value="email">{portfolioContactUi.contactEmailChoice}</option>
          <option value="whatsapp">{portfolioContactUi.contactWhatsAppChoice}</option>
          <option value="either">{portfolioContactUi.contactEitherChoice}</option>
        </select>
      </label>

      {(preference === "email" || preference === "either") && (
        <label className="grid gap-1 text-sm">
          <span>{portfolioContactUi.contactEmail}</span>
          <input
            type="email"
            inputMode="email"
            className="min-h-11 rounded-sm border border-border bg-card px-3 text-base"
            autoComplete="email"
            aria-describedby={form.formState.errors.email ? "portfolio-contact-email-error" : undefined}
            {...form.register("email")}
          />
          {form.formState.errors.email && (
            <small id="portfolio-contact-email-error" role="alert">{form.formState.errors.email.message}</small>
          )}
        </label>
      )}

      {(preference === "whatsapp" || preference === "either") && (
        <label className="grid gap-1 text-sm">
          <span>{portfolioContactUi.contactWhatsApp}</span>
          <input
            type="tel"
            inputMode="tel"
            className="min-h-11 rounded-sm border border-border bg-card px-3 text-base"
            autoComplete="tel"
            aria-describedby={form.formState.errors.whatsapp ? "portfolio-contact-whatsapp-error" : undefined}
            {...form.register("whatsapp")}
          />
          {form.formState.errors.whatsapp && (
            <small id="portfolio-contact-whatsapp-error" role="alert">{form.formState.errors.whatsapp.message}</small>
          )}
        </label>
      )}

      <label className="grid gap-1 text-sm">
        <span>{portfolioContactUi.contactProblem}</span>
        <select
          className="min-h-11 rounded-sm border border-border bg-card px-3 text-base"
          {...form.register("problem")}
        >
          <option value="">{portfolioContactUi.contactProblemPlaceholder}</option>
          {portfolioSolutions.map((solution) => (
            <option key={solution.id} value={solution.id}>{solution.title}</option>
          ))}
          <option value="something-else">{portfolioContactUi.contactSomethingElse}</option>
        </select>
      </label>

      <label className="grid gap-1 text-sm">
        <span>{portfolioContactUi.contactMessage}</span>
        <textarea
          className="min-h-24 rounded-sm border border-border bg-card px-3 py-2 text-base"
          rows={4}
          {...form.register("message")}
        />
      </label>

      {error && (
        <div className="rounded-sm border border-destructive/30 p-3 text-sm" role="alert">
          <p>{error}</p>
        </div>
      )}

      <button
        type="submit"
        disabled={form.formState.isSubmitting}
        className="min-h-11 rounded-sm bg-primary px-4 text-sm font-semibold text-primary-foreground"
      >
        {form.formState.isSubmitting ? portfolioContactUi.contactSending : portfolioContactForm.submitLabel}
      </button>
      <p className="text-xs text-muted-foreground" aria-live="polite">
        {portfolioSolutions.find((item) => item.id === problem)?.title ?? ""}
      </p>
    </form>
  );
}
