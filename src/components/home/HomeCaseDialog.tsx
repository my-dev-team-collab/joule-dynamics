import { useEffect, useState, type ComponentType, type ReactNode } from "react";
import { XIcon } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
} from "@/components/ui/drawer";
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
              {item.basis !== "documented" && (
                <span className="home-basis-chip">{data.ui.basisLabels[item.basis]}</span>
              )}
              <span className="home-source-chip">{`${data.ui.sourceLabel}: ${item.source}`}</span>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

// Desktop (>= 768px) keeps the centred dialog. Narrower screens get a
// bottom sheet instead: same content, sliding up from the bottom with a
// drag handle, a close button and a backdrop tap to dismiss.
// The first render is always the dialog, including on the server, so the
// prerendered case pages hydrate identically; the real layout is picked
// up after mount.
function useIsDesktop() {
  const [isDesktop, setIsDesktop] = useState(true);
  useEffect(() => {
    const query = window.matchMedia("(min-width: 768px)");
    const update = () => setIsDesktop(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return isDesktop;
}

type TitleProps = {
  className?: string;
  children?: ReactNode;
};

function CaseDetail({
  data,
  useCase,
  eligibleTestimonial,
  onDiscuss,
  Title,
  Description,
}: {
  data: HomeData;
  useCase: HomeUseCase;
  eligibleTestimonial?: HomeTestimonial;
  onDiscuss: (useCase: HomeUseCase) => void;
  Title: ComponentType<TitleProps>;
  Description: ComponentType<TitleProps>;
}) {
  return (
    <>
      <div className="home-case-dialog-header">
        <span className={`home-status-chip home-status-${useCase.status}`}>
          {data.ui.statusLabels[useCase.status]}
        </span>
        <Title className="home-case-dialog-title">{useCase.title}</Title>
        <Description className="home-case-dialog-niche">{useCase.niche}</Description>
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
    </>
  );
}

export function HomeCaseDialog({ data, useCase, testimonial, onOpenChange, onDiscuss }: Props) {
  const isDesktop = useIsDesktop();
  const eligibleTestimonial = useCase?.testimonialIds
    ?.map((id) => testimonial?.(id))
    .find((item) => item !== undefined);

  if (isDesktop) {
    return (
      <Dialog open={Boolean(useCase)} onOpenChange={onOpenChange}>
        {useCase && (
          <DialogContent
            className="home-case-dialog max-h-[92dvh] w-full max-w-[860px] overflow-y-auto p-0 sm:max-w-[860px]"
            showCloseButton
          >
            <CaseDetail
              data={data}
              useCase={useCase}
              eligibleTestimonial={eligibleTestimonial}
              onDiscuss={onDiscuss}
              Title={DialogTitle}
              Description={DialogDescription}
            />
          </DialogContent>
        )}
      </Dialog>
    );
  }

  return (
    <Drawer open={Boolean(useCase)} onOpenChange={onOpenChange}>
      {useCase && (
        <DrawerContent
          role="dialog"
          className="home-case-sheet max-h-[90dvh] overflow-y-auto"
        >
          <DrawerClose asChild>
            <button
              type="button"
              aria-label="Close"
              className="home-case-sheet-close"
            >
              <XIcon aria-hidden="true" />
            </button>
          </DrawerClose>
          <CaseDetail
            data={data}
            useCase={useCase}
            eligibleTestimonial={eligibleTestimonial}
            onDiscuss={onDiscuss}
            Title={DrawerTitle}
            Description={DrawerDescription}
          />
        </DrawerContent>
      )}
    </Drawer>
  );
}
