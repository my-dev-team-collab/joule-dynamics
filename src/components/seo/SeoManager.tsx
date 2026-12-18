import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { links, profile, seo, site } from "virtual:config/seo";
import { applyHead, buildHead } from "@/lib/build-head";

export default function SeoManager() {
  const { pathname } = useLocation();

  useEffect(() => {
    if (pathname.startsWith("/case-studies/")) return;
    const isKnownRoute = (seo?.routes ?? []).some((route) => route.path === pathname);
    if (!isKnownRoute) {
      document.title = "Page Not Found | Joule Dynamics";
      const description = document.head.querySelector<HTMLMetaElement>('meta[name="description"]');
      if (description) description.content = "The requested Joule Dynamics page could not be found.";
      document.head.querySelector('link[rel="canonical"]')?.remove();
      return;
    }
    const result = buildHead(pathname, { profile, site, links, seo });
    applyHead(result, seo?.siteName, `${profile.name} | ${seo?.siteName ?? "Joule Dynamics"}`);
  }, [pathname]);

  return null;
}
