import { Download, FileText, Github, Linkedin, Mail } from "lucide-react";
import { LogoIcon } from "@/components/ui/Logo";
import { scrollToHash } from "@/lib/portfolio-scroll";
import { portfolioSelectors } from "@/data/selectors";

export function PortfolioFooter() {
  const profile = portfolioSelectors.getProfile();
  const site = portfolioSelectors.getSite();
  const navItems = portfolioSelectors.getPortfolioNav();
  const cvPdfUrl = site?.cvPdf || "/cv/John_Albarka_Ibrahim_CV.pdf";
  const cvDocxUrl = site?.cvDocx || "/cv/John_Albarka_Ibrahim_CV.docx";

  const scrollToSection = (id: string) => {
    window.history.replaceState(null, "", `#${id}`);
    scrollToHash(id);
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    window.history.replaceState(null, "", window.location.pathname);
  };

  return (
    <footer className="w-full border-t border-border bg-card mt-24 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-8 border-b border-border/60">
          {/* Brand block */}
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <LogoIcon className="size-6 shrink-0" />
              <button
                type="button"
                onClick={scrollToTop}
                className="text-left font-bold text-base text-foreground tracking-tight hover:opacity-80 transition-opacity cursor-pointer"
              >
                {profile?.name || "John Albarka Ibrahim"}
              </button>
            </div>
            <p className="text-xs font-mono text-muted-foreground">
              {profile?.title || "Applied AI Engineer"} · Production Systems & Agentic Architectures
            </p>
          </div>

          {/* In-page section anchors */}
          <nav className="flex flex-wrap items-center gap-4 text-xs font-mono" aria-label="Footer section navigation">
            {navItems.map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => scrollToSection(link.target.replace(/^#/, ""))}
                className="text-muted-foreground hover:text-foreground transition-colors cursor-pointer min-h-[44px] flex items-center"
              >
                {link.label}
              </button>
            ))}
          </nav>

          {/* Social & Direct Contact Links */}
          <div className="flex items-center gap-3">
            <a
              href={site?.github ?? ""}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub Profile"
              className="size-11 rounded-sm border border-border bg-background flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
            >
              <Github className="size-4" />
            </a>
            <a
              href={site?.linkedin ?? ""}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn Profile"
              className="size-11 rounded-sm border border-border bg-background flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
            >
              <Linkedin className="size-4" />
            </a>
            <a
              href={`mailto:${site?.email ?? ""}`}
              aria-label="Email John Albarka Ibrahim"
              className="size-11 rounded-sm border border-border bg-background flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
            >
              <Mail className="size-4" />
            </a>
            <a
              href="/"
              className="min-h-11 inline-flex items-center text-xs font-mono text-primary underline-offset-4 hover:underline"
            >
              For businesses
            </a>
          </div>
        </div>

        {/* Bottom bar with CV downloads and copyright */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs font-mono text-muted-foreground">
          <div className="flex flex-wrap items-center gap-3">
            <a
              href={cvPdfUrl}
              download="John_Albarka_Ibrahim_CV.pdf"
              className="inline-flex items-center gap-1.5 hover:text-foreground transition-colors min-h-[44px]"
            >
              <Download className="size-3.5" />
              <span>Download CV (PDF)</span>
            </a>
            <span>·</span>
            <a
              href={cvDocxUrl}
              download="John_Albarka_Ibrahim_CV.docx"
              className="inline-flex items-center gap-1.5 hover:text-foreground transition-colors min-h-[44px]"
            >
              <FileText className="size-3.5" />
              <span>Download Word (DOCX)</span>
            </a>
          </div>

          <div>
            <span>© {new Date().getFullYear()} John Albarka Ibrahim. All rights reserved.</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
