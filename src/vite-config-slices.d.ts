declare module "virtual:config/home" {
  export const home: import("./data/home.schema").HomeData;
}

declare module "virtual:config/project-dates" {
  export const projectDates: Array<{ id: string; period?: string }>;
}

declare module "virtual:config/seo" {
  export const profile: NonNullable<import("./types/data").RootConfig["profile"]>;
  export const site: NonNullable<import("./types/data").RootConfig["site"]>;
  export const links: import("./types/data").RootConfig["links"];
  export const seo: import("./types/data").RootConfig["seo"];
}

declare module "virtual:config/portfolio" {
  export const projects: import("./types/data").PortfolioProject[];
  export const experience: import("./types/data").CareerExperience[];
  export const education: import("./types/data").RootConfig["education"];
  export const certifications: import("./types/data").ProfessionalCertification[];
  export const groupedSkills: import("./types/data").SkillCategoryGroup[];
  export const socialProof: import("./types/data").RootConfig["socialProof"];
  export const profile: import("./types/data").RootConfig["profile"];
  export const site: import("./types/data").RootConfig["site"];
  export const languages: import("./types/data").RootConfig["languages"];
  export const memberships: import("./types/data").Membership[];
  export const awards: import("./types/data").Award[];
  export const community: import("./types/data").CommunityRole[];
  export const experienceGroups: import("./types/data").ExperienceGroup[];
  export const portfolioNav: import("./types/data").PortfolioNavItem[];
  export const skillsEvidence: import("./types/data").SkillEvidence[];
}

declare module "virtual:config/devHub" {
  export const devHub: import("./types/data").RootConfig["devHub"];
}
declare module "virtual:config/sections" {
  export const sections: import("./types/data").RootConfig["sections"];
}
declare module "virtual:config/services" {
  export const services: import("./types/data").ServiceMatrix[];
}
declare module "virtual:config/socialProof" {
  export const socialProof: import("./types/data").RootConfig["socialProof"];
}
declare module "virtual:config/groupedSkills" {
  export const groupedSkills: import("./types/data").SkillCategoryGroup[];
}
declare module "virtual:config/certifications" {
  export const certifications: import("./types/data").ProfessionalCertification[];
}
declare module "virtual:config/howItWorks" {
  export const howItWorks: import("./types/data").RootConfig["howItWorks"];
}
declare module "virtual:config/labs" {
  export const labs: import("./types/data").ProjectLab[];
}
declare module "virtual:config/hero" {
  export const hero: import("./types/data").RootConfig["hero"];
}
declare module "virtual:config/projects" {
  export const projects: import("./types/data").PortfolioProject[];
}
declare module "virtual:config/experience" {
  export const experience: import("./types/data").CareerExperience[];
}
declare module "virtual:config/education" {
  export const education: import("./types/data").RootConfig["education"];
}
declare module "virtual:config/contact" {
  export const contact: import("./types/data").RootConfig["contact"];
}
declare module "virtual:config/about" {
  export const about: import("./types/data").RootConfig["about"];
}
declare module "virtual:config/solutions" {
  export const solutions: import("./types/data").Solution[];
}
declare module "virtual:config/links" {
  export const links: import("./types/data").LinkNode[];
}

declare module "virtual:config/asset-manifest" {
  export const assetFiles: string[];
}

declare module "virtual:config/portfolio-enquiry" {
  export const portfolioSolutions: Array<{ id: string; title: string }>;
  export const portfolioContactUi: import("./data/home.schema").HomeData["ui"];
  export const portfolioContactForm: import("./data/home.schema").HomeData["contact"]["form"];
}
