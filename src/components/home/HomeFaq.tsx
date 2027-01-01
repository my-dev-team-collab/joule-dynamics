import { useState } from "react";
import { HomeSectionHeading } from "@/components/home/HomeSectionHeading";
import type { HomeData } from "@/data/home.schema";

type Props = {
  data: HomeData;
  number: number;
};


export function HomeFaq({ data, number }: Props) {
  const [openId, setOpenId] = useState<string | null>(null);
  const section = data.sections.faq;

  return (
    <section id={section.id} className="home-section home-faq">
      <figure className="home-stock-photo home-reveal">
        <img
          src={data.placeholders?.sections.questions?.src}
          alt={data.placeholders?.sections.questions?.alt ?? "Photograph"}
          width={1200}
          height={514}
          loading="lazy"
        />
        <figcaption>Stock photo, placeholder</figcaption>
      </figure>
      <HomeSectionHeading
        number={number}
        label={section.label}
        heading={section.heading}
        intro={section.intro}
      />
      <div className="home-faq-list">
        {data.faq.map((item, index) => {
          const isOpen = openId === item.id;
          const answerId = `faq-answer-${item.id}`;
          return (
            <article key={item.id} className="home-faq-item home-reveal">
              <button
                type="button"
                id={`faq-question-${item.id}`}
                aria-expanded={isOpen}
                aria-controls={answerId}
                onClick={() => setOpenId(isOpen ? null : item.id)}
              >
                <span className="home-faq-index">{String(index + 1).padStart(2, "0")}</span>
                <span>{item.q}</span>
                <span className="home-faq-toggle" aria-hidden="true">{isOpen ? "−" : "+"}</span>
              </button>
              <div
                id={answerId}
                role="region"
                aria-labelledby={`faq-question-${item.id}`}
                hidden={!isOpen}
              >
                <p>{item.a}</p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
