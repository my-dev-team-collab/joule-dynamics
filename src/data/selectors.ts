import {
  projects,
  experience,
  education,
  certifications,
  groupedSkills,
  socialProof,
  profile,
  site,
  languages,
  memberships,
  awards,
  community,
  experienceGroups,
  portfolioNav,
  skillsEvidence,
} from "virtual:config/portfolio";
import type {
  Award,
  CareerExperience,
  CommunityRole,
  ExperienceGroup as ExperienceGroupConfig,
  PortfolioNavItem,
  PortfolioProject,
  PortfolioSelectorData,
  ProfessionalCertification,
  Recommendation,
  SkillCategoryGroup,
  SkillEvidence,
} from "@/types/data";

export const TOWER_CATEGORIES = [
  "Agentic RAG",
  "Model Training & Fine-Tuning",
  "Data & Web Intelligence",
  "Embedded & Robotics",
] as const;

export type Audience = "portfolio" | "home";

export interface GroupedExperience extends ExperienceGroupConfig {
  items: CareerExperience[];
  communityItems: CommunityRole[];
}

function isEligible<T extends {
  published?: boolean;
  hidden?: boolean;
  needsConfirmation?: boolean;
  visibility?: Partial<Record<Audience, boolean>>;
}>(item: T, audience: Audience): boolean {
  return item.published !== false
    && item.hidden !== true
    && item.needsConfirmation !== true
    && item.visibility?.[audience] !== false;
}

function sortByOrder<T extends { order?: number; rank?: number }>(items: T[]): T[] {
  return items
    .map((item, index) => ({ item, index }))
    .sort((a, b) => {
      const aOrder = a.item.order ?? a.item.rank;
      const bOrder = b.item.order ?? b.item.rank;
      if (aOrder === undefined && bOrder === undefined) return a.index - b.index;
      if (aOrder === undefined) return 1;
      if (bOrder === undefined) return -1;
      return aOrder - bOrder || a.index - b.index;
    })
    .map(({ item }) => item);
}

function sortExperience(items: CareerExperience[]): CareerExperience[] {
  return [...items].sort((a, b) => {
    const aCurrent = a.end == null;
    const bCurrent = b.end == null;
    if (aCurrent !== bCurrent) return aCurrent ? -1 : 1;
    const endOrder = (b.end ?? "").localeCompare(a.end ?? "");
    if (endOrder !== 0) return endOrder;
    return (b.start ?? "").localeCompare(a.start ?? "");
  });
}

export function createSelectors(data: PortfolioSelectorData) {
  const eligible = <T extends {
    published?: boolean;
    hidden?: boolean;
    needsConfirmation?: boolean;
    visibility?: Partial<Record<Audience, boolean>>;
  }>(items: T[] | undefined, audience: Audience = "portfolio") =>
    (items ?? []).filter((item) => isEligible(item, audience));

  const getProjects = (audience: Audience = "portfolio") =>
    sortByOrder(eligible<PortfolioProject>(data.projects, audience));

  const getSkillEvidence = (skill: string, audience: Audience = "portfolio") =>
    eligible<SkillEvidence>(data.skillsEvidence, audience)
      .find((evidence) => evidence.skill === skill);

  const getSkills = (audience: Audience = "portfolio"): SkillCategoryGroup[] =>
    (data.groupedSkills ?? [])
      .map((group) => ({
        ...group,
        skills: group.skills.filter((skill) => getSkillEvidence(skill, audience) !== undefined),
      }))
      .filter((group) => group.skills.length > 0);

  const getExperienceGroups = (audience: Audience = "portfolio"): GroupedExperience[] => {
    const entries = sortExperience(eligible<CareerExperience>(data.experience, audience));
    const groups = sortByOrder(eligible<ExperienceGroupConfig>(data.experienceGroups, audience));
    const communityItems = sortByOrder(eligible<CommunityRole>(data.community, audience));
    const knownGroupIds = new Set(groups.map((group) => group.id));
    const grouped = groups
      .map((group) => ({
        ...group,
        items: entries.filter((entry) => entry.group === group.id),
        communityItems: group.id === "community" ? communityItems : [],
      }))
      .filter((group) => group.items.length > 0 || group.communityItems.length > 0);
    const otherEntries = entries.filter((entry) => !entry.group || !knownGroupIds.has(entry.group));

    if (communityItems.length > 0 && !knownGroupIds.has("community")) {
      grouped.push({
        id: "community",
        label: "Community",
        order: Number.MAX_SAFE_INTEGER - 1,
        collapsedByDefault: false,
        published: true,
        items: [],
        communityItems,
      });
    }

    if (otherEntries.length > 0) {
      grouped.push({
        id: "other",
        label: "Other",
        order: Number.MAX_SAFE_INTEGER,
        collapsedByDefault: false,
        published: true,
        items: otherEntries,
        communityItems: [],
      });
    }

    return grouped;
  };

  const getProjectCategories = (audience: Audience = "portfolio") =>
    [...new Set(getProjects(audience).map((project) => project.category))];

  const getTowerCounts = (audience: Audience = "portfolio") => {
    const projects = getProjects(audience);
    return Object.fromEntries(
      TOWER_CATEGORIES.map((category) => [
        category,
        projects.filter((project) => project.category === category).length,
      ]),
    ) as Record<(typeof TOWER_CATEGORIES)[number], number>;
  };

  const getRecommendations = (audience: Audience = "portfolio"): Recommendation[] =>
    sortByOrder(eligible<Recommendation>(data.socialProof?.testimonials, audience)
      .filter((item) => item.consent === true));

  const getSectionAvailability = (audience: Audience): Record<string, boolean> => ({
    "#projects": getProjects(audience).length > 0,
    "#experience": getExperienceGroups(audience).length > 0
      || getRecommendations(audience).length > 0,
    "#skills": getSkills(audience).length > 0 || (data.languages?.length ?? 0) > 0,
    "#education": Boolean(data.education)
      || eligible<ProfessionalCertification>(data.certifications, audience).length > 0
      || eligible<Award>(data.awards, audience).length > 0
      || eligible(data.memberships, audience).length > 0,
  });

  return {
    getProjects,
    getFeaturedProjects: (audience: Audience = "portfolio") =>
      getProjects(audience).filter((project) => project.isFeatured === true),
    getOtherProjects: (audience: Audience = "portfolio") =>
      getProjects(audience).filter((project) => project.isFeatured !== true),
    getProjectCategories,
    getTowerCounts,
    getExperience: (audience: Audience = "portfolio") =>
      sortExperience(eligible<CareerExperience>(data.experience, audience)),
    getExperienceGroups,
    getSkills,
    getSkillEvidence,
    getCertifications: (audience: Audience = "portfolio") =>
      eligible<ProfessionalCertification>(data.certifications, audience),
    getEducation: () => data.education,
    getAwards: (audience: Audience = "portfolio") =>
      sortByOrder(eligible<Award>(data.awards, audience)),
    getCommunity: (audience: Audience = "portfolio") =>
      sortByOrder(eligible<CommunityRole>(data.community, audience)),
    getLanguages: () => data.languages ?? [],
    getMemberships: (audience: Audience = "portfolio") =>
      eligible(data.memberships, audience),
    getProfile: () => data.profile,
    getSite: () => data.site,
    getPortfolioNav: (audience: Audience = "portfolio") => {
      const availability = getSectionAvailability(audience);
      return sortByOrder(eligible<PortfolioNavItem>(data.portfolioNav, audience)
        .filter((item) => availability[item.target] ?? true));
    },
    getRecommendations,
    getRecommendationsToShow: (audience: Audience = "portfolio") => {
      const recommendations = getRecommendations(audience);
      return recommendations.slice(0, data.socialProof?.maxTestimonialsToShow ?? 6);
    },
  };
}

export const portfolioSelectors = createSelectors({
  projects,
  experience,
  education,
  certifications,
  groupedSkills,
  socialProof,
  profile,
  site,
  languages,
  memberships,
  awards,
  community,
  experienceGroups,
  portfolioNav,
  skillsEvidence,
} as unknown as PortfolioSelectorData);
