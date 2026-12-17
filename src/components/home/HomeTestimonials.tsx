import { useRef, useState } from "react";
import { HomeSectionHeading } from "@/components/home/HomeSectionHeading";
import type { HomeData, HomeTestimonial } from "@/data/home.schema";

type Props = {
  data: HomeData;
  testimonials: HomeTestimonial[];
  number: number;
};

export function HomeTestimonials({ data, testimonials, number }: Props) {
  const [showAll, setShowAll] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const section = data.sections.testimonials;
  const max = data.testimonialsMaxToShow;
  const visible = showAll ? testimonials : testimonials.slice(0, max);
  const isCarousel = visible.length >= 4;

  function scrollTo(index: number) {
    const cards = trackRef.current?.querySelectorAll<HTMLElement>("[data-testimonial-card]");
    const target = cards?.[index];
    if (!target) return;
    target.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "start" });
    setActiveIndex(index);
  }

  function move(direction: -1 | 1) {
    const next = Math.max(0, Math.min(visible.length - 1, activeIndex + direction));
    scrollTo(next);
  }

  return (
    <section
      id={section.id}
      className="home-section home-testimonials"
      data-count={visible.length}
    >
      <HomeSectionHeading
        number={number}
        label={section.label}
        heading={section.heading}
        intro={section.intro}
      />
      {isCarousel && (
        <div className="home-carousel-controls">
          <button type="button" onClick={() => move(-1)} aria-label={data.ui.testimonialPrevious}>
            ←
          </button>
          <button type="button" onClick={() => move(1)} aria-label={data.ui.testimonialNext}>
            →
          </button>
        </div>
      )}
      <div
        ref={trackRef}
        className={`home-testimonial-track${isCarousel ? " is-carousel" : ""}`}
        aria-live="polite"
      >
        {visible.map((item, index) => (
          <figure key={item.id} data-testimonial-card className="home-testimonial-card">
            <blockquote>{`“${item.quote}”`}</blockquote>
            <figcaption>
              <span>{[item.name, item.role, item.company].filter(Boolean).join(" · ")}</span>
              {item.source && (
                item.sourceUrl
                  ? <a className="home-source-chip" href={item.sourceUrl} target="_blank" rel="noreferrer">{item.source}</a>
                  : <span className="home-source-chip">{item.source}</span>
              )}
              {typeof item.rating === "number" && <span>{`Rating: ${item.rating}`}</span>}
            </figcaption>
            {isCarousel && (
              <span className="sr-only">{`${data.ui.testimonialPosition} ${index + 1} of ${visible.length}`}</span>
            )}
          </figure>
        ))}
      </div>
      {isCarousel && (
        <div className="home-carousel-dots" aria-label={data.ui.testimonialMaxLabel}>
          {visible.map((item, index) => (
            <button
              type="button"
              key={item.id}
              aria-label={`${data.ui.testimonialPosition} ${index + 1}`}
              aria-current={activeIndex === index}
              onClick={() => scrollTo(index)}
            />
          ))}
        </div>
      )}
      {testimonials.length > max && (
        <button type="button" className="home-text-link" onClick={() => setShowAll((value) => !value)}>
          {showAll ? data.ui.showLess : data.ui.showMore}
        </button>
      )}
    </section>
  );
}
