/**
 * RealEstateDemo.tsx
 * Real estate rate volatility widget for /real-estate.
 *
 * Temporal UX: Adapts all labels, descriptions, and visual logic based on
 * whether the active stay date range is in the present, historical past, or
 * the future — so that every visual remains contextually meaningful.
 *
 * Chart Selection: Tracks whether the user manually picked a property.
 * Auto-selection (scoring by data density + recency + volatility) always
 * re-runs when the dataset changes due to a filter change, but respects a
 * manual user selection if that property is still in the filtered dataset.
 */
import React, { useEffect, useMemo } from "react";
import { Link } from "react-router-dom";

import { Badge } from "@/components/ui/badge";
import {
  ComposedChart,
  Area,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceDot,
  LabelList,
  type LabelProps,
} from "recharts";
import { TrendingUp, ArrowRight, ExternalLink, Star, Bed, Clock, Calendar } from "lucide-react";
import { getMarketCountry, getCountryFlag } from "@/lib/marketConfig";
import { latestPerProperty as latestPerPropertyRows, perMarketStats, sortSnapshotRows } from "@/lib/rateSnapshot";

// ── Types ─────────────────────────────────────────────────────────────────────

export interface RateRow {
  id: string;
  property_id: string;
  property_name: string;
  url: string;
  market: string;
  platform: string;
  latitude: number | null;
  longitude: number | null;
  bedrooms: number | null;
  avg_rating: number | null;
  review_count: number | null;
  stay_date: string;
  nightly_rate: number | null;
  is_available: boolean;
  currency: string;
  recorded_at: string;
  trailing_avg_rate: number | null;
  pct_above_trailing_avg: number | null;
}

type TemporalContext = "present" | "historical" | "future";

// ── Helpers ───────────────────────────────────────────────────────────────────

/** Classify the active date range as present, historical, or future. */
function getTemporalContext(startDate?: string | null, endDate?: string | null): TemporalContext {
  if (!startDate && !endDate) return "present";
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const end   = endDate   ? new Date(endDate)   : null;
  const start = startDate ? new Date(startDate) : null;
  if (end && end < today) return "historical";
  if (start && start > today) return "future";
  return "present";
}

/** Format a date range label, e.g. "Jun 1 – Jul 31" */
function formatDateRange(startDate?: string | null, endDate?: string | null): string {
  const fmt = (d: string) => new Date(d).toLocaleDateString(undefined, { month: "short", day: "numeric" });
  if (startDate && endDate) return `${fmt(startDate)} – ${fmt(endDate)}`;
  if (startDate) return `from ${fmt(startDate)}`;
  if (endDate)   return `through ${fmt(endDate)}`;
  return "";
}

/** Hand-rolled "X ago" without date-fns */
function timeAgo(dateStr: string): string {
  const ms = Date.now() - new Date(dateStr).getTime();
  const minutes = Math.floor(ms / 60000);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

/** Tiny inline SVG sparkline from a list of prices */
function Sparkline({ prices }: { prices: number[] }) {
  if (prices.length < 2) return null;
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const range = max - min || 1;
  const W = 60, H = 20;
  const pts = prices.map((p, i) => {
    const x = (i / (prices.length - 1)) * W;
    const y = H - ((p - min) / range) * H;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(" ");

  return (
    <svg width={W} height={H} className="inline-block align-middle opacity-70" aria-hidden>
      <polyline points={pts} fill="none" stroke="var(--color-primary)" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}

// ── Props ─────────────────────────────────────────────────────────────────────

export interface RealEstateDemoProps {
  data: RateRow[];
  loading: boolean;
  startDate?: string | null;
  endDate?: string | null;
  // FE-09: the chart pick lives on the page, so the chat widget can send
  // it with the question. The demo notifies the page of every change
  // (auto-select on data change, or a manual pick). Both are optional:
  // without them the demo keeps its own pick and reports nothing.
  selectedPropertyId?: string | null;
  onSelectProperty?: (id: string | null) => void;
  // FE-08: the last completed scrape run, for the live cadence line.
  // Null means no run is known yet, so no cadence claim is shown.
  lastRunAt?: string | null;
  // FE-35 fix round 1: the KPI tracked total and the named gone
  // listings, so the strip states the same total as the KPI card.
  // Null means the backend has not returned them yet, and the strip
  // falls back to the counts from the loaded rows.
  totalTracked?: number | null;
  goneListings?: { id: string; name: string; market: string }[] | null;
  // FE-37 fix round 1: the backend last seen average per market, from
  // the get_market_averages RPC, used when the loaded rows yield none.
  marketLastSeen?: Record<string, number>;
}

// ── Component ─────────────────────────────────────────────────────────────────

export default function RealEstateDemo({ data, loading, startDate, endDate, selectedPropertyId = null, onSelectProperty, lastRunAt = null, totalTracked = null, goneListings = null, marketLastSeen = {} }: RealEstateDemoProps) {
  // FE-09: the pick is owned by the page. selectProperty reports a change
  // up; the page passes the new value back down as the prop.
  const selectProperty = (id: string | null) => {
    onSelectProperty?.(id);
  };

  // Temporal context derived from active date filters
  const temporalContext: TemporalContext = useMemo(
    () => getTemporalContext(startDate, endDate),
    [startDate, endDate]
  );
  const dateRangeLabel = formatDateRange(startDate, endDate);

  // ── Derived state ──────────────────────────────────────────────────────────

  const uniqueProperties = useMemo(() => Array.from(
    new Map(data.map((r) => [r.property_id, {
      id: r.property_id,
      name: r.property_name,
      market: r.market,
      platform: r.platform,
      bedrooms: r.bedrooms,
    }])).values()
  ), [data]);

  // WS4: the latest row per property, the per-market totals and the
  // default table order all come from the shared rateSnapshot helper,
  // so the table, the market cards and the occupancy strip on the page
  // always quote the same counts. latestPerProperty also carries each
  // property's last seen priced rate, used for taken rows.
  const latestPerProperty = useMemo(() => latestPerPropertyRows(data), [data]);

  // WS4: open listings first, then taken listings by last seen rate,
  // highest first. The default view is a priced market, not a table
  // full of taken rows.
  const sortedLatest = useMemo(() => sortSnapshotRows(latestPerProperty), [latestPerProperty]);

  // WS4: table rows grouped by market, in the order markets first
  // appear in the sorted snapshot.
  const groupedLatest = useMemo(() => {
    const groups: [string, typeof sortedLatest][] = [];
    const byMarket = new Map<string, typeof sortedLatest>();
    for (const r of sortedLatest) {
      const list = byMarket.get(r.market);
      if (list) {
        list.push(r);
      } else {
        const next = [r];
        byMarket.set(r.market, next);
        groups.push([r.market, next]);
      }
    }
    return groups;
  }, [sortedLatest]);

  // WS4: the repeated source and stay date columns live in the table
  // header instead of on every row.
  const tableSources = useMemo(
    () => [...new Set(latestPerProperty.map((r) => r.platform).filter(Boolean))].sort(),
    [latestPerProperty],
  );
  const tableStayLabel = dateRangeLabel || "latest 2-night window";

  // ── Chart property selection ───────────────────────────────────────────────

  // Single-property lock: when exactly 1 property is in the filtered dataset,
  // always lock to it — skip scoring and manual-pick logic entirely.
  const isSinglePropertyLocked = uniqueProperties.length === 1;

  // FE-09 fix: the pick is owned by the page, and a pick that is still
  // in the filtered dataset always sticks. Auto-selection only fills
  // an empty selection or one that dropped out of the dataset, so a
  // map, table or dropdown pick can never be overwritten by a
  // re-score when the rows reload. The old ref-based guard could lose
  // a manual pick on a data reload; this rule is stated on the
  // current selection itself, so it holds on every re-run.
  useEffect(() => {
    if (uniqueProperties.length === 0) {
      selectProperty(null);
      return;
    }

    // Single-property lock takes full precedence
    if (isSinglePropertyLocked) {
      selectProperty(uniqueProperties[0].id);
      return;
    }

    const availableIds = new Set(uniqueProperties.map((p) => p.id));

    // A current pick that is still in the dataset stays, whether the
    // user picked it or auto-selection did.
    if (selectedPropertyId && availableIds.has(selectedPropertyId)) {
      return;
    }

    // No pick, or the pick dropped out of the dataset: re-score.
    const propStats = new Map<string, { count: number; maxVol: number; isRecent: boolean }>();
    const now = Date.now();
    const twoDaysAgo = now - 48 * 3600 * 1000;

    for (const r of data) {
      if (!availableIds.has(r.property_id) || r.nightly_rate === null) continue;
      const stats = propStats.get(r.property_id) || { count: 0, maxVol: 0, isRecent: false };
      stats.count += 1;
      const vol = Math.abs(r.pct_above_trailing_avg ?? 0);
      if (vol > stats.maxVol) stats.maxVol = vol;
      if (new Date(r.recorded_at).getTime() >= twoDaysAgo) stats.isRecent = true;
      propStats.set(r.property_id, stats);
    }

    const pool = Array.from(propStats.entries());

    if (pool.length > 0) {
      pool.sort((a, b) => {
        if (a[1].isRecent !== b[1].isRecent) return a[1].isRecent ? -1 : 1;
        const aRich = a[1].count >= 4 ? 1 : 0;
        const bRich = b[1].count >= 4 ? 1 : 0;
        if (aRich !== bRich) return bRich - aRich;
        if (b[1].maxVol !== a[1].maxVol) return b[1].maxVol - a[1].maxVol;
        return b[1].count - a[1].count;
      });
      selectProperty(pool[0][0]);
    } else {
      selectProperty(uniqueProperties[0].id);
    }
    // Re-run when the rows change or the pick changes, so a pick that
    // drops out is replaced and a manual pick is never overwritten.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, selectedPropertyId]);

  // Handle user manually picking a property from the dropdown
  const handleUserSelectProperty = (id: string) => {
    selectProperty(id);
  };

  // ── Volatility alerts ──────────────────────────────────────────────────────
  const spikes = useMemo(() => {
    const allSignificant = data.filter((r) => r.pct_above_trailing_avg !== null && Math.abs(r.pct_above_trailing_avg) >= 25);

    const surgesAll = allSignificant.filter(r => r.pct_above_trailing_avg! > 0);
    const dropsAll  = allSignificant.filter(r => r.pct_above_trailing_avg! < 0);

    const allSurges = Array.from(new Map(surgesAll.sort((a, b) => (b.pct_above_trailing_avg ?? 0) - (a.pct_above_trailing_avg ?? 0)).map(r => [r.property_id, r])).values());
    const allDrops  = Array.from(new Map(dropsAll.sort((a, b)  => (a.pct_above_trailing_avg ?? 0) - (b.pct_above_trailing_avg ?? 0)).map(r => [r.property_id, r])).values());

    const finalSpikes: typeof allSurges = [];
    let sIdx = 0, dIdx = 0;
    while (sIdx < 2 && sIdx < allSurges.length) finalSpikes.push(allSurges[sIdx++]);
    while (dIdx < 2 && dIdx < allDrops.length)  finalSpikes.push(allDrops[dIdx++]);
    while (finalSpikes.length < 4 && sIdx < allSurges.length) finalSpikes.push(allSurges[sIdx++]);
    while (finalSpikes.length < 4 && dIdx < allDrops.length)  finalSpikes.push(allDrops[dIdx++]);
    return finalSpikes;
  }, [data]);

  // ── Chart data with intelligent adaptive aggregation ───────────────────────
  const chartData = useMemo(() => {
    const rawFiltered = data
      .filter((r) => r.property_id === selectedPropertyId && r.nightly_rate !== null)
      .sort((a, b) => new Date(a.recorded_at).getTime() - new Date(b.recorded_at).getTime());

    if (rawFiltered.length === 0) return [];

    // Scenario A: Ultra-Short range (<= 6 readings) -> Keep raw timestamps
    if (rawFiltered.length <= 6) {
      return rawFiltered.map((r) => {
        const d = new Date(r.recorded_at);
        return {
          ...r,
          dateShort: d.toLocaleDateString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }),
          dateOnly:  d.toLocaleDateString(undefined, { month: "short", day: "numeric" }),
          timeOnly:  d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" }),
          isAggregated: false,
          samplesCount: 1,
        };
      });
    }

    // Scenario B & C: Daily average aggregation to eliminate multiple intraday overlapping dots
    const dayMap = new Map<string, {
      rates: number[];
      trailinAvgs: number[];
      latestRow: RateRow;
      dateObj: Date;
    }>();

    for (const r of rawFiltered) {
      const d = new Date(r.recorded_at);
      const dayKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      const existing = dayMap.get(dayKey);
      if (!existing) {
        dayMap.set(dayKey, {
          rates: [r.nightly_rate!],
          trailinAvgs: r.trailing_avg_rate !== null ? [r.trailing_avg_rate] : [],
          latestRow: r,
          dateObj: d,
        });
      } else {
        existing.rates.push(r.nightly_rate!);
        if (r.trailing_avg_rate !== null) existing.trailinAvgs.push(r.trailing_avg_rate);
        existing.latestRow = r;
      }
    }

    return Array.from(dayMap.values()).map(({ rates, trailinAvgs, latestRow, dateObj }) => {
      const avgRate = Math.round(rates.reduce((a, b) => a + b, 0) / rates.length);
      const avgTrailing = trailinAvgs.length > 0
        ? Math.round(trailinAvgs.reduce((a, b) => a + b, 0) / trailinAvgs.length)
        : latestRow.trailing_avg_rate;

      return {
        ...latestRow,
        nightly_rate: avgRate,
        trailing_avg_rate: avgTrailing,
        dateShort: dateObj.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" }),
        dateOnly:  dateObj.toLocaleDateString(undefined, { month: "short", day: "numeric" }),
        timeOnly:  "",
        isAggregated: rates.length > 1,
        samplesCount: rates.length,
      };
    });
  }, [data, selectedPropertyId]);

  // WS4: the single annotation on the chart marks the biggest move in
  // the plotted series, the largest absolute deviation from the 7 day
  // trailing average. No point is annotated when no row carries a
  // deviation.
  const biggestMove = useMemo(() => {
    let best: (typeof chartData)[number] | null = null;
    for (const p of chartData) {
      const v = p.pct_above_trailing_avg;
      if (v === null || v === undefined) continue;
      if (!best || Math.abs(v) > Math.abs(best.pct_above_trailing_avg ?? 0)) best = p;
    }
    return best;
  }, [chartData]);

  // WS4: an end label renders only on the last plotted point, so the
  // chart ends with its latest value instead of a trailing legend.
  const endLabel = (color: string) => (props: LabelProps) => {
    if (props.index !== chartData.length - 1 || props.x === undefined || props.y === undefined || props.value === undefined) return null;
    return (
      <text x={Number(props.x) + 6} y={Number(props.y) + 3} fontSize={10} fontWeight={600} style={{ fill: color }}>
        ${Number(props.value).toFixed(0)}
      </text>
    );
  };

  // ── Health indicator — only meaningful in present mode ─────────────────────
  const reportingIn24h = useMemo(() => new Set(
    data.filter(r => (Date.now() - new Date(r.recorded_at).getTime()) < 24 * 3600 * 1000)
        .map(r => r.property_id)
  ).size, [data]);
  // FE-35 fix round 1: the strip total is the KPI tracked total, not the
  // count of properties in the loaded rows, so it reads the same as the
  // KPI card. When the backend names the gone listings, the reported
  // count comes from the same source, so numerator, denominator and
  // names always agree. Without them, fall back to the row counts.
  const stripTotal = totalTracked ?? uniqueProperties.length;
  const stripReported = goneListings !== null && goneListings !== undefined
    ? stripTotal - goneListings.length
    : reportingIn24h;

  // WS4: per-market totals from the same latest rows the table uses,
  // through the shared helper. A market with no priced latest row
  // still shows a rate from the backend last seen average, never a
  // bare "Fully Booked" with no price.
  const marketSummary = useMemo(() => {
    return perMarketStats(latestPerProperty).map((m) => ({
      market: m.market,
      avg: m.avgRate,
      lastSeenAvg: m.lastSeenAvg ?? (marketLastSeen?.[m.market] ?? null),
      count: m.open,
      total: m.total,
    })).sort((a, b) => {
      if (a.avg !== null && b.avg !== null) return b.avg - a.avg;
      if (a.avg !== null) return -1;
      if (b.avg !== null) return 1;
      return a.market.localeCompare(b.market);
    });
  }, [latestPerProperty, marketLastSeen]);

  // ── Market averages grouped by country for N-market scaling ──────────────────
  const marketsByCountry = useMemo(() => {
    const groups: Record<string, typeof marketSummary> = {};
    for (const m of marketSummary) {
      const country = getMarketCountry(m.market);
      if (!groups[country]) groups[country] = [];
      groups[country].push(m);
    }
    return groups;
  }, [marketSummary]);

  const formatRate = (r: RateRow) =>
    `${r.currency === "USD" ? "$" : r.currency}${r.nightly_rate?.toFixed(0) ?? "N/A"}/night`;

  // ── Temporal copy helpers ──────────────────────────────────────────────────
  const alertsTitle = temporalContext === "historical" ? "Historical Rate Anomalies"
    : temporalContext === "future" ? "Projected Rate Anomalies"
    : "Rate Volatility Alerts";

  const alertsSubtitle = temporalContext === "historical"
    ? `Rates that deviated ≥ 25% from their 7-day avg during ${dateRangeLabel}`
    : temporalContext === "future"
    ? `Forward-booked rates deviating ≥ 25% from their 7-day avg for ${dateRangeLabel}`
    : "(≥ 25% deviation from 7-day avg)";

  const alertsDescription = temporalContext === "historical"
    ? "These anomalies represent actual recorded pricing events from the selected historical window."
    : temporalContext === "future"
    ? "These represent pre-priced future listings where rate deviations vs the historical average were already detectable at scrape time."
    : "Alerts trigger when a property's current rate deviates ≥ 25% from its 7-day average. This signals a pricing surge or correction worth investigating.";

  const chartTitle = temporalContext === "historical" ? "Historical Rate History"
    : temporalContext === "future" ? "Rate Projections"
    : "Nightly Rate History";

  // DAT-05: the label names the window exactly, the average over the prior
  // 7 calendar days, matching the backend definition.
  const trailingAvgLabel = temporalContext === "future"
    ? "Avg at time of first booking"
    : "Trailing average, prior 7 days";

  const chartEmptyMessage = temporalContext === "future"
    ? "No pricing data found for this future date range. Data will appear once the scraper captures rates for these dates."
    : temporalContext === "historical"
    ? "No rate history found for this property in the selected historical window."
    : "Select a property to view rate history";

  const marketAvgSubtitle = temporalContext === "historical"
    ? `Mean nightly rate across priced listings for ${dateRangeLabel}.`
    : temporalContext === "future"
    ? `Mean projected rate across pre-priced listings for ${dateRangeLabel}.`
    : "Current mean nightly rate across priced listings in each region. A market with no available listing shows its last seen rate.";

  const snapshotDescription = temporalContext === "historical"
    ? `Historical pricing snapshot for stay dates ${dateRangeLabel}. Rates reflect actual prices recorded at the time.`
    : temporalContext === "future"
    ? `Forward pricing snapshot for stay dates ${dateRangeLabel}. Rates reflect prices quoted at the time of scraping.`
    : "Latest recorded prices and availability compared to a property's 7-day trailing average benchmark. Rates and availability reflect a live 2-night check-in window starting each day" + (lastRunAt ? `; last sync ${timeAgo(lastRunAt)}` : "") + ". This does not represent full-calendar occupancy.";

  // ── Taken treatment (WS4) ───────────────────────────────────────────────
  // A listing whose latest row is unavailable for the chosen dates is
  // "Taken for these dates", never "Booked": the data cannot tell a
  // booking apart from a host block. The amber pill carries the status
  // and the last seen price sits underneath it, in the table, the
  // mobile cards, the map tooltip and the detail page alike.
  const takenPill = (
    <span className="jd-status-taken">Taken for these dates</span>
  );
  const lastSeenLine = (row: { lastSeenRate: number | null; lastSeenAt: string | null; currency: string }) =>
    row.lastSeenRate !== null ? (
      <span className="text-muted-foreground/80 text-[10px]">
        Last seen {row.currency === "USD" ? "$" : row.currency}{row.lastSeenRate.toFixed(0)}/night
        {row.lastSeenAt ? ` · ${new Date(row.lastSeenAt).toLocaleDateString(undefined, { month: "short", day: "numeric" })}` : ""}
      </span>
    ) : (
      <span className="text-muted-foreground/80 text-[10px]">No priced rate seen yet</span>
    );

  // ── Loading / empty states ─────────────────────────────────────────────────

  if (loading) {
    return (
      <div className="flex w-full flex-col gap-6 bg-card p-6 text-sm animate-pulse min-h-[400px]">
        <div className="flex flex-col gap-3">
          <div className="flex justify-between">
            <div className="h-5 w-36 rounded bg-muted/60" />
            <div className="h-6 w-24 rounded bg-muted/60" />
          </div>
          <div className="h-52 w-full rounded-[20px] bg-muted/40" />
        </div>
        <div className="h-32 w-full rounded-[20px] bg-muted/40" />
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="flex w-full flex-col items-center justify-center bg-card p-8 text-center min-h-[300px]">
        <span className="text-3xl opacity-40 mb-3">
          {temporalContext === "future" ? "📅" : temporalContext === "historical" ? "🗂️" : "🏠"}
        </span>
        <p className="text-sm font-medium text-foreground">
          {temporalContext === "future"
            ? "No pricing data for this future window yet."
            : temporalContext === "historical"
            ? "No historical data found for this date range."
            : "No rate data yet."}
        </p>
        <p className="text-xs text-muted-foreground mt-1">
          {temporalContext === "future"
            ? "Data will appear once the scraper captures rates for these stay dates."
            : temporalContext === "historical"
            ? "Try widening the date range or adjusting other filters."
            : "Waiting for the first scraper run to complete."}
        </p>
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col gap-8 bg-card p-4 sm:p-6 text-sm">

      {/* ── Temporal context badge (non-present) OR Health Indicator (present) ── */}
      <div className="flex items-center justify-between">
        {temporalContext === "present" ? (
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <span className={`inline-block w-2 h-2 rounded-none ${stripReported === stripTotal ? "bg-green-500" : "bg-amber-400"}`} />
              <span className="text-xs text-muted-foreground">
                {/* FE-35 fix round 1: the strip states its basis and
                    names the listings that did not report as the gone
                    listings, so the total reads the same as the KPI
                    card. The names come from the backend gone list. */}
                {stripReported} of {stripTotal} properties reported in the last 24h
                {stripTotal > stripReported && (
                  <> · {stripTotal - stripReported} gone {stripTotal - stripReported === 1 ? "listing has" : "listings have"} not reported</>
                )}
              </span>
            </div>
            {goneListings !== null && goneListings !== undefined && goneListings.length > 0 && (
              <span className="text-xs text-muted-foreground">
                Not reported: {goneListings.map((g) => `${g.name} (${g.market})`).join(", ")}
              </span>
            )}
          </div>
        ) : (
          <div className="flex items-center gap-2">
            {temporalContext === "historical"
              ? <Clock className="size-3 text-muted-foreground" />
              : <Calendar className="size-3 text-blue-400" />}
            <span className={`text-xs font-medium ${temporalContext === "future" ? "text-blue-400" : "text-muted-foreground"}`}>
              {temporalContext === "historical"
                ? `Viewing historical stay dates${dateRangeLabel ? ` (${dateRangeLabel})` : ""}`
                : `Showing projected availability for future dates${dateRangeLabel ? ` (${dateRangeLabel})` : ""}`}
            </span>
          </div>
        )}
      </div>

      {/* ── Volatility Alert Panel ── */}
      {spikes.length > 0 && (
        <div className="flex flex-col gap-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
            <div className="flex items-center gap-2">
              <TrendingUp className="size-4 text-amber-500 shrink-0" />
              <h4 className="font-semibold text-foreground text-sm sm:text-base">{alertsTitle}</h4>
            </div>
            <span className="text-muted-foreground font-normal text-[11px] sm:text-xs">{alertsSubtitle}</span>
          </div>
          <p className="text-[10px] text-muted-foreground -mt-1">{alertsDescription}</p>
          <div className="flex flex-col gap-2">
            {spikes.map((spike) => {
              const isDrop = spike.pct_above_trailing_avg !== null && spike.pct_above_trailing_avg < 0;
              const borderColor      = isDrop ? "border-emerald-500/30" : "border-amber-500/30";
              const leftBorderColor  = isDrop ? "border-l-emerald-500" : "border-l-amber-500";
              const bgColor          = isDrop ? "bg-emerald-500/5"     : "bg-amber-500/5";
              const textColor        = isDrop ? "text-emerald-500"     : "text-amber-400";
              const badgeBorderColor = isDrop ? "border-emerald-500/40": "border-amber-500/40";
              const directionIcon    = isDrop ? "▼" : "▲";
              const directionTag     = isDrop ? "DROP" : "SURGE";

              return (
                <div
                  key={spike.property_id}
                  onClick={() => handleUserSelectProperty(spike.property_id)}
                  className={`flex items-start justify-between gap-3 jd-cool-card border ${borderColor} ${bgColor} p-3 border-l-2 ${leftBorderColor} cursor-pointer hover:bg-muted/20 transition-colors`}
                >
                  <div className="flex flex-col gap-0.5 min-w-0 flex-1">
                    <span className="font-medium text-foreground text-sm flex items-center gap-1.5 min-w-0">
                      {/* FE-23: the name wraps to two lines at word
                          boundaries instead of cutting mid-word. */}
                      <span className="line-clamp-2 leading-snug min-w-0" title={spike.property_name}>{spike.property_name}</span>
                      {spike.url && (
                        <a href={spike.url} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} className="text-muted-foreground hover:text-primary transition-colors shrink-0" title="View listing">
                          <ExternalLink className="size-3" />
                        </a>
                      )}
                    </span>
                    <span className="text-[11px] sm:text-xs text-muted-foreground truncate">
                      {spike.market} · {spike.platform}
                      <span className="mx-1 opacity-40">·</span>
                      Stay: {new Date(spike.stay_date).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}
                    </span>
                  </div>
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <span className={`font-bold ${textColor} text-sm`}>
                      {spike.currency === "USD" ? "$" : spike.currency}{spike.nightly_rate?.toFixed(0) ?? "N/A"}
                      <span className="text-[10px] font-normal text-muted-foreground ml-0.5">/nt</span>
                    </span>
                    <Badge variant="outline" className={`text-[9px] px-1.5 py-0.5 ${badgeBorderColor} ${textColor} font-mono shrink-0 font-medium flex items-center gap-1`}>
                      <span>{directionIcon}</span>
                      <span>{spike.pct_above_trailing_avg && spike.pct_above_trailing_avg > 0 ? "+" : ""}{spike.pct_above_trailing_avg?.toFixed(1)}% vs avg</span>
                      <span className="font-sans font-bold text-[8px] uppercase tracking-wider px-1 py-0.2 rounded bg-current/10 ml-0.5">{directionTag}</span>
                    </Badge>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ── Rate History Chart ── */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <h4 className="font-semibold text-foreground text-sm sm:text-base">{chartTitle}</h4>
          </div>
          {uniqueProperties.length > 0 && (
            isSinglePropertyLocked ? (
              <span className="text-xs font-medium text-foreground truncate max-w-full sm:max-w-[240px]" title={uniqueProperties[0].name}>
                {uniqueProperties[0].name}
              </span>
            ) : (
              <select
                className="w-full sm:w-auto rounded-full border border-border bg-background px-2.5 py-1 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary max-w-full sm:max-w-[260px] truncate"
                value={selectedPropertyId ?? ""}
                onChange={(e) => handleUserSelectProperty(e.target.value)}
              >
                {uniqueProperties.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            )
          )}
        </div>

        {/* WS4: suggested Pulse questions beside the chart. A tap opens
            Pulse with the question already asked. */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] text-muted-foreground font-medium">Ask Pulse:</span>
          {["Which market is filling fastest?", "Where should I raise a rate?"].map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent("open-pulse", { detail: { question: q } }))}
              className="jd-pill-filter"
            >
              {q}
            </button>
          ))}
        </div>

        {chartData.length > 0 ? (
          <div className="relative w-full border border-border/50 jd-cool-card bg-card/50 overflow-hidden">
            <div className="w-full overflow-x-auto assistant-scrollbar">
              <div className="h-48 min-w-[480px] sm:min-w-[540px] w-full p-4 pr-6">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={chartData} margin={{ top: 8, right: 36, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} opacity={0.5} />
                    <XAxis
                      dataKey="dateOnly"
                      interval="preserveStartEnd"
                      tick={{ fontSize: 10, fill: "var(--color-muted-foreground)" }}
                      tickLine={false}
                      axisLine={false}
                      dy={6}
                    />
                    <YAxis
                      domain={["auto", "auto"]}
                      tick={{ fontSize: 10, fill: "var(--color-muted-foreground)" }}
                      tickFormatter={(v) => `$${v}`}
                      tickLine={false}
                      axisLine={false}
                      dx={-5}
                    />
                    <Tooltip
                      contentStyle={{ backgroundColor: "var(--color-card)", borderColor: "var(--color-border)", borderRadius: "6px", maxWidth: "260px", padding: "8px 12px" }}
                      itemStyle={{ fontSize: "11px" }}
                      formatter={(value, name, item) => {
                        if (value == null) return ["N/A", name === "nightly_rate" ? "Nightly Rate" : trailingAvgLabel];
                        const formatted = `$${Number(value).toFixed(0)}/night`;
                        const labelName = name === "nightly_rate"
                          ? (item?.payload?.isAggregated && item?.payload?.samplesCount > 1 ? `Daily Avg (${item.payload.samplesCount} checks)` : "Nightly Rate")
                          : trailingAvgLabel;
                        return [formatted, labelName];
                      }}
                      labelFormatter={(label, payload) => {
                        if (payload && payload.length && payload[0].payload) {
                          return payload[0].payload.dateShort;
                        }
                        return label;
                      }}
                      labelStyle={{ color: "var(--color-foreground)", fontWeight: 600, fontSize: "11px", marginBottom: "4px" }}
                    />
                    <Legend
                      iconType="line"
                      wrapperStyle={{ fontSize: "10px", color: "var(--color-muted-foreground)" }}
                      formatter={(value) => value === "nightly_rate" ? "Nightly Rate" : trailingAvgLabel}
                    />
                    <Area
                      type="monotone"
                      dataKey="nightly_rate"
                      stroke="#0b84c6"
                      strokeWidth={2}
                      fill="#0b84c6"
                      fillOpacity={0.18}
                      dot={chartData.length <= 8 ? { r: 3, fill: "var(--color-card)", strokeWidth: 2, stroke: "#0b84c6" } : false}
                      activeDot={{ r: 5, fill: "#0b84c6" }}
                    >
                      <LabelList dataKey="nightly_rate" content={endLabel("#0b84c6")} />
                    </Area>
                    <Line
                      type="monotone"
                      dataKey="trailing_avg_rate"
                      stroke="var(--color-muted-foreground)"
                      strokeWidth={1.5}
                      strokeDasharray="4 4"
                      dot={false}
                    >
                      <LabelList dataKey="trailing_avg_rate" content={endLabel("var(--color-muted-foreground)")} />
                    </Line>
                    {biggestMove && biggestMove.nightly_rate !== null && biggestMove.pct_above_trailing_avg !== null && (
                      <ReferenceDot
                        x={biggestMove.dateOnly}
                        y={biggestMove.nightly_rate}
                        r={5}
                        fill="#0b84c6"
                        stroke="#ffffff"
                        strokeWidth={1.5}
                        label={{
                          value: `Biggest move ${biggestMove.pct_above_trailing_avg > 0 ? "+" : ""}${biggestMove.pct_above_trailing_avg.toFixed(1)}% vs 7d avg`,
                          position: "top",
                          fontSize: 10,
                          fill: "#0b84c6",
                          fontWeight: 600,
                        }}
                      />
                    )}
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        ) : (
          <div className="h-48 w-full border border-border/50 jd-cool-card bg-card/50 p-4 flex items-center justify-center">
            <p className="text-xs text-muted-foreground text-center max-w-xs">{chartEmptyMessage}</p>
          </div>
        )}
      </div>

      {/* ── Per-Market Summary (Country Clusters) ── */}
      {marketSummary.length > 0 && (
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-0.5">
            <h4 className="font-semibold text-foreground text-xs uppercase tracking-wider text-muted-foreground">Market Averages</h4>
            <span className="text-[10px] text-muted-foreground">{marketAvgSubtitle}</span>
          </div>
          <div className="space-y-3">
            {Object.entries(marketsByCountry).map(([country, markets]) => (
              <div key={country} className="flex flex-col gap-1.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground/90">
                  <span>{getCountryFlag(country)}</span>
                  <span>{country}</span>
                  <span className="text-[10px] text-muted-foreground font-mono font-normal">
                    ({markets.length} {markets.length === 1 ? "market" : "markets"})
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
                  {markets.map((m) => (
                    <div key={m.market} className="p-2.5 jd-cool-card border border-border/60 bg-card/40 flex flex-col gap-0.5 hover:border-border transition-colors">
                      <span className="text-xs text-muted-foreground truncate capitalize">{m.market}</span>
                      <span className="text-sm font-bold text-foreground">
                        {/* FE-37: every market card shows a rate. A
                            market with no available listing shows its
                            last seen rate, never bold "Fully Booked"
                            with no price. */}
                        {m.avg !== null ? (
                          <>${m.avg.toFixed(0)}<span className="text-[10px] font-normal text-muted-foreground">/nt</span></>
                        ) : m.lastSeenAvg !== null ? (
                          <>${m.lastSeenAvg.toFixed(0)}<span className="text-[10px] font-normal text-muted-foreground">/nt · last seen</span></>
                        ) : (
                          <span className="text-xs font-semibold text-muted-foreground">No rate data</span>
                        )}
                      </span>
                      <span className="text-[10px] text-muted-foreground/80 font-mono">
                        {m.count > 0 
                          ? `${m.count} of ${m.total} available`
                          : `0 of ${m.total} available`}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Property Rate Snapshot Table & Mobile Card View ── */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-1">
          <div className="flex items-center justify-between">
            <h4 className="font-semibold text-foreground text-sm sm:text-base">Property Rate Snapshot</h4>
            <span className="text-[10px] text-muted-foreground hidden sm:flex md:hidden items-center gap-1">
              Swipe <ArrowRight className="size-3" />
            </span>
          </div>
          <p className="text-[10px] text-muted-foreground">{snapshotDescription}</p>
          {/* WS4: the taken footnote sits once above the table, and the
              source and stay date that used to repeat on every row sit
              here in the header instead. */}
          <p className="text-[10px] text-muted-foreground">Taken means booked or blocked by the host. The data cannot tell which.</p>
          <p className="text-[10px] text-muted-foreground">
            {tableSources.length > 0 ? `Sources: ${tableSources.join(", ")}` : "Sources: not known yet"}
            <span className="mx-1 opacity-40">·</span>
            Stay dates: {tableStayLabel}
          </p>
        </div>

        {latestPerProperty.length > 0 ? (
          <>
            {/* Mobile Card List (block md:hidden) */}
            <div className="block md:hidden space-y-2.5">
              {sortedLatest.map((row) => {
                const pct = row.pct_above_trailing_avg;
                const isSurge = pct !== null && pct >= 25;
                const isDrop = pct !== null && pct <= -25;
                const pctColor =
                  pct === null        ? "text-muted-foreground"
                  : isSurge           ? "text-amber-400 font-semibold"
                  : pct > 0           ? "text-amber-400/80 font-medium"
                  : isDrop            ? "text-emerald-500 font-semibold"
                  : "text-emerald-500/80 font-medium";

                const hoursSince = (Date.now() - new Date(row.recorded_at).getTime()) / (1000 * 60 * 60);
                const isStale = temporalContext === "present" && hoursSince > 24;
                const isPriced = row.nightly_rate !== null;

                const recentPriced = data
                  .filter(r => r.property_id === row.property_id && r.nightly_rate !== null)
                  .sort((a, b) => new Date(b.recorded_at).getTime() - new Date(a.recorded_at).getTime())
                  .slice(0, 5)
                  .reverse();

                const isSelected = row.property_id === selectedPropertyId;

                return (
                  <div
                    key={row.property_id}
                    onClick={() => handleUserSelectProperty(row.property_id)}
                    className={`p-3 jd-cool-card border transition-all cursor-pointer ${
                      isSelected
                        ? "border-primary/80 bg-primary/5 shadow-sm"
                        : "border-border bg-card/60 hover:bg-card"
                    } ${isStale ? "opacity-70" : ""}`}
                  >
                    {/* Top Line: Name + Rate + Avail */}
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <div className="flex items-center gap-1.5 min-w-0 flex-1">
                        {/* FE-23: the name wraps to two lines at word
                            boundaries instead of cutting mid-word. */}
                        <span className="font-semibold text-foreground text-sm line-clamp-2 leading-snug min-w-0" title={row.property_name}>
                          {row.property_name}
                        </span>
                        {/* FE-12: link to the property detail page. */}
                        <Link
                          to={`/real-estate/${row.property_id}`}
                          onClick={(e) => e.stopPropagation()}
                          className="text-muted-foreground hover:text-primary transition-colors shrink-0"
                          title="View property details"
                          aria-label={`View details for ${row.property_name}`}
                        >
                          <ArrowRight className="size-3" />
                        </Link>
                        {row.url && (
                          <a
                            href={row.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="text-muted-foreground hover:text-primary transition-colors shrink-0"
                            title="View listing"
                          >
                            <ExternalLink className="size-3" />
                          </a>
                        )}
                      </div>
                      {/* WS4: a taken listing shows the amber pill with
                          its last seen price underneath, never a bare
                          "Unavailable" and never a NO pill. */}
                      <div className="flex flex-col items-end gap-1 shrink-0">
                        {isPriced ? (
                          <span className="font-bold text-foreground text-sm">{formatRate(row)}</span>
                        ) : (
                          <>
                            {takenPill}
                            {lastSeenLine(row)}
                          </>
                        )}
                      </div>
                    </div>

                    {/* Meta Line: Market · Platform · Beds · Rating */}
                    <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground mb-1.5">
                      <div className="flex items-center gap-2 truncate">
                        <span>{row.market || "—"}</span>
                        <span className="opacity-40">·</span>
                        <span className="capitalize">{row.platform || "—"}</span>
                        {row.bedrooms != null && (
                          <>
                            <span className="opacity-40">·</span>
                            <span className="flex items-center gap-0.5"><Bed className="size-3 opacity-70" />{row.bedrooms} BR</span>
                          </>
                        )}
                        {row.avg_rating != null && (
                          <>
                            <span className="opacity-40">·</span>
                            <span className="flex items-center gap-0.5 text-amber-400 font-medium">
                              <Star className="size-3 fill-amber-400/20" />{row.avg_rating.toFixed(1)}
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Bottom Line: vs 7D Avg + Stay Date + Last Checked / Sparkline */}
                    <div className="flex items-center justify-between text-[11px] pt-1.5 border-t border-border/40 text-muted-foreground">
                      <div className="flex items-center gap-2">
                        <span>Stay: {new Date(row.stay_date).toLocaleDateString(undefined, { month: "short", day: "numeric" })}</span>
                        {pct !== null && (
                          <span className={`font-mono text-[11px] inline-flex items-center gap-1 ${pctColor}`}>
                            <span>{pct > 0 ? "▲ +" : (pct < 0 ? "▼ " : "")}{pct.toFixed(1)}% vs 7d</span>
                            {isSurge && <span className="text-[8px] font-sans font-bold uppercase tracking-wider px-1 py-0.2 rounded bg-amber-500/10 border border-amber-500/30">SURGE</span>}
                            {isDrop && <span className="text-[8px] font-sans font-bold uppercase tracking-wider px-1 py-0.2 rounded bg-emerald-500/10 border border-emerald-500/30">DROP</span>}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5">
                        {!isPriced && recentPriced.length > 1 && (
                          <Sparkline prices={recentPriced.map(r => r.nightly_rate!)} />
                        )}
                        <span>
                          {temporalContext === "present" && !isStale
                            ? timeAgo(row.recorded_at)
                            : new Date(row.recorded_at).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop Table View (hidden md:block) */}
            <div className="hidden md:block relative w-full jd-cool-card border border-border overflow-hidden">
              <div className="w-full overflow-x-auto assistant-scrollbar">
                <table className="w-full text-left text-xs whitespace-nowrap">
                  <thead className="border-b border-border bg-muted/30 text-muted-foreground">
                    <tr>
                      <th className="px-4 py-2.5 font-medium">Property</th>
                      <th className="px-4 py-2.5 font-medium">Beds / Rating</th>
                      <th className="px-4 py-2.5 font-medium">Rate</th>
                      <th className="px-4 py-2.5 font-medium">vs 7d Avg</th>
                      <th className="px-4 py-2.5 font-medium">
                        {temporalContext === "present" ? "Last Checked" : "Recorded"}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60">
                    {/* WS4: rows grouped by market. Market, platform and
                        stay date no longer repeat on every row; the
                        market heads each group, and platform and stay
                        dates sit in the section header above. */}
                    {groupedLatest.map(([market, rows]) => (
                      <React.Fragment key={market}>
                        <tr className="bg-muted/20">
                          <td colSpan={5} className="px-4 py-2 text-[11px] font-semibold text-foreground/80 whitespace-normal">
                            {market} · {rows.length} {rows.length === 1 ? "property" : "properties"} · {rows.filter((r) => !r.is_available).length} taken
                          </td>
                        </tr>
                        {rows.map((row) => {
                      const pct = row.pct_above_trailing_avg;
                      const isSurge = pct !== null && pct >= 25;
                      const isDrop = pct !== null && pct <= -25;
                      const pctColor =
                        pct === null        ? "text-muted-foreground"
                        : isSurge           ? "text-amber-400 font-semibold"
                        : pct > 0           ? "text-amber-400/80 font-medium"
                        : isDrop            ? "text-emerald-500 font-semibold"
                        : "text-emerald-500/80 font-medium";

                      const hoursSince = (Date.now() - new Date(row.recorded_at).getTime()) / (1000 * 60 * 60);
                      const isStale = temporalContext === "present" && hoursSince > 24;
                      const isPriced = row.nightly_rate !== null;

                      const recentPriced = data
                        .filter(r => r.property_id === row.property_id && r.nightly_rate !== null)
                        .sort((a, b) => new Date(b.recorded_at).getTime() - new Date(a.recorded_at).getTime())
                        .slice(0, 5)
                        .reverse();

                      // WS4: a taken listing shows the amber pill with
                      // its last seen price underneath, in the Rate
                      // cell itself. There is no Avail. column any
                      // more, so no NO pill can duplicate the rate.
                      let rateDisplay: React.ReactNode;
                      if (isPriced) {
                        rateDisplay = formatRate(row);
                      } else {
                        rateDisplay = (
                          <span className="flex flex-col gap-1 items-start">
                            {takenPill}
                            <span className="flex items-center gap-1.5">
                              {lastSeenLine(row)}
                              {recentPriced.length > 1 && (
                                <Sparkline prices={recentPriced.map(r => r.nightly_rate!)} />
                              )}
                            </span>
                          </span>
                        );
                      }

                      const lastCheckedDisplay = temporalContext === "present" && !isStale
                        ? timeAgo(row.recorded_at)
                        : new Date(row.recorded_at).toLocaleDateString(undefined, { month: "short", day: "numeric" });

                      return (
                        <tr
                          key={row.property_id}
                          className={`hover:bg-muted/30 transition-colors cursor-pointer ${row.property_id === selectedPropertyId ? "bg-muted/20" : ""} ${isStale ? "opacity-60" : ""}`}
                          onClick={() => handleUserSelectProperty(row.property_id)}
                        >
                          <td className="px-4 py-3 font-medium text-foreground">
                            <span className="flex items-center gap-1.5">
                              {/* FE-23: the name wraps to two lines at
                                  word boundaries instead of cutting
                                  mid-word. */}
                              <span className="max-w-[200px] line-clamp-2 whitespace-normal leading-snug" title={row.property_name}>{row.property_name}</span>
                              {/* FE-12: link to the property detail page. */}
                              <Link
                                to={`/real-estate/${row.property_id}`}
                                onClick={(e) => e.stopPropagation()}
                                className="text-muted-foreground hover:text-primary transition-colors shrink-0"
                                title="View property details"
                                aria-label={`View details for ${row.property_name}`}
                              >
                                <ArrowRight className="size-3" />
                              </Link>
                              {row.url && (
                                <a href={row.url} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} className="text-muted-foreground hover:text-primary transition-colors shrink-0" title="View listing">
                                  <ExternalLink className="size-3" />
                                </a>
                              )}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-muted-foreground">
                            <span className="flex flex-col gap-0.5">
                              {row.bedrooms != null && (
                                <span className="flex items-center gap-1"><Bed className="size-3 opacity-60" />{row.bedrooms}</span>
                              )}
                              {row.avg_rating != null && row.review_count !== 0 && (
                                <span className="flex items-center gap-1">
                                  <Star className="size-3 opacity-60" />{row.avg_rating.toFixed(1)}
                                  {row.review_count != null && <span className="opacity-60">({row.review_count})</span>}
                                </span>
                              )}
                              {row.bedrooms == null && row.avg_rating == null && "—"}
                            </span>
                          </td>
                          <td className="px-4 py-3 font-medium text-foreground">{rateDisplay}</td>
                          <td className="px-4 py-3">
                            {pct !== null ? (
                              <span className={`font-mono text-xs inline-flex items-center gap-1.5 ${pctColor}`}>
                                <span>{pct > 0 ? "▲ +" : (pct < 0 ? "▼ " : "")}{pct.toFixed(1)}%</span>
                                {isSurge && <span className="text-[9px] font-sans font-bold uppercase tracking-wider px-1 py-0.2 rounded bg-amber-500/10 border border-amber-500/30">SURGE</span>}
                                {isDrop && <span className="text-[9px] font-sans font-bold uppercase tracking-wider px-1 py-0.2 rounded bg-emerald-500/10 border border-emerald-500/30">DROP</span>}
                              </span>
                            ) : "—"}
                          </td>
                          <td className="px-4 py-3 text-muted-foreground" title={new Date(row.recorded_at).toLocaleString()}>
                            {lastCheckedDisplay}
                          </td>
                        </tr>
                      );
                        })}
                      </React.Fragment>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        ) : (
          <div className="flex h-32 w-full flex-col items-center justify-center jd-cool-card border border-border bg-card/50">
            <span className="text-xl opacity-40 mb-2">🏠</span>
            <p className="text-sm font-medium text-foreground">
              {latestPerProperty.length === 0
                ? "No property data matches the current filters."
                : "No property data yet."}
            </p>
          </div>
        )}
      </div>

    </div>
  );
}
