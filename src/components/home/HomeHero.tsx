import { useEffect, useRef, useState } from "react";
import { HomeCountUp } from "@/components/home/HomeCountUp";
import type { HomeData, HomeSolution, HomeUseCase } from "@/data/home.schema";

type Props = {
  data: HomeData;
  solutions: HomeSolution[];
  cases: HomeUseCase[];
};

function isCredentialCurrent(expires?: string): boolean {
  return !expires || new Date(`${expires}T23:59:59`) >= new Date();
}

// The stack strip is the union of the tech stacks already listed on
// the case studies, in first-seen order. No client names, no logos,
// nothing that is not already in the config.
function stackNames(cases: HomeUseCase[]): string[] {
  const names: string[] = [];
  for (const useCase of cases) {
    for (const name of useCase.techForYourTeam.stack) {
      if (!names.includes(name)) names.push(name);
    }
  }
  return names;
}

export function HomeHero({ data, solutions, cases }: Props) {
  const trustItems = data.hero.trustItems.filter((item) => isCredentialCurrent(item.expires));
  const stack = stackNames(cases);
  const marqueeRef = useRef<HTMLDivElement>(null);
  const [marqueeVisible, setMarqueeVisible] = useState(true);

  // The marquee only scrolls while it is on screen. Reduced motion is
  // handled in CSS: the track does not animate at all, and the names
  // wrap as a static list instead.
  useEffect(() => {
    const node = marqueeRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => {
      setMarqueeVisible(entry.isIntersecting);
    }, { threshold: 0.05 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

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
          <dl className="home-proof-strip" aria-label="Proof at a glance">
            {data.hero.proofStrip.map((item) => (
              <div key={item.label} className="home-proof-item home-reveal">
                <dt>
                  <HomeCountUp text={item.value} />
                </dt>
                <dd>{item.label}</dd>
              </div>
            ))}
          </dl>
        </div>

        <aside className="home-problem-picker" aria-label={data.hero.problemChipLabel}>
          <p className="home-mono-label">{data.hero.problemChipLabel}</p>
          <ul>
            {solutions.map((solution, index) => (
              <li key={solution.id}>
                <a
                  href={`#solution-${solution.id}`}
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

      {stack.length > 0 && (
        <div
          ref={marqueeRef}
          className={`home-stack-marquee${marqueeVisible ? "" : " is-paused"}`}
          aria-label="Tools used across the case studies"
        >
          <div className="home-stack-track">
            {[0, 1].map((copy) => (
              <ul key={copy} aria-hidden={copy === 1}>
                {stack.map((name) => <li key={name}>{name}</li>)}
              </ul>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
