import { renderToString } from "react-dom/server";
import { MemoryRouter, Navigate, Route, Routes } from "react-router-dom";
import { ThemeProvider } from "@/components/theme-provider";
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
