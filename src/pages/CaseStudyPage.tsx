import { useEffect, useMemo, type ReactNode } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { home as homeJson } from "virtual:config/home";
import { projectDates } from "virtual:config/project-dates";
import { links, profile, seo, site } from "virtual:config/seo";
import { applyHead, buildHead } from "@/lib/build-head";
import { createHomeSelectors } from "@/data/home-selectors";
import type { HomeData } from "@/data/home.schema";
import { CaseDetail } from "@/components/home/HomeCaseDialog";
import { HomeArtifactFrame } from "@/components/home/HomeArtifactFrame";
import { HomeCountUp } from "@/components/home/HomeCountUp";
import { HomeFooter } from "@/components/home/HomeFooter";
import { LogoIcon } from "@/components/ui/Logo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import NotFound from "@/components/sections/NotFound";
import "./CaseStudyPage.css";
import "./HomeCaseStudies.css";
import "./HomeOverlays.css";
import "./HomePage.css";

const realHomeData = homeJson as HomeData;


function PageTitle({ className, children }: { className?: string; children?: ReactNode }) {
  return <h1 className={className}>{children}</h1>;
}

function PageDescription({ className, children }: { className?: string; children?: ReactNode }) {
  return <p className={className}>{children}</p>;
}

export function CaseStudyPage({ sourceData = realHomeData }: { sourceData?: HomeData }) {
  const { id = "" } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const selectors = useMemo(() => createHomeSelectors(sourceData, projectDates), [sourceData]);
  const useCase = selectors.getUseCases().find((item) => item.id === id);

  useEffect(() => {
    if (!useCase) return;
    applyHead(buildHead(`/case-studies/${useCase.id}`, {
      profile, site, links, seo, useCase,
    }), seo?.siteName, `${profile.name} | ${seo?.siteName ?? "Joule Dynamics"}`);
  }, [useCase]);

  if (!useCase) {
    return <NotFound />;
  }

  const data = sourceData;
  const eligibleTestimonial = useCase.testimonialIds
    ?.map((testimonialId) => selectors.getTestimonial(testimonialId))
    .find((item) => item !== undefined);

  // The measured result goes up front, above the challenge and the rest
  // of the detail. Only evidence the case actually carries is shown, and
  // only its first item, so the amber lead is a single result, not a list.
  // On-request cases have no measured result, so they get no lead block:
  // their Proposal label and their designed impact stay where they are,
  // and are never presented as measured.
  const evidence = useCase.status === "on-request" ? [] : useCase.evidence ?? [];
  const leadResult = evidence[0];
  const lead = leadResult ? (
    <div className="case-study-lead">
      <span className="case-study-lead-label">{data.ui.evidenceDetailsHeading}</span>
      <p className="case-study-lead-result"><HomeCountUp text={leadResult.text} /></p>
      <div className="home-evidence-meta">
        {leadResult.basis !== "documented" && (
          <span className="home-basis-chip">{data.ui.basisLabels[leadResult.basis]}</span>
        )}
        <span className="home-source-chip">{`${data.ui.sourceLabel}: ${leadResult.source}`}</span>
      </div>
    </div>
  ) : undefined;

  // Cases with a screenshot in the case data show that real image, in
  // the same frame the home grid uses. A concept mock keeps its caption
  // from the case data. Cases with no image of their own
  // get a labelled stock photograph instead.
  const stock = sourceData.placeholders?.caseStudies[useCase.id];
  const media = useCase.demo.kind === "screenshot" ? (
    <div className="case-study-media">
      <HomeArtifactFrame useCase={useCase} ui={data.ui} />
    </div>
  ) : stock ? (
    <figure className="case-study-media case-study-stock">
      <img src={stock.src} alt={stock.alt} loading="lazy" />
      <figcaption>Stock photo, placeholder</figcaption>
    </figure>
  ) : undefined;

  function discussCase() {
    navigate("/#contact");
  }

  return (
    <div className="home-page case-study-page-wrap">
      <header className="home-header sticky top-0 z-40 border-b border-border bg-background">
        <div className="mx-auto flex h-14 max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-6">
          <Link
            to="/"
            className="home-wordmark inline-flex shrink-0 items-center gap-2 font-heading text-xl font-bold tracking-tight text-foreground"
            aria-label="Joule Dynamics home"
          >
            <LogoIcon className="h-5 w-5 shrink-0" />
            Joule Dynamics
          </Link>
          <div className="flex items-center gap-2">
            <Link
              to="/#case-studies"
              className="hidden min-h-11 items-center font-mono text-xs text-muted-foreground transition-colors hover:text-foreground sm:inline-flex"
            >
              All case studies
            </Link>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main id="main-content" className="case-study-page">
        <p className="case-study-breadcrumb">
          <Link to="/#case-studies">All case studies</Link>
          <span aria-hidden="true"> / </span>
          <span>{useCase.title}</span>
        </p>
        <CaseDetail
          data={data}
          useCase={useCase}
          eligibleTestimonial={eligibleTestimonial}
          onDiscuss={discussCase}
          Title={PageTitle}
          Description={PageDescription}
          media={media}
          lead={lead}
        />
        <p className="case-study-back">
          <Link to="/#case-studies">Back to all case studies</Link>
        </p>
      </main>

      <HomeFooter data={data} />
    </div>
  );
}

export default CaseStudyPage;
