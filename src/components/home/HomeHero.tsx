import { useEffect, useRef, useState } from "react";
import { HomeCountUp } from "@/components/home/HomeCountUp";
import { ProofCard } from "@/components/ui/JdStatus";
import type { HomeData, HomeSolution } from "@/data/home.schema";

type Props = {
  data: HomeData;
  solutions: HomeSolution[];
};

function isCredentialCurrent(expires?: string): boolean {
  return !expires || new Date(`${expires}T23:59:59`) >= new Date();
}

// Hero photograph and named results come from config, so no figure
// is hardcoded here. The proof strip above stays driven by config.

export function HomeHero({ data, solutions }: Props) {
  const trustItems = data.hero.trustItems.filter((item) => isCredentialCurrent(item.expires));
  const stack = data.hero.stackStrip;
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
      <div className="home-grid home-hero-grid">
        <div className="home-hero-copy">
          <p className="home-eyebrow">{data.hero.eyebrow}</p>
          <h1>{data.hero.headline}</h1>
          <p className="home-plain-gloss">{data.hero.plainGloss}</p>
          <div className="home-hero-actions">
            <a className="home-button home-button-primary jd-pill" href={data.hero.primaryCta.target}>
              {data.hero.primaryCta.label}
            </a>
            <a className="home-button home-button-quiet jd-pill jd-pill-quiet" href={data.hero.secondaryCta.target}>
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
          <div className="home-result-cards" aria-label="Results from named systems">
            {(data.hero.proofCards ?? []).map((card) => (
              <ProofCard
                key={card.system}
                system={card.system}
                value={card.value}
                label={card.label}
                source={card.source}
              />
            ))}
          </div>
          <p className="home-hero-bio">{data.hero.subheadline}</p>
        </div>

        <div className="home-hero-media">
          <figure className="home-hero-photo">
            <img
              src={data.hero.heroPhoto?.src}
              alt={data.hero.heroPhoto?.alt ?? "Photograph"}
              width={1200}
              height={800}
              loading="eager"
            />
            <figcaption>Stock photo, placeholder for the real photograph</figcaption>
          </figure>
          {data.hero.completedTask ? (
            <aside className="jd-warm-card home-task-card" aria-label="Completed task">
              <p className="home-mono-label">Completed task</p>
              <h2>{data.hero.completedTask.system}</h2>
              {data.hero.completedTask.lines.map((line) => <p key={line}>{line}</p>)}
              <p className="home-task-source">
                Source: {data.hero.completedTask.source}
              </p>
            </aside>
          ) : null}
        </div>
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
