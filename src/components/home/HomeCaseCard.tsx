import { HomeArtifactFrame } from "@/components/home/HomeArtifactFrame";
import { HomeCountUp } from "@/components/home/HomeCountUp";
import type { HomeData, HomeUseCase } from "@/data/home.schema";

type Props = {
  data: HomeData;
  useCase: HomeUseCase;
  year?: string;
  onOpen: (useCase: HomeUseCase) => void;
};

export function HomeCaseCard({ data, useCase, year, onOpen }: Props) {
  const evidence = useCase.status === "on-request" ? [] : useCase.evidence ?? [];
  const ui = data.ui;

  return (
    <article className={`home-case-card home-reveal${useCase.featured ? " home-case-featured" : ""}`}>
      <div className="home-case-card-main">
        <div className="home-case-card-copy">
          <div className="home-case-card-kicker">
            <span className={`home-status-chip home-status-${useCase.status}`}>
              {ui.statusLabels[useCase.status]}
            </span>
            <span className="home-mono-label">{useCase.industry}</span>
          </div>
          <h3>{useCase.title}</h3>
          <p>{useCase.plainSummary}</p>
          {evidence.length > 0 && (
            <ul className="home-evidence-preview" aria-label={ui.evidenceDetailsHeading}>
              {evidence.slice(0, 2).map((item) => (
                <li key={item.text}>
                  <span><HomeCountUp text={item.text} /></span>
                  {item.basis !== "documented" && (
                    <span className="home-basis-chip">{ui.basisLabels[item.basis]}</span>
                  )}
                </li>
              ))}
            </ul>
          )}
          <a
            href={`/case-studies/${useCase.id}`}
            className="home-text-link"
            onClick={(event) => {
              event.preventDefault();
              onOpen(useCase);
            }}
          >
            {ui.caseStudiesLabel}
            <span aria-hidden="true"> ↗</span>
          </a>
        </div>
        <HomeArtifactFrame useCase={useCase} ui={data.ui} />
      </div>

      <dl className="home-title-block">
        <div>
          <dt>{ui.statusHeading}</dt>
          <dd>{ui.statusLabels[useCase.status]}</dd>
        </div>
        <div>
          <dt>{ui.builtForHeading}</dt>
          <dd>{useCase.niche}</dd>
        </div>
        {evidence.length > 0 && (
          <div>
            <dt>{ui.evidenceHeading}</dt>
            <dd>{`${evidence.length} ${ui.sourceNotesLabel}`}</dd>
          </div>
        )}
        {useCase.status !== "on-request" && year && (
          <div>
            <dt>{ui.yearHeading}</dt>
            <dd>{year}</dd>
          </div>
        )}
      </dl>
    </article>
  );
}
