import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { home as homeJson } from "virtual:config/home";
import { projectDates } from "virtual:config/project-dates";
import { links, profile, seo, site } from "virtual:config/seo";
import { applyHead, buildHead } from "@/lib/build-head";
import type { HomeData, HomeUseCase } from "@/data/home.schema";
import { createHomeSelectors } from "@/data/home-selectors";
import { HomeAbout } from "@/components/home/HomeAbout";
import { HomeCaseStudies, type CaseFilters } from "@/components/home/HomeCaseStudies";
import { HomeContact, type ContactPrefill } from "@/components/home/HomeContact";
import { HomeFaq } from "@/components/home/HomeFaq";
import { HomeFooter } from "@/components/home/HomeFooter";
import { HomeHeader } from "@/components/home/HomeHeader";
import { HomeHero } from "@/components/home/HomeHero";
import { HomeMobileActionBar } from "@/components/home/HomeMobileActionBar";
import { HomeProcess } from "@/components/home/HomeProcess";
import { HomeSignal } from "@/components/home/HomeSignal";
import { HomeSolutions } from "@/components/home/HomeSolutions";
import { isCaseHash, scrollHomeHash } from "@/lib/home-scroll";
import "./HomePage.css";
import "./HomeCaseStudies.css";
import "./HomeContent.css";
import "./HomeOverlays.css";
import "./HomeResponsive.css";

type Props = {
  sourceData?: HomeData;
};

const realHomeData = homeJson as HomeData;
const HomeCaseDialog = lazy(() => import("@/components/home/HomeCaseDialog").then(
  (module) => ({ default: module.HomeCaseDialog }),
));
const HomeTestimonials = lazy(() => import("@/components/home/HomeTestimonials").then(
  (module) => ({ default: module.HomeTestimonials }),
));

function getCaseId(hash: string): string {
  return hash.startsWith("#case-") ? hash.slice("#case-".length) : "";
}

function useEligibleHomeData(data: HomeData) {
  const selectors = useMemo(() => createHomeSelectors(data, projectDates), [data]);
  return useMemo(() => ({
    selectors,
    nav: selectors.getNav(),
    solutions: selectors.getSolutions(),
    cases: selectors.getUseCases(),
    testimonials: selectors.getTestimonials(),
    faq: selectors.getFaq(),
  }), [selectors]);
}

export function HomePage({ sourceData = realHomeData }: Props) {
  const location = useLocation();
  const navigate = useNavigate();
  const content = useEligibleHomeData(sourceData);
  const [activeSection, setActiveSection] = useState("");
  const [filters, setFilters] = useState<CaseFilters>({ solutionId: "", status: "" });
  const [contactPrefill, setContactPrefill] = useState<ContactPrefill | undefined>();
  const [contactVisible, setContactVisible] = useState(false);
  const previousScrollY = useRef(0);
  const modalOpenedHere = useRef(false);
  const focusReturnTarget = useRef<HTMLElement | null>(null);
  const wasCaseOpen = useRef(false);
  const suppressModalRestore = useRef(false);
  const focusContactAfterNavigation = useRef(false);

  const pathCaseId = location.pathname.startsWith("/case-studies/")
    ? (location.pathname.split("/")[2] ?? "")
    : "";
  const caseId = pathCaseId || getCaseId(location.hash);
  const activeCase = content.cases.find((item) => item.id === caseId);
  const sectionIds = useMemo(
    () => content.nav.map((item) => item.target.slice(1)),
    [content.nav],
  );
  const updateActiveSection = useCallback((id: string) => setActiveSection(id), []);
  const updateContactVisibility = useCallback((visible: boolean) => setContactVisible(visible), []);

  useEffect(() => {
    if (isCaseHash(location.hash)) {
      navigate(`/case-studies/${getCaseId(location.hash)}`, { replace: true });
    }
  }, [location.hash, navigate]);

  useEffect(() => {
    if (!activeCase) return;
    applyHead(buildHead(`/case-studies/${activeCase.id}`, {
      profile, site, links, seo, useCase: activeCase,
    }), seo?.siteName, `${profile.name} | ${seo?.siteName ?? "Joule Dynamics"}`);
  }, [activeCase]);

  useLayoutEffect(() => {
    if (isCaseHash(location.hash)) return;
    if (!location.hash) {
      if (location.pathname === "/") window.scrollTo({ top: 0, behavior: "auto" });
      return;
    }

    const frame = window.requestAnimationFrame(() => {
      scrollHomeHash(location.hash);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [location.hash, location.pathname]);

  useEffect(() => {
    if (!activeCase && wasCaseOpen.current) {
      if (!suppressModalRestore.current) {
        const restorePosition = previousScrollY.current;
        const focusTarget = focusReturnTarget.current;
        window.requestAnimationFrame(() => {
          window.scrollTo({ top: restorePosition, behavior: "auto" });
          focusTarget?.focus();
        });
      }
      suppressModalRestore.current = false;
      modalOpenedHere.current = false;
      focusReturnTarget.current = null;
    }
    wasCaseOpen.current = Boolean(activeCase);
  }, [activeCase]);

  useEffect(() => {
    if (location.hash !== "#contact" || !focusContactAfterNavigation.current) return;
    focusContactAfterNavigation.current = false;
    window.requestAnimationFrame(() => document.getElementById("contact-name")?.focus());
  }, [location.hash]);

  useEffect(() => {
    const page = document.querySelector<HTMLElement>(".home-page");
    if (!page) return;
    page.classList.add("home-enhanced");
    document.documentElement.classList.add("home-scroll");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      || typeof IntersectionObserver === "undefined";
    const reveal = (element: HTMLElement) => {
      if (element.classList.contains("is-visible")) return;
      if (reduceMotion) {
        element.classList.add("is-visible");
        return;
      }
      revealObserver?.observe(element);
    };
    let revealObserver: IntersectionObserver | undefined;
    if (!reduceMotion) {
      revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          revealObserver?.unobserve(entry.target);
        });
      }, { threshold: 0.1 });
    }
    // Observe the elements present at mount, and any that mount later.
    // Filtering the case studies unmounts cards and mounts new ones; the
    // old code only observed the mount-time set, so cards mounted by a
    // later filter (including going back to All) never got .is-visible
    // and stayed at opacity 0, looking like the filter had emptied the grid.
    page.querySelectorAll<HTMLElement>(".home-reveal").forEach(reveal);
    const mutations = new MutationObserver((records) => {
      records.forEach((record) => {
        record.addedNodes.forEach((node) => {
          if (!(node instanceof HTMLElement)) return;
          if (node.classList.contains("home-reveal")) reveal(node);
          node.querySelectorAll<HTMLElement>(".home-reveal").forEach(reveal);
        });
      });
    });
    mutations.observe(page, { childList: true, subtree: true });
    return () => {
      mutations.disconnect();
      revealObserver?.disconnect();
      page.classList.remove("home-enhanced");
      document.documentElement.classList.remove("home-scroll");
    };
  }, [sourceData]);

  function rememberTrigger() {
    previousScrollY.current = window.scrollY;
    focusReturnTarget.current = document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;
  }

  function openCase(useCase: HomeUseCase) {
    rememberTrigger();
    modalOpenedHere.current = true;
    navigate(`/case-studies/${useCase.id}`);
  }

  function closeCase() {
    if (modalOpenedHere.current) {
      navigate(-1);
      return;
    }
    navigate("/", { replace: true });
  }

  function chooseProblem(solutionId: string) {
    setContactPrefill({ problem: solutionId });
  }

  function showCasesForSolution(solutionId: string) {
    chooseProblem(solutionId);
    setFilters({ solutionId, status: "" });
    navigate({ pathname: location.pathname, search: location.search, hash: "#case-studies" });
  }

  function discussCase(useCase: HomeUseCase) {
    const solutionId = useCase.solutionIds[0] ?? "something-else";
    setContactPrefill({
      problem: solutionId,
      useCaseId: useCase.id,
      caseTitle: useCase.title,
      message: useCase.title,
    });
    modalOpenedHere.current = false;
    suppressModalRestore.current = true;
    focusReturnTarget.current = null;
    focusContactAfterNavigation.current = true;
    navigate({ pathname: "/", search: location.search, hash: "#contact" }, { replace: true });
  }

  function sectionNumber(id: string): number {
    return content.nav.findIndex((item) => item.target === `#${id}`) + 1;
  }

  const testimonialsById = useCallback(
    (id: string) => content.selectors.getTestimonial(id),
    [content.selectors],
  );

  return (
    <div className="home-page">
      <a className="home-skip-link" href="#main-content">Skip to content</a>
      <HomeHeader data={sourceData} nav={content.nav} activeSection={activeSection} />
      <HomeSignal sectionIds={sectionIds} onActiveChange={updateActiveSection} />
      <main id="main-content">
        <HomeHero data={sourceData} solutions={content.solutions} onChooseProblem={chooseProblem} />
        {content.selectors.getSectionAvailability().solutions && (
          <HomeSolutions
            data={sourceData}
            solutions={content.solutions}
            number={sectionNumber(sourceData.sections.solutions.id)}
            onChoose={showCasesForSolution}
          />
        )}
        {content.selectors.getSectionAvailability()["case-studies"] && (
          <HomeCaseStudies
            data={sourceData}
            cases={content.cases}
            solutions={content.solutions}
            number={sectionNumber(sourceData.sections.caseStudies.id)}
            filters={filters}
            onFiltersChange={setFilters}
            getYear={content.selectors.getYear}
            onOpen={openCase}
          />
        )}
        {content.testimonials.length > 0 && (
          <Suspense fallback={null}>
            <HomeTestimonials
              data={sourceData}
              testimonials={content.testimonials}
              number={sectionNumber(sourceData.sections.testimonials.id)}
            />
          </Suspense>
        )}
        {sourceData.howItWorks.steps.length > 0 && (
          <HomeProcess
            data={sourceData}
            number={sectionNumber(sourceData.sections.howItWorks.id)}
          />
        )}
        {content.selectors.getSectionAvailability().about && (
          <HomeAbout
            data={sourceData}
            number={sectionNumber(sourceData.sections.about.id)}
          />
        )}
        {content.faq.length > 0 && (
          <HomeFaq
            data={sourceData}
            number={sectionNumber(sourceData.sections.faq.id)}
          />
        )}
        {content.selectors.getSectionAvailability().contact && (
          <HomeContact
            data={sourceData}
            solutions={content.solutions}
            number={sectionNumber(sourceData.sections.contact.id)}
            prefill={contactPrefill}
            onContactVisible={updateContactVisibility}
          />
        )}
      </main>
      <HomeFooter data={sourceData} />
      <HomeMobileActionBar data={sourceData} contactVisible={contactVisible} />
      {activeCase && (
        <Suspense fallback={null}>
          <HomeCaseDialog
            data={sourceData}
            useCase={activeCase}
            testimonial={testimonialsById}
            onOpenChange={(open) => {
              if (!open) closeCase();
            }}
            onDiscuss={discussCase}
          />
        </Suspense>
      )}
    </div>
  );
}

export default HomePage;
