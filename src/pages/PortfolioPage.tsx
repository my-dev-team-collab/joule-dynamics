import { useState, useMemo } from "react";
import type { PortfolioProject } from "@/types/data";
import { portfolioSelectors, TOWER_CATEGORIES } from "@/data/selectors";
import { scrollToHash } from "@/lib/portfolio-scroll";
import { ProjectDetailModal } from "@/components/portfolio/ProjectDetailModal";
import { PortfolioIsoFigure } from "@/components/portfolio/PortfolioIsoFigure";
import { WorkshopFloorFigure } from "@/components/portfolio/WorkshopFloorFigure";
import { ProjectCard } from "@/components/portfolio/ProjectCard";
import { ExperienceTimeline } from "@/components/portfolio/ExperienceTimeline";
import { SkillsEvidenceSection } from "@/components/portfolio/SkillsEvidenceSection";
import { EducationCredentialsSection } from "@/components/portfolio/EducationCredentialsSection";
import { PortfolioNav } from "@/components/portfolio/PortfolioNav";
import { PortfolioFooter } from "@/components/portfolio/PortfolioFooter";
import { PortfolioEnquiryForm } from "@/components/portfolio/PortfolioEnquiryForm";
import { matchesPortfolioProject } from "@/lib/portfolio";
import {
  ArrowRight,
  Search,
  MessageCircle,
  Mail,
  Linkedin,
  Github,
  Download,
} from "lucide-react";

export default function PortfolioPage() {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [hoveredCategory, setHoveredCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedProject, setSelectedProject] = useState<PortfolioProject | null>(null);
  const [highlightedProjectId, setHighlightedProjectId] = useState<string | null>(null);

  const profile = useMemo(() => portfolioSelectors.getProfile(), []);
  const site = useMemo(() => portfolioSelectors.getSite(), []);
  const projects = useMemo(() => {
    return portfolioSelectors.getProjects();
  }, []);

  const experienceGroups = useMemo(() => portfolioSelectors.getExperienceGroups(), []);
  const groupedSkills = useMemo(() => portfolioSelectors.getSkills(), []);
  const certifications = useMemo(() => portfolioSelectors.getCertifications(), []);
  const recommendations = useMemo(() => portfolioSelectors.getRecommendations(), []);
  const recommendationLimit = useMemo(
    () => portfolioSelectors.getRecommendationsToShow().length,
    [],
  );

  const categories = useMemo(() => {
    const cats = portfolioSelectors.getProjectCategories();
    return ["All", ...cats];
  }, []);

  const featuredProjects = useMemo(() => {
    return portfolioSelectors.getFeaturedProjects();
  }, []);

  const otherProjects = useMemo(() => {
    return portfolioSelectors.getOtherProjects();
  }, []);

  const filteredFeaturedProjects = useMemo(
    () => featuredProjects.filter((project) => matchesPortfolioProject(project, selectedCategory, searchQuery)),
    [featuredProjects, selectedCategory, searchQuery],
  );

  const filteredOtherProjects = useMemo(
    () => otherProjects.filter((project) => matchesPortfolioProject(project, selectedCategory, searchQuery)),
    [otherProjects, selectedCategory, searchQuery],
  );

  const totalFilteredCount = filteredFeaturedProjects.length + filteredOtherProjects.length;
  const filteredProjectIds = new Set([
    ...filteredFeaturedProjects.map((project) => project.id),
    ...filteredOtherProjects.map((project) => project.id),
  ]);
  const relatedProjectOutsideFilter = highlightedProjectId
    ? projects.find((project) => project.id === highlightedProjectId
      && !filteredProjectIds.has(project.id))
    : undefined;

  const navigateToProject = (projectId: string) => {
    setHighlightedProjectId(projectId);
    window.setTimeout(() => scrollToHash(`#project-${projectId}`), 0);
  };

  const cvPdfUrl = site?.cvPdf || "/cv/John_Albarka_Ibrahim_CV.pdf";
  const cvDocxUrl = site?.cvDocx || "/cv/John_Albarka_Ibrahim_CV.docx";

  return (
    <>
      <PortfolioNav />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-20 pb-16 space-y-16">
        {/* Section 1: Hero */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-8 xl:gap-12 items-center">
          <div className="lg:col-span-5 space-y-4">
            <div className="inline-flex max-w-full items-center gap-2 rounded-sm border border-border bg-muted px-2.5 py-1 text-xs font-mono text-foreground">
              <span className="size-1.5 rounded-none bg-primary" />
              <span className="break-words [overflow-wrap:anywhere]">
                {(profile?.title || "Applied AI Engineer").toUpperCase()} · JOULE DYNAMICS
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-foreground leading-[1.08]">
              {profile?.name || "John Albarka Ibrahim"}
            </h1>

            <p className="max-w-xl text-base sm:text-lg text-muted-foreground leading-relaxed">
              I build and evaluate RAG systems, multilingual models, and data pipelines for production, client, and research settings.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href="#projects"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-sm bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-colors min-h-[44px]"
              >
                <span>View selected work</span>
                <ArrowRight className="size-4" />
              </a>

              <a
                href={cvPdfUrl}
                download="John_Albarka_Ibrahim_CV.pdf"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-sm border border-border bg-card hover:bg-muted text-foreground text-sm font-medium transition-colors min-h-[44px]"
              >
                <Download className="size-4" />
                <span>Download CV</span>
              </a>

              <a
                href="#contact"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-mono text-muted-foreground hover:text-foreground transition-colors min-h-[44px]"
              >
                <span>Contact me</span>
              </a>
            </div>

            <div className="flex flex-wrap gap-x-4 gap-y-1 pt-2 text-xs font-mono text-muted-foreground">
              <span>{projects.length} documented projects</span>
              <span>First Class Honours</span>
            </div>
          </div>

          {/* Interactive Isometric Hero Figure */}
          <div className="lg:col-span-7 w-full flex justify-center lg:justify-end">
            <PortfolioIsoFigure
              selectedCategory={selectedCategory}
              onSelectCategory={(cat) => setSelectedCategory(cat)}
              hoveredCategory={hoveredCategory}
              onHoverCategory={setHoveredCategory}
              onSelectProject={setSelectedProject}
            />
            <p className="sr-only">
              {TOWER_CATEGORIES.length} practice areas. {projects.length} projects. Select a domain to explore.
            </p>
          </div>

          <div className="grid w-full grid-cols-2 gap-2 sm:hidden" aria-label="Filter projects by domain">
            {TOWER_CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                aria-pressed={selectedCategory === category}
                onClick={() => setSelectedCategory((current) =>
                  current === category ? "All" : category,
                )}
                className={`min-h-11 break-words rounded-sm border px-2 py-2 text-xs leading-snug [overflow-wrap:anywhere] ${
                  selectedCategory === category
                    ? "border-primary bg-primary/10 text-foreground"
                    : "border-border bg-card text-muted-foreground"
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </section>

        {/* Section 2: Projects */}
        {projects.length > 0 && (
        <section id="projects" className="scroll-mt-24 space-y-8 pt-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-4">
            <div>
              <p className="text-xs font-mono uppercase tracking-wider text-muted-foreground">
                // SELECTED WORK
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
                Projects across four practice areas
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                Filter by domain or search by title, use case, and technology. Open a case study to read the project context, my role, evidence, and architecture.
              </p>
            </div>
            <span className="text-xs font-mono text-muted-foreground">
              {totalFilteredCount} OF {projects.length} PROJECTS DISPLAYED
            </span>
          </div>

          {/* Flat Category Filter Tabs and Search Box */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border pb-3">
            <div className="flex flex-wrap items-center gap-6 overflow-x-auto" role="tablist">
              {categories.map((cat) => {
                const count =
                  cat === "All"
                    ? projects.length
                    : projects.filter((p) => p.category === cat).length;
                const isActive = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setSelectedCategory(cat)}
                    className={`pb-1 text-sm font-sans transition-colors flex items-center gap-1.5 cursor-pointer min-h-[44px] ${
                      isActive
                        ? "text-foreground font-semibold border-b-2 border-primary"
                        : "text-muted-foreground hover:text-foreground border-b-2 border-transparent"
                    }`}
                  >
                    <span>{cat}</span>
                    <span className="text-sm font-sans text-muted-foreground">({count})</span>
                  </button>
                );
              })}
            </div>

            {/* Search Box */}
            <div className="relative min-w-0 w-full md:w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by title, use case, tech..."
                className="w-full bg-background border border-border rounded-sm pl-9 pr-3 py-2 text-base text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary min-h-[44px]"
              />
            </div>
          </div>

          {/* Empty State */}
          {totalFilteredCount === 0 ? (
            <div className="p-12 text-center border border-border rounded-sm bg-card space-y-2">
              <p className="text-foreground font-medium">No projects matched your search.</p>
              <p className="text-sm text-muted-foreground">Try clearing filters or search terms.</p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory("All");
                  setSearchQuery("");
                }}
                className="text-sm text-primary underline mt-2 cursor-pointer min-h-[44px]"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="space-y-12">
              {/* Featured Projects Grid */}
              {filteredFeaturedProjects.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {filteredFeaturedProjects.map((p) => (
                    <ProjectCard
                      key={p.id}
                      project={p}
                      isCategoryHighlighted={hoveredCategory === p.category}
                      isProjectHighlighted={highlightedProjectId === p.id}
                      onSelect={setSelectedProject}
                    />
                  ))}
                </div>
              )}

              {filteredOtherProjects.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {filteredOtherProjects.map((project) => (
                    <ProjectCard
                      key={project.id}
                      project={project}
                      isCategoryHighlighted={hoveredCategory === project.category}
                      isProjectHighlighted={highlightedProjectId === project.id}
                      onSelect={setSelectedProject}
                    />
                  ))}
                </div>
              )}

              {/* Second Isometric Figure: System Architecture Overview with Sticky Detail Panel */}
              {filteredOtherProjects.length > 0 && (
                <WorkshopFloorFigure
                  projects={otherProjects}
                  selectedCategory={selectedCategory}
                  searchQuery={searchQuery}
                  onSelectProjectForModal={setSelectedProject}
                />
              )}
            </div>
          )}

          {relatedProjectOutsideFilter && (
            <div className="space-y-3 rounded-sm border border-primary/40 bg-primary/5 p-4">
              <p className="text-sm text-muted-foreground">
                Related project shown without changing the selected domain or search.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2">
                <ProjectCard
                  project={relatedProjectOutsideFilter}
                  isCategoryHighlighted={false}
                  isProjectHighlighted
                  onSelect={setSelectedProject}
                />
              </div>
            </div>
          )}
        </section>
        )}

        <ExperienceTimeline
          groups={experienceGroups}
          projects={projects}
          experienceYears={profile?.yearsExperience || "4+ since 2022"}
          onProjectNavigate={navigateToProject}
          recommendations={recommendations}
          maxRecommendationsToShow={recommendationLimit}
        />

        <SkillsEvidenceSection
          groups={groupedSkills}
          getEvidence={portfolioSelectors.getSkillEvidence}
          languages={portfolioSelectors.getLanguages()}
        />

        <EducationCredentialsSection
          education={portfolioSelectors.getEducation()}
          certifications={certifications}
          awards={portfolioSelectors.getAwards()}
          memberships={portfolioSelectors.getMemberships()}
        />

        {/* Section 6: Hiring & Contact */}
        <section
          id="contact"
          className="scroll-mt-24 rounded-sm border border-border bg-card p-6 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-8 mt-16"
        >
          <div className="space-y-2 max-w-xl">
            <h3 className="text-xl sm:text-2xl font-bold text-foreground">
              Building something difficult?
            </h3>
            <p className="text-base text-muted-foreground leading-relaxed">
              I’m open to engineering roles, technical conversations, and carefully scoped applied AI work.
            </p>
            <a href="/" className="inline-flex min-h-11 items-center text-sm font-medium text-primary underline-offset-4 hover:underline">
              Need a system built for your business? See what I build for clients.
            </a>
            {profile?.availability && (
              <div className="pt-1">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-primary/10 text-primary border border-primary/20 text-xs font-mono font-medium">
                  <span className="size-1.5 rounded-none bg-primary" />
                  <span>{profile.availability}</span>
                </span>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <PortfolioEnquiryForm />
            <a
              href={cvPdfUrl}
              download="John_Albarka_Ibrahim_CV.pdf"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-sm bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-colors min-h-[44px]"
            >
              <Download className="size-4" />
              <span>Download CV (PDF)</span>
            </a>

            <a
              href={cvDocxUrl}
              download="John_Albarka_Ibrahim_CV.docx"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-sm border border-border bg-background hover:bg-muted text-foreground text-sm font-medium transition-colors min-h-[44px]"
            >
              <Download className="size-4" />
              <span>Download CV (DOCX)</span>
            </a>

            <a
              href={`mailto:${site?.email ?? ""}`}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-sm border border-border bg-background hover:bg-muted text-foreground text-sm font-medium transition-colors min-h-[44px]"
            >
              <Mail className="size-4" />
              <span>Email</span>
            </a>

            <a
              href={site?.linkedin ?? ""}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Connect on LinkedIn"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-sm border border-border bg-background hover:bg-muted text-foreground text-sm font-medium transition-colors min-h-[44px]"
            >
              <Linkedin className="size-4" />
              <span>LinkedIn</span>
            </a>

            <a
              href={site?.github ?? ""}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="View GitHub profile"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-sm border border-border bg-background hover:bg-muted text-foreground text-sm font-medium transition-colors min-h-[44px]"
            >
              <Github className="size-4" />
              <span>GitHub</span>
            </a>

            <a
              href={site?.whatsapp ?? ""}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-sm border border-border bg-background hover:bg-muted text-foreground text-sm font-medium transition-colors min-h-[44px]"
            >
              <MessageCircle className="size-4" />
              <span>WhatsApp</span>
            </a>
          </div>
        </section>
      </main>

      {/* Project Detail Modal */}
      <ProjectDetailModal
        open={Boolean(selectedProject)}
        onOpenChange={(open) => {
          if (!open) setSelectedProject(null);
        }}
        project={selectedProject}
      />

      <PortfolioFooter />
    </>
  );
}
