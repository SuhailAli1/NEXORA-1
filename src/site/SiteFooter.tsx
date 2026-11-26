import { ArrowUpRight, Paintbrush } from "lucide-react";
import { applyTheme, PRESET_THEMES, ThemePalette } from "../lib/theme";

export function SiteFooter({
  onNavigate,
  onOpenApp,
  onOpenTheme,
}: {
  onNavigate?: (page: string) => void;
  onOpenApp?: (tab?: string) => void;
  onOpenTheme?: () => void;
}) {
  const handleTheme = (preset: ThemePalette) => {
    applyTheme(preset);
  };

  return (
    <footer
      className="relative overflow-hidden border-t border-white/10 pt-12 pb-24 md:pb-12 bg-[rgba(10,10,14,0.68)] backdrop-blur-2xl transition-colors duration-300"
      style={{
        color: "var(--color-text)",
      }}
    >
      <div className="shell">
        <div className="grid gap-8 pb-10 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-2.5">
              {/* Nexora logo */}
              <span
                className="flex-none overflow-hidden rounded-[10px] bg-[#070B14]"
                style={{
                  width: 36,
                  height: 36,
                  boxShadow: "0 0 0 1px rgba(37,99,235,0.4), 0 4px 14px -6px rgba(37,99,235,0.6)",
                }}
              >
                <img
                  src="/logo.jpg"
                  alt="Nexora"
                  className="w-full h-full object-cover object-center"
                />
              </span>
              <div>
                <p className="text-[15px] font-extrabold leading-none tracking-tight text-white">Nexora</p>
                <p className="mono mt-1 text-[7.5px] tracking-[0.18em] text-[#2563EB]">
                  DIGITAL PROTECTION • SCAM ALERT
                </p>
              </div>
            </div>
            <p className="mt-4 max-w-[34ch] text-[11.5px] leading-relaxed opacity-70">
              AI-powered call recording analysis that detects fraud, vishing, and social engineering before money moves.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="mono inline-flex items-center gap-2 rounded-full border px-2.5 py-1 text-[8px] uppercase tracking-[0.1em]"
                style={{ borderColor: "var(--color-border)" }}
              >
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Nexora Active
              </span>
              <button
                type="button"
                data-magnetic
                onClick={onOpenTheme}
                className="mono inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[8px] uppercase tracking-[0.1em] opacity-80 hover:opacity-100 transition-opacity"
                style={{ borderColor: "var(--color-border)" }}
              >
                <Paintbrush className="h-2.5 w-2.5" /> Theme Studio
              </button>
            </div>
          </div>

          <div>
            <p className="mono text-[8px] uppercase tracking-[0.16em] opacity-50">Pages</p>
            <ul className="mt-3 space-y-2 text-[12px]">
              <li>
                <button
                  type="button"
                  data-magnetic
                  onClick={() => onNavigate?.("home")}
                  className="opacity-75 hover:opacity-100 transition-opacity"
                >
                  Overview
                </button>
              </li>
              <li>
                <button
                  type="button"
                  data-magnetic
                  onClick={() => onNavigate?.("technology")}
                  className="opacity-75 hover:opacity-100 transition-opacity"
                >
                  Technology &amp; Pipeline
                </button>
              </li>
              <li>
                <button
                  type="button"
                  data-magnetic
                  onClick={() => onNavigate?.("scenarios")}
                  className="opacity-75 hover:opacity-100 transition-opacity"
                >
                  Scenarios &amp; Simulator
                </button>
              </li>
              <li>
                <button
                  type="button"
                  data-magnetic
                  onClick={() => onNavigate?.("privacy")}
                  className="opacity-75 hover:opacity-100 transition-opacity"
                >
                  Security &amp; Privacy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  data-magnetic
                  onClick={onOpenTheme}
                  className="opacity-75 hover:opacity-100 transition-opacity"
                >
                  Theme Engine
                </button>
              </li>
            </ul>
          </div>

          <div>
            <p className="mono text-[8px] uppercase tracking-[0.16em] opacity-50">Live Suite</p>
            <ul className="mt-3 space-y-2 text-[12px]">
              <li>
                <button
                  type="button"
                  data-magnetic
                  onClick={() => onOpenApp?.("live")}
                  className="flex items-center gap-1.5 opacity-75 hover:opacity-100 transition-opacity"
                >
                  <span>Live Monitor</span>
                  <ArrowUpRight className="h-3 w-3 opacity-60" />
                </button>
              </li>
              <li>
                <button
                  type="button"
                  data-magnetic
                  onClick={() => onOpenApp?.("simulator")}
                  className="flex items-center gap-1.5 opacity-75 hover:opacity-100 transition-opacity"
                >
                  <span>Scenario Simulator</span>
                  <ArrowUpRight className="h-3 w-3 opacity-60" />
                </button>
              </li>
              <li>
                <button
                  type="button"
                  data-magnetic
                  onClick={() => onOpenApp?.("incidents")}
                  className="flex items-center gap-1.5 opacity-75 hover:opacity-100 transition-opacity"
                >
                  <span>Incident History</span>
                  <ArrowUpRight className="h-3 w-3 opacity-60" />
                </button>
              </li>
            </ul>
          </div>

          <div>
            <p className="mono text-[8px] uppercase tracking-[0.16em] opacity-50">Theme Presets</p>
            <div className="mt-3 flex flex-col gap-1.5">
              {Object.values(PRESET_THEMES).slice(0, 5).map((p) => (
                <button
                  key={p.name}
                  type="button"
                  data-magnetic
                  onClick={() => handleTheme(p)}
                  className="flex items-center justify-between rounded-lg border px-2 py-1 text-[10px] opacity-80 hover:opacity-100 transition-opacity"
                  style={{ borderColor: "var(--color-border)" }}
                >
                  <span>{p.name}</span>
                  <div className="flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full border border-white/20" style={{ backgroundColor: p.bg }} />
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: p.primary }} />
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: p.accent }} />
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-4 border-t pt-6 text-[10px] sm:flex-row"
          style={{ borderColor: "var(--color-border)" }}
        >
          <p className="mono opacity-50">
            © 2026 Nexora Digital Protection. All rights reserved.
          </p>
          <div className="flex items-center gap-4 mono opacity-60">
            <span>Gemini AI Powered</span>
            <span>·</span>
            <span>Zero Cloud Retention</span>
            <span>·</span>
            <span>v2.4 Nexora</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
