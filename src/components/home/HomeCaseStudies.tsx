import { HomeCaseCard } from "@/components/home/HomeCaseCard";
import { HomeSectionHeading } from "@/components/home/HomeSectionHeading";
import type { HomeData, HomeSolution, HomeUseCase } from "@/data/home.schema";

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
  const solutionIds = [...new Set(cases.flatMap((item) => item.solutionIds))];
  const statuses = [...new Set(cases.map((item) => item.status))];
  const visibleCases = cases.filter((item) =>
    (!filters.solutionId || item.solutionIds.includes(filters.solutionId))
    && (!filters.status || item.status === filters.status),
  );

  function setSolution(solutionId: string) {
    onFiltersChange({ ...filters, solutionId });
  }

  function setStatus(status: string) {
    onFiltersChange({ ...filters, status });
  }

  return (
    <section id={section.id} className="home-section home-case-studies">
      <span id="proof" className="home-proof-anchor" aria-hidden="true" />
      <HomeSectionHeading
        number={number}
        label={section.label}
        heading={section.heading}
        intro={section.intro}
      />
      <div className="home-case-filters" aria-label={data.ui.caseFiltersLabel}>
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
        {visibleCases.length > 0 ? visibleCases.map((useCase) => (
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
    </section>
  );
}
