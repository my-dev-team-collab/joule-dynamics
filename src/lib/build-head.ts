export type SeoRoute = {
  path: string;
  indexable: boolean;
  title: string;
  description: string;
  type: "website" | "profile";
};

export type SeoConfig = {
  siteName: string;
  siteUrl: string;
  caseStudyMinWords: number;
  routes: SeoRoute[];
};

export type HeadInput = {
  profile: { name: string; role: string };
  site: { email?: string };
  links: Array<{ id: string; href: string }>;
  seo: SeoConfig | null | undefined;
  useCase?: {
    id: string;
    title: string;
    plainSummary: string;
    challenge: string;
    howThisWorks: string;
    before: string;
    after: string;
    youGet: string[];
  };
};

export type HeadResult = {
  title: string;
  description: string;
  canonical: string;
  robots: string;
  ogImage: string;
  ogType: string;
  indexable: boolean;
  jsonLd: Record<string, unknown>;
  headHtml: string;
};

const PERSON_ID_PATH = "/portfolio#john-albarka-ibrahim";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function caseWordCount(useCase: NonNullable<HeadInput["useCase"]>): number {
  return [useCase.challenge, useCase.howThisWorks, useCase.before, useCase.after, ...useCase.youGet]
    .join(" ")
    .split(/\s+/)
    .filter(Boolean).length;
}

export function buildHead(pathname: string, input: HeadInput): HeadResult {
  const seo = input.seo;
  const siteUrl = (seo?.siteUrl ?? "").replace(/\/$/, "");
  const siteName = seo?.siteName ?? "Joule Dynamics";
  const organizationId = `${siteUrl}/#organization`;
  const personId = `${siteUrl}${PERSON_ID_PATH}`;
  const websiteId = `${siteUrl}/#website`;

  let title: string;
  let description: string;
  let indexable = true;
  let ogType: "website" | "profile" = "website";
  let ogImagePath = "/og/home.png";
  let isCasePage = false;

  const caseMatch = pathname.match(/^\/case-studies\/([\w-]+)$/);
  if (caseMatch && input.useCase) {
    const useCase = input.useCase;
    isCasePage = true;
    const derivedTitle = `${useCase.title} | ${siteName}`;
    title = derivedTitle.length > 60 ? `${useCase.title.slice(0, 57)}...` : derivedTitle;
    if (title.length > 60) title = `${useCase.title} | ${siteName}`.slice(0, 60);
    description = useCase.plainSummary.length > 160
      ? `${useCase.plainSummary.slice(0, 157)}...`
      : useCase.plainSummary;
    indexable = caseWordCount(useCase) >= (seo?.caseStudyMinWords ?? 200);
    ogImagePath = `/og/case-studies-${useCase.id}.png`;
  } else {
    const route = seo?.routes.find((candidate) => candidate.path === pathname);
    title = route?.title ?? `${siteName} | Production AI & Data Systems`;
    description = route?.description ?? `${siteName} is ${input.profile.name}'s engineering lab.`;
    indexable = route?.indexable ?? (pathname === "/" || pathname === "/portfolio");
    ogType = route?.type ?? "website";
    ogImagePath = pathname === "/portfolio" ? "/og/portfolio.png"
      : pathname === "/live-systems" ? "/og/live-systems.png"
      : pathname === "/real-estate" ? "/og/real-estate.png"
      : "/og/home.png";
  }

  const canonical = `${siteUrl}${pathname === "/" ? "" : pathname}`;
  const robots = indexable
    ? "index, follow"
    : isCasePage
      ? "noindex, follow"
      : "noindex, nofollow";
  const ogImage = `${siteUrl}${ogImagePath}`;

  const sameAs = input.links
    .filter((link) => ["linkedin", "github", "huggingface"].some((id) => link.id.toLowerCase().includes(id)))
    .map((link) => link.href);
  const huggingFace = "https://huggingface.co/JohnAlbarkaIbrahim";
  if (!sameAs.includes(huggingFace)) sameAs.push(huggingFace);

  const person = {
    "@type": "Person",
    "@id": personId,
    name: input.profile.name,
    jobTitle: "Applied AI Engineer",
    url: `${siteUrl}/portfolio`,
    email: input.site.email ?? "john.albarka.ibrahim@gmail.com",
    sameAs,
    worksFor: { "@id": organizationId },
  };
  const organization = {
    "@type": "Organization",
    "@id": organizationId,
    name: siteName,
    url: siteUrl,
    logo: `${siteUrl}/joule-dynamics.svg`,
    founder: { "@id": personId },
  };
  const website = {
    "@type": "WebSite",
    "@id": websiteId,
    name: siteName,
    url: siteUrl,
    publisher: { "@id": organizationId },
  };
  const graph: Record<string, unknown>[] = [organization, person, website];

  if (pathname === "/portfolio") {
    graph.push({
      "@type": "ProfilePage",
      "@id": `${siteUrl}/portfolio#profile`,
      url: `${siteUrl}/portfolio`,
      name: title,
      description,
      isPartOf: { "@id": websiteId },
      mainEntity: { "@id": personId },
    });
  } else if (pathname === "/") {
    graph.push({
      "@type": "WebPage",
      "@id": `${siteUrl}/#homepage`,
      url: siteUrl,
      name: title,
      description,
      isPartOf: { "@id": websiteId },
      about: { "@id": organizationId },
    });
  } else if (isCasePage && input.useCase) {
    graph.push({
      "@type": "WebPage",
      "@id": `${siteUrl}${pathname}#page`,
      url: canonical,
      name: title,
      description,
      isPartOf: { "@id": websiteId },
      about: { "@id": organizationId },
    });
    graph.push({
      "@type": "BreadcrumbList",
      "@id": `${siteUrl}${pathname}#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
        { "@type": "ListItem", position: 2, name: "Case Studies", item: `${siteUrl}/#case-studies` },
        { "@type": "ListItem", position: 3, name: input.useCase.title, item: canonical },
      ],
    });
  } else {
    graph.push({
      "@type": "WebPage",
      "@id": `${siteUrl}${pathname}#page`,
      url: canonical,
      name: title,
      description,
      isPartOf: { "@id": websiteId },
      about: { "@id": organizationId },
    });
  }

  const jsonLd = { "@context": "https://schema.org", "@graph": graph };
  const themeScript = `<script>(function(){try{var t=localStorage.getItem("joule-ui-theme")||"dark";if(t==="system"){t=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";}document.documentElement.classList.add(t);}catch(e){document.documentElement.classList.add("dark");}})();</script>`;

  const headHtml = [
    `<meta charset="UTF-8" />`,
    `<meta name="viewport" content="width=device-width, initial-scale=1.0" />`,
    `<link rel="icon" type="image/svg+xml" href="/joule-dynamics.svg" />`,
    `<title>${escapeHtml(title)}</title>`,
    `<meta name="description" content="${escapeHtml(description)}" />`,
    `<meta name="robots" content="${robots}" />`,
    `<meta name="author" content="${escapeHtml(input.profile.name)} | ${escapeHtml(siteName)}" />`,
    `<link rel="canonical" href="${escapeHtml(canonical)}" />`,
    `<meta property="og:title" content="${escapeHtml(title)}" />`,
    `<meta property="og:description" content="${escapeHtml(description)}" />`,
    `<meta property="og:type" content="${ogType}" />`,
    `<meta property="og:image" content="${escapeHtml(ogImage)}" />`,
    `<meta property="og:url" content="${escapeHtml(canonical)}" />`,
    `<meta property="og:site_name" content="${escapeHtml(siteName)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeHtml(title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(description)}" />`,
    `<meta name="twitter:image" content="${escapeHtml(ogImage)}" />`,
    `<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>`,
    themeScript,
  ].join("\n    ");

  return { title, description, canonical, robots, ogImage, ogType, indexable, jsonLd, headHtml };
}

export function applyHead(result: HeadResult, siteName = "Joule Dynamics", author?: string): void {
  document.title = result.title;
  if (author) {
    const authorMeta = document.head.querySelector<HTMLMetaElement>('meta[name="author"]');
    if (authorMeta) authorMeta.content = author;
  }
  const siteNameMeta = document.head.querySelector<HTMLMetaElement>('meta[property="og:site_name"]');
  if (siteNameMeta) siteNameMeta.content = siteName;
  const setMeta = (attribute: "name" | "property", key: string, content: string) => {
    let element = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
    if (!element) {
      element = document.createElement("meta");
      element.setAttribute(attribute, key);
      document.head.appendChild(element);
    }
    element.content = content;
  };
  setMeta("name", "description", result.description);
  setMeta("name", "robots", result.robots);
  setMeta("property", "og:title", result.title);
  setMeta("property", "og:description", result.description);
  setMeta("property", "og:type", result.ogType);
  setMeta("property", "og:image", result.ogImage);
  setMeta("property", "og:url", result.canonical);
  let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement("link");
    canonical.rel = "canonical";
    document.head.appendChild(canonical);
  }
  canonical.href = result.canonical;
  const existing = document.head.querySelector('script[data-seo-jsonld="true"]');
  existing?.remove();
  const jsonLd = document.createElement("script");
  jsonLd.type = "application/ld+json";
  jsonLd.dataset.seoJsonld = "true";
  jsonLd.textContent = JSON.stringify(result.jsonLd);
  document.head.appendChild(jsonLd);
}
