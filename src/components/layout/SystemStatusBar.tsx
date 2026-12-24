/**
 * SystemStatusBar.tsx
 * Repurposed (revamp): adds the Dev Hub badge + tooltip from config.devHub.
 * The badge turns the Vercel subdomain from a potential credibility gap
 * into a transparency signal.
 */
import { useState } from "react";
import { devHub } from "virtual:config/devHub";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { LogoIcon, LogoLockup } from "@/components/ui/Logo";
import { Menu, X } from "lucide-react";

// Telemetry was removed in Stage 2 Phase 1 (SEC-01): the header read
// v_latest_telemetry direct from Supabase, and that view does not exist
// live, so the fetch always failed. The header points at the backend
// health route instead in Phase 10 (FE-19).

export function SystemStatusBar() {
  const [tooltipVisible, setTooltipVisible] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);


  const navLinks = [
    { label: "Solutions", href: "/#solutions" },
    { label: "Portfolio", href: "/portfolio" },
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
