const BASIS_LABELS: Record<string, string> = {
  measured: "Measured in testing",
  design: "Design value",
  simulated: "Simulated",
};

// The "documented" basis ("From project docs") is never shown: it is
// internal provenance, not something a visitor needs on a card. The data
// value stays in config.json; only the chip is suppressed.
export function MetricBasisChip({ basis }: { basis?: string }) {
  if (!basis || basis === "documented") return null;
  const label = BASIS_LABELS[basis];
  if (!label) return null;

  return (
    <span className="inline-flex w-fit rounded-sm border border-border px-2 py-1 text-xs font-mono text-muted-foreground">
      {label}
    </span>
  );
}
