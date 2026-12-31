import { useMemo } from "react";
import { HomeSectionHeading } from "@/components/home/HomeSectionHeading";
import type { HomeData, HomeSolution, HomeUseCase } from "@/data/home.schema";

type Props = {
  data: HomeData;
  solutions: HomeSolution[];
  cases: HomeUseCase[];
  number: number;
  onChoose: (solutionId: string) => void;
};

const MAX_TAGS = 4;

// Tag chips name the tools and inputs behind a problem, taken only
// from the tech stacks already listed on the linked case studies.
function tagsForSolution(solutionId: string, cases: HomeUseCase[]): string[] {
  const tags: string[] = [];
  for (const useCase of cases) {
    if (!useCase.solutionIds.includes(solutionId)) continue;
    for (const name of useCase.techForYourTeam.stack) {
      if (!tags.includes(name)) tags.push(name);
    }
  }
  return tags.slice(0, MAX_TAGS);
}


export function HomeSolutions({ data, solutions, cases, number, onChoose }: Props) {
  const section = data.sections.solutions;
  const tagsBySolution = useMemo(() => {
    const map = new Map<string, string[]>();
    for (const solution of solutions) {
      map.set(solution.id, tagsForSolution(solution.id, cases));
    }
    return map;
  }, [solutions, cases]);

  return (
    <section id={section.id} className="home-section home-solutions">
      <HomeSectionHeading
        number={number}
        label={section.label}
        heading={section.heading}
        intro={section.intro}
      />
      <figure className="home-stock-photo home-reveal">
        <img
          src={data.placeholders?.sections.problems?.src}
          alt={data.placeholders?.sections.problems?.alt ?? "Photograph"}
          width={1200}
          height={514}
          loading="lazy"
        />
        <figcaption>Stock photo, placeholder</figcaption>
      </figure>
      <div className="home-solution-grid">
        {solutions.map((solution, index) => (
          <article
            key={solution.id}
            id={`solution-${solution.id}`}
            className="home-solution home-reveal"
          >
            <p className="home-mono-label">
              <span className="text-primary">{String(index + 1).padStart(2, "0")}</span>
              <span aria-hidden="true"> / </span>
              {solution.title}
            </p>
            <blockquote>{`“${solution.visitorSays}”`}</blockquote>
            <p className="home-solution-summary">{solution.plainSummary}</p>
            <ul className="home-example-list">
              {solution.examples.map((example) => <li key={example}>{example}</li>)}
            </ul>
            {(tagsBySolution.get(solution.id) ?? []).length > 0 && (
              <ul className="home-solution-tags" aria-label={data.ui.techDisclosure}>
                {(tagsBySolution.get(solution.id) ?? []).map((tag) => (
                  <li key={tag}>{tag}</li>
                ))}
              </ul>
            )}
            <button type="button" className="home-text-link" onClick={() => onChoose(solution.id)}>
              {solution.cta.label}
              <span aria-hidden="true"> ↘</span>
            </button>
          </article>
        ))}
      </div>
    </section>
  );
}
