import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { home as homeJson } from "virtual:config/home";
import { projectDates } from "virtual:config/project-dates";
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
import { HomeParticleNet } from "@/components/home/HomeParticleNet";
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
  const [contactPrefill] = useState<ContactPrefill | undefined>();
  const [contactVisible, setContactVisible] = useState(false);
  const sectionIds = useMemo(
    () => content.nav.map((item) => item.target.slice(1)),
    [content.nav],
  );
  const updateActiveSection = useCallback((id: string) => setActiveSection(id), []);
  const updateContactVisibility = useCallback((visible: boolean) => setContactVisible(visible), []);

  useEffect(() => {
    if (!isCaseHash(location.hash)) return;
    // Only a hash naming a real case is a legacy case link. Anything
    // else matching "#case-<slug>" must not rewrite the URL to a
    // /case-studies/<id> route with no case behind it.
    const id = getCaseId(location.hash);
    if (content.cases.some((item) => item.id === id)) {
      navigate(`/case-studies/${id}`, { replace: true });
    }
  }, [location.hash, navigate, content.cases]);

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
    const page = document.querySelector<HTMLElement>(".home-page");
    if (!page) return;
    page.classList.add("home-enhanced");
    document.documentElement.classList.add("home-scroll");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      || typeof IntersectionObserver === "undefined";
    const reveal = (element: HTMLElement) => {
      if (element.classList.contains("is-visible")) return;
      if (!reduceMotion) {
        // Stagger the entrance by the element's position among its
        // siblings (at most ~540ms). The delay is cleared when the
        // entrance finishes so hover transitions are never delayed,
        // and the element is marked settled so later hover lifts use
        // a quick transition instead of the slow entrance one.
        const siblings = element.parentElement
          ? [...element.parentElement.querySelectorAll(":scope > .home-reveal")]
          : [];
        const index = Math.max(0, siblings.indexOf(element));
        element.style.setProperty("--stagger", `${Math.min(index, 6) * 90}ms`);
        element.addEventListener(
          "transitionend",
          () => {
            element.style.removeProperty("--stagger");
            element.classList.add("is-settled");
          },
          { once: true },
        );
        revealObserver?.observe(element);
        return;
      }
      element.classList.add("is-visible");
    };
    let revealObserver: IntersectionObserver | undefined;
    if (!reduceMotion) {
      // Reveal once a quarter of the element is in view, and only
      // inside the viewport minus its bottom 12%, so items appear as
      // the reader scrolls to them instead of the moment they peek in.
      revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          revealObserver?.unobserve(entry.target);
        });
      }, { threshold: 0.25, rootMargin: "0px 0px -12% 0px" });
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

  // The home grid opens a case by navigating to its standalone page.
  // There is one URL per case, /case-studies/:id, and no modal.
  function openCase(useCase: HomeUseCase) {
    navigate(`/case-studies/${useCase.id}`);
  }

  function showCasesForSolution(solutionId: string) {
    // A solution can ask to open one case directly (the tender link):
    // the earliest built case for that solution. Anything else filters
    // the grid below.
    const solution = content.solutions.find((item) => item.id === solutionId);
    if (solution?.cta.openDirect) {
      const directCase = content.cases
        .filter((item) => item.solutionIds.includes(solutionId) && item.status !== "on-request")
        .sort((a, b) => a.order - b.order)[0];
      if (directCase) {
        openCase(directCase);
        return;
      }
    }
    setFilters({ solutionId, status: "" });
    // Filter the grid and scroll to it through the single smooth-scroll
    // helper. When the hash is already #case-studies the hash effect
    // would not re-run, so scroll directly instead.
    if (location.hash === "#case-studies") {
      window.requestAnimationFrame(() => scrollHomeHash("#case-studies"));
    } else {
      navigate({ pathname: location.pathname, search: location.search, hash: "#case-studies" });
    }
  }

  function sectionNumber(id: string): number {
    return content.nav.findIndex((item) => item.target === `#${id}`) + 1;
  }

  // In-page anchors (header nav, hero CTAs, problem chips, skip link)
  // all go through the single scrollHomeHash helper. The browser's
  // native jump is prevented, so there is exactly one smooth-scroll
  // path and no jump-then-scroll. Plain clicks only: modifier keys and
  // non-primary buttons keep their default behaviour.
  function handleAnchorClick(event: React.MouseEvent) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const anchor = (event.target as Element | null)?.closest?.("a[href^='#']");
    if (!anchor) return;
    const href = anchor.getAttribute("href");
    if (!href || href === "#") return;
    if (!document.getElementById(href.slice(1))) return;
    event.preventDefault();
    if (location.hash === href) {
      window.requestAnimationFrame(() => scrollHomeHash(href));
    } else {
      navigate({ pathname: location.pathname, search: location.search, hash: href });
    }
  }

  return (
    <div className="home-page" onClickCapture={handleAnchorClick}>
      <HomeParticleNet />
      <a className="home-skip-link" href="#main-content">Skip to content</a>
      <HomeHeader data={sourceData} nav={content.nav} activeSection={activeSection} />
      <HomeSignal sectionIds={sectionIds} onActiveChange={updateActiveSection} />
      <main id="main-content">
        <HomeHero data={sourceData} solutions={content.solutions} />
        {content.selectors.getSectionAvailability().solutions && (
          <HomeSolutions
            data={sourceData}
            solutions={content.solutions}
            cases={content.cases}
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
        {/* The testimonials section always renders: with no real,
            consented recommendations yet it shows only the
            "Your story next?" card, never placeholder quotes. */}
        <Suspense fallback={null}>
          <HomeTestimonials
            data={sourceData}
            testimonials={content.testimonials}
            number={sectionNumber(sourceData.sections.testimonials.id)}
          />
        </Suspense>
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
    </div>
  );
}

export default HomePage;
