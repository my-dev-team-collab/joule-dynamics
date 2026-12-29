import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Recommendation } from "@/types/data";

interface RecommendationsSectionProps {
  recommendations: Recommendation[];
  maxToShow: number;
}

function RecommendationCard({ item }: { item: Recommendation }) {
  return (
    <figure className="flex min-w-0 flex-col gap-4 rounded-sm border border-border bg-card p-5">
      <blockquote className="break-words text-base leading-relaxed text-foreground [overflow-wrap:anywhere]">
        “{item.quote}”
      </blockquote>
      <figcaption className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
        {(item.name || item.author) && (
          <span className="font-semibold text-foreground">{item.name || item.author}</span>
        )}
        <span className="text-muted-foreground">{item.role}</span>
        {item.company && <span className="text-muted-foreground">· {item.company}</span>}
        {typeof item.rating === "number" && (
          <span className="text-primary" aria-label={`${item.rating} out of 5 stars`}>
            {"★".repeat(Math.max(0, Math.min(5, Math.round(item.rating))))}
          </span>
        )}
        {item.source && (
          item.sourceUrl ? (
            <a
              href={item.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-sm border border-border px-2 py-1 text-xs text-muted-foreground underline-offset-2 hover:underline"
            >
              {item.source}
            </a>
          ) : (
            <span className="rounded-sm border border-border px-2 py-1 text-xs text-muted-foreground">
              {item.source}
            </span>
          )
        )}
        {item.date && <time className="text-xs font-mono text-muted-foreground">{item.date}</time>}
      </figcaption>
    </figure>
  );
}

export function RecommendationsSection({
  recommendations,
  maxToShow,
}: RecommendationsSectionProps) {
  const [showAll, setShowAll] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const rowRef = useRef<HTMLDivElement>(null);
  const visible = showAll ? recommendations : recommendations.slice(0, maxToShow);

  if (recommendations.length === 0) return null;

  const scrollToIndex = (index: number) => {
    setActiveIndex(index);
    if (rowRef.current) {
      rowRef.current.scrollLeft = index * rowRef.current.clientWidth;
    }
  };

  return (
    <section
      className="space-y-4 border-t border-border pt-6"
      aria-label="Recommendations"
      aria-roledescription={visible.length > 3 ? "carousel" : undefined}
    >
      <header className="flex items-center justify-between gap-4">
        <h3 className="text-lg font-semibold text-foreground">Recommendations</h3>
        {recommendations.length > maxToShow && (
          <button
            type="button"
            onClick={() => setShowAll((current) => !current)}
            className="min-h-11 px-2 text-sm font-medium text-primary underline-offset-4 hover:underline"
          >
            {showAll ? "Show fewer" : "Show more"}
          </button>
        )}
      </header>

      {visible.length === 1 ? (
        <div className="border-l-2 border-primary/60 pl-5">
          <RecommendationCard item={visible[0]} />
        </div>
      ) : visible.length > 3 ? (
        <div className="space-y-3">
          <div className="flex justify-end gap-2">
            <button
              type="button"
              aria-label="Previous recommendation"
              onClick={() => scrollToIndex(Math.max(0, activeIndex - 1))}
              className="inline-flex size-11 items-center justify-center rounded-sm border border-border text-foreground"
            >
              <ChevronLeft className="size-4" />
            </button>
            <button
              type="button"
              aria-label="Next recommendation"
              onClick={() => scrollToIndex(Math.min(visible.length - 1, activeIndex + 1))}
              className="inline-flex size-11 items-center justify-center rounded-sm border border-border text-foreground"
            >
              <ChevronRight className="size-4" />
            </button>
          </div>
          <div
            ref={rowRef}
            className="flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth"
            aria-live="polite"
          >
            {visible.map((item) => (
              <div key={item.id} className="min-w-full snap-start md:min-w-[calc(50%-0.5rem)]">
                <RecommendationCard item={item} />
              </div>
            ))}
          </div>
          <div className="flex justify-center gap-2" aria-label="Recommendation pages">
            {visible.map((item, index) => (
              <button
                key={item.id}
                type="button"
                aria-label={`Show recommendation ${index + 1}`}
                aria-current={activeIndex === index}
                onClick={() => scrollToIndex(index)}
                className="min-h-11 min-w-11 rounded-sm text-xs text-muted-foreground aria-current:text-primary"
              >
                {index + 1}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {visible.map((item) => <RecommendationCard key={item.id} item={item} />)}
        </div>
      )}
    </section>
  );
}
