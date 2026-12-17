import type {
  PortfolioProject,
  PortfolioSelectorData,
} from "../../src/types/data";

const makeProject = (
  id: string,
  values: Partial<PortfolioProject> = {},
): PortfolioProject => ({
  id,
  rank: 1,
  title: `Project ${id}`,
  subtitle: "Project summary",
  category: "Agentic RAG",
  status: "Open Source",
  highlightMetric: "Source-backed result",
  highlightMetricEvidence: {
    text: "Source-backed result",
    basis: "documented",
  },
  githubUrl: "",
  techStack: [],
  challenge: "A project challenge.",
  solutionLabel: "How this works",
  solution: "A project solution.",
  beforeAfter: { before: "Before.", after: "After." },
  resultsLabel: "Results",
  results: [],
  ...values,
});

function baseData(): PortfolioSelectorData {
  return {
    projects: [],
    experience: [],
    experienceGroups: [],
    groupedSkills: [],
    skillsEvidence: [],
    certifications: [],
    awards: [],
    community: [],
    languages: [],
    memberships: [],
    portfolioNav: [],
    profile: {
      name: "John Albarka Ibrahim",
      role: "AI Engineer",
      title: "Applied AI Engineer",
      yearsExperience: "4+ since 2022",
    },
    site: {
      brand: "Joule Dynamics",
      email: "john@example.com",
      whatsapp: "https://wa.me/example",
      linkedin: "https://www.linkedin.com/in/example/",
      github: "https://github.com/example",
      cvPdf: "/cv/example.pdf",
      cvDocx: "/cv/example.docx",
    },
    socialProof: { maxTestimonialsToShow: 6, testimonials: [] },
  };
}

function oneFixture(): PortfolioSelectorData {
  return {
    ...baseData(),
    projects: [makeProject("p1")],
    experience: [{
      id: "e1",
      role: "Engineer",
      organization: "Studio",
      location: "Remote",
      timeline: "2025",
      achievements: [],
      group: "current",
      start: "2025-01",
      end: null,
    }],
    experienceGroups: [{ id: "current", label: "Current", order: 1 }],
    groupedSkills: [{ category: "AI", skills: ["Python"] }],
    skillsEvidence: [{
      id: "s1",
      skill: "Python",
      usedIn: ["p1"],
      proof: "Built the API.",
    }],
    certifications: [{
      id: "c1",
      title: "Certificate",
      issuer: "Issuer",
      year: "2025",
    }],
    education: {
      degree: "B.Eng.",
      honors: "First Class",
      institution: "University",
      timeline: "2020 : 2025",
    },
    awards: [{ id: "a1", title: "Award", year: "2025" }],
    community: [{
      id: "co1",
      role: "Volunteer",
      organization: "Group",
      start: "2024",
      summary: "Community work.",
    }],
    languages: [{ name: "English", level: "Fluent" }],
    memberships: [{
      id: "m1",
      organization: "Institute",
      grade: "Member",
      since: "2025-01",
    }],
    portfolioNav: [{ id: "n1", label: "Projects", target: "#projects", order: 1 }],
    socialProof: {
      maxTestimonialsToShow: 6,
      testimonials: [{
        id: "t1",
        consent: true,
        quote: "A useful recommendation.",
        name: "Client",
        role: "Manager",
        source: "Email",
      }],
    },
  };
}

function manyFixture(): PortfolioSelectorData {
  const data = baseData();
  const categories = [
    "Agentic RAG",
    "Model Training & Fine-Tuning",
    "Data & Web Intelligence",
    "Embedded & Robotics",
  ];
  data.projects = Array.from({ length: 30 }, (_, index) =>
    makeProject(`p${index}`, {
      rank: 30 - index,
      category: categories[index % categories.length],
      isFeatured: index < 6,
    }),
  );
  data.experienceGroups = [
    { id: "current", label: "Current", order: 1 },
    { id: "client", label: "Client", order: 2 },
  ];
  data.experience = Array.from({ length: 30 }, (_, index) => ({
    id: `e${index}`,
    role: "Engineer",
    organization: "Studio",
    location: "Remote",
    timeline: "2025",
    achievements: [],
    group: index % 2 === 0 ? "current" : "client",
    start: `202${index % 10}-01`,
    end: index % 3 === 0 ? null : `202${index % 10}-12`,
  }));
  data.groupedSkills = [{
    category: "AI",
    skills: Array.from({ length: 30 }, (_, index) => `Skill ${index}`),
  }];
  data.skillsEvidence = Array.from({ length: 30 }, (_, index) => ({
    id: `s${index}`,
    skill: `Skill ${index}`,
    usedIn: [`p${index}`],
    proof: "Project evidence.",
  }));
  data.certifications = Array.from({ length: 30 }, (_, index) => ({
    id: `c${index}`,
    title: `Certificate ${index}`,
    issuer: "Issuer",
    year: "2025",
  }));
  data.awards = Array.from({ length: 30 }, (_, index) => ({
    id: `a${index}`,
    title: `Award ${index}`,
    year: "2025",
    order: 30 - index,
  }));
  data.community = Array.from({ length: 30 }, (_, index) => ({
    id: `co${index}`,
    role: `Role ${index}`,
    organization: "Group",
    start: "2024",
    summary: "Community work.",
    order: index,
  }));
  data.languages = Array.from({ length: 30 }, (_, index) => ({
    name: `Language ${index}`,
    level: "Fluent",
  }));
  data.memberships = Array.from({ length: 30 }, (_, index) => ({
    id: `m${index}`,
    organization: `Institute ${index}`,
    grade: "Member",
    since: "2025-01",
  }));
  data.portfolioNav = Array.from({ length: 30 }, (_, index) => ({
    id: `n${index}`,
    label: `Section ${index}`,
    target: `#section-${index}`,
    order: index,
  }));
  data.socialProof = {
    maxTestimonialsToShow: 6,
    testimonials: Array.from({ length: 30 }, (_, index) => ({
      id: `t${index}`,
      consent: true,
      quote: `Recommendation ${index}.`,
      name: `Client ${index}`,
      role: "Manager",
      source: "Email",
      order: index,
    })),
  };
  return data;
}

export function createPortfolioFixture(
  name: "empty" | "one" | "many" | "long-text" | "flags" | "unknown-values" | "reordered",
): PortfolioSelectorData {
  if (name === "empty") return baseData();
  if (name === "one") return oneFixture();
  if (name === "many") return manyFixture();

  if (name === "long-text") {
    const data = oneFixture();
    data.projects[0].title = "unbroken".repeat(200);
    data.projects[0].plainSummary = "Long summary. ".repeat(200);
    return data;
  }

  if (name === "flags") {
    const data = oneFixture();
    data.projects = [
      ...data.projects,
      makeProject("unpublished", { published: false }),
      makeProject("hidden", { hidden: true }),
      makeProject("needs-confirmation", { needsConfirmation: true }),
      makeProject("wrong-visibility", { visibility: { portfolio: false } }),
    ];
    data.skillsEvidence[0].needsConfirmation = true;
    data.socialProof!.testimonials = [
      ...data.socialProof!.testimonials!,
      {
        id: "no-consent",
        consent: false,
        quote: "Not approved.",
        role: "Manager",
      },
      {
        id: "unpublished-testimonial",
        consent: true,
        published: false,
        quote: "Not published.",
        role: "Manager",
      },
    ];
    return data;
  }

  if (name === "unknown-values") {
    const data = oneFixture();
    data.community = [];
    data.projects[0] = makeProject("unknown", {
      category: "Unlisted practice",
      status: "Unreleased status",
      workshopMotif: "unknown-motif",
      chassisTiers: [],
      bladeCode: undefined,
    });
    data.experience[0].group = "missing-group";
    return data;
  }

  const data = oneFixture();
  data.projects = [
    makeProject("rank-three", { rank: 3 }),
    makeProject("rank-one", { rank: 1 }),
    makeProject("rank-two", { rank: 2 }),
  ];
  data.experienceGroups = [
    { id: "client", label: "Client", order: 2 },
    { id: "current", label: "Current", order: 1 },
  ];
  data.experience = [
    { ...data.experience[0], id: "older", group: "client", start: "2023-01", end: "2023-12" },
    { ...data.experience[0], id: "newer", group: "client", start: "2024-01", end: "2024-12" },
    { ...data.experience[0], id: "current", group: "current", start: "2022-01", end: null },
  ];
  data.portfolioNav = [
    { id: "late", label: "Late", target: "#late", order: 3 },
    { id: "early", label: "Early", target: "#early", order: 1 },
  ];
  return data;
}
