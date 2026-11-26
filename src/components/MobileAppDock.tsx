import { Activity, Clock3, FileAudio, Home, Paintbrush, Shield, Upload } from "lucide-react";
import { cn } from "../utils/cn";

export interface MobileAppDockProps {
  currentView: "site" | "app" | "theme";
  currentTab?: string;
  onOpenHome: () => void;
  onOpenAppTab: (tab: string) => void;
  onOpenTheme: () => void;
}

export function MobileAppDock({
  currentView,
  currentTab,
  onOpenHome,
  onOpenAppTab,
  onOpenTheme,
}: MobileAppDockProps) {
  const tabs = [
    {
      id: "home",
      label: "Home",
      icon: Home,
      action: onOpenHome,
      isActive: currentView === "site",
    },
    {
      id: "overview",
      label: "Dashboard",
      icon: Activity,
      action: () => onOpenAppTab("overview"),
      isActive: currentView === "app" && (currentTab === "overview" || currentTab === "report"),
    },
    {
      id: "upload",
      label: "Upload",
      icon: Upload,
      action: () => onOpenAppTab("upload"),
      isActive: currentView === "app" && currentTab === "upload",
      badge: "AI",
    },
    {
      id: "history",
      label: "Archive",
      icon: Clock3,
      action: () => onOpenAppTab("history"),
      isActive: currentView === "app" && currentTab === "history",
    },
    {
      id: "theme",
      label: "Themes",
      icon: Paintbrush,
      action: onOpenTheme,
      isActive: currentView === "theme",
    },
  ];

  return (
    <nav
      className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom,0.75rem))] z-50 flex items-center justify-around rounded-[24px] border border-white/18 bg-[rgba(10,12,18,0.82)] px-2 py-2 backdrop-blur-[36px] shadow-[0_20px_50px_rgba(0,0,0,0.85)] md:hidden"
      aria-label="Mobile Navigation Dock"
    >
      {tabs.map((tab) => {
        const Icon = tab.icon;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={tab.action}
            className={cn(
              "relative flex flex-col items-center justify-center gap-1 rounded-xl px-3 py-1.5 transition-all duration-200 active:scale-90",
              tab.isActive
                ? "bg-white text-black font-semibold shadow-[0_4px_16px_rgba(255,255,255,0.4)] scale-105"
                : "text-white/60 hover:text-white"
            )}
          >
            <div className="relative">
              <Icon className="h-4 w-4" strokeWidth={tab.isActive ? 2.5 : 2} />
              {tab.badge && !tab.isActive && (
                <span className="absolute -top-1 -right-2 rounded-full bg-[#E15B48] px-1 py-0.2 text-[6.5px] font-bold text-white shadow-sm">
                  {tab.badge}
                </span>
              )}
            </div>
            <span className="mono text-[8.5px] tracking-tight">{tab.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
