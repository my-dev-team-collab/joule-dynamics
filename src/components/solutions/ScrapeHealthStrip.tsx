import { Activity, CheckCircle2, XCircle, AlertCircle } from "lucide-react";
import { summarizePipelineHealth, type HealthRunLike, type HealthRowLike } from "@/lib/pipelineHealth";

interface RunRow extends HealthRunLike {
  id: string;
}

interface ScrapeHealthStripProps {
  // FE-05: the runs come from the page, which polls the backend every 60
  // seconds. The strip owns no timer and no realtime channel.
  runs: RunRow[];
  loading: boolean;
  // Set when the page poll has failed twice in a row.
  error: string | null;
  // WS4: the health rows and the named gone listings, from the same
  // page fetch the Pipeline Health card uses, so the strip quotes the
  // same last sync time and the same definition of synced as the card.
  // Optional so an older caller still renders.
  healthRows?: HealthRowLike[];
  goneListings?: { id: string; name: string; market: string }[] | null;
}

function timeAgo(dateStr: string): string {
  const ms = Date.now() - new Date(dateStr).getTime();
  const minutes = Math.floor(ms / 60000);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export default function ScrapeHealthStrip({ runs, loading, error, healthRows = [], goneListings = null }: ScrapeHealthStripProps) {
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

  // WS4: the same shared summary the Pipeline Health card reads, so
  // the strip shows the same last sync time and the same synced
  // counts, from the same last completed run.
  const summary = summarizePipelineHealth(runs, healthRows);
  if (!summary.latestRun && !summary.lastCompletedRun && healthRows.length === 0) return null;

  const run = summary.lastCompletedRun ?? summary.latestRun;
  const isSuccess = summary.status === "operational";
  const isRunning = summary.status === "syncing";
  const isError = summary.status === "degraded";

  const Icon = isSuccess ? CheckCircle2 : (isError ? XCircle : (isRunning ? Activity : AlertCircle));
  const iconColor = isSuccess ? "text-green-500" : (isError ? "text-red-500" : "text-amber-500");

  const ratio = summary.attempted > 0
    ? Math.round((summary.succeeded / summary.attempted) * 100)
    : 0;

  return (
    <div className="w-full flex flex-col py-3 px-5 bg-card/60 backdrop-blur-sm border border-border rounded-lg shadow-sm mb-6 gap-2 transition-all">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 sm:gap-0">
        <div className="flex items-center gap-2 text-sm font-semibold text-foreground/80 shrink-0">
          <Activity className="size-4 text-primary" />
          Scraper Systems Health
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-6">
          <div className="flex items-center gap-3 text-xs">
            <div className="flex flex-col">
              <span className="font-semibold text-foreground tracking-tight">Real Estate Monitor</span>
              <span className="text-[10px] text-muted-foreground uppercase tracking-widest">
                {summary.lastSyncAt
                  ? `Last sync ${new Date(summary.lastSyncAt).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })} (${timeAgo(summary.lastSyncAt)})`
                  : run
                    ? new Date(run.started_at).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })
                    : "No sync yet"}
              </span>
            </div>

            <div className={`flex items-center gap-1.5 px-2 py-1 rounded-sm border border-border/50 bg-background/50 ${iconColor}`}>
              <Icon className={`size-3.5 ${isRunning ? 'animate-pulse' : ''}`} />
              <span className="font-mono text-[11px] font-medium text-foreground">
                {summary.attempted > 0 ? (
                  <>
                    {summary.succeeded}/{summary.attempted}
                    <span className="text-muted-foreground ml-1">({ratio}%)</span>
                  </>
                ) : (
                  "No completed sync yet"
                )}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* WS4: failed items are named where the data allows it: the
          run's error text, and the listings that did not report. */}
      {(summary.errorSummary || (goneListings && goneListings.length > 0)) && (
        <div className="flex flex-col gap-0.5 text-[11px] text-muted-foreground border-t border-border/40 pt-2">
          {summary.errorSummary && (
            <span>Last run reported: {summary.errorSummary}</span>
          )}
          {goneListings && goneListings.length > 0 && (
            <span>
              Not reported: {goneListings.map((g) => `${g.name} (${g.market})`).join(", ")}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
