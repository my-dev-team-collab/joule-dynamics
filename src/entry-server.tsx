import { renderToString } from "react-dom/server";
import { MemoryRouter, Navigate, Route, Routes } from "react-router-dom";
import { ThemeProvider } from "@/components/theme-provider";
import { links, profile, seo, site } from "virtual:config/seo";
import { home } from "virtual:config/home";
import { buildHead } from "@/lib/build-head";
import HomePage from "@/pages/HomePage";
import PortfolioPage from "@/pages/PortfolioPage";
import LiveSystems from "@/pages/LiveSystems";
import RealEstatePage from "@/pages/RealEstatePage";

export function render(route: string): string {
  return renderToString(
    <ThemeProvider defaultTheme="dark" storageKey="joule-ui-theme">
      <MemoryRouter initialEntries={[route]}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/portfolio" element={<PortfolioPage />} />
          <Route path="/live-systems" element={<LiveSystems />} />
          <Route path="/real-estate" element={<RealEstatePage />} />
          <Route path="/wheelchair-demo" element={<Navigate to="/" replace />} />
          <Route path="/case-studies/:id" element={<HomePage />} />
        </Routes>
      </MemoryRouter>
    </ThemeProvider>,
  );
}

export function renderPage(route: string): { body: string; head: string; title: string; indexable: boolean } {
  const caseMatch = route.match(/^\/case-studies\/([\w-]+)$/);
  const useCase = caseMatch
    ? home.useCases.find((item) => item.id === caseMatch[1])
    : undefined;
  const head = buildHead(route, { profile, site, links, seo, useCase });
  return { body: render(route), head: head.headHtml, title: head.title, indexable: head.indexable };
}
