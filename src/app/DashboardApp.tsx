import {
  Activity,
  ArrowLeft,
  Bell,
  ChevronDown,
  ExternalLink,
  FileAudio,
  FlaskConical,
  History,
  Lock,
  Menu,
  Mic,
  Moon,
  Radio,
  Search,
  Shield,
  ShieldCheck,
  SlidersHorizontal,
  Sun,
  Upload,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "../utils/cn";
import { LiquidButton } from "../components/ui/liquid-glass-button";
import { OverviewPage } from "./pages/OverviewPage";
import { UploadPage } from "./pages/UploadPage";
import { ReportPage } from "./pages/ReportPage";
import { HistoryPage } from "./pages/HistoryPage";
import { SettingsPage } from "./pages/Settings";
import { LiveAnalysisPage } from "./pages/LiveAnalysisPage";
import { DualAudioRecorder } from "./pages/DualAudioRecorder";

export type DashboardTab = "overview" | "upload" | "record" | "live" | "report" | "history" | "settings";

const TABS: { id: DashboardTab; label: string; icon: typeof Activity }[] = [
  { id: "overview", label: "Dashboard", icon: Activity },
  { id: "upload", label: "Upload & Audit", icon: Upload },
  { id: "record", label: "Dual Audio Capture", icon: Mic },
  { id: "live", label: "Live Analysis", icon: Radio },
  { id: "history", label: "Analysis Archive", icon: History },
  { id: "settings", label: "SecOps Controls", icon: SlidersHorizontal },
];

export function DashboardApp({
  initialTab = "overview",
  onExit,
}: {
  initialTab?: DashboardTab;
  onExit: () => void;
}) {
  const [tab, setTab] = useState<DashboardTab>(initialTab === "settings" ? "settings" : initialTab);
  const [selectedRecordingId, setSelectedRecordingId] = useState<string>("REC-7041");
  const [drawer, setDrawer] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(true);

  useEffect(() => {
    document.body.style.overflow = drawer ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [drawer]);

  const go = (next: DashboardTab) => {
    setTab(next);
    setDrawer(false);
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  const openReport = (recId: string) => {
    setSelectedRecordingId(recId);
    setTab("report");
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  return (
    <div className="min-h-screen text-white relative">
      {/* 1. LEFT FLOATING VERTICAL SIDEBAR */}
      <aside
        className="fixed left-5 top-5 bottom-5 z-40 hidden lg:flex w-[68px] flex-col items-center justify-between py-6
                   rounded-[28px] border border-white/14 bg-[rgba(15,15,20,0.7)] backdrop-blur-[32px] shadow-[0_24px_60px_rgba(0,0,0,0.7)]"
      >
        {/* Top: Nexora Logo Mark */}
        <button
          type="button"
          onClick={() => go("overview")}
          className="grid h-11 w-11 place-items-center rounded-2xl bg-[#070B14] border border-white/20 text-white shadow-inner hover:scale-105 transition-all overflow-hidden"
          title="Nexora Dashboard"
        >
          <span className="flex-none overflow-hidden rounded-[11px] w-full h-full" style={{ boxShadow: "0 0 0 1px rgba(37,99,235,0.4), 0 4px 16px -6px rgba(37,99,235,0.5)" }}>
            <img src="/logo.jpg" alt="Nexora" className="w-full h-full object-cover object-center" />
          </span>
        </button>

        {/* Middle: Vertically stacked minimal outline icons */}
        <nav className="flex flex-col items-center gap-3.5 my-auto" aria-label="Sidebar navigation">
          {TABS.map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => go(item.id)}
                title={item.label}
                className={cn(
                  "relative grid h-11 w-11 place-items-center rounded-[14px] transition-all duration-300",
                  active
                    ? "bg-white text-black shadow-[0_0_24px_rgba(255,255,255,0.7)] scale-105"
                    : "text-white/60 hover:text-white hover:bg-white/[0.1]"
                )}
              >
                <item.icon className="h-5 w-5" strokeWidth={active ? 2.4 : 1.8} />
              </button>
            );
          })}
        </nav>

        {/* Bottom: Daylight Toggle & Return */}
        <div className="flex flex-col items-center gap-3">
          <div className="flex flex-col items-center rounded-full border border-white/12 bg-black/50 p-1 backdrop-blur-md">
            <button
              type="button"
              onClick={() => setIsDarkMode(false)}
              className={cn(
                "grid h-7 w-7 place-items-center rounded-full transition-all",
                !isDarkMode ? "bg-white text-black shadow-sm" : "text-white/50 hover:text-white"
              )}
              title="Daylight mode"
            >
              <Sun className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setIsDarkMode(true)}
              className={cn(
                "grid h-7 w-7 place-items-center rounded-full transition-all mt-1",
                isDarkMode ? "bg-white text-black shadow-sm" : "text-white/50 hover:text-white"
              )}
              title="Monochrome space mode"
            >
              <Moon className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={onExit}
            title="Return to Website"
            className="grid h-10 w-10 place-items-center rounded-full border border-white/12 bg-white/[0.06] text-white/70 hover:bg-white/20 hover:border-white/30 hover:text-white transition-all"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
        </div>
      </aside>

      {/* MOBILE DRAWER */}
      <div
        className={cn(
          "fixed inset-0 z-50 bg-black/75 backdrop-blur-md transition-opacity duration-300 lg:hidden",
          drawer ? "opacity-100" : "pointer-events-none opacity-0"
        )}
        onClick={() => setDrawer(false)}
      >
        <div
          className={cn(
            "absolute inset-y-0 left-0 w-[270px] border-r border-white/12 bg-[#0e0e14]/95 backdrop-blur-2xl p-6 flex flex-col justify-between transition-transform duration-300",
            drawer ? "translate-x-0" : "-translate-x-full"
          )}
          onClick={(e) => e.stopPropagation()}
        >
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <div className="flex items-center gap-2">
                <span className="flex-none overflow-hidden rounded-[8px]" style={{ width: 28, height: 28, boxShadow: "0 0 0 1px rgba(37,99,235,0.4)" }}>
                  <img src="/logo.jpg" alt="Nexora" className="w-full h-full object-cover object-center" />
                </span>
                <span className="text-lg font-extrabold text-white tracking-tight">Nexora</span>
              </div>
              <button
                onClick={() => setDrawer(false)}
                className="grid h-8 w-8 place-items-center rounded-full border border-white/10 text-white/70"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <nav className="mt-6 space-y-2">
              {TABS.map((item) => (
                <button
                  key={item.id}
                  onClick={() => go(item.id)}
                  className={cn(
                    "w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors",
                    tab === item.id ? "bg-white text-black" : "text-white/70 hover:text-white hover:bg-white/5"
                  )}
                >
                  <item.icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </button>
              ))}
            </nav>
          </div>

          <button
            onClick={onExit}
            className="flex items-center justify-center gap-2 w-full rounded-xl border border-white/20 bg-white/10 py-3 text-sm font-semibold text-white"
          >
            <ArrowLeft className="h-4 w-4" /> Return to Website
          </button>
        </div>
      </div>

      {/* 2. MAIN WORKSPACE CONTENT */}
      <div className="lg:pl-[104px] pr-4 sm:pr-6 lg:pr-8 pl-4 sm:pl-6 pt-5 pb-28 lg:pb-16 max-w-7xl mx-auto w-full min-w-0">
        {/* TOP HEADER BAR */}
        <header className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          {/* Left Greeting & Info */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawer(true)}
              className="grid h-10 w-10 place-items-center rounded-full border border-white/12 bg-white/5 text-white lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div>
              <p className="text-xs text-white/60">Forensic Audio Security</p>
              <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight flex items-center gap-2">
                <span>Nexora Threat Console</span>
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              </h1>
              <p className="text-xs text-white/60 hidden sm:block">
                Nexora AI Call Recording Analysis
              </p>
            </div>
          </div>

          {/* Center: Floating Horizontal Liquid Glass Pill Navigation */}
          <div className="hidden xl:flex items-center rounded-full border border-white/14 bg-[rgba(16,16,22,0.65)] p-1.5 backdrop-blur-[24px] shadow-lg">
            {TABS.map((t) => {
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => go(t.id)}
                  className={cn(
                    "rounded-full px-4 py-2 text-xs font-semibold transition-all duration-200",
                    active
                      ? "bg-white text-black shadow-md border border-white"
                      : "text-white/60 hover:text-white"
                  )}
                >
                  {t.label}
                </button>
              );
            })}
          </div>

          {/* Right Section: Liquid Button for Return + SecOps Avatar */}
          <div className="flex items-center gap-2.5 self-end md:self-auto">
            <LiquidButton
              size="sm"
              onClick={onExit}
              className="px-4 py-2 text-xs font-semibold text-white border border-white/25 rounded-full hover:scale-105 transition-transform"
            >
              <span className="flex items-center gap-1.5">
                <ArrowLeft className="h-3.5 w-3.5" /> Back to Website
              </span>
            </LiquidButton>

            <button
              type="button"
              onClick={() => go("history")}
              className="grid h-10 w-10 place-items-center rounded-full border border-white/12 bg-[rgba(16,16,22,0.65)] text-white/60 hover:text-white backdrop-blur-xl transition-colors"
              aria-label="Archive Search"
            >
              <Search className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => go("settings")}
              className="flex items-center gap-1.5 rounded-full border border-white/14 bg-[rgba(16,16,22,0.65)] p-1 pr-2.5 backdrop-blur-xl hover:border-white/30 transition-colors"
              title="SecOps Controls"
            >
              <span className="grid h-8 w-8 place-items-center rounded-full bg-white text-black font-bold text-xs">
                NX
              </span>
              <ChevronDown className="h-3.5 w-3.5 text-white/60" />
            </button>
          </div>
        </header>

        {/* 3. DYNAMIC TAB VIEW */}
        <main>
          {tab === "overview" && (
            <OverviewPage
              onOpenUpload={() => go("upload")}
              onOpenRecord={() => go("record")}
              onOpenReport={openReport}
              onOpenHistory={() => go("history")}
            />
          )}

          {tab === "upload" && (
            <UploadPage
              onAnalysisComplete={(recId) => openReport(recId)}
              onCancel={() => go("overview")}
            />
          )}

          {tab === "record" && (
            <DualAudioRecorder
              onAnalysisComplete={(recId) => openReport(recId)}
              onCancel={() => go("overview")}
            />
          )}

          {tab === "live" && (
            <LiveAnalysisPage
              onExit={() => go("overview")}
            />
          )}

          {tab === "report" && (
            <ReportPage
              recordingId={selectedRecordingId}
              onBack={() => go("overview")}
              onDelete={() => go("overview")}
            />
          )}

          {tab === "history" && (
            <HistoryPage
              onOpenReport={openReport}
              onOpenUpload={() => go("upload")}
            />
          )}

          {tab === "settings" && (
            <div className="rounded-[26px] border border-white/14 bg-[rgba(15,15,20,0.65)] backdrop-blur-[32px] p-5 sm:p-7 shadow-2xl">
              <SettingsPage
                mic={true}
                screen={true}
                onMic={() => { }}
                onScreen={() => { }}
                incidentCount={3}
                onDeleteAll={() => { }}
                onExit={() => go("overview")}
              />
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
