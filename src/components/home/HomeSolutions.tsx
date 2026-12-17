import { HomeSectionHeading } from "@/components/home/HomeSectionHeading";
import type { HomeData, HomeSolution } from "@/data/home.schema";

type Props = {
  data: HomeData;
  solutions: HomeSolution[];
  number: number;
  onChoose: (solutionId: string) => void;
};

export function HomeSolutions({ data, solutions, number, onChoose }: Props) {
  const section = data.sections.solutions;

  return (
    <section id={section.id} className="home-section home-solutions">
      <HomeSectionHeading
        number={number}
        label={section.label}
        heading={section.heading}
        intro={section.intro}
      />
      <div className="home-solution-grid">
        {solutions.map((solution, index) => (
          <article
            key={solution.id}
            id={`solution-${solution.id}`}
            className={`home-solution home-reveal${index === 0 ? " home-solution-featured" : ""}`}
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
