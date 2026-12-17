import type { HomeUseCase } from "@/data/home.schema";

type Props = {
  useCase: HomeUseCase;
  className?: string;
};

export function HomeArtifactFrame({ useCase, className = "" }: Props) {
  if (useCase.demo.kind !== "screenshot") {
    return (
      <div className={`home-artifact home-artifact-type${className ? ` ${className}` : ""}`} aria-hidden="true">
        <span className="home-artifact-rule" />
        <span className="home-artifact-index">{useCase.industry}</span>
        <span className="home-artifact-name">{useCase.title}</span>
        <span className="home-artifact-id">{useCase.id}</span>
      </div>
    );
  }

  return (
    <figure className={`home-artifact home-browser-frame${className ? ` ${className}` : ""}`}>
      <div className="home-browser-toolbar" aria-hidden="true">
        <span />
        <span />
        <span />
        <span className="home-browser-address">jouledynamics.me/real-estate</span>
      </div>
      <img
        src={useCase.demo.url}
        alt={useCase.demo.alt ?? useCase.demo.label}
        width={1200}
        height={900}
        loading="lazy"
      />
      <figcaption>{useCase.demo.label}</figcaption>
    </figure>
  );
}
