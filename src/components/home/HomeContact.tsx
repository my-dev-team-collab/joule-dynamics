import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { HomeSectionHeading } from "@/components/home/HomeSectionHeading";
import { HomeContactPanel } from "@/components/home/HomeContactPanel";
import type { HomeData, HomeSolution } from "@/data/home.schema";
import { site } from "virtual:config/seo";
import { enquirySchema, type EnquiryValues } from "@/lib/validations/enquiry";
import { buildEnquiryPayload, submitEnquiry } from "@/lib/submit-enquiry";

export type ContactPrefill = {
  problem: string;
  useCaseId?: string;
  caseTitle?: string;
  message?: string;
};

type Props = {
  data: HomeData;
  solutions: HomeSolution[];
  number: number;
  prefill?: ContactPrefill;
  onContactVisible: (visible: boolean) => void;
};


export function HomeContact({ data, solutions, number, prefill, onContactVisible }: Props) {
  const [submitted, setSubmitted] = useState(false);
  const [requestError, setRequestError] = useState("");
  const form = useForm<EnquiryValues>({
    resolver: zodResolver(enquirySchema),
    defaultValues: {
      name: "",
      email: "",
      whatsapp: "",
      contactPreference: "either",
      problem: prefill?.problem ?? "",
      message: prefill?.message ?? "",
      company: "",
    },
  });
  useEffect(() => {
    if (!prefill) return;
    form.setValue("problem", prefill.problem, { shouldValidate: true });
    form.setValue("message", prefill.message ?? "", { shouldValidate: false });
  }, [form, prefill]);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") {
      onContactVisible(false);
      return;
    }
    const section = document.getElementById(data.sections.contact.id);
    if (!section) return;
    const observer = new IntersectionObserver(([entry]) => onContactVisible(entry.isIntersecting), {
      threshold: 0.1,
    });
    observer.observe(section);
    return () => observer.disconnect();
  }, [data.sections.contact.id, onContactVisible]);

  async function onSubmit(values: EnquiryValues) {
    setRequestError("");
    if (values.company.trim()) {
      setSubmitted(true);
      return;
    }

    if (!site?.contactForm) {
      setRequestError(data.contact.form.errorMessage);
      return;
    }

    const problemLabel = solutions.find((item) => item.id === values.problem)?.title
      ?? data.ui.contactSomethingElse;
    const payload = buildEnquiryPayload(values, site, {
      problemLabel,
      useCaseId: prefill?.useCaseId,
      useCaseTitle: prefill?.caseTitle,
      sourcePage: "/",
    });
    if (!payload) {
      setRequestError(data.ui.contactValidation);
      return;
    }

    try {
      await submitEnquiry(site, payload);
      setSubmitted(true);
    } catch (error) {
      setRequestError(error instanceof Error ? error.message : data.contact.form.errorMessage);
    }
  }

  const channelLinks = data.contact.channels.map((channel) => (
    <a key={channel.id} href={channel.href} className="home-contact-channel">
      {channel.label}
      <span aria-hidden="true"> ↗</span>
    </a>
  ));
  const section = data.sections.contact;

  return (
    <section id={section.id} className="home-section home-contact">
      <figure className="home-stock-photo home-reveal">
        <img
          src={data.placeholders?.sections.contact?.src}
          alt={data.placeholders?.sections.contact?.alt ?? "Photograph"}
          width={1200}
          height={514}
          loading="lazy"
        />
        <figcaption>Stock photo, placeholder</figcaption>
      </figure>
      <HomeSectionHeading
        number={number}
        label={section.label}
        heading={data.contact.headline}
        intro={data.contact.sub}
      />
      <div className="home-contact-grid">
        <div className="home-contact-copy">
          <div className="home-contact-cover home-reveal">
            <h3>{data.contact.coverHeading}</h3>
            <ul>
              {data.contact.coverItems.map((item) => <li key={item}>{item}</li>)}
            </ul>
            <p>{data.contact.coverNote}</p>
          </div>
          <div className="home-contact-channels">{channelLinks}</div>
          {data.contact.bookingUrl ? (
            <a
              className="home-button home-button-primary home-contact-booking"
              href={data.contact.bookingUrl}
              target="_blank"
              rel="noreferrer"
            >
              {data.contact.bookingLabel}
            </a>
          ) : null}
          <p className="home-contact-trust">{data.contact.form.trustLine}</p>
          <p className="home-contact-privacy">{data.contact.form.privacyLine}</p>
        </div>

        <div className="home-contact-form-wrap home-reveal">
          <HomeContactPanel
            data={data}
            solutions={solutions}
            form={form}
            submitted={submitted}
            requestError={requestError}
            channelLinks={channelLinks}
            onSubmit={onSubmit}
          />
        </div>
      </div>
    </section>
  );
}
