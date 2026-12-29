import { Link } from "react-router-dom";
import { LogoIcon } from "@/components/ui/Logo";
import type { HomeData } from "@/data/home.schema";

type Props = { data: HomeData };

function isInternalLink(href: string): boolean {
  return href.startsWith("/");
}

export function HomeFooter({ data }: Props) {
  return (
    <footer className="home-footer">
      <div className="home-footer-inner home-reveal">
        <div>
          <a href="#top" className="home-wordmark inline-flex items-center gap-2 font-heading text-xl font-bold text-foreground">
            <LogoIcon className="h-5 w-5 shrink-0" />
            {data.footer.brand}
          </a>
          <p>{data.footer.note}</p>
          <a href={`mailto:${data.footer.email}`}>{data.footer.email}</a>
        </div>
        <nav aria-label="Footer links">
          {data.footer.links.map((item) => (
            isInternalLink(item.href)
              ? <Link key={item.id} to={item.href}>{item.label}</Link>
              : <a key={item.id} href={item.href} target="_blank" rel="noreferrer">{item.label}</a>
          ))}
        </nav>
        <small>{data.footer.copyright}</small>
      </div>
    </footer>
  );
}
