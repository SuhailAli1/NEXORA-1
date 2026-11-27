import { useEffect, useRef, useState } from "react";
import { HomePage } from "./site/pages/HomePage";
import { TechnologyPage } from "./site/pages/TechnologyPage";
import { ScenariosPage } from "./site/pages/ScenariosPage";
import { PrivacyPage } from "./site/pages/PrivacyPage";
import { DashboardApp, type DashboardTab } from "./app/DashboardApp";
import { ThemePage } from "./site/ThemePage";
import { SiteNav } from "./site/SiteNav";
import { MobileAppDock } from "./components/MobileAppDock";
import { MagneticCursor } from "./components/ui/magnetic-cursor";
import { CosmicBackground } from "./components/CosmicBackground";
import { InitialLoadingScreen, TopNavigationLaser } from "./components/PageTransitionLoader";

export type PageRoute = "home" | "technology" | "scenarios" | "privacy";
export type ViewMode = "site" | "app" | "theme";

const VALID_TABS: DashboardTab[] = ["overview", "upload", "record", "live", "report", "history", "settings"];

export default function App() {
  const [view, setView] = useState<ViewMode>("site");
  const [page, setPage] = useState<PageRoute>("home");
  const [tab, setTab] = useState<DashboardTab>("overview");
  const [scenarioId, setScenarioId] = useState<string>("REC-7041");
  const [isNavigating, setIsNavigating] = useState(false);
  const [pageFadeKey, setPageFadeKey] = useState(0);
  const savedScroll = useRef(0);

  const triggerTransition = () => {
    setIsNavigating(true);
    setPageFadeKey((k) => k + 1);
    const timer = setTimeout(() => setIsNavigating(false), 450);
    return timer;
  };

  const openApp = (next?: string, scenario?: string) => {
    triggerTransition();
    savedScroll.current = window.scrollY;
    const resolved = VALID_TABS.includes(next as DashboardTab) ? (next as DashboardTab) : "overview";
    setTab(resolved);
    if (scenario) setScenarioId(scenario);
    setView("app");
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  const openTheme = () => {
    triggerTransition();
    savedScroll.current = window.scrollY;
    setView("theme");
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  const exitApp = () => {
    triggerTransition();
    setView("site");
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  const navigateTo = (nextPage: string) => {
    triggerTransition();
    setView("site");
    setPage(nextPage as PageRoute);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Dynamic Tab Titles & Visual Indicators
  useEffect(() => {
    let baseTitle = "Nexora — AI Digital Protection & Scam Defense";
    if (view === "app") {
      baseTitle = "🛡️ Live Security Hub · Nexora";
    } else if (view === "theme") {
      baseTitle = "🎨 Palette Studio · Nexora";
    } else if (page === "technology") {
      baseTitle = "🧠 Neural Architecture · Nexora Zero-Trust";
    } else if (page === "scenarios") {
      baseTitle = "⚡ Forensic Scenarios · Nexora AI Defense";
    } else if (page === "privacy") {
      baseTitle = "🔒 Zero-Cloud Privacy Vault · Nexora";
    }

    document.title = baseTitle;

    // Sleek tab attention switcher when user switches away to another tab
    const handleVisibilityChange = () => {
      if (document.hidden) {
        document.title = "🛡️ Nexora Shield Active | Protected";
      } else {
        document.title = baseTitle;
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, [view, page]);

  return (
    <>
      {/* Initial Boot Loading Screen with Official Logo */}
      <InitialLoadingScreen />

      {/* Top Laser Progress Bar for Instant Smooth Navigation */}
      <TopNavigationLaser isNavigating={isNavigating} />

      {/* Dedicated Floating Magnetic Cursor (independent, unnested) */}
      <MagneticCursor
        magneticFactor={0.4}
        cursorSize={26}
        blendMode="exclusion"
        contrastBoost={1}
        disableOnTouch={true}
      />

      <div
        className="min-h-dvh relative transition-colors duration-300 pb-20 md:pb-0"
        style={{
          backgroundColor: "var(--color-bg)",
          color: "var(--color-text)",
        }}
      >
          <CosmicBackground />

          {/* Smooth Fade Transition Container */}
          <div key={pageFadeKey} className="animate-fade-in transition-all duration-300">
            {view === "site" && (
              <>
                <SiteNav
                  currentPage={page}
                  onNavigate={navigateTo}
                  onOpenApp={() => openApp("upload")}
                  onOpenLive={() => openApp("live")}
                  onOpenTheme={openTheme}
                />

                {page === "home" && (
                  <HomePage
                    onOpenApp={openApp}
                    onOpenTheme={openTheme}
                    onNavigate={navigateTo}
                  />
                )}

                {page === "technology" && (
                  <TechnologyPage
                    onNavigate={navigateTo}
                    onOpenApp={openApp}
                    onOpenTheme={openTheme}
                  />
                )}

                {page === "scenarios" && (
                  <ScenariosPage
                    onNavigate={navigateTo}
                    onOpenApp={openApp}
                    onOpenTheme={openTheme}
                    onRunScenario={(id) => openApp("overview", id)}
                  />
                )}

                {page === "privacy" && (
                  <PrivacyPage
                    onNavigate={navigateTo}
                    onOpenApp={openApp}
                    onOpenTheme={openTheme}
                  />
                )}
              </>
            )}

            {view === "app" && (
              <DashboardApp
                initialTab={tab}
                initialScenarioId={scenarioId}
                onExit={exitApp}
              />
            )}

            {view === "theme" && (
              <ThemePage onExit={exitApp} />
            )}
          </div>

          {/* Native Mobile App Dock */}
          <MobileAppDock
            currentView={view}
            currentTab={tab}
            onOpenHome={() => {
              navigateTo("home");
            }}
            onOpenAppTab={(t) => openApp(t)}
            onOpenTheme={openTheme}
          />
        </div>
    </>
  );
}
