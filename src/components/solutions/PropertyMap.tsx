/**
 * PropertyMap.tsx
 * Pattern: useRef + useEffect (official Mapbox React pattern from skill).
 */
import { useRef, useEffect, useState, useMemo, useCallback } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import { MapPin } from "lucide-react";
import { useTheme } from "@/components/theme-context";
import { getMarketCountry, getCountryFlag } from "@/lib/marketConfig";

interface PropertyPoint {
  property_id: string;
  property_name: string;
  url: string;
  market: string;
  platform: string;
  latitude: number | null;
  longitude: number | null;
  nightly_rate: number | null;
  is_available: boolean;
  currency: string;
  pct_above_trailing_avg: number | null;
}

// A PropertyPoint with coordinates confirmed present (after the dedupe
// memo's null checks); map bounds and markers only ever use these.
type MappedPropertyPoint = PropertyPoint & {
  latitude: number;
  longitude: number;
};

interface PropertyMapProps {
  data: PropertyPoint[];
  loading: boolean;
  totalProperties?: number;
  activeMarket?: string;
  activeCountry?: string;
  // FE-09 fix: a map pick is a page-level pick, like the chart and
  // the table, so Pulse answers for it. The page passes its setter.
  onSelectProperty?: (id: string) => void;
  // FE-12 fix: "View details" navigates inside the app instead of a
  // full page load, so a deep link never hits the hosting 404. The
  // page passes its navigate callback; without one the plain link
  // stays and the hosting rewrite serves the page.
  onViewDetails?: (id: string) => void;
}

export default function PropertyMap({ data, loading, totalProperties, activeMarket, activeCountry, onSelectProperty, onViewDetails }: PropertyMapProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const markersRef = useRef<mapboxgl.Marker[]>([]);
  const { theme } = useTheme();

  const [mapReady, setMapReady] = useState(false);
  // FE-06: when the Mapbox key is missing, the map area shows this
  // message naming the key, never its value, instead of a grey box.
  const [mapError] = useState<string | null>(() =>
    import.meta.env.VITE_MAP_BOX_API_KEY ? null : "VITE_MAP_BOX_API_KEY",
  );
  // FE-20: a style load failure shows a message and a retry button
  // instead of a blank panel. Kept separate from the FE-06 missing
  // key case, which names the key.
  const [mapLoadError, setMapLoadError] = useState<string | null>(null);
  // FE-20: bumping this recreates the map, which is what Retry does.
  const [mapAttempt, setMapAttempt] = useState(0);

  // Theme at mount only: the map is created once, and the style-sync effect
  // below handles later theme changes, so the map must not be recreated
  // when the theme toggles.
  const mountThemeRef = useRef(theme);

  // Deduplicate properties (one marker per location)
  const properties = useMemo(() => {
    const seen = new Set<string>();
    const unique: MappedPropertyPoint[] = [];
    for (const row of data) {
      const { latitude, longitude } = row;
      if (!seen.has(row.property_id) && latitude !== null && longitude !== null) {
        seen.add(row.property_id);
        unique.push({ ...row, latitude, longitude });
      }
    }
    return unique;
  }, [data]);

  // Distinct countries represented in current mapped properties
  const availableCountries = useMemo(() => {
    const countries = new Set<string>();
    properties.forEach(p => {
      const c = getMarketCountry(p.market);
      if (c && c !== "Other") countries.add(c);
    });
    return Array.from(countries).sort();
  }, [properties]);

  // WS4: the default view is one zoomed market, not the whole globe:
  // the active market when one is chosen, otherwise the market with
  // the most mapped properties. Fit All stays as a secondary control.
  const defaultMarket = useMemo(() => {
    if (activeMarket && activeMarket !== "all") {
      const inMarket = properties.filter((p) => p.market === activeMarket);
      if (inMarket.length > 0) return { market: activeMarket, props: inMarket };
    }
    const counts = new Map<string, MappedPropertyPoint[]>();
    for (const p of properties) {
      const list = counts.get(p.market) ?? [];
      list.push(p);
      counts.set(p.market, list);
    }
    let best: { market: string; props: MappedPropertyPoint[] } | null = null;
    for (const [market, list] of counts) {
      if (!best || list.length > best.props.length) best = { market, props: list };
    }
    return best;
  }, [properties, activeMarket]);

  // The market the map is currently fitted to. The map only refits
  // when that target changes, so loading more rows or panning never
  // yanks the view back.
  const lastFitKeyRef = useRef<string | null>(null);

  // ── Dynamic bounds-fitting (prevents any market from rendering off-screen) ──
  const fitMapToProperties = useCallback((targetProps: MappedPropertyPoint[]) => {
    if (!mapRef.current || targetProps.length === 0) return;

    if (targetProps.length === 1) {
      mapRef.current.flyTo({
        center: [targetProps[0].longitude, targetProps[0].latitude],
        zoom: 12,
        duration: 800
      });
      return;
    }

    const bounds = new mapboxgl.LngLatBounds();
    targetProps.forEach((p: MappedPropertyPoint) => {
      bounds.extend([p.longitude, p.latitude]);
    });

    mapRef.current.fitBounds(bounds, {
      padding: { top: 50, bottom: 50, left: 50, right: 50 },
      maxZoom: 13,
      duration: 800
    });
  }, []);

  // ── Initialise Mapbox map ────────────────────────────────────────────────
  useEffect(() => {
    if (!mapContainerRef.current) return;

    const token = import.meta.env.VITE_MAP_BOX_API_KEY as string | undefined;
    if (!token) {
      // FE-06: name the missing key in the map area, never its value.
      // mapError is already set from the initial state above.
      console.error("PropertyMap: VITE_MAP_BOX_API_KEY is not set");
      return;
    }

    // Reset on retry is done in retryMap before mapAttempt changes,
    // so this effect does not set state synchronously.
    const initialStyle = mountThemeRef.current === 'light'
      ? "mapbox://styles/mapbox/light-v11"
      : "mapbox://styles/mapbox/dark-v11";

    // Initial center is neutral global Atlantic view before fitBounds takes over
    mapRef.current = new mapboxgl.Map({
      accessToken: token,
      container: mapContainerRef.current,
      style: initialStyle,
      center: [-30, 25],
      zoom: 2.5,
    });

    mapRef.current.addControl(new mapboxgl.NavigationControl(), "top-right");

    mapRef.current.on("load", () => {
      setMapReady(true);
    });

    // FE-20: a style load failure before the map is ready is a failed
    // load, not a blank panel. Single tile errors carry a tile on the
    // event and are transient, so they never raise the overlay; nor
    // does an error once the map has already loaded.
    mapRef.current.on("error", (e) => {
      const map = mapRef.current;
      if (!map || map.loaded()) return;
      if ((e as { tile?: unknown }).tile) return;
      const status = (e.error as { status?: number } | undefined)?.status;
      setMapLoadError(
        status === 401 || status === 403
          ? "The map style failed to load. The Mapbox token was rejected."
          : "The map failed to load. Check your connection and try again."
      );
    });

    // CRITICAL: cleanup to prevent memory leaks (per Mapbox skill requirement)
    return () => {
      markersRef.current.forEach(m => m.remove());
      markersRef.current = [];
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, [mapAttempt]); // Re-runs only on retry (FE-20)

  // FE-20: retry recreates the map from scratch.
  const retryMap = useCallback(() => {
    setMapLoadError(null);
    setMapReady(false);
    setMapAttempt((n) => n + 1);
  }, []);

  // ── Sync Mapbox Style with Theme ──────────────────────────────────────────
  useEffect(() => {
    if (!mapRef.current || !mapReady) return;
    const style = theme === 'light' 
      ? "mapbox://styles/mapbox/light-v11" 
      : "mapbox://styles/mapbox/dark-v11";
    mapRef.current.setStyle(style);
  }, [theme, mapReady]);

  // ── Add/update markers when properties or map is ready ───────────────────
  useEffect(() => {
    if (!mapReady || !mapRef.current || properties.length === 0) return;

    // Clear previous markers
    markersRef.current.forEach(m => m.remove());
    markersRef.current = [];

    properties.forEach((prop: MappedPropertyPoint) => {
      const isSurge = prop.pct_above_trailing_avg !== null && prop.pct_above_trailing_avg >= 25;
      const isDrop  = prop.pct_above_trailing_avg !== null && prop.pct_above_trailing_avg <= -25;
      const isUnavailable = !prop.is_available;

      // WS4: Direction C tokens. Open is teal, taken is amber, a rate
      // spike stays amber and a drop stays emerald.
      const markerColor = isSurge ? "#f59e0b" : (isDrop ? "#10b981" : (isUnavailable ? "#e07a1f" : "#0e7c6b"));
      const markerBg = isSurge ? "rgba(245,158,11,0.15)" : (isDrop ? "rgba(16,185,129,0.15)" : (isUnavailable ? "rgba(224,122,31,0.15)" : "rgba(14,124,107,0.15)"));

      // Wrapper with 0 width/height ensures Mapbox calculates 0 offset,
      // and we manually position the marker center using left/top on the inner container.
      const el = document.createElement("div");
      el.style.cssText = "width: 0px; height: 0px;";

      const markerContainer = document.createElement("div");
      markerContainer.className = "property-map-marker";
      markerContainer.style.cssText = `
        position: absolute;
        left: -14px;
        top: -14px;
        width: 28px;
        height: 28px;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
      `;

      const inner = document.createElement("div");
      inner.style.cssText = `
        width: 100%;
        height: 100%;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        border: 2px solid ${markerColor};
        background: ${markerBg};
        box-shadow: 0 2px 6px rgba(0,0,0,0.4);
        transition: transform 0.15s ease-out;
      `;
      inner.innerHTML = `<svg width="12" height="12" viewBox="0 0 24 24" fill="${markerColor}"><circle cx="12" cy="12" r="6"/></svg>`;
      
      markerContainer.appendChild(inner);

      // WS4: labelled markers. Each marker carries its rate, or Taken
      // when the listing is taken for the chosen dates.
      const markerLabel = document.createElement("div");
      markerLabel.style.cssText = "position:absolute;left:30px;top:50%;transform:translateY(-50%);white-space:nowrap;font-size:10px;font-weight:600;font-family:system-ui,sans-serif;padding:1px 5px;border-radius:3px;background:rgba(15,20,27,0.85);color:#ffffff;pointer-events:none";
      markerLabel.textContent = prop.is_available
        ? (prop.nightly_rate != null
          ? `${prop.currency === "USD" ? "$" : prop.currency}${prop.nightly_rate.toFixed(0)}`
          : "No rate")
        : "Taken";
      markerContainer.appendChild(markerLabel);

      el.appendChild(markerContainer);

      markerContainer.addEventListener("mouseenter", () => { inner.style.transform = "scale(1.2)"; });
      markerContainer.addEventListener("mouseleave", () => { inner.style.transform = "scale(1)"; });

      // Popup content, built with DOM nodes and textContent (SEC-02).
      // Database fields are never placed into an HTML string, so markup in
      // a property name, market, platform, currency or URL renders as plain
      // text instead of running in the visitor browser.
      // WS4: a taken listing reads "Taken for these dates" in amber,
      // with its last seen rate when the row carries one. Never
      // "Booked": the data cannot tell a booking apart from a host
      // block.
      const rateStr = prop.nightly_rate != null
        ? `${prop.is_available ? "" : "Last seen "}${prop.currency === "USD" ? "$" : prop.currency}${prop.nightly_rate.toFixed(0)}/night`
        : "No current rate";

      const pctColor = isSurge ? "#fbbf24" : (isDrop ? "#34d399" : "#9ca3af");
      const pctBadge = isSurge ? "▲ SURGE" : (isDrop ? "▼ DROP" : "");

      const popupEl = document.createElement("div");
      popupEl.style.cssText = "font-family:system-ui,sans-serif;font-size:12px;padding:4px 0;color:#e5e7eb";

      const nameEl = document.createElement("div");
      nameEl.style.cssText = "font-weight:600;font-size:13px;margin-bottom:4px;color:#9ca3af";
      nameEl.textContent = prop.property_name;
      popupEl.appendChild(nameEl);

      const marketEl = document.createElement("div");
      marketEl.style.cssText = "color:#9ca3af;margin-bottom:6px";
      marketEl.textContent = `${prop.market} · ${prop.platform}`;
      popupEl.appendChild(marketEl);

      const rateEl = document.createElement("div");
      rateEl.style.cssText = `font-weight:700;font-size:14px;color:${isSurge ? "#f59e0b" : isDrop ? "#10b981" : isUnavailable ? "#e07a1f" : "#0e7c6b"};margin-bottom:2px`;
      rateEl.textContent = rateStr;
      popupEl.appendChild(rateEl);

      if (prop.pct_above_trailing_avg != null) {
        const pctEl = document.createElement("div");
        pctEl.style.cssText = `color:${pctColor};font-size:11px;margin-bottom:4px;display:flex;align-items:center;gap:4px`;
        const pctText = document.createElement("span");
        pctText.textContent = `${prop.pct_above_trailing_avg > 0 ? "▲ +" : (prop.pct_above_trailing_avg < 0 ? "▼ " : "")}${prop.pct_above_trailing_avg.toFixed(1)}% vs 7d avg`;
        pctEl.appendChild(pctText);
        if (pctBadge) {
          const badgeEl = document.createElement("span");
          badgeEl.style.cssText = "font-size:9px;font-weight:700;padding:1px 4px;border-radius:3px;background:rgba(255,255,255,0.1);border:1px solid currentColor";
          badgeEl.textContent = pctBadge;
          pctEl.appendChild(badgeEl);
        }
        popupEl.appendChild(pctEl);
      }

      const availEl = document.createElement("div");
      availEl.style.cssText = `color:${prop.is_available ? "#0e7c6b" : "#e07a1f"};font-size:11px;font-weight:${prop.is_available ? "400" : "600"}`;
      availEl.textContent = prop.is_available ? "✓ Open" : "Taken for these dates";
      popupEl.appendChild(availEl);

      if (prop.url) {
        const linkEl = document.createElement("a");
        linkEl.setAttribute("href", prop.url);
        linkEl.setAttribute("target", "_blank");
        linkEl.setAttribute("rel", "noopener noreferrer");
        linkEl.style.cssText = "display:inline-block;margin-top:6px;color:#0b84c6;font-size:11px;text-decoration:none";
        // FE-12: the external listing link stays, labelled as leaving
        // the site.
        linkEl.textContent = "View listing (leaves this site) →";
        popupEl.appendChild(linkEl);
      }

      // FE-12: link to the property detail page on this site.
      // Navigates inside the app when the page passed a callback, so
      // the link never does a full page load.
      const detailEl = document.createElement("a");
      detailEl.setAttribute("href", `/real-estate/${prop.property_id}`);
      detailEl.style.cssText = "display:inline-block;margin-top:6px;margin-left:10px;color:#0b84c6;font-size:11px;text-decoration:none";
      detailEl.textContent = "View details →";
      if (onViewDetails) {
        detailEl.addEventListener("click", (e) => {
          e.preventDefault();
          onViewDetails(prop.property_id);
        });
      }
      popupEl.appendChild(detailEl);

      const popup = new mapboxgl.Popup({ offset: 16, closeButton: true, maxWidth: "260px" })
        .setDOMContent(popupEl);

      const marker = new mapboxgl.Marker({ element: el })
        .setLngLat([prop.longitude, prop.latitude])
        .setPopup(popup)
        .addTo(mapRef.current!);

      // FE-09 fix: clicking a marker picks the property for the page,
      // the same as picking it in the table or the chart dropdown.
      // The popup still opens on the same click.
      if (onSelectProperty) {
        markerContainer.addEventListener("click", () => {
          onSelectProperty(prop.property_id);
        });
      }

      markersRef.current.push(marker);
    });

    // WS4: fit the default market (the active market, or the market
    // with the most mapped properties), not the whole globe. Only
    // refits when the target market changes.
    if (defaultMarket) {
      const fitKey = `${activeMarket ?? "all"}|${defaultMarket.market}`;
      if (lastFitKeyRef.current !== fitKey) {
        lastFitKeyRef.current = fitKey;
        fitMapToProperties(defaultMarket.props);
      }
    }
  }, [mapReady, properties, activeMarket, activeCountry, defaultMarket, fitMapToProperties, onSelectProperty, onViewDetails]);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        {/* FE-31: on a phone the heading reads on one line with the
            count below it, instead of the two sharing a cramped row. */}
        <div className="flex flex-col gap-0.5 sm:flex-row sm:items-center sm:gap-2">
          <div className="flex items-center gap-2">
            <MapPin className="size-4 text-primary shrink-0" />
            <h4 className="font-semibold text-foreground">Property Locations</h4>
          </div>
          {!loading && properties.length > 0 && (
            <span className="text-xs text-muted-foreground ml-6 sm:ml-1">
              {totalProperties && totalProperties > properties.length 
                // DAT-14: the unmapped rows are not missing coordinates.
                // Every active property has latitude and longitude; these
                // rows have no rate history in the last 7 days, so the
                // map never receives them. The count comes from the same
                // rows the map renders.
                ? `${properties.length} of ${totalProperties} mapped (${totalProperties - properties.length} without recent rate data)`
                : `${properties.length} tracked ${properties.length === 1 ? "property" : "properties"}`}
            </span>
          )}
        </div>

        {/* Quick Region Jump Pills */}
        {availableCountries.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => fitMapToProperties(properties)}
              className="text-[10px] px-2 py-0.5 rounded border border-border bg-card hover:bg-muted text-muted-foreground hover:text-foreground transition-colors font-medium cursor-pointer"
              title="Fit all mapped properties into view"
            >
              Fit All ({properties.length})
            </button>
            {availableCountries.map((c) => {
              const count = properties.filter(p => getMarketCountry(p.market) === c).length;
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => {
                    const countryProps = properties.filter(p => getMarketCountry(p.market) === c);
                    fitMapToProperties(countryProps);
                  }}
                  className="text-[10px] px-2 py-0.5 rounded border border-border bg-card hover:bg-muted text-muted-foreground hover:text-foreground transition-colors font-medium flex items-center gap-1 cursor-pointer"
                  title={`Focus on ${c} (${count} properties)`}
                >
                  <span>{getCountryFlag(c)}</span>
                  <span>{c} ({count})</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
      <p className="text-[10px] text-muted-foreground -mt-1">
        Geographic distribution of tracked inventory, coloured by open and taken status and pricing anomalies.
      </p>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-4 text-[10px] text-muted-foreground">
        <span className="flex items-center gap-1">
          <span className="inline-block w-2.5 h-2.5 rounded-none bg-[#0e7c6b]/80 border border-[#0e7c6b]" />
          Open
        </span>
        <span className="flex items-center gap-1">
          <span className="inline-block w-2.5 h-2.5 rounded-none bg-amber-500/30 border border-amber-500" />
          Rate spike ≥ 25%
        </span>
        <span className="flex items-center gap-1">
          <span className="inline-block w-2.5 h-2.5 rounded-none bg-[#e07a1f]/30 border border-[#e07a1f]" />
          Taken for these dates
        </span>
      </div>

      <div className="relative w-full jd-cool-card border border-border overflow-hidden">
        {/* Loading skeleton */}
        {loading && (
          <div className="absolute inset-0 bg-muted/20 animate-pulse flex items-center justify-center z-10">
            <span className="text-xs text-muted-foreground">Loading map…</span>
          </div>
        )}

        {/* FE-06: missing Mapbox key message, naming the key only. */}
        {mapError && (
          <div className="absolute inset-0 flex flex-col items-center justify-center z-10 bg-card/80 gap-2">
            <MapPin className="size-6 text-muted-foreground opacity-40" />
            <p className="text-xs text-muted-foreground">Map unavailable: the {mapError} key is not set.</p>
          </div>
        )}

        {/* FE-20: a failed style load names the failure and offers a
            retry that recreates the map, instead of a blank panel. */}
        {!loading && !mapError && mapLoadError && (
          <div className="absolute inset-0 flex flex-col items-center justify-center z-10 bg-card/80 gap-2">
            <MapPin className="size-6 text-muted-foreground opacity-40" />
            <p className="text-xs text-muted-foreground text-center px-4">{mapLoadError}</p>
            <button
              type="button"
              onClick={retryMap}
              className="text-xs font-medium px-3 py-1.5 rounded-full border border-border text-foreground hover:bg-muted/60 transition-colors"
            >
              Retry map
            </button>
          </div>
        )}

        {/* No coordinates message */}
        {!loading && !mapError && !mapLoadError && properties.length === 0 && (
          <div className="absolute inset-0 flex flex-col items-center justify-center z-10 bg-card/80 gap-2">
            <MapPin className="size-6 text-muted-foreground opacity-40" />
            <p className="text-xs text-muted-foreground">No coordinate data yet. Latitude and longitude will populate after the view update runs.</p>
          </div>
        )}

        {/* Map container — always rendered so Mapbox can attach */}
        <div
          ref={mapContainerRef}
          style={{ height: "380px", width: "100%" }}
          className="bg-muted/10"
        />
      </div>
    </div>
  );
}
