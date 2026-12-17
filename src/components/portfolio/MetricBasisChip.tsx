const BASIS_LABELS: Record<string, string> = {
  measured: "Measured in testing",
  documented: "From project docs",
  design: "Design value",
  simulated: "Simulated",
};

export function MetricBasisChip({ basis }: { basis?: string }) {
  const label = basis ? BASIS_LABELS[basis] : undefined;
  if (!label) return null;

  return (
    <span className="inline-flex w-fit rounded-sm border border-border px-2 py-1 text-xs font-mono text-muted-foreground">
      {label}
    </span>
  );
}
