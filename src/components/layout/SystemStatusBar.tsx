/**
 * SystemStatusBar.tsx
 * Repurposed (revamp): adds the Dev Hub badge + tooltip from config.devHub.
 * The badge turns the Vercel subdomain from a potential credibility gap
 * into a transparency signal.
 */
import { useEffect, useState } from "react";
import { devHub } from "virtual:config/devHub";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { LogoIcon, LogoLockup } from "@/components/ui/Logo";
import { Menu, X } from "lucide-react";
import { backendGet } from "@/lib/backendClient";

// Telemetry was removed in Stage 2 Phase 1 (SEC-01): the header read
// v_latest_telemetry direct from Supabase, and that view does not exist
// live, so the fetch always failed.

export function SystemStatusBar() {
  const [tooltipVisible, setTooltipVisible] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  // FE-19: backend health from /api/v1/ready on mount. "ok" while the
  // check has not run yet, so the bar renders clean on first paint;
  // "degraded" when the check fails, with a note in the header.
  const [backendHealth, setBackendHealth] = useState<"ok" | "degraded">("ok");

  useEffect(() => {
    // FE-19 fix: /api/v1/ready answers {"status": "ready", ...} when
    // the backend is up, not "ok". Checking for "ok" marked the
    // backend degraded on every page although it was healthy. A
    // non-200 (503 when a dependency is down) still throws below and
    // shows the badge, as intended.
    backendGet<{ status: string }>("/api/v1/ready")
      .then((res) => {
        if (res?.status !== "ready" && res?.status !== "ok") setBackendHealth("degraded");
      })
      .catch(() => setBackendHealth("degraded"));
  }, []);


  const navLinks = [
    { label: "Solutions", href: "/#solutions" },
    { label: "Portfolio", href: "/portfolio" },
    { label: "Real Estate", href: "/real-estate" },
    { label: "How It Works", href: "/#how-it-works" },
    { label: "About", href: "/#about" },
    { label: "Get Audit", href: "/#contact" },
  ];

  return (
    <nav className="fixed top-0 w-full z-50 border-b border-border bg-background/80 backdrop-blur">
      <div className="container mx-auto px-4 h-12 flex items-center justify-between gap-4">

        {/* Left: Brand slug & Desktop Nav */}
        <div className="flex items-center gap-6">
          <span className="shrink-0 flex items-center">
            <a href="/" className="hover:opacity-80 transition-opacity flex items-center">
              {/* Icon-only on mobile, full lockup on sm+ */}
              <LogoIcon className="h-5 w-auto sm:hidden" />
              <span className="hidden sm:block">
                <LogoLockup />
              </span>
            </a>
          </span>

          {/* Desktop Nav */}
          <div className="hidden lg:flex items-center gap-6">
            {navLinks.map((link) => (
              <a 
                key={link.label}
                href={link.href} 
                className="font-sans text-sm font-medium text-muted-foreground hover:text-foreground transition-colors whitespace-nowrap"
              >
                {link.label}
              </a>
            ))}
          </div>
        </div>

        {/* Center / Right: Dev Hub badge + telemetry + theme toggle */}
        <div className="flex items-center gap-3 ml-auto">

          {/* FE-19: degraded note when the backend health check fails. */}
          {backendHealth === "degraded" && (
            <span
              className="hidden sm:inline-flex items-center gap-1.5 rounded-sm border border-red-500/40 bg-red-500/10 px-2 py-1 text-xs font-medium text-red-500"
              title="The backend health check failed. Live data may be stale."
            >
              <span className="size-1.5 rounded-full bg-red-500" />
              Backend degraded
            </span>
          )}

          {/* Dev Hub Badge */}
          <div className="relative hidden sm:flex">
            <button
              type="button"
              className="
                flex items-center gap-1.5 rounded-sm border border-border
                bg-warning text-warning-foreground px-2.5 py-1 font-mono text-xs
                font-semibold hover:opacity-90 transition-opacity cursor-help
              "
              aria-label={devHub.tooltip}
              onMouseEnter={() => setTooltipVisible(true)}
              onMouseLeave={() => setTooltipVisible(false)}
              onFocus={() => setTooltipVisible(true)}
              onBlur={() => setTooltipVisible(false)}
            >
              {devHub.badgeLabel}
            </button>

            {/* Tooltip */}
            {tooltipVisible && (
              <div
                role="tooltip"
                className="
                  absolute top-full left-0 mt-2 z-50 w-72 rounded-sm border border-border
                  bg-popover p-3 text-xs text-muted-foreground leading-relaxed shadow-lg
                "
              >
                {devHub.tooltip}
              </div>
            )}
          </div>

          {/* Theme toggle: always visible */}
          <ThemeToggle />

          {/* Mobile menu toggle */}
          <button 
            className="lg:hidden text-muted-foreground hover:text-foreground p-1"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav Dropdown */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-border bg-background px-4 py-3">
          <div className="flex flex-col gap-3">
            {navLinks.map((link) => (
              <a 
                key={link.label}
                href={link.href} 
                onClick={() => setMobileMenuOpen(false)}
                className="font-sans text-sm font-medium text-muted-foreground hover:text-foreground transition-colors py-1"
              >
                {link.label}
              </a>
            ))}
          </div>
        </div>
      )}
    </nav>
  );
}
