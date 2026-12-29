/**
 * RealEstatePage.tsx
 * Dedicated page for the Real Estate Rate Monitor at /real-estate.
 *
 * Architecture (post-refactor):
 *  - Filter state lives in URL search params (shareable/restorable).
 *  - A separate once-fetched `allProperties` query populates filter dropdowns
 *    so options are always the full universe regardless of active filters.
 *  - Every filter change triggers a new server-side Supabase query using
 *    .eq() / .in() / .gte() / .lte() — no client-side in-memory filtering.
 *  - get_dashboard_kpis() RPC is called with the active filter params so that
 *    ALL four KPI cards (including Rate Changes 7d) reflect the filtered set.
 *  - A multi-select searchable checkbox dropdown for the "Properties" filter
 *    sits at the front of the Global Filters bar.
 */
import { useEffect, useState, useRef, useCallback, useMemo, lazy, Suspense, type ComponentType, type ReactNode } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { backendGet } from "@/lib/backendClient";
import { SystemStatusBar } from "@/components/layout/SystemStatusBar";
import { LogoIcon } from "@/components/ui/Logo";
import CredentialFooter from "@/components/layout/CredentialFooter";
import ServiceTierSection from "@/components/solutions/ServiceTierSection";
import ScrapeHealthStrip from "@/components/solutions/ScrapeHealthStrip";
import { ErrorBoundary } from "@/components/ui/ErrorBoundary";
import { ChevronDown, Search, Check, ArrowLeft, Activity, Bot } from "lucide-react";
import { getMarketCountry } from "@/lib/marketConfig";
import HierarchicalMarketSelect from "@/components/solutions/HierarchicalMarketSelect";
import type { RateRow } from "@/components/solutions/RealEstateDemo";

// ── Heavy sections, split out of the initial /real-estate chunk ───────────────
// RealEstateDemo pulls in recharts, PropertyMap pulls in mapbox-gl. Both are
// code-split and only mounted once their section is near the viewport, so the
// initial JavaScript for the route stays small. The chat widget (react-markdown
// + remark-gfm) is only fetched when the user opens it, via the floating button
// below or the "open-pulse" event fired by ServiceTierSection.
const RealEstateDemo = lazy(() => import("@/components/solutions/RealEstateDemo"));
const PropertyMap = lazy(() => import("@/components/solutions/PropertyMap"));
type ChatWidgetProps = {
  defaultOpen?: boolean;
  // FE-09: the chart pick and the row count, sent with each question.
  selectedPropertyId?: string | null;
  selectedPropertyName?: string | null;
  rowCount?: number | null;
};
type ChatWidgetComponent = ComponentType<ChatWidgetProps>;

// ── Types ─────────────────────────────────────────────────────────────────────

interface RealEstateKPIs {
  properties_tracked: number;
  rate_changes_7d: number;
  spikes_7d: number;
  tracking_since: string | null;
  last_scrape_status: Record<string, string> | null;
  // DAT-04 label basis, added in Phase 11. Optional because a backend
  // deployed before Phase 11 does not return them yet.
  total_properties?: number;
  properties_reporting_7d?: number;
  // FE-35 fix round 1: the listings that did not report in the last 24h,
  // named, from the backend. Optional because a backend deployed before
  // this fix does not return it yet.
  gone_listings?: { id: string; name: string; market: string }[];
}

interface ScrapeHealthRow {
  job_type: string;
  platform: string;
  last_status: string;
  last_started_at: string;
  last_finished_at: string | null;
  last_duration_seconds: number | null;
  items_attempted: number;
  items_succeeded: number;
  items_failed: number;
  is_failed: boolean;
  high_failure_rate: boolean;
  has_blocks: boolean;
}

interface RecentRunRow {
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

function timeAgo(dateStr: string): string {
  const ms = Date.now() - new Date(dateStr).getTime();
  const minutes = Math.floor(ms / 60000);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

interface PropertyMeta {
  id: string;
  name: string;
  market: string;
  platform: string;
  bedrooms: number | null;
}

// ── Multi-select Searchable Checkbox Dropdown ─────────────────────────────────

interface PropertyMultiSelectProps {
  allProperties: PropertyMeta[];
  selectedIds: string[];
  onChange: (ids: string[]) => void;
}

function PropertyMultiSelect({ allProperties, selectedIds, onChange }: PropertyMultiSelectProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const filtered = allProperties.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.market.toLowerCase().includes(search.toLowerCase())
  );

  const toggle = (id: string) => {
    if (selectedIds.includes(id)) {
      onChange(selectedIds.filter(x => x !== id));
    } else {
      onChange([...selectedIds, id]);
    }
  };

  const selectAll = () => onChange(allProperties.map(p => p.id));
  const clearAll = () => onChange([]);

  const label = selectedIds.length === 0
    ? "All Properties"
    : selectedIds.length === 1
      ? allProperties.find(p => p.id === selectedIds[0])?.name ?? "1 selected"
      : `${selectedIds.length} selected`;

  return (
    <div className="flex flex-col gap-1" ref={containerRef}>
      <label className="text-[10px] text-muted-foreground">Properties</label>
      <div className="relative">
        <button
          id="property-multiselect-trigger"
          type="button"
          onClick={() => setOpen(v => !v)}
          className={`flex items-center gap-1.5 rounded-md border px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-primary transition-colors min-w-[130px] max-w-[200px] ${
            selectedIds.length > 0
              ? "border-primary/60 bg-primary/5 text-foreground"
              : "border-border bg-background text-foreground"
          }`}
        >
          <span className="truncate flex-1 text-left">{label}</span>
          <ChevronDown className={`size-3 shrink-0 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`} />
        </button>

        {open && (
          <div className="absolute top-full left-0 z-50 mt-1 w-64 rounded-md border border-border bg-card shadow-lg">
            {/* Search */}
            <div className="flex items-center gap-1.5 border-b border-border px-2 py-1.5">
              <Search className="size-3 text-muted-foreground shrink-0" />
              <input
                autoFocus
                type="text"
                placeholder="Search properties..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="flex-1 bg-transparent text-xs text-foreground placeholder:text-muted-foreground focus:outline-none"
              />
            </div>

            {/* Select all / Clear */}
            <div className="flex items-center justify-between px-2 py-1 border-b border-border/50">
              <button
                type="button"
                onClick={selectAll}
                className="text-[10px] text-primary hover:underline"
              >
                Select all
              </button>
              <button
                type="button"
                onClick={clearAll}
                className="text-[10px] text-muted-foreground hover:text-foreground hover:underline"
              >
                Clear all
              </button>
            </div>

            {/* List */}
            <div className="max-h-52 overflow-y-auto py-1">
              {filtered.length === 0 ? (
                <p className="px-3 py-2 text-xs text-muted-foreground">No properties found.</p>
              ) : (
                filtered.map(p => {
                  const checked = selectedIds.includes(p.id);
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => toggle(p.id)}
                      className={`flex w-full items-center gap-2 px-3 py-1.5 text-left text-xs transition-colors hover:bg-muted/40 ${checked ? "text-foreground" : "text-muted-foreground"}`}
                    >
                      <span className={`flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded border ${checked ? "border-primary bg-primary" : "border-border bg-background"}`}>
                        {checked && <Check className="size-2.5 text-primary-foreground" />}
                      </span>
                      <span className="flex-1 truncate">{p.name}</span>
                      <span className="shrink-0 text-[9px] text-muted-foreground/60">{p.market}</span>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Lazy section mount ────────────────────────────────────────────────────────
// Renders `fallback` until the section scrolls near the viewport, then mounts
// `children` once and keeps them mounted. Used for the heavy chart/map sections
// so their code-split chunks are only fetched when the user is about to see them.
function LazyMount({ fallback, children }: { fallback: ReactNode; children: ReactNode }) {
  const ref = useRef<HTMLDivElement | null>(null);
  // No IntersectionObserver (older browser / SSR): mount immediately.
  const [visible, setVisible] = useState(() => typeof IntersectionObserver === "undefined");

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "400px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return <div ref={ref}>{visible ? children : fallback}</div>;
}

// Skeleton placeholders matching the lazy sections' size, shown while their
// chunks load so the page layout does not jump.
function DemoSkeleton() {
  return (
    <div className="flex w-full flex-col gap-6 bg-card p-6 text-sm animate-pulse min-h-[400px]">
      <div className="flex flex-col gap-3">
        <div className="flex justify-between">
          <div className="h-5 w-36 rounded bg-muted/60" />
          <div className="h-6 w-24 rounded bg-muted/60" />
        </div>
        <div className="h-52 w-full rounded-md bg-muted/40" />
      </div>
      <div className="h-32 w-full rounded-md bg-muted/40" />
    </div>
  );
}

function MapSkeleton() {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <div className="h-5 w-40 rounded bg-muted/60 animate-pulse" />
      </div>
      <div className="h-[380px] w-full rounded-lg border border-border bg-muted/20 animate-pulse" />
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────

export default function RealEstatePage() {
  const [searchParams, setSearchParams] = useSearchParams();

  // ── Read filter state from URL ─────────────────────────────────────────────
  const filterCountry     = searchParams.get("country") || "all";
  const filterPlatform    = searchParams.get("platform") || "all";
  const filterMarket      = searchParams.get("market") || "all";
  const filterTracked     = searchParams.get("tracked") || "tracked";
  const filterStartDate   = searchParams.get("start") ?? null;
  const filterEndDate     = searchParams.get("end") ?? null;
  const filterBedrooms    = searchParams.get("bedrooms") || "all";
  const filterPropertyIds = searchParams.get("properties")
    ? searchParams.get("properties")!.split(",").filter(Boolean)
    : [] as string[];

  // ── Write helpers ──────────────────────────────────────────────────────────
  const setFilter = useCallback((key: string, value: string | null) => {
    setSearchParams(prev => {
      if (value === null || (value === "all" && key !== "tracked" && key !== "start" && key !== "end")) {
        prev.delete(key);
      } else {
        prev.set(key, value);
      }
      return prev;
    });
  }, [setSearchParams]);

  const handleHierarchySelect = useCallback((country: string, market: string) => {
    setSearchParams(prev => {
      if (country === "all") {
        prev.delete("country");
      } else {
        prev.set("country", country);
      }
      if (market === "all") {
        prev.delete("market");
      } else {
        prev.set("market", market);
      }
      return prev;
    });
  }, [setSearchParams]);

  const setPropertyFilter = useCallback((ids: string[]) => {
    setSearchParams(prev => {
      if (ids.length === 0) {
        prev.delete("properties");
      } else {
        prev.set("properties", ids.join(","));
      }
      return prev;
    });
  }, [setSearchParams]);

  const clearAllFilters = useCallback(() => {
    setSearchParams(prev => {
      prev.delete("country");
      prev.delete("market");
      prev.delete("platform");
      prev.delete("bedrooms");
      prev.delete("tracked");
      prev.delete("start");
      prev.delete("end");
      prev.delete("properties");
      return prev;
    });
  }, [setSearchParams]);

  const hasActiveFilters =
    filterCountry !== "all" ||
    filterPlatform !== "all" ||
    filterMarket !== "all" ||
    filterBedrooms !== "all" ||
    filterTracked !== "tracked" ||
    !!filterStartDate ||
    !!filterEndDate ||
    filterPropertyIds.length > 0;

  // ── State ──────────────────────────────────────────────────────────────────
  const [kpis, setKpis]           = useState<RealEstateKPIs | null>(null);
  const [data, setData]           = useState<RateRow[]>([]);
  const [scrapeHealth, setScrapeHealth] = useState<ScrapeHealthRow[]>([]);
  const [recentRuns, setRecentRuns]     = useState<RecentRunRow[]>([]);
  const [loading, setLoading]     = useState(true);
  const [allProperties, setAllProperties] = useState<PropertyMeta[]>([]);
  // FE-08: the market list from the backend (get_tracked_markets), so a
  // market added in the database appears with no frontend edit.
  const [markets, setMarkets] = useState<{ market: string; country: string; active_properties: number | null; last_seen_avg: number | null; priced_properties?: number | null }[] | null>(null);

  // FE-37 fix round 1: the backend last seen average per market, for the
  // demo to fall back on when the loaded rows yield no rate.
  const marketLastSeen = useMemo(
    () =>
      Object.fromEntries(
        (markets ?? [])
          .filter((m) => m.last_seen_avg !== null && m.last_seen_avg !== undefined)
          .map((m) => [m.market, m.last_seen_avg as number]),
      ),
    [markets],
  );
  // FE-01: the page level error. Set by the once-only fetch or the main
  // fetch; the panel below shows it with a retry button.
  const [dashboardError, setDashboardError] = useState<string | null>(null);
  // FE-01: bumped by the retry button so both fetches run again.
  const [fetchNonce, setFetchNonce] = useState(0);
  // FE-02: paged rows. totalRows is the true filtered total from the
  // server; data holds the pages loaded so far.
  const [totalRows, setTotalRows] = useState(0);
  const [hasMoreRows, setHasMoreRows] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  // FE-05: the health poll error, shown in the strip after two failed
  // polls in a row.
  const [healthError, setHealthError] = useState<string | null>(null);
  // FE-09: the chart pick, lifted from RealEstateDemo so the chat widget
  // can send it with the question.
  const [selectedPropertyId, setSelectedPropertyId] = useState<string | null>(null);
  const rowsPageRef = useRef(1);
  const hasMoreRowsRef = useRef(false);
  const loadingMoreRef = useRef(false);
  const healthFailuresRef = useRef(0);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  // FE-12 fix: "View details" from a map popup navigates inside the
  // app instead of a full page load. Memoised so the map effect does
  // not rebuild its markers on every render.
  const navigate = useNavigate();
  const handleViewDetails = useCallback((id: string) => {
    navigate(`/real-estate/${id}`);
  }, [navigate]);

  // ── Chat widget: fetched on demand only ──────────────────────────────────────
  // The widget pulls in react-markdown + remark-gfm, so it is not bundled with
  // the page. It loads the first time the user opens it — via the floating
  // button below, or via the "open-pulse" event fired by ServiceTierSection.
  const [ChatWidget, setChatWidget] = useState<ChatWidgetComponent | null>(null);
  const chatWidgetRef = useRef<ChatWidgetComponent | null>(null);
  const loadChatWidget = useCallback(() => {
    if (chatWidgetRef.current) return;
    void import("@/components/solutions/RealEstateChatWidget").then((m) => {
      chatWidgetRef.current = m.default;
      setChatWidget(() => m.default);
    });
  }, []);

  useEffect(() => {
    const handleOpenPulse = () => loadChatWidget();
    window.addEventListener("open-pulse", handleOpenPulse);
    return () => window.removeEventListener("open-pulse", handleOpenPulse);
  }, [loadChatWidget]);

  // ── Once-only: fetch distinct property metadata for filter dropdown options ──
  // Served by the backend dashboard route (SEC-01). The browser no longer
  // reads Supabase direct. FE-01: a failure sets the page error state
  // instead of only logging, and the retry button re-runs it.
  useEffect(() => {
    backendGet<PropertyMeta[]>("/api/v1/real-estate/dashboard/properties")
      .then((rows) => {
        if (!rows) return;
        setAllProperties(rows);
      })
      .catch((e) => {
        console.error("Failed to fetch property list:", e);
        setDashboardError("The property list failed to load.");
      });
  }, [fetchNonce]);

  // FE-08: the tracked market list from the backend get_tracked_markets
  // call, so a market added in the database appears with no frontend edit.
  useEffect(() => {
    backendGet<{ market: string; country: string; active_properties: number | null; last_seen_avg: number | null; priced_properties?: number | null }[]>("/api/v1/real-estate/dashboard/markets")
      .then((rows) => {
        if (rows) setMarkets(rows);
      })
      .catch((e) => {
        console.error("Failed to fetch market list:", e);
      });
  }, [fetchNonce]);

  // Realtime subscriptions were removed in Stage 2 Phase 1 (SEC-01): the
  // browser no longer holds a Supabase client, and the live realtime
  // publication holds zero tables, so the channels received nothing.
  // Polling replaces them below (FE-05).

  // Derive distinct options dynamically from allProperties (not from filtered data)
  const platforms      = [...new Set(allProperties.map(p => p.platform).filter(Boolean))].sort();
  const bedroomOptions = [...new Set(
    allProperties.map(p => p.bedrooms).filter((b): b is number => b !== null)
  )].sort((a, b) => a - b);

  // ── Server-side filtered fetch — re-fires on every filter change ───────────
  // Served by the backend dashboard routes (SEC-01). The browser no longer
  // reads Supabase direct.
  // Stringify the property-id array to get a stable dependency value.
  const filterPropertyIdsKey = filterPropertyIds.join(",");

  // Shared filter params for the KPI, health and paged rows routes.
  const buildSharedParams = useCallback(() => {
    const countryMarkets = filterCountry !== "all"
      ? [...new Set(allProperties.filter(p => getMarketCountry(p.market) === filterCountry).map(p => p.market))]
      : [];

    // Determine effective property IDs for the KPI call and filtering.
    // Derived from the stable joined key (not the fresh array built
    // from search params each render) so the effect only re-runs when
    // the selected IDs actually change.
    let effectivePropertyIds: string[] | null = filterPropertyIdsKey ? filterPropertyIdsKey.split(",") : null;
    if (filterCountry !== "all" && filterMarket === "all") {
      const countryPropIds = allProperties
        .filter(p => getMarketCountry(p.market) === filterCountry)
        .map(p => p.id);
      effectivePropertyIds = effectivePropertyIds
        ? effectivePropertyIds.filter(id => countryPropIds.includes(id))
        : countryPropIds;
    }

    const isActive = filterTracked === "all" ? undefined
      : filterTracked === "tracked" ? true : false;

    return {
      market: filterMarket !== "all" ? filterMarket : undefined,
      markets: filterMarket === "all" && countryMarkets.length > 0
        ? countryMarkets.join(",") : undefined,
      platform: filterPlatform !== "all" ? filterPlatform : undefined,
      bedrooms: filterBedrooms !== "all" ? Number(filterBedrooms) : undefined,
      is_active: isActive,
      property_ids: effectivePropertyIds && effectivePropertyIds.length > 0
        ? effectivePropertyIds.join(",") : undefined,
      start_date: filterStartDate ?? undefined,
      end_date: filterEndDate ?? undefined,
    };
  }, [filterCountry, filterMarket, filterPlatform, filterBedrooms, filterTracked,
      filterStartDate, filterEndDate, filterPropertyIdsKey, allProperties]);

  // FE-02: loads one page of 500 rows from the paged route. Page 1
  // replaces the rows; later pages append. DAT-11: the route applies
  // the 7 day default window when the caller picks no dates.
  const loadRowsPage = useCallback(async (pageNum: number, append: boolean) => {
    if (append) setLoadingMore(true);
    try {
      const page = await backendGet<{ rows: RateRow[]; total: number; page: number; page_size: number; loaded: number }>(
        "/api/v1/real-estate/dashboard/volatility/paged",
        { ...buildSharedParams(), page: pageNum, page_size: 500 },
      );
      setTotalRows(page.total);
      rowsPageRef.current = pageNum;
      const more = pageNum * page.page_size < page.total;
      setHasMoreRows(more);
      hasMoreRowsRef.current = more;
      setData(prev => append ? [...prev, ...page.rows] : page.rows);
      return true;
    } catch (e) {
      console.error("Failed to fetch rate rows:", e);
      if (!append) setDashboardError("Rate rows failed to load.");
      return false;
    } finally {
      if (append) setLoadingMore(false);
    }
  }, [buildSharedParams]);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [kpiData, healthRows, runRows] = await Promise.all([
          backendGet<Record<string, unknown>>("/api/v1/real-estate/dashboard/kpis", buildSharedParams()),
          backendGet<ScrapeHealthRow[]>("/api/v1/real-estate/dashboard/scrape-health"),
          backendGet<RecentRunRow[]>("/api/v1/real-estate/dashboard/recent-runs", { job_type: "REAL_ESTATE_MONITOR", limit: 20 }),
        ]);

        if (kpiData) {
          setKpis((kpiData.real_estate as RealEstateKPIs) ?? null);
        }
        if (healthRows) {
          setScrapeHealth(healthRows);
        }
        if (runRows) {
          setRecentRuns(runRows);
        }
        setDashboardError(null);
      } catch (e) {
        // FE-01: the main fetch sets the page error state, with a retry
        // button in the panel below, instead of only logging.
        console.error("Unexpected error fetching dashboard data:", e);
        setDashboardError("Dashboard data failed to load. Check the backend and retry.");
      } finally {
        setLoading(false);
      }
      // FE-02: first page of rows, replacing any rows from the old filter.
      rowsPageRef.current = 1;
      hasMoreRowsRef.current = false;
      await loadRowsPage(1, false);
    };

    void fetchData();
  }, [filterCountry, filterMarket, filterPlatform, filterBedrooms, filterTracked,
      filterStartDate, filterEndDate, filterPropertyIdsKey, allProperties,
      fetchNonce, loadRowsPage]);

  // FE-05: one 60 second poll replaces the realtime channels. It
  // refreshes the health data (scrape health and recent runs). Two
  // failed polls in a row show the error state in the health strip.
  useEffect(() => {
    const pollHealth = async () => {
      try {
        const [healthRows, runRows] = await Promise.all([
          backendGet<ScrapeHealthRow[]>("/api/v1/real-estate/dashboard/scrape-health"),
          backendGet<RecentRunRow[]>("/api/v1/real-estate/dashboard/recent-runs", { job_type: "REAL_ESTATE_MONITOR", limit: 20 }),
        ]);
        if (healthRows) setScrapeHealth(healthRows);
        if (runRows) setRecentRuns(runRows);
        healthFailuresRef.current = 0;
        setHealthError(null);
      } catch (e) {
        healthFailuresRef.current += 1;
        if (healthFailuresRef.current >= 2) {
          setHealthError("the backend did not answer twice in a row");
        }
      }
    };
    const timer = window.setInterval(() => { void pollHealth(); }, 60000);
    return () => window.clearInterval(timer);
  }, []);

  // FE-02: infinite scroll. When the sentinel below the dashboard comes
  // into view and more pages exist, the next page loads and appends.
  useEffect(() => {
    loadingMoreRef.current = loadingMore;
  }, [loadingMore]);

  useEffect(() => {
    const el = loadMoreRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver((entries) => {
      if (
        entries.some((entry) => entry.isIntersecting) &&
        hasMoreRowsRef.current &&
        !loadingMoreRef.current &&
        !loading
      ) {
        void loadRowsPage(rowsPageRef.current + 1, true);
      }
    }, { rootMargin: "600px" });
    observer.observe(el);
    return () => observer.disconnect();
  }, [loading, loadRowsPage]);

  // FE-09: the selected property name for the chat widget, from the
  // property metadata, falling back to the latest loaded row.
  const selectedPropertyName = useMemo(() => {
    if (!selectedPropertyId) return null;
    const meta = allProperties.find(p => p.id === selectedPropertyId);
    if (meta) return meta.name;
    const row = data.find(r => r.property_id === selectedPropertyId);
    return row?.property_name ?? null;
  }, [selectedPropertyId, allProperties, data]);

  // ── Helpers ────────────────────────────────────────────────────────────────
  // FE-07: fixed map from count to literal class names, so Tailwind sees
  // every class at build time. No interpolated grid-cols class remains.
  const SKELETON_GRID_CLASS: Record<number, string> = {
    1: "grid grid-cols-1 gap-4 mb-6",
    2: "grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6",
    3: "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mb-6",
    4: "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 mb-6",
  };
  const renderSkeleton = (count = 4) => (
    <div className={SKELETON_GRID_CLASS[count] ?? SKELETON_GRID_CLASS[4]}>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="p-4 border border-border bg-card/50 rounded-lg animate-pulse">
          <div className="h-4 w-20 bg-muted/60 mb-2 rounded" />
          <div className="h-6 w-12 bg-muted/40 rounded" />
        </div>
      ))}
    </div>
  );

  // FE-01: the retry button re-runs the once-only fetch and the main
  // fetch by bumping the nonce both effects depend on.
  const retryFetch = useCallback(() => {
    setDashboardError(null);
    setFetchNonce(n => n + 1);
  }, []);

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <>
      <SystemStatusBar />

      {/* Sticky page header */}
      <div className="sticky top-12 z-40 w-full border-b border-border bg-background/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 sm:py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-mono">
            <a
              href="/"
              className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground transition-colors font-medium"
            >
              <ArrowLeft className="size-3.5" />
              <span>Home</span>
            </a>
            <span className="text-muted-foreground/40 font-sans">/</span>
            <span className="text-foreground font-semibold uppercase tracking-wider text-[11px] sm:text-xs truncate max-w-[200px] sm:max-w-none">
              Real Estate Rate Monitor
            </span>
          </div>
          <div className="hidden sm:flex items-center gap-1.5 text-[10px] font-mono text-muted-foreground bg-muted/40 px-2 py-0.5 rounded border border-border/50">
            <span className="size-1.5 rounded-none bg-green-500 animate-pulse" />
            <span>LIVE FEED</span>
          </div>
        </div>
      </div>

      {/* FE-21: the page ends on a normal section gap (pb-8), not the
          old 112px, so the footer follows the last section instead of
          floating below a void. The button clearance lives at the very
          bottom of the page (FE-28), not here. */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12 pb-8 sm:pb-10 space-y-8 sm:space-y-12">

        {/* Header */}
        <div className="max-w-3xl pt-2 sm:pt-4">
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-4xl flex items-center gap-3 pt-2">
            <LogoIcon className="h-6 sm:h-7 w-auto shrink-0" />
            Real Estate Rate Monitor
          </h1>
          <p className="mt-3 sm:mt-4 text-sm sm:text-lg text-muted-foreground leading-relaxed">
            Live rate intelligence for short-term rentals. It watches your listings and your competitors' prices across four markets, flags the moves that matter, and answers market questions in plain language. Ask Pulse, or get an email when a price passes a limit you set.
          </p>
        </div>

        {/* FE-01: error panel with the failure reason and a retry button
            that re-runs the fetch. Shown when the once-only fetch or the
            main fetch fails. */}
        {dashboardError && (
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 p-4 border border-red-500/40 bg-red-500/10 rounded-lg" role="alert">
            <p className="flex-1 text-sm text-red-500">{dashboardError}</p>
            <button
              type="button"
              onClick={retryFetch}
              className="shrink-0 text-xs font-medium px-3 py-1.5 rounded-md border border-red-500/50 text-red-500 hover:bg-red-500/10 transition-colors"
            >
              Retry
            </button>
          </div>
        )}

        {/* Global Filters */}
        <div className="flex flex-col gap-2.5 p-3.5 sm:p-4 border border-border bg-card/50 rounded-lg shadow-sm">
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Global Filters</span>
          {/* FE-01: the controls stay enabled with no data, and an empty
              state message says so, instead of hiding them. */}
          {allProperties.length === 0 && !loading && (
            <p className="text-xs text-muted-foreground">No properties loaded yet. The filters will fill in once the data arrives.</p>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:flex md:flex-wrap gap-2.5 sm:gap-3 items-end">

            {/* ── Multi-select property filter (Parent) ── */}
            <div className="w-full sm:w-auto">
              <PropertyMultiSelect
                allProperties={allProperties}
                selectedIds={filterPropertyIds}
                onChange={setPropertyFilter}
              />
            </div>

            {/* ── Combined Country & Market Hierarchical Matrix Filter (Power BI style) ── */}
            <div className="w-full sm:w-auto">
              <HierarchicalMarketSelect
                allProperties={allProperties}
                markets={markets}
                selectedCountry={filterCountry}
                selectedMarket={filterMarket}
                onSelect={handleHierarchySelect}
              />
            </div>

            {platforms.length > 1 && (
              <div className="flex flex-col gap-1 w-full sm:w-auto">
                <label className="text-[10px] text-muted-foreground">Platform</label>
                <select
                  className="w-full sm:w-auto rounded-md border border-border bg-background px-2 py-1 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                  value={filterPlatform}
                  onChange={e => setFilter("platform", e.target.value)}
                >
                  <option value="all">All Platforms</option>
                  {platforms.map(p => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
            )}

            <div className="flex flex-col gap-1 w-full sm:w-auto">
              <label className="text-[10px] text-muted-foreground">Status</label>
              <select
                className="w-full sm:w-auto rounded-md border border-border bg-background px-2 py-1 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                value={filterTracked}
                onChange={e => setFilter("tracked", e.target.value)}
              >
                <option value="tracked">Currently Tracked</option>
                <option value="untracked">Untracked/Removed</option>
                <option value="all">All Historical</option>
              </select>
            </div>

            {bedroomOptions.length > 1 && (
              <div className="flex flex-col gap-1 w-full sm:w-auto">
                <label className="text-[10px] text-muted-foreground">Bedrooms</label>
                <select
                  className="w-full sm:w-auto rounded-md border border-border bg-background px-2 py-1 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                  value={filterBedrooms}
                  onChange={e => setFilter("bedrooms", e.target.value)}
                >
                  <option value="all">All Bedrooms</option>
                  {bedroomOptions.map(b => <option key={b} value={String(b)}>{b} BR</option>)}
                </select>
              </div>
            )}

            <div className="flex flex-col gap-1 w-full sm:w-auto col-span-1 sm:col-span-2 md:col-span-1">
              <label className="text-[10px] text-muted-foreground">Stay Dates</label>
              <div className="grid grid-cols-2 gap-2 sm:flex sm:items-end sm:gap-1.5">
                {/* FE-34: each date input carries its own label, so
                    check-in and check-out are never two identical
                    boxes showing the same placeholder. */}
                <div className="flex flex-col gap-1 min-w-0">
                  <label className="text-[10px] text-muted-foreground">Check-in</label>
                  <input
                    type="date"
                    className="w-full sm:w-auto rounded-md border border-border bg-background px-2 py-1 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary min-w-0"
                    value={filterStartDate || ""}
                    onChange={e => setFilter("start", e.target.value || null)}
                    aria-label="Check-in date"
                    title="Check-in date"
                  />
                </div>
                <div className="flex flex-col gap-1 min-w-0">
                  <label className="text-[10px] text-muted-foreground">Check-out</label>
                  <input
                    type="date"
                    className="w-full sm:w-auto rounded-md border border-border bg-background px-2 py-1 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary min-w-0"
                    value={filterEndDate || ""}
                    onChange={e => setFilter("end", e.target.value || null)}
                    aria-label="Check-out date"
                    title="Check-out date"
                  />
                </div>
              </div>
            </div>

            {hasActiveFilters && (
              <div className="flex flex-col gap-1 justify-end w-full sm:w-auto">
                <button
                  className="w-full sm:w-auto text-[10px] text-muted-foreground hover:text-foreground transition-colors border border-border rounded-md px-2.5 py-1 h-[28px] font-medium"
                  onClick={clearAllFilters}
                >
                  Clear filters
                </button>
              </div>
            )}
          </div>
        </div>

        {/* KPI Cards */}
        <ErrorBoundary fallbackMessage="Failed to load Real Estate KPIs.">
          {loading || !kpis ? renderSkeleton(4) : (() => {
            // Observability & Ingestion Health Derivation strictly for REAL_ESTATE_MONITOR
            const reHealthCandidates = scrapeHealth.filter(r => 
              r.job_type === 'REAL_ESTATE_MONITOR' ||
              r.job_type?.toUpperCase().includes('REAL_ESTATE')
            );
            const reHealth = reHealthCandidates.sort((a, b) => 
              new Date(b.last_started_at).getTime() - new Date(a.last_started_at).getTime()
            )[0];

            const lastCompletedRun = recentRuns.find(r => 
              (r.status === 'SUCCESS' || r.finished_at !== null) &&
              r.job_type?.toUpperCase().includes('REAL_ESTATE')
            );

            const activeRun = recentRuns.find(r => 
              r.status === 'RUNNING' &&
              r.job_type?.toUpperCase().includes('REAL_ESTATE')
            );

            const isRunning = activeRun !== undefined || reHealth?.last_status?.toUpperCase() === 'RUNNING';
            const isFailed = (reHealth?.is_failed || reHealth?.high_failure_rate || lastCompletedRun?.status === 'FAILED') ?? false;

            const statusLabel = isRunning ? "Syncing..." : (isFailed ? "Degraded" : "Operational");
            const statusColorText = isRunning ? "text-blue-400" : (isFailed ? "text-red-400" : "text-emerald-500");
            const pulseColor = isRunning ? "bg-blue-400" : (isFailed ? "bg-red-400" : "bg-emerald-500");

            const lastCheckTime = activeRun?.started_at || lastCompletedRun?.finished_at || lastCompletedRun?.started_at || reHealth?.last_started_at || (data.length > 0 ? data[0].recorded_at : null);
            const freshnessText = isRunning
              ? (activeRun?.started_at ? `Syncing (started ${timeAgo(activeRun.started_at)})` : "Sync in progress")
              // FE-08: the last run time from the health route. No
              // hard coded cadence claim remains as a fallback.
              : (lastCompletedRun?.finished_at ? `Refreshed ${timeAgo(lastCompletedRun.finished_at)}` : (lastCheckTime ? `Refreshed ${timeAgo(lastCheckTime)}` : "Live"));

            // FE-13: the count comes from the KPI call only. Until it
            // returns, the skeleton above shows (loading state), never
            // a run count. The card and the badge agree because both
            // use this number.
            const totalTracked = kpis.properties_tracked;
            const attempted = (reHealth && reHealth.items_attempted > 0)
              ? reHealth.items_attempted
              : (lastCompletedRun && lastCompletedRun.items_attempted > 0 ? lastCompletedRun.items_attempted : totalTracked);
            const succeeded = (reHealth && reHealth.items_attempted > 0)
              ? reHealth.items_succeeded
              : (lastCompletedRun && lastCompletedRun.items_attempted > 0 ? lastCompletedRun.items_succeeded : attempted);
            const failed = (reHealth && reHealth.items_attempted > 0)
              ? reHealth.items_failed
              : (lastCompletedRun ? lastCompletedRun.items_failed : 0);

            const syncSuccessPct = attempted > 0 ? Math.round((succeeded / attempted) * 100) : 100;
            const syncBadgeText = attempted > 0 ? `${succeeded}/${attempted} synced` : "Synced";

            const syncTooltip = isRunning
              ? `${succeeded} of ${attempted} property listings synced in last cycle (active sync in progress)`
              : (failed > 0
                  ? `${succeeded} of ${attempted} property listings updated (${failed} failed to refresh)`
                  : `${succeeded} of ${attempted} property listings successfully updated (${syncSuccessPct}% sync rate)`);

            const surgesCount = data.filter(r => r.pct_above_trailing_avg !== null && r.pct_above_trailing_avg >= 25).length;
            const dropsCount  = data.filter(r => r.pct_above_trailing_avg !== null && r.pct_above_trailing_avg <= -25).length;

            return (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 sm:gap-4">
                {/* DAT-04: the tracked count states its basis from the live
                    KPI fields (active of total, reporting in the last 7 days)
                    instead of a hardcoded "65". Falls back to the old static
                    text when the backend predates Phase 11. */}
                <KPICard label="Properties Tracked" value={kpis.properties_tracked} subtext={kpis.total_properties !== undefined && kpis.properties_reporting_7d !== undefined ? `${kpis.properties_tracked} of ${kpis.total_properties} total · ${kpis.properties_reporting_7d} reporting in 7 days` : "Active short-term rentals"} />
                <KPICard label="Rate Changes (7d)"  value={kpis.rate_changes_7d} subtext="Historical pricing events" />
                <KPICard 
                  label="25%+ Spikes (7d)"   
                  value={kpis.spikes_7d} 
                  // FE-22: the headline counts spikes from the KPI call
                  // while the surges and drops count the rows shown, two
                  // different sources. The subtext says so instead of
                  // reading as one total.
                  subtext={surgesCount > 0 || dropsCount > 0 ? `${surgesCount} surges, ${dropsCount} drops in the rows shown` : "Volatility anomalies"}
                  wrapSubtext
                />

                {/* Enterprise Pipeline Observability & Data Freshness Card */}
                <div className="p-3 sm:p-4 border border-border bg-card/50 rounded-lg flex flex-col justify-between shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] sm:text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      Pipeline Health
                    </span>
                    <Activity className="size-3.5 text-emerald-500/70 shrink-0" />
                  </div>

                  <div className="flex items-center gap-2 my-1">
                    <span className="relative flex size-2 shrink-0">
                      <span className={`animate-ping absolute inline-flex h-full w-full rounded-none opacity-75 ${pulseColor}`} />
                      <span className={`relative inline-flex rounded-none size-2 ${pulseColor}`} />
                    </span>
                    <span className={`text-lg sm:text-2xl font-bold ${statusColorText}`}>
                      {statusLabel}
                    </span>
                  </div>

                  {/* FE-24: on a phone the freshness text sits above
                      the sync badge with no truncation, so the full
                      refresh time reads instead of ending in "...". */}
                  <div className="flex flex-col items-start gap-1 sm:flex-row sm:items-center sm:justify-between text-[10px] sm:text-[11px] text-muted-foreground pt-1 border-t border-border/40 sm:gap-1">
                    <span title={`Last sync run: ${lastCheckTime ? new Date(lastCheckTime).toLocaleString() : 'Live'}`}>
                      {freshnessText}
                    </span>
                    <span 
                      className="shrink-0 font-medium text-[9px] sm:text-[10px] bg-muted/50 px-1.5 py-0.5 rounded text-muted-foreground hover:text-foreground transition-colors cursor-help" 
                      title={syncTooltip}
                    >
                      {syncBadgeText}
                    </span>
                  </div>
                </div>
              </div>
            );
          })()}
        </ErrorBoundary>

        {/* Main Dashboard Widget — recharts loads with this section */}
        <ErrorBoundary fallbackMessage="Failed to load Rate Monitor dashboard.">
          <div className="border border-border rounded-lg overflow-hidden bg-card/30">
            <LazyMount fallback={<DemoSkeleton />}>
              <Suspense fallback={<DemoSkeleton />}>
                <RealEstateDemo
                  data={data}
                  loading={loading}
                  startDate={filterStartDate}
                  endDate={filterEndDate}
                  selectedPropertyId={selectedPropertyId}
                  onSelectProperty={setSelectedPropertyId}
                  // FE-35 fix round 1: the KPI tracked total and the
                  // named gone listings, so the strip states the same
                  // total as the KPI card. FE-37 fix round 1: the
                  // backend last seen average per market.
                  totalTracked={kpis?.properties_tracked ?? null}
                  goneListings={kpis?.gone_listings ?? null}
                  marketLastSeen={marketLastSeen}
                  lastRunAt={recentRuns.find(r =>
                    (r.status === 'SUCCESS' || r.finished_at !== null) &&
                    r.job_type?.toUpperCase().includes('REAL_ESTATE')
                  )?.finished_at ?? null}
                />
              </Suspense>
            </LazyMount>
          </div>
        </ErrorBoundary>

        {/* FE-02: the true total and the count loaded, so a cut off is
            visible. The sentinel below loads the next page on scroll. */}
        {totalRows > 0 && (
          <p className="text-xs text-muted-foreground -mt-4">
            Showing {data.length} of {totalRows} rows
            {hasMoreRows ? " — scroll for more" : ""}
          </p>
        )}
        <div ref={loadMoreRef} aria-hidden="true" />
        {hasMoreRows && !loadingMore && (
          <button
            type="button"
            onClick={() => void loadRowsPage(rowsPageRef.current + 1, true)}
            className="text-xs font-medium px-3 py-1.5 rounded-md border border-border text-foreground hover:bg-muted/60 transition-colors"
          >
            Load more rows
          </button>
        )}
        {loadingMore && (
          <p className="text-xs text-muted-foreground">Loading more rows…</p>
        )}

        {/* Property Map — mapbox-gl loads with this section */}
        <ErrorBoundary fallbackMessage="Failed to load property map.">
          <LazyMount fallback={<MapSkeleton />}>
            <Suspense fallback={<MapSkeleton />}>
              <PropertyMap
                data={data}
                loading={loading}
                totalProperties={kpis?.properties_tracked}
                activeMarket={filterMarket}
                activeCountry={filterCountry}
                // FE-09 fix: a map pick is a page-level pick, so Pulse
                // answers for it, like a chart or table pick.
                onSelectProperty={setSelectedPropertyId}
                // FE-12 fix: detail links from map popups navigate
                // inside the app instead of a full page load.
                onViewDetails={handleViewDetails}
              />
            </Suspense>
          </LazyMount>
        </ErrorBoundary>

        {/* Service Tier Section */}
        <ServiceTierSection />

      </main>

      {/* FE-28: the final padding clears the floating chat button, so
          no footer copy sits under it at the bottom of the page. */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
        {/* FE-05: the strip shows the polled runs (real estate only) and
            the poll error after two failed polls. */}
        <ScrapeHealthStrip runs={recentRuns} loading={loading} error={healthError} />

        {/* Chat widget — fetched on first open, not with the initial bundle.
            The stand-in button below is identical to the widget's own floating
            button; once loaded, the widget renders its own button/panel. */}
        {ChatWidget ? (
          <ChatWidget
            defaultOpen
            selectedPropertyId={selectedPropertyId}
            selectedPropertyName={selectedPropertyName}
            rowCount={data.length}
          />
        ) : (
          <button
            onClick={loadChatWidget}
            // FE-28: the stand-in button clears the phone safe area,
            // like the widget's own button.
            className="fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] right-4 sm:bottom-[calc(1.5rem+env(safe-area-inset-bottom))] sm:right-6 z-40 p-3 sm:p-4 bg-primary hover:bg-primary/90 text-primary-foreground font-medium rounded-none shadow-lg flex items-center gap-2 transition-all active:scale-95"
            aria-label="Toggle Intelligence Assistant"
          >
            <Bot className="w-5 h-5 sm:w-6 sm:h-6" />
            {/* Hide text on small screens for responsiveness */}
            <span className="hidden sm:inline-block text-sm font-semibold pr-1">Ask Pulse</span>
          </button>
        )}

        <CredentialFooter />
      </div>
    </>
  );
}

function KPICard({ label, value, valueClass = "", subtext, wrapSubtext = false }: { label: string; value: string | number; valueClass?: string; subtext?: string; wrapSubtext?: boolean }) {
  return (
    <div className="p-3 sm:p-4 border border-border bg-card/50 rounded-lg flex flex-col justify-between shadow-sm">
      <span className="text-[10px] sm:text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">{label}</span>
      <span className={`text-lg sm:text-2xl font-bold text-foreground capitalize my-0.5 ${valueClass}`}>{value}</span>
      {subtext && (
        <span className={`text-[10px] sm:text-[11px] text-muted-foreground pt-1 border-t border-border/40 ${wrapSubtext ? "whitespace-normal leading-snug" : "truncate"}`}>
          {subtext}
        </span>
      )}
    </div>
  );
}
