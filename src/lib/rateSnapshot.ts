/**
 * rateSnapshot.ts
 * WS4 shared derivation for the /real-estate dashboard.
 *
 * The market cards, the occupancy strip and the snapshot table all
 * derive from the same loaded rows through these helpers, so their
 * counts can never disagree: the latest row per property, the
 * per-market totals, and the default table order (open listings
 * first, then taken listings by last seen rate).
 */
import type { RateRow } from "@/components/solutions/RealEstateDemo";

/** A latest row per property, with its last seen priced rate attached. */
export interface LatestRateRow extends RateRow {
  /** Latest priced rate for the property, or null when it never had one. */
  lastSeenRate: number | null;
  /** When that last seen rate was recorded, or null. */
  lastSeenAt: string | null;
}

/** One latest row per property (latest recorded_at wins). */
export function latestPerProperty(rows: RateRow[]): LatestRateRow[] {
  const propMap = new Map<string, RateRow>();
  const pricedMap = new Map<string, RateRow>();
  for (const r of rows) {
    const existing = propMap.get(r.property_id);
    if (!existing || new Date(r.recorded_at).getTime() > new Date(existing.recorded_at).getTime()) {
      propMap.set(r.property_id, r);
    }
    if (r.nightly_rate !== null) {
      const priced = pricedMap.get(r.property_id);
      if (!priced || new Date(r.recorded_at).getTime() > new Date(priced.recorded_at).getTime()) {
        pricedMap.set(r.property_id, r);
      }
    }
  }
  return Array.from(propMap.values()).map((r) => {
    const priced = pricedMap.get(r.property_id);
    return {
      ...r,
      lastSeenRate: priced?.nightly_rate ?? null,
      lastSeenAt: priced?.recorded_at ?? null,
    };
  });
}

export interface MarketStat {
  market: string;
  /** Properties with a latest row in the loaded set. */
  total: number;
  /** Latest row is unavailable for the chosen dates. */
  taken: number;
  /** Latest row is available for the chosen dates. */
  open: number;
  /** Latest row carries a rate. */
  priced: number;
  /** Mean rate over available priced rows, or null when none. */
  avgRate: number | null;
  /** Mean rate over every latest row with a rate, or null when none. */
  lastSeenAvg: number | null;
  /** Share of the market taken, 0 to 1. */
  takenShare: number;
}

/** Per-market totals from the latest row per property. */
export function perMarketStats(latest: LatestRateRow[]): MarketStat[] {
  const map = new Map<string, {
    total: number; taken: number; open: number; priced: number;
    sum: number; count: number; lastSeenSum: number; lastSeenCount: number;
  }>();
  for (const r of latest) {
    if (!r.market) continue;
    let entry = map.get(r.market);
    if (!entry) {
      entry = { total: 0, taken: 0, open: 0, priced: 0, sum: 0, count: 0, lastSeenSum: 0, lastSeenCount: 0 };
      map.set(r.market, entry);
    }
    entry.total += 1;
    if (r.is_available) entry.open += 1;
    else entry.taken += 1;
    if (r.nightly_rate !== null) {
      entry.priced += 1;
      entry.lastSeenSum += r.nightly_rate;
      entry.lastSeenCount += 1;
      if (r.is_available) {
        entry.sum += r.nightly_rate;
        entry.count += 1;
      }
    }
  }
  return Array.from(map.entries())
    .map(([market, e]) => ({
      market,
      total: e.total,
      taken: e.taken,
      open: e.open,
      priced: e.priced,
      avgRate: e.count > 0 ? e.sum / e.count : null,
      lastSeenAvg: e.lastSeenCount > 0 ? e.lastSeenSum / e.lastSeenCount : null,
      takenShare: e.total > 0 ? e.taken / e.total : 0,
    }))
    .sort((a, b) => b.takenShare - a.takenShare || b.total - a.total);
}

/**
 * Default table order: open listings first (in loaded order), then
 * taken listings by last seen rate, highest first. A taken listing
 * with no priced rate ever seen sorts last.
 */
export function sortSnapshotRows(latest: LatestRateRow[]): LatestRateRow[] {
  return [...latest].sort((a, b) => {
    if (a.is_available !== b.is_available) return a.is_available ? -1 : 1;
    if (!a.is_available && !b.is_available) {
      return (b.lastSeenRate ?? -1) - (a.lastSeenRate ?? -1);
    }
    return 0;
  });
}
