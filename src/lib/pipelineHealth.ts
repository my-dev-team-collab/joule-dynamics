/**
 * pipelineHealth.ts
 * WS4 shared definition of pipeline health for /real-estate.
 *
 * The Pipeline Health KPI card and the ScrapeHealthStrip both read
 * from this one summary, so they always show the same last sync time
 * and the same definition of synced.
 *
 * Synced means items_succeeded over items_attempted on the last
 * completed real estate run. The last sync time is that run's
 * finished_at. While a run is active the status is Syncing and the
 * last sync time is still the last completed run, never the run in
 * progress.
 */

export interface HealthRunLike {
  job_type: string;
  status: string;
  started_at: string;
  finished_at: string | null;
  items_attempted: number;
  items_succeeded: number;
  items_failed: number;
  error_summary: string | null;
}

export interface HealthRowLike {
  job_type: string;
  last_status: string;
  last_started_at: string;
  last_finished_at: string | null;
  items_attempted: number;
  items_succeeded: number;
  items_failed: number;
  is_failed: boolean;
  high_failure_rate: boolean;
  has_blocks: boolean;
}

export type PipelineStatus = "syncing" | "operational" | "degraded" | "unknown";

export interface PipelineHealthSummary {
  status: PipelineStatus;
  statusLabel: string;
  /** finished_at of the last completed real estate run, or null. */
  lastSyncAt: string | null;
  /** started_at of the run in progress, or null when none. */
  activeRunStartedAt: string | null;
  attempted: number;
  succeeded: number;
  failed: number;
  /** The error text of the last completed run, when the backend gives one. */
  errorSummary: string | null;
  lastCompletedRun: HealthRunLike | null;
  latestRun: HealthRunLike | null;
}

function isRealEstate(jobType: string | undefined): boolean {
  return jobType === "REAL_ESTATE_MONITOR" || (jobType?.toUpperCase().includes("REAL_ESTATE") ?? false);
}

function normStatus(status: string | undefined): string {
  return (status ?? "").toUpperCase();
}

export function summarizePipelineHealth(
  runs: HealthRunLike[],
  healthRows: HealthRowLike[],
): PipelineHealthSummary {
  const reRuns = runs.filter((r) => isRealEstate(r.job_type));
  // The runs route returns newest first; the first match is the latest.
  const latestRun = reRuns[0] ?? null;
  const lastCompletedRun = reRuns.find((r) => r.finished_at !== null) ?? null;
  const activeRun = reRuns.find((r) => normStatus(r.status) === "RUNNING" || normStatus(r.status) === "IN_PROGRESS") ?? null;

  const reHealth = healthRows
    .filter((r) => isRealEstate(r.job_type))
    .sort((a, b) => new Date(b.last_started_at).getTime() - new Date(a.last_started_at).getTime())[0] ?? null;

  const lastSyncAt =
    lastCompletedRun?.finished_at ??
    lastCompletedRun?.started_at ??
    reHealth?.last_finished_at ??
    reHealth?.last_started_at ??
    null;

  // Counts come from the last completed run when there is one, so the
  // card and the strip always quote the same finished run.
  const countSource = lastCompletedRun ?? latestRun;
  const attempted = countSource?.items_attempted ?? 0;
  const succeeded = countSource?.items_succeeded ?? 0;
  const failed = countSource?.items_failed ?? 0;

  const latestFailed =
    latestRun !== null &&
    (normStatus(latestRun.status) === "FAILED" || normStatus(latestRun.status) === "ERROR");
  const completedFailed =
    lastCompletedRun !== null &&
    (normStatus(lastCompletedRun.status) === "FAILED" || normStatus(lastCompletedRun.status) === "ERROR");
  const healthFailed = reHealth !== null && (reHealth.is_failed || reHealth.high_failure_rate);
  const healthRunning = reHealth !== null && normStatus(reHealth.last_status) === "RUNNING";

  let status: PipelineStatus = "unknown";
  if (activeRun !== null || healthRunning) status = "syncing";
  else if (latestFailed || completedFailed || healthFailed) status = "degraded";
  else if (latestRun !== null || reHealth !== null) status = "operational";

  const statusLabel =
    status === "syncing" ? "Syncing..." : status === "degraded" ? "Degraded" : status === "operational" ? "Operational" : "Unknown";

  return {
    status,
    statusLabel,
    lastSyncAt,
    activeRunStartedAt: activeRun?.started_at ?? null,
    attempted,
    succeeded,
    failed,
    errorSummary: lastCompletedRun?.error_summary ?? latestRun?.error_summary ?? null,
    lastCompletedRun,
    latestRun,
  };
}
