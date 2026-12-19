import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { HomeCountUp } from "@/components/home/HomeCountUp";
import type { HomeData, HomeTestimonial, HomeUseCase } from "@/data/home.schema";

type Props = {
  data: HomeData;
  useCase?: HomeUseCase;
  testimonial?: (id: string) => HomeTestimonial | undefined;
  onOpenChange: (open: boolean) => void;
  onDiscuss: (useCase: HomeUseCase) => void;
};

function EvidenceList({ data, useCase }: { data: HomeData; useCase: HomeUseCase }) {
  if (useCase.status === "on-request" || !useCase.evidence?.length) return null;

  return (
    <section className="home-case-dialog-section">
      <h3>{data.ui.evidenceDetailsHeading}</h3>
      <ul className="home-dialog-evidence">
        {useCase.evidence.map((item) => (
          <li key={item.text}>
            <p><HomeCountUp text={item.text} /></p>
            <div className="home-evidence-meta">
              <span className="home-basis-chip">{data.ui.basisLabels[item.basis]}</span>
              <span className="home-source-chip">{`${data.ui.sourceLabel}: ${item.source}`}</span>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function HomeCaseDialog({ data, useCase, testimonial, onOpenChange, onDiscuss }: Props) {
  const eligibleTestimonial = useCase?.testimonialIds
    ?.map((id) => testimonial?.(id))
    .find((item) => item !== undefined);

  return (
    <Dialog open={Boolean(useCase)} onOpenChange={onOpenChange}>
      {useCase && (
        <DialogContent
          className="home-case-dialog max-h-[92dvh] w-full max-w-[860px] overflow-y-auto p-0 sm:max-w-[860px]"
          showCloseButton
        >
          <div className="home-case-dialog-header">
            <span className={`home-status-chip home-status-${useCase.status}`}>
              {data.ui.statusLabels[useCase.status]}
            </span>
            <DialogTitle className="home-case-dialog-title">{useCase.title}</DialogTitle>
            <DialogDescription className="home-case-dialog-niche">{useCase.niche}</DialogDescription>
          </div>
          <div className="home-case-dialog-body">
            <section className="home-case-dialog-section">
              <h3>{data.ui.challengeHeading}</h3>
              <p>{useCase.challenge}</p>
            </section>
            <section className="home-case-dialog-section">
              <h3>{data.ui.howHeading}</h3>
              <p>{useCase.howThisWorks}</p>
            </section>
            <div className="home-before-after">
              <section className="home-case-dialog-section">
                <h3>{data.ui.beforeHeading}</h3>
                <p>{useCase.before}</p>
              </section>
              <section className="home-case-dialog-section">
                <h3>{data.ui.afterHeading}</h3>
                <p>{useCase.after}</p>
              </section>
            </div>
            <section className="home-case-dialog-section">
              <h3>{data.ui.youGetHeading}</h3>
              <ul className="home-deliverables">
                {useCase.youGet.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </section>
            <EvidenceList data={data} useCase={useCase} />
            {eligibleTestimonial && (
              <blockquote className="home-case-quote">
                <p>{`“${eligibleTestimonial.quote}”`}</p>
                <footer>{[eligibleTestimonial.name, eligibleTestimonial.role, eligibleTestimonial.company]
                  .filter(Boolean)
                  .join(" · ")}</footer>
              </blockquote>
            )}
            <details className="home-tech-disclosure">
              <summary>{data.ui.techDisclosure}</summary>
              {useCase.techForYourTeam.stack.length > 0 && (
                <ul>
                  {useCase.techForYourTeam.stack.map((item) => <li key={item}>{item}</li>)}
                </ul>
              )}
              <p>{useCase.techForYourTeam.note}</p>
            </details>
          </div>
          <div className="home-case-dialog-footer">
            <button type="button" className="home-button home-button-primary" onClick={() => onDiscuss(useCase)}>
              {data.ui.discussCase}
            </button>
          </div>
        </DialogContent>
      )}
    </Dialog>
  );
}
