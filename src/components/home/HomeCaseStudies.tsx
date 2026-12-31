import { useState } from "react";
import { HomeCaseCard } from "@/components/home/HomeCaseCard";
import { HomeSectionHeading } from "@/components/home/HomeSectionHeading";
import type { HomeData, HomeSolution, HomeUseCase } from "@/data/home.schema";
import { scrollHomeHash } from "@/lib/home-scroll";

export type CaseFilters = {
  solutionId: string;
  status: string;
};


type Props = {
  data: HomeData;
  cases: HomeUseCase[];
  solutions: HomeSolution[];
  number: number;
  filters: CaseFilters;
  onFiltersChange: (filters: CaseFilters) => void;
  getYear: (useCase: HomeUseCase) => string | undefined;
  onOpen: (useCase: HomeUseCase) => void;
};

export function HomeCaseStudies({
  data,
  cases,
  solutions,
  number,
  filters,
  onFiltersChange,
  getYear,
  onOpen,
}: Props) {
  const section = data.sections.caseStudies;
  const [showAll, setShowAll] = useState(false);
  const solutionIds = [...new Set(cases.flatMap((item) => item.solutionIds))];
  const statuses = [...new Set(cases.map((item) => item.status))];
  const filtersActive = Boolean(filters.solutionId || filters.status);
  const visibleCases = cases.filter((item) =>
    (!filters.solutionId || item.solutionIds.includes(filters.solutionId))
    && (!filters.status || item.status === filters.status),
  );
  // With no filter active, first load shows only the featured cards so the
  // grid is not daunting; "Show all work" reveals the rest. A filter is a
  // deliberate choice, so it always shows every matching card.
  const displayedCases = filtersActive || showAll
    ? visibleCases
    : visibleCases.filter((item) => item.featured === true);

  function setSolution(solutionId: string) {
    onFiltersChange({ ...filters, solutionId });
  }

  function setStatus(status: string) {
    onFiltersChange({ ...filters, status });
  }

  function showFeatured() {
    setShowAll(false);
    // Collapsing removes thirteen cards below the fold, so the scroll
    // position the button was tapped from no longer exists once React
    // re-renders; the browser clamps it to the bottom of the shortened
    // page. Scroll back to the top of this section after the new layout
    // is committed, through the same smooth-scroll helper every other
    // in-page anchor uses. The section top sits above the grid, so its
    // position is unchanged by the collapse.
    window.requestAnimationFrame(() => scrollHomeHash(`#${section.id}`));
  }

  return (
    <section id={section.id} className="home-section home-case-studies">
      <span id="proof" className="home-proof-anchor" aria-hidden="true" />
      <figure className="home-stock-photo home-reveal">
        <img
          src={data.placeholders?.sections.workOrders?.src}
          alt={data.placeholders?.sections.workOrders?.alt ?? "Photograph"}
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
      <div className="home-case-filters home-reveal" aria-label={data.ui.caseFiltersLabel}>
        <fieldset>
          <legend>{data.ui.filterBySolution}</legend>
          <div className="home-filter-row">
            <button
              type="button"
              className={`home-filter${filters.solutionId ? "" : " is-active"}`}
              aria-pressed={!filters.solutionId}
              onClick={() => setSolution("")}
            >
              {data.ui.filterAll}
            </button>
            {solutions.filter((item) => solutionIds.includes(item.id)).map((solution) => (
              <button
                type="button"
                key={solution.id}
                className={`home-filter${filters.solutionId === solution.id ? " is-active" : ""}`}
                aria-pressed={filters.solutionId === solution.id}
                onClick={() => setSolution(solution.id)}
              >
                {solution.title}
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend>{data.ui.filterByStatus}</legend>
          <div className="home-filter-row">
            <button
              type="button"
              className={`home-filter${filters.status ? "" : " is-active"}`}
              aria-pressed={!filters.status}
              onClick={() => setStatus("")}
            >
              {data.ui.filterAll}
            </button>
            {statuses.map((status) => (
              <button
                type="button"
                key={status}
                className={`home-filter${filters.status === status ? " is-active" : ""}`}
                aria-pressed={filters.status === status}
                onClick={() => setStatus(status)}
              >
                {data.ui.statusLabels[status]}
              </button>
            ))}
          </div>
        </fieldset>
      </div>

      <div className="home-case-grid" aria-live="polite">
        {displayedCases.length > 0 ? displayedCases.map((useCase) => (
          <HomeCaseCard
            key={useCase.id}
            data={data}
            useCase={useCase}
            year={getYear(useCase)}
            onOpen={onOpen}
          />
        )) : (
          <p className="home-empty-state">{data.ui.emptyCases}</p>
        )}
      </div>
      {!filtersActive && cases.length > displayedCases.length && (
        <div className="home-case-show-all home-reveal">
          <button
            type="button"
            className="home-button home-button-quiet"
            onClick={() => setShowAll(true)}
            aria-expanded={showAll}
          >
            {/* No total count here: the hero already says 10 systems
                delivered or in live pilot, and the grid holds 19 cases
                including on-request concepts, so "(19)" read as a
                contradiction. The section intro states both numbers. */}
            {data.ui.showAllCases}
          </button>
        </div>
      )}
      {!filtersActive && showAll && (
        <div className="home-case-show-all home-reveal">
          <button
            type="button"
            className="home-button home-button-quiet"
            onClick={showFeatured}
            aria-expanded={showAll}
          >
            {data.ui.showFeaturedCases}
          </button>
        </div>
      )}
    </section>
  );
}
