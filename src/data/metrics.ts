const VALID_BASES = new Set(["measured", "documented", "design", "simulated"]);

interface MetricVisibility {
  basis: string;
  published?: boolean;
  hidden?: boolean;
  needsConfirmation?: boolean;
}

export function isVisibleMetric<T extends MetricVisibility>(metric?: T): metric is T {
  return Boolean(
    metric
      && VALID_BASES.has(metric.basis)
      && metric.published !== false
      && !metric.hidden
      && !metric.needsConfirmation,
  );
}
