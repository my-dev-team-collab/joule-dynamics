import { lazy, Suspense, useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { ThemeProvider } from "@/components/theme-provider";
import SeoManager from "@/components/seo/SeoManager";
import { ScrollToHash } from "@/components/portfolio/ScrollToHash";

const HomePage = lazy(() => import("@/pages/HomePage"));
const RealEstatePage = lazy(() => import("@/pages/RealEstatePage"));
const RealEstateDetailPage = lazy(() => import("@/pages/RealEstateDetailPage"));
const PortfolioPage = lazy(() => import("@/pages/PortfolioPage"));
const WheelchairDemoPage = lazy(() => import("@/pages/WheelchairDemoPage"));
const NotFound = lazy(() => import("@/components/sections/NotFound"));

function RouteLoading() {
  return <div className="sr-only" role="status">Loading page</div>;
}

function RouteFocus() {
  const location = useLocation();
  useEffect(() => {
    // A case study opens as an overlay on the home page, not a new page:
    // focusing the first heading would scroll the page behind it to the
    // top, so case routes are left alone entirely.
    if (location.pathname.startsWith("/case-studies/")) return;
    const heading = document.querySelector<HTMLElement>("h1");
    if (!heading) return;
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }, [location.pathname]);
  return null;
}

export default function App() {
  return (
    <ThemeProvider defaultTheme="dark" storageKey="joule-ui-theme">
      <BrowserRouter>
        <SeoManager />
        <RouteFocus />
        <ScrollToHash />
        <div className="min-h-screen bg-background text-foreground antialiased selection:bg-primary selection:text-primary-foreground">
          <Suspense fallback={<RouteLoading />}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/case-studies/:id" element={<HomePage />} />
              <Route path="/real-estate" element={<RealEstatePage />} />
              <Route path="/real-estate/:id" element={<RealEstateDetailPage />} />
              <Route path="/portfolio" element={<PortfolioPage />} />
              <Route path="/wheelchair-demo" element={<WheelchairDemoPage />} />
              <Route path="/wheelchair" element={<Navigate to="/wheelchair-demo" replace />} />
              <Route path="/audit" element={<Navigate to="/#contact" replace />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </div>
      </BrowserRouter>
    </ThemeProvider>
  );
}
