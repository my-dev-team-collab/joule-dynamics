import { Activity, CheckCircle2, XCircle, AlertCircle } from "lucide-react";

interface RunRow {
  id: string;
  job_type: string;
  status: string;
  started_at: string;
  finished_at: string | null;
  items_attempted: number;
  items_succeeded: number;
  items_failed: number;
  error_summary: string | null;
}

interface ScrapeHealthStripProps {
  // FE-05: the runs come from the page, which polls the backend every 60
  // seconds. The strip owns no timer and no realtime channel.
  runs: RunRow[];
  loading: boolean;
  // Set when the page poll has failed twice in a row.
  error: string | null;
}

export default function ScrapeHealthStrip({ runs, loading, error }: ScrapeHealthStripProps) {
  if (loading) {
    return (
      <div className="w-full flex items-center justify-center py-4 px-4 bg-card/60 border border-border rounded-lg mb-6 animate-pulse">
        <div className="h-4 w-64 bg-muted/60 rounded"></div>
      </div>
    );
  }

  // FE-05: the strip shows an error state when the poll fails twice.
  if (error) {
    return (
      <div className="w-full flex items-center gap-2 py-3 px-5 bg-red-500/10 border border-red-500/30 rounded-lg mb-6 text-xs text-red-500">
        <AlertCircle className="size-4 shrink-0" />
        <span>Scraper health is unavailable: {error}</span>
      </div>
    );
  }

  // FE-05: only real estate runs. Pricing and lead runs are not shown
  // here (they are retired in Phase 11).
  const latestRealEstate = runs.find(r =>
    r.job_type === "REAL_ESTATE_MONITOR" ||
    r.job_type?.toUpperCase().includes("REAL_ESTATE")
  );

  if (!latestRealEstate) return null;

  const run = latestRealEstate;
  const isSuccess = run.status === "completed" || run.status === "success";
  const isRunning = run.status === "running" || run.status === "in_progress";
  const isError = run.status === "failed" || run.status === "error";

  const Icon = isSuccess ? CheckCircle2 : (isError ? XCircle : (isRunning ? Activity : AlertCircle));
  const iconColor = isSuccess ? "text-green-500" : (isError ? "text-red-500" : "text-amber-500");

  const ratio = run.items_attempted > 0
    ? Math.round((run.items_succeeded / run.items_attempted) * 100)
    : 0;

  return (
    <div className="w-full flex flex-col sm:flex-row items-center justify-between py-3 px-5 bg-card/60 backdrop-blur-sm border border-border rounded-lg shadow-sm mb-6 gap-4 sm:gap-0 transition-all">
      <div className="flex items-center gap-2 text-sm font-semibold text-foreground/80 shrink-0">
        <Activity className="size-4 text-primary" />
        Scraper Systems Health
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-6">
        <div className="flex items-center gap-3 text-xs">
          <div className="flex flex-col">
            <span className="font-semibold text-foreground tracking-tight">Real Estate Monitor</span>
            <span className="text-[10px] text-muted-foreground uppercase tracking-widest">
              {new Date(run.started_at).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>

          <div className={`flex items-center gap-1.5 px-2 py-1 rounded-sm border border-border/50 bg-background/50 ${iconColor}`}>
            <Icon className={`size-3.5 ${isRunning ? 'animate-pulse' : ''}`} />
            <span className="font-mono text-[11px] font-medium text-foreground">
              {run.items_succeeded}/{run.items_attempted}
              <span className="text-muted-foreground ml-1">({ratio}%)</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
