/**
 * RealEstateDetailPage.tsx
 * One property at /real-estate/:id (FE-12). Shows the property profile
 * with its chart and rate history, using the property id from the URL,
 * so the URL can be shared and reloaded.
 */
import { useEffect, useState, useCallback, lazy, Suspense } from "react";
import { Link, useParams } from "react-router-dom";
import { backendGet, backendGetStatus } from "@/lib/backendClient";
import { SystemStatusBar } from "@/components/layout/SystemStatusBar";
import CredentialFooter from "@/components/layout/CredentialFooter";
import { ErrorBoundary } from "@/components/ui/ErrorBoundary";
import { ArrowLeft } from "lucide-react";
import type { RateRow } from "@/components/solutions/RealEstateDemo";

const RealEstateDemo = lazy(() => import("@/components/solutions/RealEstateDemo"));

interface PropertyDetail {
  id: string;
  name: string;
  market: string;
  platform: string;
  bedrooms: number | null;
  url: string | null;
  latitude: number | null;
  longitude: number | null;
  is_active: boolean;
  host_name: string | null;
  avg_rating: number | null;
  review_count: number | null;
  latest_rate: {
    nightly_rate: number | null;
    recorded_at: string;
    stay_date: string;
    currency: string;
    trailing_avg_rate: number | null;
    pct_above_trailing_avg: number | null;
    is_available: boolean;
  } | null;
}

interface PagedRows {
  rows: RateRow[];
  total: number;
  page: number;
  page_size: number;
  loaded: number;
}

export default function RealEstateDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [property, setProperty] = useState<PropertyDetail | null>(null);
  const [data, setData] = useState<RateRow[]>([]);
  const [totalRows, setTotalRows] = useState(0);
  const [rowsPage, setRowsPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [fetchNonce, setFetchNonce] = useState(0);

  // FE-12 fix: the tab title names the property once it loads, so a
  // detail page never keeps a stale "Page Not Found" title from an
  // earlier route. SeoManager sets the generic detail title on
  // navigation; this replaces it with the name.
  useEffect(() => {
    if (property) document.title = `${property.name} | Joule Dynamics`;
  }, [property]);

  const loadPage = useCallback(async (pageNum: number, append: boolean) => {
    if (!id) return;
    if (append) setLoadingMore(true);
    try {
      const page = await backendGet<PagedRows>(
        "/api/v1/real-estate/dashboard/volatility/paged",
        { property_ids: id, page: pageNum, page_size: 500 },
      );
      setTotalRows(page.total);
      setRowsPage(pageNum);
      setHasMore(pageNum * page.page_size < page.total);
      setData(prev => append ? [...prev, ...page.rows] : page.rows);
    } catch (e) {
      console.error("Failed to fetch property rate rows:", e);
      if (!append) setError("Rate history failed to load.");
    } finally {
      if (append) setLoadingMore(false);
    }
  }, [id]);

  useEffect(() => {
    if (!id) return;
    const fetchDetail = async () => {
      setLoading(true);
      setError(null);
      setNotFound(false);
      try {
        const { status, data: prop } = await backendGetStatus<PropertyDetail>(
          `/api/v1/real-estate/dashboard/property/${encodeURIComponent(id)}`,
        );
        if (status === 404) {
          setNotFound(true);
          return;
        }
        if (status !== 200 || !prop) throw new Error(`Backend request failed: ${status}`);
        setProperty(prop);
      } catch (e) {
        console.error("Failed to fetch property:", e);
        setError("Property details failed to load. Check the backend and retry.");
      } finally {
        setLoading(false);
      }
      await loadPage(1, false);
    };
    void fetchDetail();
  }, [id, fetchNonce, loadPage]);

  // WS4: the last seen priced rate for a taken listing, from the
  // loaded rows, so the header can show it under the taken pill.
  const lastSeenRate = (() => {
    let best: RateRow | null = null;
    for (const r of data) {
      if (r.nightly_rate === null) continue;
      if (!best || new Date(r.recorded_at).getTime() > new Date(best.recorded_at).getTime()) best = r;
    }
    return best;
  })();

  return (
    <>
      <SystemStatusBar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 sm:pt-24 pb-28 sm:pb-20 space-y-8">
        <Link
          to="/real-estate"
          className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="size-3.5" />
          <span>Back to Real Estate Rate Monitor</span>
        </Link>

        {loading && (
          <div className="p-6 border border-border bg-card/50 rounded-lg animate-pulse">
            <div className="h-6 w-64 bg-muted/60 mb-2 rounded" />
            <div className="h-4 w-40 bg-muted/40 rounded" />
          </div>
        )}

        {notFound && (
          <div className="p-6 border border-border bg-card/50 rounded-lg">
            <h1 className="text-xl font-bold text-foreground">Property not found</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              No tracked property has this id. It may have been removed from tracking.
            </p>
          </div>
        )}

        {error && (
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 p-4 border border-red-500/40 bg-red-500/10 rounded-lg" role="alert">
            <p className="flex-1 text-sm text-red-500">{error}</p>
            <button
              type="button"
              onClick={() => setFetchNonce(n => n + 1)}
              className="shrink-0 text-xs font-medium px-3 py-1.5 rounded-md border border-red-500/50 text-red-500 hover:bg-red-500/10 transition-colors"
            >
              Retry
            </button>
          </div>
        )}

        {!loading && !notFound && property && (
          <>
            <div className="max-w-3xl">
              <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-4xl">
                {property.name}
              </h1>
              <p className="mt-2 text-sm text-muted-foreground">
                {property.market} · {property.platform}
                {property.bedrooms != null ? ` · ${property.bedrooms} BR` : ""}
                {property.avg_rating != null ? ` · ★ ${property.avg_rating.toFixed(1)} (${property.review_count ?? 0} reviews)` : ""}
                {property.is_active ? " · Currently tracked" : " · Not currently tracked"}
              </p>
              {property.url && (
                <a
                  href={property.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-block text-xs text-primary hover:text-primary/80 underline"
                >
                  View listing (leaves this site)
                </a>
              )}
              {property.latest_rate && (
                <p className="mt-3 text-sm text-foreground">
                  {property.latest_rate.is_available ? (
                    <>
                      Latest rate:{" "}
                      {property.latest_rate.nightly_rate != null ? (
                        <span className="font-bold">
                          {property.latest_rate.currency === "USD" ? "$" : property.latest_rate.currency}
                          {property.latest_rate.nightly_rate.toFixed(0)}/night
                        </span>
                      ) : (
                        <span className="font-bold">No current rate</span>
                      )}
                      {property.latest_rate.pct_above_trailing_avg != null && (
                        <span className="text-muted-foreground">
                          {" "}({property.latest_rate.pct_above_trailing_avg > 0 ? "+" : ""}
                          {property.latest_rate.pct_above_trailing_avg.toFixed(1)}% vs 7d avg)
                        </span>
                      )}
                      {" · "}
                      <span className="jd-status-open">Open</span>
                    </>
                  ) : (
                    <span className="inline-flex flex-col items-start gap-1">
                      <span className="jd-status-taken">Taken for these dates</span>
                      {lastSeenRate ? (
                        <span className="text-xs text-muted-foreground">
                          Last seen {lastSeenRate.currency === "USD" ? "$" : lastSeenRate.currency}
                          {lastSeenRate.nightly_rate?.toFixed(0)}/night · {new Date(lastSeenRate.recorded_at).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                        </span>
                      ) : (
                        <span className="text-xs text-muted-foreground">No priced rate seen yet</span>
                      )}
                    </span>
                  )}
                </p>
              )}
            </div>

            <ErrorBoundary fallbackMessage="Failed to load rate history.">
              <div className="border border-border rounded-lg overflow-hidden bg-card/30">
                <Suspense fallback={<div className="p-6 text-sm text-muted-foreground">Loading chart…</div>}>
                  <RealEstateDemo
                    data={data}
                    loading={loading}
                    selectedPropertyId={id ?? null}
                  />
                </Suspense>
              </div>
            </ErrorBoundary>

            {totalRows > 0 && (
              <p className="text-xs text-muted-foreground">
                Showing {data.length} of {totalRows} rate snapshots
                <span className="mx-1 opacity-40">·</span>
                1 property in view
              </p>
            )}
            {hasMore && !loadingMore && (
              <button
                type="button"
                onClick={() => void loadPage(rowsPage + 1, true)}
                className="text-xs font-medium px-3 py-1.5 rounded-md border border-border text-foreground hover:bg-muted/60 transition-colors"
              >
                Load more rows
              </button>
            )}
            {loadingMore && (
              <p className="text-xs text-muted-foreground">Loading more rows…</p>
            )}
          </>
        )}
      </main>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <CredentialFooter />
      </div>
    </>
  );
}
