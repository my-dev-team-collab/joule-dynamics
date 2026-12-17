import type { HomeData, HomeSolution } from "@/data/home.schema";

type Props = {
  data: HomeData;
  solutions: HomeSolution[];
  onChooseProblem: (solutionId: string) => void;
};

function isCredentialCurrent(expires?: string): boolean {
  return !expires || new Date(`${expires}T23:59:59`) >= new Date();
}

export function HomeHero({ data, solutions, onChooseProblem }: Props) {
  const trustItems = data.hero.trustItems.filter((item) => isCredentialCurrent(item.expires));

  return (
    <section id="top" className="home-hero home-section">
      <div className="home-grid">
        <div className="home-hero-copy">
          <p className="home-eyebrow">{data.hero.eyebrow}</p>
          <h1>{data.hero.headline}</h1>
          <p className="home-plain-gloss">{data.hero.plainGloss}</p>
          <p className="home-lede">{data.hero.subheadline}</p>
          <div className="home-hero-actions">
            <a className="home-button home-button-primary" href={data.hero.primaryCta.target}>
              {data.hero.primaryCta.label}
            </a>
            <a className="home-button home-button-quiet" href={data.hero.secondaryCta.target}>
              {data.hero.secondaryCta.label}
            </a>
          </div>
          <ul className="home-trust-line" aria-label="Professional credentials">
            {trustItems.map((item) => <li key={item.label}>{item.label}</li>)}
          </ul>
        </div>

        <aside className="home-problem-picker" aria-label={data.hero.problemChipLabel}>
          <p className="home-mono-label">{data.hero.problemChipLabel}</p>
          <ul>
            {solutions.map((solution, index) => (
              <li key={solution.id}>
                <a
                  href={`#solution-${solution.id}`}
                  onClick={() => onChooseProblem(solution.id)}
                  className="home-problem-chip"
                >
                  <span className="font-mono text-xs text-primary">{String(index + 1).padStart(2, "0")}</span>
                  <span>{solution.visitorSays}</span>
                  <span aria-hidden="true" className="home-chip-arrow">↘</span>
                </a>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </section>
  );
}
