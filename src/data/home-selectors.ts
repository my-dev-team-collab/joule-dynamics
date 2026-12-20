import type {
  HomeData,
  HomeSolution,
  HomeTestimonial,
  HomeUseCase,
} from "@/data/home.schema";

type HomeVisibility = {
  published?: boolean;
  hidden?: boolean;
  needsConfirmation?: boolean;
  visibility?: { home?: boolean };
};

export function isHomeEligible(item: HomeVisibility): boolean {
  return item.published !== false
    && item.hidden !== true
    && item.needsConfirmation !== true
    && item.visibility?.home !== false;
}

function sortByOrder<T extends { order?: number }>(items: T[]): T[] {
  return items
    .map((item, index) => ({ item, index }))
    .sort((a, b) => (a.item.order ?? Number.MAX_SAFE_INTEGER)
      - (b.item.order ?? Number.MAX_SAFE_INTEGER) || a.index - b.index)
    .map(({ item }) => item);
}

export function createHomeSelectors(
  data: HomeData,
  projects: Array<{ id: string; period?: string }> = [],
) {
  const getSolutions = (): HomeSolution[] =>
    sortByOrder(data.solutions.filter(isHomeEligible));

  const getUseCases = (): HomeUseCase[] =>
    sortByOrder(data.useCases.filter(isHomeEligible));

  const getTestimonials = (): HomeTestimonial[] =>
    // Placeholder layout samples never render: only recommendations
    // with real, consented words appear on the home page.
    data.testimonials.filter(
      (item) => item._placeholder !== true && isHomeEligible(item) && item.consent === true,
    );

  const getFaq = () => sortByOrder(data.faq.filter(isHomeEligible));

  const getSectionAvailability = (): Record<string, boolean> => ({
    solutions: getSolutions().length > 0,
    "case-studies": getUseCases().length > 0,
    testimonials: getTestimonials().length > 0,
    "how-it-works": data.howItWorks.steps.length > 0,
    about: data.about.story.length > 0 || data.about.credentials.length > 0,
    faq: getFaq().length > 0,
    contact: data.contact.channels.length > 0 || data.contact.form.fields.length > 0,
  });

  const getNav = () => {
    const availability = getSectionAvailability();
    return data.nav.items
      .filter(isHomeEligible)
      .filter((item) => availability[item.target.replace(/^#/, "")] === true);
  };

  const getYear = (useCase: HomeUseCase): string | undefined => {
    if (useCase.year || useCase.status === "on-request") return useCase.year;
    const proofProjectIds = new Set(useCase.proofProjectIds ?? []);
    const project = projects.find((candidate) => proofProjectIds.has(candidate.id));
    const years = project?.period?.match(/\b(?:19|20)\d{2}\b/g);
    return years?.at(-1);
  };

  return {
    getSolutions,
    getUseCases,
    getTestimonials,
    getFaq,
    getNav,
    getSectionAvailability,
    getYear,
    getCasesForSolution: (solutionId: string) =>
      getUseCases().filter((item) => item.solutionIds.includes(solutionId)),
    getSolutionIds: () => [...new Set(getUseCases().flatMap((item) => item.solutionIds))],
    getStatuses: () => [...new Set(getUseCases().map((item) => item.status))],
    getTestimonial: (id: string) => getTestimonials().find((item) => item.id === id),
  };
}
