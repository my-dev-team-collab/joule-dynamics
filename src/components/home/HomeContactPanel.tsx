import type { ReactNode } from "react";
import type { UseFormReturn, SubmitHandler } from "react-hook-form";
import { HomeContactField } from "@/components/home/HomeContactField";
import { Button } from "@/components/ui/button";
import type { HomeData, HomeSolution } from "@/data/home.schema";
import type { EnquiryValues } from "@/lib/validations/enquiry";

type Props = {
  data: HomeData;
  solutions: HomeSolution[];
  form: UseFormReturn<EnquiryValues>;
  submitted: boolean;
  requestError: string;
  channelLinks: ReactNode;
  onSubmit: SubmitHandler<EnquiryValues>;
};

export function HomeContactPanel({
  data,
  solutions,
  form,
  submitted,
  requestError,
  channelLinks,
  onSubmit,
}: Props) {
  const selectedProblem = form.watch("problem");

  if (submitted) {
    return (
      <div className="home-form-state" role="status">
        <p className="home-mono-label">{data.contact.form.submitLabel}</p>
        <h3>{data.contact.form.successMessage}</h3>
        <div>{channelLinks}</div>
      </div>
    );
  }

  return (
    <form className="home-contact-form" onSubmit={form.handleSubmit(onSubmit)} noValidate>
      <div className="home-honeypot" aria-hidden="true">
        <label htmlFor="contact-company">{data.ui.contactHoneypot}</label>
        <input id="contact-company" tabIndex={-1} autoComplete="off" {...form.register("company")} />
      </div>
      {data.contact.form.fields.map((fieldName) => (
        <HomeContactField
          key={fieldName}
          fieldName={fieldName}
          data={data}
          solutions={solutions}
          form={form}
        />
      ))}
      {requestError && (
        <div className="home-form-error" role="alert">
          <p>{requestError}</p>
          <p>{data.ui.contactAuditFallback}</p>
          <div>{channelLinks}</div>
        </div>
      )}
      <Button
        type="submit"
        disabled={form.formState.isSubmitting}
        className="home-button home-button-primary w-full sm:w-auto"
      >
        {form.formState.isSubmitting ? data.ui.contactSending : data.contact.form.submitLabel}
      </Button>
      <p className="home-form-selection" aria-live="polite">
        {solutions.find((item) => item.id === selectedProblem)?.title ?? ""}
      </p>
    </form>
  );
}
