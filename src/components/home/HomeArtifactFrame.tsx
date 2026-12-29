import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { assetFiles } from "virtual:config/asset-manifest";
import { site } from "virtual:config/seo";
import type { HomeData, HomeUseCase } from "@/data/home.schema";

type Props = {
  useCase: HomeUseCase;
  ui: HomeData["ui"];
  className?: string;
};

type Slide = {
  image: string;
  alt: string;
  caption: string;
  src: string;
  srcSet?: string;
};

function LiveLink({ useCase, className }: Props) {
  return (
    <div className={`home-artifact home-artifact-link${className ? ` ${className}` : ""}`}>
      <span className="home-artifact-rule" />
      <span className="home-artifact-index">{useCase.industry}</span>
      <span className="home-artifact-name">{useCase.title}</span>
      <a
        className="home-button home-button-primary"
        href={useCase.demo.url}
        target="_blank"
        rel="noopener noreferrer"
      >
        {useCase.demo.label}
        <span aria-hidden="true"> ↗</span>
      </a>
      {useCase.demo.address && (
        <span className="home-artifact-id">{useCase.demo.address}</span>
      )}
    </div>
  );
}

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

type LightboxProps = {
  ui: HomeData["ui"];
  slides: Slide[];
  index: number;
  onClose: () => void;
  onGoTo: (next: number) => void;
};

function Lightbox({ ui, slides, index, onClose, onGoTo }: LightboxProps) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const slide = slides[index];

  useEffect(() => {
    closeRef.current?.focus();
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      else if (event.key === "ArrowLeft") onGoTo(index - 1);
      else if (event.key === "ArrowRight") onGoTo(index + 1);
    };
    document.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [index, onClose, onGoTo]);

  return (
    <div
      className="home-lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={slide.alt}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="home-lightbox-top">
        <span className="home-lightbox-count" aria-live="polite">
          {index + 1} of {slides.length}
        </span>
        <button
          ref={closeRef}
          type="button"
          className="home-lightbox-close"
          onClick={onClose}
          aria-label={ui.lightboxClose}
        >
          ×
        </button>
      </div>
      <div className="home-lightbox-stage">
        <img
          src={slide.src}
          srcSet={slide.srcSet}
          sizes="100vw"
          alt={slide.alt}
        />
      </div>
      <div className="home-lightbox-controls">
        <button
          type="button"
          className="home-lightbox-button"
          onClick={() => onGoTo(index - 1)}
          disabled={index === 0}
          aria-label={ui.lightboxPrevious}
        >
          ‹
        </button>
        <span className="home-lightbox-caption">{slide.caption}</span>
        <button
          type="button"
          className="home-lightbox-button"
          onClick={() => onGoTo(index + 1)}
          disabled={index === slides.length - 1}
          aria-label={ui.lightboxNext}
        >
          ›
        </button>
      </div>
    </div>
  );
}

export function HomeArtifactFrame({ useCase, ui, className = "" }: Props) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const returnFocusRef = useRef<HTMLElement | null>(null);

  const address = useCase.demo.address ?? "jouledynamics.me/real-estate";
  const gallery = useCase.demo.gallery ?? [];
  const slides: Slide[] = (() => {
    const fromGallery = gallery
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
    if (fromGallery.length > 0) return fromGallery;
    const base = useCase.demo.image ?? useCase.demo.url.replace(/^\/images\//, "");
    const resolved = resolveImage(base);
    if (!resolved) return [];
    return [{
      image: base,
      alt: useCase.demo.alt ?? useCase.demo.caption ?? useCase.demo.label,
      caption: useCase.demo.caption ?? useCase.demo.label,
      src: resolved.src,
      srcSet: resolved.srcSet,
    }];
  })();

  const goTo = useCallback((next: number) => {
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
  }, [slides.length]);

  const closeLightbox = useCallback(() => setLightboxOpen(false), []);

  const openLightbox = useCallback((slideIndex: number) => (
    (event: React.MouseEvent<HTMLElement>) => {
      returnFocusRef.current = event.currentTarget;
      setIndex(slideIndex);
      setLightboxOpen(true);
    }
  ), []);

  useEffect(() => {
    if (!lightboxOpen && returnFocusRef.current) {
      returnFocusRef.current.focus();
      returnFocusRef.current = null;
    }
  }, [lightboxOpen]);

  if (useCase.demo.kind === "link") {
    return <LiveLink useCase={useCase} ui={ui} className={className} />;
  }

  if (useCase.demo.kind !== "screenshot") {
    return <Placeholder useCase={useCase} ui={ui} className={className} />;
  }

  if (slides.length === 0) {
    return <Placeholder useCase={useCase} ui={ui} className={className} />;
  }

  // The lightbox renders closed by default, so the server render and the
  // first client render contain no portal and no document access. It only
  // mounts after a tap or click, which can only happen in the browser.
  const lightbox = lightboxOpen && createPortal(
    <Lightbox
      ui={ui}
      slides={slides}
      index={index}
      onClose={closeLightbox}
      onGoTo={goTo}
    />,
    document.body,
  );

  const handleScroll = () => {
    const scroller = scrollerRef.current;
    if (!scroller || scroller.clientWidth === 0) return;
    setIndex(Math.round(scroller.scrollLeft / scroller.clientWidth));
  };

  if (slides.length > 1) {
    return (
      <>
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
                <button
                  type="button"
                  className="home-lightbox-trigger"
                  onClick={openLightbox(slideIndex)}
                  aria-label={`${ui.lightboxOpen}: ${slide.caption}`}
                >
                  <img
                    src={slide.src}
                    srcSet={slide.srcSet}
                    sizes="(max-width: 640px) 100vw, 640px"
                    alt={slide.alt}
                    loading="lazy"
                  />
                </button>
              </div>
            ))}
          </div>
          <div className="home-carousel-controls">
            <button
              type="button"
              className="home-carousel-button"
              onClick={() => goTo(index - 1)}
              disabled={index === 0}
              aria-label={ui.lightboxPrevious}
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
              aria-label={ui.lightboxNext}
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
        {lightbox}
      </>
    );
  }

  const single = slides[0];

  return (
    <>
      <figure className={`home-artifact home-browser-frame${className ? ` ${className}` : ""}`}>
        <Toolbar address={address} />
        <button
          type="button"
          className="home-lightbox-trigger"
          onClick={openLightbox(0)}
          aria-label={`${ui.lightboxOpen}: ${single.caption}`}
        >
          <img
            src={single.src}
            srcSet={single.srcSet}
            sizes="(max-width: 640px) 100vw, 640px"
            alt={single.alt}
            loading="lazy"
          />
        </button>
        <figcaption>{single.caption}</figcaption>
      </figure>
      {lightbox}
    </>
  );
}
