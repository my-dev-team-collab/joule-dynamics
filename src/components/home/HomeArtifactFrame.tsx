import { useRef, useState } from "react";
import { assetFiles } from "virtual:config/asset-manifest";
import { site } from "virtual:config/seo";
import type { HomeUseCase } from "@/data/home.schema";

type Props = {
  useCase: HomeUseCase;
  className?: string;
};

type Slide = {
  image: string;
  alt: string;
  caption: string;
  src: string;
  srcSet?: string;
};

function Placeholder({ useCase, className }: Props) {
  return (
    <div className={`home-artifact home-artifact-type${className ? ` ${className}` : ""}`} aria-hidden="true">
      <span className="home-artifact-rule" />
      <span className="home-artifact-index">{useCase.industry}</span>
      <span className="home-artifact-name">{useCase.title}</span>
      <span className="home-artifact-id">{useCase.id}</span>
    </div>
  );
}

function resolveImage(base: string): { src: string; srcSet?: string } | null {
  const clean = base.replace(/\.webp$/, "");
  const widths = site.images?.caseStudyWidths ?? [640, 1280];
  const variants = widths
    .map((width) => ({ width, file: `${clean}-${width}.webp` }))
    .filter((variant) => assetFiles.includes(variant.file));
  const single = `${clean}.webp`;
  if (variants.length === 0 && !assetFiles.includes(single)) {
    return null;
  }
  const largest = variants.length > 0 ? variants[variants.length - 1] : null;
  return {
    src: largest ? `/images/${largest.file}` : `/images/${single}`,
    srcSet: variants.length > 0
      ? variants.map((variant) => `/images/${variant.file} ${variant.width}w`).join(", ")
      : undefined,
  };
}

function Toolbar({ address }: { address: string }) {
  return (
    <div className="home-browser-toolbar" aria-hidden="true">
      <span />
      <span />
      <span />
      <span className="home-browser-address">{address}</span>
    </div>
  );
}

export function HomeArtifactFrame({ useCase, className = "" }: Props) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  if (useCase.demo.kind !== "screenshot") {
    return <Placeholder useCase={useCase} className={className} />;
  }

  const address = useCase.demo.address ?? "jouledynamics.me/real-estate";
  const gallery = useCase.demo.gallery ?? [];
  const slides: Slide[] = gallery
    .map((slide): Slide | null => {
      const resolved = resolveImage(slide.image);
      if (!resolved) return null;
      return {
        image: slide.image,
        alt: slide.alt,
        caption: slide.caption ?? useCase.demo.label,
        src: resolved.src,
        srcSet: resolved.srcSet,
      };
    })
    .filter((slide): slide is Slide => slide !== null);

  if (slides.length > 1) {
    const goTo = (next: number) => {
      const clamped = Math.max(0, Math.min(slides.length - 1, next));
      setIndex(clamped);
      const scroller = scrollerRef.current;
      if (scroller) {
        const left = clamped * scroller.clientWidth;
        if (typeof scroller.scrollTo === "function") {
          scroller.scrollTo({ left, behavior: "smooth" });
        } else {
          scroller.scrollLeft = left;
        }
      }
    };

    const handleScroll = () => {
      const scroller = scrollerRef.current;
      if (!scroller || scroller.clientWidth === 0) return;
      setIndex(Math.round(scroller.scrollLeft / scroller.clientWidth));
    };

    return (
      <figure className={`home-artifact home-browser-frame${className ? ` ${className}` : ""}`}>
        <Toolbar address={address} />
        <div
          ref={scrollerRef}
          className="home-carousel-scroller"
          onScroll={handleScroll}
          role="region"
          aria-roledescription="carousel"
          aria-label={`${useCase.title} screenshots`}
        >
          {slides.map((slide, slideIndex) => (
            <div key={slide.image} className="home-carousel-slide" role="group" aria-roledescription="slide" aria-label={`${slideIndex + 1} of ${slides.length}`}>
              <img
                src={slide.src}
                srcSet={slide.srcSet}
                sizes="(max-width: 640px) 100vw, 640px"
                alt={slide.alt}
                width={1200}
                height={900}
                loading="lazy"
              />
            </div>
          ))}
        </div>
        <div className="home-carousel-controls">
          <button
            type="button"
            className="home-carousel-button"
            onClick={() => goTo(index - 1)}
            disabled={index === 0}
            aria-label="Previous screenshot"
          >
            ‹
          </button>
          <span className="home-carousel-count" aria-live="polite">
            {index + 1} of {slides.length}
          </span>
          <button
            type="button"
            className="home-carousel-button"
            onClick={() => goTo(index + 1)}
            disabled={index === slides.length - 1}
            aria-label="Next screenshot"
          >
            ›
          </button>
          <span className="home-carousel-dots">
            {slides.map((slide, dotIndex) => (
              <button
                key={slide.image}
                type="button"
                className="home-carousel-dot"
                onClick={() => goTo(dotIndex)}
                aria-label={`Show screenshot ${dotIndex + 1}: ${slide.caption}`}
                aria-current={dotIndex === index}
              />
            ))}
          </span>
        </div>
        <figcaption>{slides[index].caption}</figcaption>
      </figure>
    );
  }

  const single = slides.length === 1
    ? slides[0]
    : (() => {
        const base = (useCase.demo.image ?? useCase.demo.url.replace(/^\/images\//, ""));
        const resolved = resolveImage(base);
        if (!resolved) return null;
        return {
          image: base,
          alt: useCase.demo.alt ?? useCase.demo.caption ?? useCase.demo.label,
          caption: useCase.demo.caption ?? useCase.demo.label,
          src: resolved.src,
          srcSet: resolved.srcSet,
        };
      })();

  if (!single) {
    return <Placeholder useCase={useCase} className={className} />;
  }

  return (
    <figure className={`home-artifact home-browser-frame${className ? ` ${className}` : ""}`}>
      <Toolbar address={address} />
      <img
        src={single.src}
        srcSet={single.srcSet}
        sizes="(max-width: 640px) 100vw, 640px"
        alt={single.alt}
        width={1200}
        height={900}
        loading="lazy"
      />
      <figcaption>{single.caption}</figcaption>
    </figure>
  );
}
