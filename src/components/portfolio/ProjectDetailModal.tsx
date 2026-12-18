import { useState, useEffect, Fragment } from "react";
import type { PortfolioProject } from "@/types/data";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Drawer,
  DrawerContent,
  DrawerTitle,
} from "@/components/ui/drawer";
import { ExternalLink, Github, CheckCircle2 } from "lucide-react";
import { MetricBasisChip } from "./MetricBasisChip";
import { isVisibleMetric } from "@/data/metrics";

function useMediaQuery(query: string) {
  // Initialise from the current match so the first render already picks the
  // right layout; the effect below only subscribes to later changes. The
  // `typeof window` guard keeps prerendering safe (no matchMedia on server).
  // The query is a constant string literal at every call site.
  const [value, setValue] = useState(
    () =>
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia(query).matches
  );

  useEffect(() => {
    function onChange(event: MediaQueryListEvent) {
      setValue(event.matches);
    }

    const result = matchMedia(query);
    result.addEventListener("change", onChange);

    return () => result.removeEventListener("change", onChange);
  }, [query]);

  return value;
}

interface ProjectDetailModalProps {
  project: PortfolioProject | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function ArchitectureFlow({ diagram }: { diagram: string }) {
  const regex = /\[([^\]]+)\](?:\s*\(([^)]+)\))?/g;
  const nodes: { title: string; detail?: string }[] = [];
  let match;
  while ((match = regex.exec(diagram)) !== null) {
    nodes.push({ title: match[1], detail: match[2] });
  }

  if (nodes.length === 0) {
    return (
      <div className="p-3.5 rounded-sm bg-card border border-border">
        <pre className="max-w-full overflow-x-auto whitespace-pre-wrap break-words font-mono text-xs text-foreground [overflow-wrap:anywhere]">{diagram}</pre>
      </div>
    );
  }

  return (
    <div className="min-w-0 max-w-full overflow-x-auto rounded-sm border border-border bg-card/60 p-3.5">
      <div className="flex flex-wrap items-center gap-2">
        {nodes.map((node, i) => (
          <Fragment key={i}>
            <div className="flex flex-col p-2.5 rounded-sm border border-border bg-background min-w-[140px] max-w-[280px]">
              <span className="font-mono text-xs font-semibold text-foreground leading-snug">
                {node.title}
              </span>
              {node.detail && (
                <span className="font-mono text-xs text-muted-foreground mt-0.5 leading-tight">
                  {node.detail}
                </span>
              )}
            </div>
            {i < nodes.length - 1 && (
              <span className="text-muted-foreground font-mono text-xs px-0.5">→</span>
            )}
          </Fragment>
        ))}
      </div>
    </div>
  );
}

function getStatusBadge(status: string) {
  let dotColor = "bg-muted-foreground";
  if (status === "Production" || status === "Live System") {
    dotColor = "bg-primary";
  } else if (status === "Live Pilot" || status === "Applied Research") {
    dotColor = "bg-accent";
  }

  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-mono text-muted-foreground">
      <span className={`size-1.5 rounded-full ${dotColor} shrink-0`} />
      <span>{status}</span>
    </span>
  );
}

function ProjectDetailContent({ project }: { project: PortfolioProject }) {
  return (
    <div className="flex min-w-0 flex-col gap-6 py-2 text-sm">
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
        <div className="flex flex-wrap items-center gap-3">
          {getStatusBadge(project.status)}
          {isVisibleMetric(project.highlightMetricEvidence) && (
            <span className="font-mono text-xs font-semibold text-foreground">
              {project.highlightMetricEvidence.text}
              <MetricBasisChip basis={project.highlightMetricEvidence.basis} />
            </span>
          )}
          <span className="text-xs font-mono text-muted-foreground">
            {project.category}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {project.githubUrl && !project.githubUrlNeedsConfirmation && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="View source code on GitHub"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-sm border border-border bg-secondary hover:bg-secondary/80 text-foreground transition-colors"
            >
              <Github className="size-3.5" />
              <span>GitHub</span>
            </a>
          )}
          {project.liveUrl && !project.liveUrlNeedsConfirmation && !project.liveUrl.startsWith("/") && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="View live production demo"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-sm bg-primary hover:bg-primary/90 text-primary-foreground transition-colors"
            >
              <span>{project.status === "Fine-Tuned Model" ? "Hugging Face" : "Live Demo"}</span>
              <ExternalLink className="size-3.5" />
            </a>
          )}
        </div>
      </div>

      {/* Outcome-led summary */}
      {project.businessUseCase && (
        <div className="min-w-0 space-y-1 rounded-sm border border-border/80 bg-background/60 p-3.5">
          <h4 className="font-mono text-xs font-semibold tracking-wider text-muted-foreground uppercase">
            Business Use Case
          </h4>
          <p className="break-words text-sm leading-relaxed text-foreground sm:text-base [overflow-wrap:anywhere]">
            {project.businessUseCase}
          </p>
        </div>
      )}

      {(project.myRole || project.myScope || isVisibleMetric(project.scaleEvidence)) && (
        <div className="grid min-w-0 grid-cols-1 gap-3 border-y border-border py-3 sm:grid-cols-2">
          {(project.myScope || project.myRole) && (
            <div>
              <h4 className="font-mono text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                My role
              </h4>
              <p className="mt-1 break-words text-sm leading-relaxed text-foreground [overflow-wrap:anywhere]">
                {project.myScope || project.myRole}
              </p>
            </div>
          )}
          {isVisibleMetric(project.scaleEvidence) && (
            <div>
              <h4 className="font-mono text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                Scale
              </h4>
              <p className="mt-1 text-sm leading-relaxed text-foreground">{project.scaleEvidence.text}</p>
              <MetricBasisChip basis={project.scaleEvidence.basis} />
            </div>
          )}
        </div>
      )}

      {(project.plainSummary || project.subtitle) && (
        <p className="break-words text-sm leading-relaxed text-foreground [overflow-wrap:anywhere]">
          {project.plainSummary || project.subtitle}
        </p>
      )}

      {(project.origin || project.clientLabel || project.period) && (
        <div className="flex flex-wrap gap-x-4 gap-y-2 border-b border-border pb-3 text-xs text-muted-foreground">
          {project.origin && <span>Project type: {project.origin.replace("-", " ")}</span>}
          {project.clientLabel && <span>Context: {project.clientLabel}</span>}
          {project.period && <span>Period: {project.period}</span>}
        </div>
      )}

      {/* The Challenge */}
      <div className="flex flex-col gap-2">
        <h4 className="font-mono text-xs font-semibold tracking-wider text-muted-foreground uppercase">
          The Challenge
        </h4>
        <p className="break-words text-foreground leading-relaxed [overflow-wrap:anywhere]">
          {project.challenge}
        </p>
      </div>

      {/* How This Works */}
      <div className="flex flex-col gap-2">
        <h4 className="font-mono text-xs font-semibold tracking-wider text-muted-foreground uppercase">
          {project.solutionLabel || "How This Works"}
        </h4>
        <p className="break-words text-foreground leading-relaxed [overflow-wrap:anywhere]">
          {project.solution}
        </p>
      </div>

      <div className="grid min-w-0 grid-cols-1 gap-4 border-y border-border py-3 sm:grid-cols-2">
        <div className="flex flex-col gap-1">
          <span className="font-mono text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Before
          </span>
          <p className="break-words text-xs leading-relaxed text-muted-foreground [overflow-wrap:anywhere]">
            {project.beforeAfter.before}
          </p>
        </div>
        <div className="flex flex-col gap-1 sm:border-l sm:border-border sm:pl-4">
          <span className="font-mono text-xs font-semibold text-foreground uppercase tracking-wider">
            After
          </span>
          <p className="break-words text-xs font-medium leading-relaxed text-foreground [overflow-wrap:anywhere]">
            {project.beforeAfter.after}
          </p>
        </div>
      </div>

      {project.architectureDiagram && (
        <div className="flex flex-col gap-2">
          <h4 className="font-mono text-xs font-semibold tracking-wider text-muted-foreground uppercase">
            System Architecture & Flow
          </h4>
          <ArchitectureFlow diagram={project.architectureDiagram} />
        </div>
      )}

      {project.resultsDetailed && project.resultsDetailed.length > 0 && (
        <div className="flex min-w-0 flex-col gap-2">
          <h4 className="font-mono text-xs font-semibold tracking-wider text-muted-foreground uppercase">
            {project.resultsLabel || "Key Outcomes"}
          </h4>
          <ul className="flex min-w-0 flex-col gap-2 text-foreground leading-relaxed">
            {project.resultsDetailed
              .filter(isVisibleMetric)
              .map((result, i) => (
                <li key={`${result.text}-${i}`} className="flex min-w-0 items-start gap-2 text-xs sm:text-sm">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
                  <span className="min-w-0 break-words [overflow-wrap:anywhere]">
                    {result.text}
                    <MetricBasisChip basis={result.basis} />
                    {result.source && <span className="ml-1 text-xs text-muted-foreground">{result.source}</span>}
                  </span>
                </li>
              ))}
          </ul>
        </div>
      )}

      {project.limits && project.limits.length > 0 && (
        <div className="flex flex-col gap-2 border-t border-border pt-4">
          <h4 className="font-mono text-xs font-semibold tracking-wider text-muted-foreground uppercase">
            Limitations
          </h4>
          <ul className="list-disc space-y-1 pl-5 text-xs leading-relaxed text-muted-foreground sm:text-sm">
            {project.limits.map((limit, index) => <li key={`${limit}-${index}`}>{limit}</li>)}
          </ul>
        </div>
      )}

      {/* Tech Stack */}
      <div className="flex flex-col gap-2 border-t border-border pt-4">
        <h4 className="font-mono text-xs font-semibold tracking-wider text-muted-foreground uppercase">
          Technologies & Infrastructure
        </h4>
        <div className="flex flex-wrap gap-1.5">
          {project.techStack.map((tech, i) => (
            <span
              key={i}
              className="text-xs font-mono px-2 py-0.5 rounded-sm bg-muted text-foreground border border-border"
            >
              {tech}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

export function ProjectDetailModal({ project, open, onOpenChange }: ProjectDetailModalProps) {
  const isDesktop = useMediaQuery("(min-width: 768px)");

  if (!project) return null;

  if (isDesktop) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-[768px] max-h-[85vh] overflow-y-auto assistant-scrollbar">
          <DialogHeader className="sticky top-0 bg-background z-10 pb-3 border-b border-border">
            <DialogTitle className="text-xl sm:text-2xl font-bold tracking-tight text-foreground text-left leading-snug">
              {project.displayTitle || project.title}
            </DialogTitle>
          </DialogHeader>
          <ProjectDetailContent project={project} />
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="max-h-[90vh]">
        <div className="px-4 pt-4 pb-2 border-b border-border shrink-0">
          <DrawerTitle className="text-lg font-bold tracking-tight text-foreground text-left">
            {project.displayTitle || project.title}
          </DrawerTitle>
        </div>
        <div className="p-4 overflow-y-auto assistant-scrollbar">
          <ProjectDetailContent project={project} />
        </div>
      </DrawerContent>
    </Drawer>
  );
}
