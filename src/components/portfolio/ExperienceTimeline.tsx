import { Briefcase, CheckCircle2 } from "lucide-react";
import type { CommunityRole, PortfolioProject } from "@/types/data";
import type { GroupedExperience } from "@/data/selectors";
import { isVisibleMetric } from "@/data/metrics";
import { MetricBasisChip } from "./MetricBasisChip";
import { RecommendationsSection } from "./RecommendationsSection";

interface ExperienceTimelineProps {
  groups: GroupedExperience[];
  projects: PortfolioProject[];
  experienceYears: string;
  onProjectNavigate: (projectId: string) => void;
  recommendations?: Parameters<typeof RecommendationsSection>[0]["recommendations"];
  maxRecommendationsToShow?: number;
}

function visibleAchievements(experience: GroupedExperience["items"][number]) {
  if (experience.achievementDetails) {
    return experience.achievementDetails.filter(
      (item) => !item.hidden && !item.needsConfirmation,
    );
  }
  return experience.achievements.map((text) => ({ text }));
}

export function ExperienceTimeline({
  groups,
  projects,
  experienceYears,
  onProjectNavigate,
  recommendations = [],
  maxRecommendationsToShow = 6,
}: ExperienceTimelineProps) {
  const projectById = new Map(projects.map((project) => [project.id, project]));

  if (groups.length === 0) {
    if (recommendations.length === 0) return null;
    return (
      <section id="experience" className="scroll-mt-24 space-y-8 border-t border-border pt-8">
        <RecommendationsSection
          recommendations={recommendations}
          maxToShow={maxRecommendationsToShow}
        />
      </section>
    );
  }

  return (
    <section id="experience" className="scroll-mt-24 space-y-8 border-t border-border pt-8">
      <header className="space-y-1">
        <p className="text-xs font-mono uppercase tracking-wider text-muted-foreground">
          // EXPERIENCE
        </p>
        <h2 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          <Briefcase className="size-6 text-primary" />
          <span>Work Experience</span>
        </h2>
        <p className="text-sm text-muted-foreground">{experienceYears}</p>
      </header>

      <div className="space-y-4">
        {groups.map((group) => (
          <details
            key={group.id}
            className="group rounded-sm border border-border bg-card"
            open={!group.collapsedByDefault}
          >
            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 px-5 py-3 focus-visible:outline">
              <span className="text-lg font-semibold text-foreground">{group.label}</span>
              <span className="text-xs font-mono text-muted-foreground">
                {group.items.length + group.communityItems.length}{" "}
                {group.items.length + group.communityItems.length === 1 ? "role" : "roles"}
              </span>
            </summary>
            <div className="space-y-4 border-t border-border p-4 sm:p-5">
              {group.items.map((experience) => {
                const achievements = visibleAchievements(experience);
                const relatedProjects = (experience.relatedProjectIds ?? [])
                  .map((id) => projectById.get(id))
                  .filter((project): project is PortfolioProject => project !== undefined);

                return (
                  <article
                    key={experience.id}
                    className="min-w-0 space-y-3 rounded-sm border border-border/70 bg-background p-4 sm:p-5"
                  >
                    <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
                      <div className="min-w-0">
                        <h3 className="break-words text-lg font-bold text-foreground [overflow-wrap:anywhere]">
                          {experience.role}
                        </h3>
                        <p className="break-words text-sm text-muted-foreground [overflow-wrap:anywhere]">
                          {experience.organizationDisplay || experience.organization}
                          {experience.location ? ` · ${experience.location}` : ""}
                        </p>
                      </div>
                      <span className="shrink-0 text-sm font-mono text-primary">
                        {experience.timeline}
                      </span>
                    </div>

                    {(experience.mode || experience.track) && (
                      <p className="text-sm leading-relaxed text-foreground/90">
                        {[experience.mode, experience.track].filter(Boolean).join(" · ")}
                      </p>
                    )}

                    {experience.myScope && (
                      <p className="text-sm leading-relaxed text-foreground">
                        <span className="font-semibold">My scope:</span> {experience.myScope}
                      </p>
                    )}

                    {achievements.length > 0 && (
                      <ul className="space-y-2">
                        {achievements.map((achievement, index) => (
                          <li
                            key={`${experience.id}-${index}`}
                            className="flex items-start gap-2 text-sm leading-relaxed text-foreground/90"
                          >
                            <CheckCircle2 className="mt-1 size-4 shrink-0 text-primary" />
                            <span className="break-words [overflow-wrap:anywhere]">
                              {achievement.text}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {experience.metrics?.some(isVisibleMetric) && (
                      <ul className="flex flex-wrap gap-3">
                        {experience.metrics
                          .filter(isVisibleMetric)
                          .map((metric, index) => (
                            <li
                              key={`${experience.id}-metric-${index}`}
                              className="flex min-w-0 flex-col gap-1 border-l-2 border-primary/50 pl-3"
                            >
                              <span className="text-sm font-semibold text-foreground">
                                {metric.value} {metric.label}
                              </span>
                              <MetricBasisChip basis={metric.basis} />
                            </li>
                          ))}
                      </ul>
                    )}

                    {experience.stack && experience.stack.length > 0 && (
                      <ul className="flex flex-wrap gap-2" aria-label="Technology stack">
                        {experience.stack.map((item) => (
                          <li
                            key={item}
                            className="rounded-sm border border-border px-2 py-1 text-xs font-mono text-muted-foreground"
                          >
                            {item}
                          </li>
                        ))}
                      </ul>
                    )}

                    {relatedProjects.length > 0 && (
                      <nav className="flex flex-wrap gap-x-4 gap-y-2" aria-label="Related projects">
                        {relatedProjects.map((project) => (
                          <a
                            key={project.id}
                            href={`#project-${project.id}`}
                            onClick={(event) => {
                              event.preventDefault();
                              onProjectNavigate(project.id);
                            }}
                            className="min-h-11 inline-flex items-center text-sm font-medium text-primary underline-offset-4 hover:underline"
                          >
                            View project {project.displayTitle || project.title}
                          </a>
                        ))}
                      </nav>
                    )}
                  </article>
                );
              })}
              {group.communityItems.map((community) => (
                <CommunityEntry key={community.id} community={community} />
              ))}
            </div>
          </details>
        ))}
      </div>
      <RecommendationsSection
        recommendations={recommendations}
        maxToShow={maxRecommendationsToShow}
      />
    </section>
  );
}

function CommunityEntry({ community }: { community: CommunityRole }) {
  const dates = community.end
    ? `${community.start} – ${community.end}`
    : `${community.start} – Present`;

  return (
    <article className="min-w-0 space-y-3 rounded-sm border border-border/70 bg-background p-4 sm:p-5">
      <div>
        <h3 className="break-words text-lg font-bold text-foreground [overflow-wrap:anywhere]">
          {community.role}
        </h3>
        <p className="text-sm text-muted-foreground">{community.organization}</p>
        <time className="text-sm font-mono text-primary">{dates}</time>
      </div>
      <p className="break-words text-sm leading-relaxed text-foreground [overflow-wrap:anywhere]">
        {community.summary}
      </p>
      {community.metrics?.filter(isVisibleMetric).map((metric, index) => (
        <div key={`${community.id}-metric-${index}`} className="space-y-1">
          <p className="text-sm font-semibold text-foreground">{metric.value} {metric.label}</p>
          <MetricBasisChip basis={metric.basis} />
        </div>
      ))}
    </article>
  );
}
