import { useMemo, useRef, useState } from "react";
import { HomeSectionHeading } from "@/components/home/HomeSectionHeading";
import type { HomeData, HomeTestimonial } from "@/data/home.schema";

type Props = {
  data: HomeData;
  testimonials: HomeTestimonial[];
  number: number;
};

// Only real, consented recommendations reach this component: the
// selectors filter placeholder layout samples out. With none yet, the
// section shows the "Your story next?" card on its own, and no rating
// card, because no average exists in the data to show.
export function HomeTestimonials({ data, testimonials, number }: Props) {
  const [showAll, setShowAll] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const section = data.sections.testimonials;
  const max = data.testimonialsMaxToShow;
  const visible = showAll ? testimonials : testimonials.slice(0, max);
  const isCarousel = visible.length >= 4;

  const ratingSummary = useMemo(() => {
    const ratings = testimonials
      .map((item) => item.rating)
      .filter((rating): rating is number => typeof rating === "number");
    if (ratings.length === 0) return null;
    const average = ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length;
    return { average: Math.round(average * 10) / 10, count: ratings.length };
  }, [testimonials]);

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
          <figure key={item.id} data-testimonial-card className="home-testimonial-card home-reveal">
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
        {ratingSummary && (
          <aside className="home-testimonial-card home-rating-card home-reveal" aria-label="Average rating">
            <p className="home-rating-value">{ratingSummary.average.toFixed(1)}</p>
            <p className="home-rating-label">
              {`Average rating from ${ratingSummary.count} recommendation${ratingSummary.count === 1 ? "" : "s"}`}
            </p>
          </aside>
        )}
        <article className="home-testimonial-card home-your-story-card home-reveal">
          <h3>{data.ui.yourStoryNextHeading}</h3>
          <p>{data.ui.yourStoryNextBody}</p>
          <a className="home-text-link" href={data.hero.primaryCta.target}>
            {data.ui.yourStoryNextCta}
            <span aria-hidden="true"> ↘</span>
          </a>
        </article>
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
      {testimonials.length === 0 && (
        <p className="home-no-testimonials">{data.ui.noTestimonialLabel}</p>
      )}
    </section>
  );
}
