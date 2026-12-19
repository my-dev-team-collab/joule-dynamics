import type { ComponentType } from "react";
import type { UseFormReturn } from "react-hook-form";
import { Input } from "@/components/ui/input";
import type { HomeData, HomeSolution } from "@/data/home.schema";
import type { EnquiryValues } from "@/lib/validations/enquiry";

type Props = {
  fieldName: string;
  data: HomeData;
  solutions: HomeSolution[];
  form: UseFormReturn<EnquiryValues>;
};

function NameField({ data, form }: Props) {
  const errorId = "contact-name-error";
  return (
    <label className="home-form-field">
      <span>{data.ui.contactName}</span>
      <Input
        id="contact-name"
        autoComplete="name"
        aria-describedby={form.formState.errors.name ? errorId : undefined}
        {...form.register("name")}
      />
      {form.formState.errors.name && <small id={errorId} role="alert">{form.formState.errors.name.message}</small>}
    </label>
  );
}

function ContactDetailField({ fieldName, data, form }: Props) {
  const isEmail = fieldName === "email";
  const contactField: "email" | "whatsapp" = isEmail ? "email" : "whatsapp";
  const preference = form.watch("contactPreference");
  if (preference === "email" && contactField === "whatsapp") return null;
  if (preference === "whatsapp" && contactField === "email") return null;
  const error = form.formState.errors[contactField];
  const errorId = `contact-${contactField}-error`;

  return (
    <label className="home-form-field">
      <span>{isEmail ? data.ui.contactEmail : data.ui.contactWhatsApp}</span>
      <Input
        type={isEmail ? "email" : "tel"}
        inputMode={isEmail ? "email" : "tel"}
        autoComplete={isEmail ? "email" : "tel"}
        placeholder={isEmail ? data.ui.contactEmailPlaceholder : data.ui.contactWhatsAppPlaceholder}
        aria-describedby={error ? errorId : undefined}
        {...form.register(contactField)}
      />
      {error && <small id={errorId} role="alert">{error.message}</small>}
    </label>
  );
}

function PreferenceField({ data, form }: Props) {
  return (
    <label className="home-form-field">
      <span>{data.ui.contactPreference}</span>
      <select className="home-form-control" {...form.register("contactPreference")}>
        <option value="email">{data.ui.contactEmailChoice}</option>
        <option value="whatsapp">{data.ui.contactWhatsAppChoice}</option>
        <option value="either">{data.ui.contactEitherChoice}</option>
      </select>
    </label>
  );
}

function ProblemField({ data, form, solutions }: Props) {
  return (
    <label className="home-form-field">
      <span>{data.ui.contactProblem}</span>
      <select className="home-form-control" {...form.register("problem")}>
        <option value="">{data.ui.contactProblemPlaceholder}</option>
        {solutions.map((solution) => (
          <option key={solution.id} value={solution.id}>{solution.title}</option>
        ))}
        <option value="something-else">{data.ui.contactSomethingElse}</option>
      </select>
      {form.formState.errors.problem && (
        <small role="alert">{form.formState.errors.problem.message}</small>
      )}
    </label>
  );
}

function MessageField({ data, form }: Props) {
  return (
    <label className="home-form-field">
      <span>{data.ui.contactMessage}</span>
      <textarea
        className="home-form-control home-form-textarea"
        rows={4}
        placeholder={data.ui.contactMessagePlaceholder}
        {...form.register("message")}
      />
      {form.formState.errors.message && (
        <small role="alert">{form.formState.errors.message.message}</small>
      )}
    </label>
  );
}

const fieldComponents: Record<string, ComponentType<Props>> = {
  name: NameField,
  email: ContactDetailField,
  whatsapp: ContactDetailField,
  contactPreference: PreferenceField,
  problem: ProblemField,
  message: MessageField,
};

export function HomeContactField(props: Props) {
  const Field = fieldComponents[props.fieldName];
  return Field ? <Field {...props} /> : null;
}
