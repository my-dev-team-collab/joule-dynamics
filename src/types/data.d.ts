// ─────────────────────────────────────────────────────────────────────────────
// Existing portfolio interfaces (unchanged)
// ─────────────────────────────────────────────────────────────────────────────

export interface ServiceMatrix {
  id: string;
  title: string;
  description: string;
  stack: string[];
  roiVector: string;
  roiVectorNeedsConfirmation?: boolean;
  needsConfirmation?: boolean;
}

export interface ProjectLab {
  id: string;
  title: string;
  category: "Agentic RAG" | "Enterprise Scraping" | "Model Fine-Tuning";
  description: string;
  metrics: string[];
  liveUrl: string;
  buttonLabel: string;
  architecture: string[];
  terminalPayload: string;
  needsConfirmation?: boolean;
}

export interface OperationalDeployment {
  id: string;
  role: string;
  organization: string;
  timeline: string;
  metrics: string[];
  needsConfirmation?: boolean;
}

export type MetricBasis = "measured" | "documented" | "design" | "simulated";

export interface Visibility {
  portfolio?: boolean;
  home?: boolean;
}

export interface EligibleItem {
  id: string;
  published?: boolean;
  hidden?: boolean;
  needsConfirmation?: boolean;
  visibility?: Visibility;
  order?: number;
  rank?: number;
}

export interface MetricEvidence {
  text: string;
  basis: MetricBasis;
  source?: string;
  published?: boolean;
  hidden?: boolean;
  needsConfirmation?: boolean;
}

export interface ChassisTier {
  title: string;
  subtitle: string;
  badge: string;
  accent?: boolean;
  hidden?: boolean;
  needsConfirmation?: boolean;
}

export interface PortfolioProject extends EligibleItem {
  title: string;
  displayTitle?: string;
  subtitle: string;
  category: string;
  status: string;
  highlightMetric: string;
  highlightMetricEvidence?: MetricEvidence;
  githubUrl: string;
  githubUrlNeedsConfirmation?: boolean;
  liveUrl?: string;
  liveUrlNeedsConfirmation?: boolean;
  techStack: string[];
  challenge: string;
  solutionLabel: string;
  solution: string;
  beforeAfter: {
    before: string;
    after: string;
  };
  resultsLabel: string;
  results: string[];
  myRole?: string;
  scale?: string;
  scaleEvidence?: MetricEvidence;
  businessUseCase?: string;
  image?: string;
  imageLabel?: string;
  architectureDiagram?: string;
  isFeatured?: boolean;
  workshopMotif?: string;
  bladeCode?: string;
  shortName?: string;
  chassisTiers?: ChassisTier[];
  plainSummary?: string;
  origin?: "client" | "employer" | "own-product" | "team" | "competition" | "academic";
  clientLabel?: string;
  period?: string;
  myScope?: string;
  resultsDetailed?: MetricEvidence[];
  limits?: string[];
}

export interface ExperienceBullet {
  text: string;
  hidden?: boolean;
  needsConfirmation?: boolean;
}

export interface ExperienceMetric {
  label: string;
  value: string;
  basis: MetricBasis;
  source?: string;
  published?: boolean;
  hidden?: boolean;
  needsConfirmation?: boolean;
}

export interface CareerExperience extends EligibleItem {
  role: string;
  organization: string;
  location: string;
  timeline: string;
  achievements: string[];
  type?: "employment" | "contract" | "freelance" | "training" | "volunteer" | "internship";
  mode?: "remote" | "on-site" | "hybrid";
  start?: string;
  end?: string | null;
  track?: string;
  organizationDisplay?: string;
  myScope?: string;
  stack?: string[];
  metrics?: ExperienceMetric[];
  relatedProjectIds?: string[];
  group?: string;
  achievementDetails?: ExperienceBullet[];
}

export interface ProfessionalCertification extends EligibleItem {
  title: string;
  issuer: string;
  year: string;
  code?: string;
  credentialUrl?: string;
  issued?: string;
  expires?: string | null;
  renewedUntil?: string | null;
  renewalNote?: string;
}

export interface AcademicEducation {
  degree: string;
  honors: string;
  institution: string;
  timeline: string;
  startYear?: number;
  endYear?: number;
  graduated?: string;
  distinctions?: string[];
  finalProject?: {
    title: string;
    summary: string;
    metrics: MetricEvidence[];
  };
}

export interface SkillCategoryGroup {
  category: string;
  skills: string[];
}

export interface SkillEvidence extends EligibleItem {
  id: string;
  skill: string;
  since?: string;
  usedIn: string[];
  proof: string;
}

export interface ExperienceGroup extends EligibleItem {
  label: string;
  collapsedByDefault?: boolean;
}

export interface Award extends EligibleItem {
  title: string;
  placement?: string;
  year: string;
  context?: string;
  metrics?: MetricEvidence[];
}

export interface CommunityRole extends EligibleItem {
  role: string;
  organization: string;
  start: string;
  end?: string | null;
  summary: string;
  metrics?: ExperienceMetric[];
}

export interface ProfessionalLanguage {
  name: string;
  level: string;
}

export interface Membership extends EligibleItem {
  organization: string;
  grade: string;
  since: string;
}

export interface PortfolioNavItem extends EligibleItem {
  label: string;
  target: string;
}

export interface Recommendation extends EligibleItem {
  consent: boolean;
  quote: string;
  name?: string;
  author?: string;
  role: string;
  company?: string;
  source?: string;
  sourceUrl?: string;
  date?: string;
  avatar?: string;
  rating?: number | null;
  featured?: boolean;
  relatedProjectIds?: string[];
  relatedUseCaseIds?: string[];
}

export interface PortfolioProfile {
  name: string;
  role: string;
  title?: string;
  titlePlain?: string;
  yearsExperience?: string;
  availability?: string;
}

export interface SiteConfig {
  brand: string;
  email: string;
  whatsapp: string;
  linkedin: string;
  github: string;
  cvPdf: string;
  cvDocx: string;
  contactForm?: {
    provider: "web3forms";
    endpoint: string;
    accessKey: string;
    destinationEmail: string;
    subjectTemplate: string;
    defaultCountryCallingCode: string;
    fallbackText: string;
    timeoutMs: number;
  };
  images?: {
    caseStudyWidths: number[];
  };
}

export interface PortfolioSelectorData {
  projects: PortfolioProject[];
  experience: CareerExperience[];
  experienceGroups: ExperienceGroup[];
  groupedSkills: SkillCategoryGroup[];
  skillsEvidence: SkillEvidence[];
  certifications: ProfessionalCertification[];
  education?: AcademicEducation;
  awards: Award[];
  community: CommunityRole[];
  languages: ProfessionalLanguage[];
  memberships: Membership[];
  portfolioNav: PortfolioNavItem[];
  profile?: PortfolioProfile;
  site?: SiteConfig;
  socialProof?: {
    maxTestimonialsToShow?: number;
    testimonials?: Recommendation[];
  };
}

export interface LinkNode {
  id: string;
  label: string;
  href: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// Solutions Showcase interfaces (revamp additions)
// ─────────────────────────────────────────────────────────────────────────────

export type MetricType = "revenue" | "time" | "conversion" | "market" | "other";

export interface ROIMetric {
  label: string;
  value: string;
  context?: string;
  metricType: MetricType;
  isBenchmark: boolean;
  needsConfirmation?: boolean;
}

export interface DemoAsset {
  kind: "video" | "screenshot" | "interactive";
  url: string;
  posterImage?: string;
  altText: string;
  durationSeconds?: number;
  fallbackNote?: string;
}

export interface Solution {
  id: string;
  order: number;
  isPublished: boolean;
  category: string;
  title: string;
  problemStatement: string;
  solutionDescription: string;
  demo: DemoAsset;
  roiMetrics: ROIMetric[];
  techStackTags: string[];
  ctaLabel: string;
  ctaLink: string;
}

export interface FormField {
  name: string;
  label: string;
  type: "text" | "email" | "select" | "textarea";
  required: boolean;
  options?: string[];
}

// ─────────────────────────────────────────────────────────────────────────────
// Unified root config type (extends existing keys with new ones)
// ─────────────────────────────────────────────────────────────────────────────

export interface RootConfig {
  // Existing keys
  services: ServiceMatrix[];
  deployments: OperationalDeployment[];
  labs: ProjectLab[];
  links: LinkNode[];
  projects?: PortfolioProject[];

  // Recruiter Profile & Experience Additions
  profile?: {
    name: string;
    role: string;
    headline: string;
    subheadline: string;
    cvUrl: string;
    location: string;
    title?: string;
    titlePlain?: string;
    photo?: string;
    yearsExperience?: string;
    cvPdfUrl?: string;
    cvDocxUrl?: string;
    availability?: string;
  };
  experience?: CareerExperience[];
  certifications?: ProfessionalCertification[];
  education?: AcademicEducation;
  groupedSkills?: SkillCategoryGroup[];
  experienceGroups?: ExperienceGroup[];
  skillsEvidence?: SkillEvidence[];
  awards?: Award[];
  community?: CommunityRole[];
  languages?: ProfessionalLanguage[];
  memberships?: Membership[];
  portfolioNav?: PortfolioNavItem[];
  site?: {
    brand: string;
    email: string;
    whatsapp: string;
    linkedin: string;
    github: string;
    cvPdf: string;
    cvDocx: string;
    contactForm?: {
      provider: "web3forms";
      endpoint: string;
      accessKey: string;
      destinationEmail: string;
      subjectTemplate: string;
      defaultCountryCallingCode: string;
      fallbackText: string;
      timeoutMs: number;
    };
    images?: {
      caseStudyWidths: number[];
    };
  };
  seo?: {
    siteName: string;
    siteUrl: string;
    caseStudyMinWords: number;
    routes: Array<{
      path: string;
      indexable: boolean;
      title: string;
      description: string;
      type: "website" | "profile";
    }>;
  };
  _meta?: { schemaVersion: number; updated: string };
  _deprecated?: { note: string; keys: string[] };

  // Revamp additions
  devHub: {
    badgeLabel: string;
    tooltip: string;
  };
  meta: {
    title: string;
    description: string;
  };
  hero: {
    headline: string;
    subheadline: string;
    primaryCtaLabel: string;
    primaryCtaLink: string;
    secondaryCtaLabel?: string;
    secondaryCtaLink?: string;
  };
  sections: Array<{
    id: string;
    label: string;
  }>;
  solutions: Solution[];
  howItWorks: Array<{
    step: number;
    title: string;
    description: string;
  }>;
  about: {
    headline: string;
    bio: string;
    credentials: string[];
    photoUrl?: string;
  };
  contact: {
    headline: string;
    subheadline: string;
    fields: FormField[];
    submitLabel: string;
    trustLine: string;
    privacyLine?: string;
  };
  socialProof: {
    founderNote: {
      quote: string;
      author: string;
      role: string;
    };
    maxTestimonialsToShow: number;
    testimonials: Array<{
      _placeholder?: boolean;
      quote: string;
      author?: string;
      role: string;
      company?: string;
      id?: string;
      published?: boolean;
      consent?: boolean;
      name?: string;
      source?: string;
      sourceUrl?: string;
      date?: string;
      avatar?: string;
      rating?: number | null;
      featured?: boolean;
      relatedProjectIds?: string[];
      relatedUseCaseIds?: string[];
      visibility?: Visibility;
      hidden?: boolean;
      needsConfirmation?: boolean;
    }>;
  };
}