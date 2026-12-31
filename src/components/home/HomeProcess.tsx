import { useState } from "react";
import { HomeSectionHeading } from "@/components/home/HomeSectionHeading";
import type { HomeData } from "@/data/home.schema";

type Props = {
  data: HomeData;
  number: number;
};

// The working process as an interactive stepper: the step list on one
// side, the selected step's detail on the other. Step buttons only
// change the card, they never navigate, so the page never jumps.

export function HomeProcess({ data, number }: Props) {
  const section = data.sections.howItWorks;
  const steps = data.howItWorks.steps;
  const [activeIndex, setActiveIndex] = useState(0);
  const active = steps[Math.min(activeIndex, steps.length - 1)];

  if (!active) return null;

  function move(direction: -1 | 1) {
    setActiveIndex((index) => Math.max(0, Math.min(steps.length - 1, index + direction)));
  }

  return (
    <section id={section.id} className="home-section home-process">
      <HomeSectionHeading
        number={number}
        label={section.label}
        heading={section.heading}
        intro={section.intro}
      />
      <figure className="home-stock-photo home-reveal">
        <img
          src={data.placeholders?.sections.workingTogether?.src}
          alt={data.placeholders?.sections.workingTogether?.alt ?? "Photograph"}
          width={1200}
          height={514}
          loading="lazy"
        />
        <figcaption>Stock photo, placeholder</figcaption>
      </figure>
      <div className="home-stepper home-reveal">
        <ol className="home-stepper-list" aria-label={section.heading}>
          {steps.map((step, index) => (
            <li key={step.n}>
              <button
                type="button"
                className={`home-stepper-step${index === activeIndex ? " is-active" : ""}`}
                aria-current={index === activeIndex}
                onClick={() => setActiveIndex(index)}
              >
                <span className="home-mono-label text-primary">{`// ${step.n}`}</span>
                <span className="home-stepper-title">{step.title}</span>
              </button>
            </li>
          ))}
        </ol>
        <article className="home-stepper-detail" aria-live="polite">
          <p className="home-stepper-number" aria-hidden="true">{active.n}</p>
          <h3>{active.title}</h3>
          <p className="home-process-body">{active.body}</p>
          <dl>
            <div>
              <dt>{data.ui.youProvideHeading}</dt>
              <dd>{active.youProvide}</dd>
            </div>
            <div>
              <dt>{data.ui.youGetProcessHeading}</dt>
              <dd>{active.youGet}</dd>
            </div>
          </dl>
          {activeIndex === 0 && (
            <a className="home-text-link" href={data.nav.cta.target}>
              {data.nav.cta.label}
              <span aria-hidden="true"> ↘</span>
            </a>
          )}
          <div className="home-stepper-nav">
            <button
              type="button"
              onClick={() => move(-1)}
              disabled={activeIndex === 0}
              aria-label={data.ui.stepperPrevious}
            >
              ←
            </button>
            <span className="home-mono-label" aria-label={`Step ${activeIndex + 1} of ${steps.length}`}>
              {`${String(activeIndex + 1).padStart(2, "0")} / ${String(steps.length).padStart(2, "0")}`}
            </span>
            <button
              type="button"
              onClick={() => move(1)}
              disabled={activeIndex === steps.length - 1}
              aria-label={data.ui.stepperNext}
            >
              →
            </button>
          </div>
        </article>
      </div>
      <div className="home-engagement">
        <p className="home-mono-label">{data.ui.engagementHeading}</p>
        <div>
          {data.howItWorks.engagement.map((item) => (
            <article key={item.id} className="home-reveal">
              <h3>{item.title}</h3>
              <p>{item.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
