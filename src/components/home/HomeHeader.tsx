import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { LogoIcon } from "@/components/ui/Logo";
import type { HomeData } from "@/data/home.schema";

type Props = {
  data: HomeData;
  nav: Array<{ label: string; target: string }>;
  activeSection: string;
};

export function HomeHeader({ data, nav, activeSection }: Props) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    menuRef.current?.querySelector<HTMLAnchorElement>("a")?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
        return;
      }
      if (event.key !== "Tab" || !menuRef.current) return;
      const focusable = [...menuRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled])',
      )];
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable.at(-1);
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  function closeMenu() {
    setMenuOpen(false);
  }

  function focusSection(target: string) {
    closeMenu();
    const id = target.replace(/^#/, "");
    window.requestAnimationFrame(() => {
      const section = document.getElementById(id);
      const heading = section?.querySelector<HTMLElement>("h2");
      if (heading) {
        heading.tabIndex = -1;
        heading.focus({ preventScroll: true });
      }
    });
  }

  return (
    <header className="home-header sticky top-0 z-40 border-b border-border bg-background">
      <div className="mx-auto flex h-14 max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-6">
        <a
          href="#top"
          className="home-wordmark inline-flex shrink-0 items-center gap-2 font-heading text-xl font-bold tracking-tight text-foreground"
          aria-label={`${data.footer.brand} home`}
        >
          <LogoIcon className="h-5 w-5 shrink-0" />
          {data.footer.brand}
        </a>

        <nav aria-label="Main navigation" className="hidden items-center gap-5 lg:flex">
          {nav.map((item) => {
            const target = item.target.replace(/^#/, "");
            return (
              <a
                key={item.target}
                href={item.target}
                aria-current={activeSection === target ? "location" : undefined}
                className="font-mono text-[11px] uppercase tracking-wide text-muted-foreground transition-colors hover:text-foreground aria-[current=location]:text-primary"
              >
                {item.label}
              </a>
            );
          })}
          <Link
            to={data.nav.portfolioLink.href}
            className="font-mono text-[11px] uppercase tracking-wide text-muted-foreground hover:text-foreground"
          >
            {data.nav.portfolioLink.label}
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <a
            href={data.nav.cta.target}
            className="hidden min-h-11 items-center border border-primary px-3 font-mono text-xs font-medium text-primary transition-colors hover:bg-primary hover:text-primary-foreground sm:inline-flex"
          >
            {data.nav.cta.label}
          </a>
          <ThemeToggle />
          <button
            ref={menuButtonRef}
            type="button"
            className="inline-flex size-11 items-center justify-center border border-border text-foreground lg:hidden"
            aria-label={menuOpen ? data.ui.closeMenu : data.ui.menu}
            aria-expanded={menuOpen}
            aria-controls="home-mobile-menu"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X aria-hidden="true" size={18} /> : <Menu aria-hidden="true" size={18} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          ref={menuRef}
          id="home-mobile-menu"
          aria-label="Mobile navigation"
          className="home-mobile-menu fixed inset-x-0 bottom-0 top-14 z-40 overflow-y-auto border-t border-border bg-background px-5 py-6 lg:hidden"
        >
          <div className="mx-auto flex max-w-[1200px] flex-col">
            {nav.map((item) => (
              <a
                key={item.target}
                href={item.target}
                aria-current={activeSection === item.target.slice(1) ? "location" : undefined}
                onClick={() => focusSection(item.target)}
                className="border-b border-border py-5 font-mono text-sm uppercase tracking-wide text-foreground"
              >
                {item.label}
              </a>
            ))}
            <Link
              to={data.nav.portfolioLink.href}
              onClick={closeMenu}
              className="border-b border-border py-5 font-mono text-sm uppercase tracking-wide text-foreground"
            >
              {data.nav.portfolioLink.label}
            </Link>
            <a
              href={data.nav.cta.target}
              onClick={closeMenu}
              className="mt-6 flex min-h-12 items-center justify-center border border-primary bg-primary px-4 font-mono text-sm font-medium text-primary-foreground"
            >
              {data.nav.cta.label}
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
