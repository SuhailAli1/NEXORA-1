import {
  Check,
  Copy,
  Dices,
  Eye,
  Paintbrush,
  RotateCcw,
  Sliders,
  Sparkles,
} from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "../utils/cn";
import {
  applyTheme,
  DEFAULT_THEME,
  getRandomHarmoniousPalette,
  getStoredTheme,
  PRESET_THEMES,
  ThemePalette,
} from "../lib/theme";
import { Button, Chip, SectionHead } from "../components/ui";

export function ThemeEngineSection() {
  const [currentTheme, setCurrentTheme] = useState<ThemePalette>(DEFAULT_THEME);
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<"presets" | "custom">("presets");

  useEffect(() => {
    const saved = getStoredTheme();
    setCurrentTheme(saved);

    const handleThemeChange = (e: Event) => {
      const customEvent = e as CustomEvent<ThemePalette>;
      if (customEvent.detail) {
        setCurrentTheme(customEvent.detail);
      }
    };

    window.addEventListener("themechange", handleThemeChange);
    return () => window.removeEventListener("themechange", handleThemeChange);
  }, []);

  const handleSelectPreset = (preset: ThemePalette) => {
    setCurrentTheme(preset);
    applyTheme(preset);
  };

  const handleColorChange = (key: keyof Omit<ThemePalette, "name" | "id" | "styleDescription">, value: string) => {
    const updated: ThemePalette = {
      ...currentTheme,
      name: "Custom Palette",
      styleDescription: "User-defined 5-color scheme",
      [key]: value,
    };
    setCurrentTheme(updated);
    applyTheme(updated);
  };

  const handleRandomize = () => {
    const random = getRandomHarmoniousPalette();
    setCurrentTheme(random);
    applyTheme(random);
  };

  const handleReset = () => {
    setCurrentTheme(DEFAULT_THEME);
    applyTheme(DEFAULT_THEME);
  };

  const handleCopyCSS = () => {
    const cssCode = `:root {
  --color-bg: ${currentTheme.bg};
  --color-surface: ${currentTheme.surface};
  --color-primary: ${currentTheme.primary};
  --color-accent: ${currentTheme.accent};
  --color-text: ${currentTheme.text};
}`;
    navigator.clipboard.writeText(cssCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const roles = [
    { key: "bg" as const, label: "Background", css: "--color-bg", desc: "Main page canvas & viewports" },
    { key: "surface" as const, label: "Surface", css: "--color-surface", desc: "Cards, modals & navigation bars" },
    { key: "primary" as const, label: "Primary", css: "--color-primary", desc: "Active buttons, focus & key accents" },
    { key: "accent" as const, label: "Accent", css: "--color-accent", desc: "Tags, icons & hover highlights" },
    { key: "text" as const, label: "Text", css: "--color-text", desc: "Headings & readable body copy" },
  ];

  return (
    <section id="theme-engine" className="section relative scroll-mt-20 overflow-hidden border-t border-white/8">
      {/* Ambient background glow */}
      <div className="pointer-events-none absolute -right-10 top-1/2 h-[min(500px,60vw)] w-[min(500px,60vw)] -translate-y-1/2 rounded-full bg-[var(--color-primary)] opacity-10 blur-[130px] transition-colors duration-500" />
      <div className="pointer-events-none absolute -left-10 bottom-10 h-[min(400px,50vw)] w-[min(400px,50vw)] rounded-full bg-[var(--color-accent)] opacity-10 blur-[120px] transition-colors duration-500" />

      <div className="shell relative">
        <SectionHead
          monoIndex="06"
          eyebrow="One-Click Dynamic Theme Engine"
          title={
            <>
              Instant visual identity.
              <br />
              <span className="opacity-60">Zero latency. Complete transformation.</span>
            </>
          }
          body="Transform 100% of the interface in under 50ms with curated 5-color presets or build custom palettes with live color sync. Architected with strict CSS variables and persistent localStorage state."
          right={
            <div className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-1.5 lg:flex">
              <Paintbrush className="h-3.5 w-3.5 text-[var(--color-accent)]" />
              <span className="mono text-[8.5px] uppercase tracking-[0.14em] opacity-80">
                5-Token Architecture
              </span>
            </div>
          }
        />

        <div className="mt-12 grid gap-8 lg:grid-cols-12 lg:items-start">
          {/* Controls Panel (7 Cols) */}
          <div className="space-y-6 lg:col-span-7">
            {/* Header / Tabs */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
              <div className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] p-1">
                <button
                  type="button"
                  onClick={() => setActiveTab("presets")}
                  className={cn(
                    "mono flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[10px] uppercase tracking-[0.12em] transition-all",
                    activeTab === "presets"
                      ? "bg-white text-black font-semibold shadow-sm"
                      : "text-white/60 hover:text-white",
                  )}
                >
                  <Sparkles className="h-3 w-3" />
                  1-Click Presets
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("custom")}
                  className={cn(
                    "mono flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[10px] uppercase tracking-[0.12em] transition-all",
                    activeTab === "custom"
                      ? "bg-white text-black font-semibold shadow-sm"
                      : "text-white/60 hover:text-white",
                  )}
                >
                  <Sliders className="h-3 w-3" />
                  Custom 5-Color Builder
                </button>
              </div>

              {/* Utility actions */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleRandomize}
                  title="Randomize harmonious palette"
                  className="mono flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[9px] uppercase tracking-[0.1em] text-white/80 transition-colors hover:border-white/25 hover:bg-white/10 hover:text-white"
                >
                  <Dices className="h-3 w-3" />
                  Shuffle
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  title="Reset to default theme"
                  className="mono flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[9px] uppercase tracking-[0.1em] text-white/80 transition-colors hover:border-white/25 hover:bg-white/10 hover:text-white"
                >
                  <RotateCcw className="h-3 w-3" />
                  Reset
                </button>
                <button
                  type="button"
                  onClick={handleCopyCSS}
                  title="Copy CSS tokens"
                  className="mono flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[9px] uppercase tracking-[0.1em] text-white/80 transition-colors hover:border-white/25 hover:bg-white/10 hover:text-white"
                >
                  {copied ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                  {copied ? "Copied!" : "Tokens"}
                </button>
              </div>
            </div>

            {/* Presets Grid */}
            {activeTab === "presets" && (
              <div className="grid gap-3 sm:grid-cols-2">
                {Object.values(PRESET_THEMES).map((preset) => {
                  const isSelected =
                    currentTheme.bg.toLowerCase() === preset.bg.toLowerCase() &&
                    currentTheme.primary.toLowerCase() === preset.primary.toLowerCase();

                  return (
                    <button
                      key={preset.name}
                      type="button"
                      onClick={() => handleSelectPreset(preset)}
                      className={cn(
                        "group relative flex flex-col justify-between rounded-xl border p-4 text-left transition-all duration-200",
                        isSelected
                          ? "border-white/30 bg-white/[0.07] shadow-lg ring-1 ring-white/20"
                          : "border-white/8 bg-white/[0.02] hover:border-white/20 hover:bg-white/[0.04]",
                      )}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-[13px] font-semibold text-white group-hover:text-white">
                            {preset.name}
                          </p>
                          <p className="mono mt-0.5 text-[8.5px] uppercase tracking-[0.08em] text-white/50">
                            {preset.styleDescription}
                          </p>
                        </div>
                        {isSelected && (
                          <span className="grid h-4 w-4 place-items-center rounded-full bg-emerald-400 text-black">
                            <Check className="h-2.5 w-2.5 stroke-[3]" />
                          </span>
                        )}
                      </div>

                      {/* 5-Color Swatch Pill */}
                      <div className="mt-4 flex items-center gap-1.5 rounded-lg border border-white/10 bg-black/40 p-1.5">
                        <div
                          className="h-5 flex-1 rounded"
                          style={{ backgroundColor: preset.bg }}
                          title={`Background: ${preset.bg}`}
                        />
                        <div
                          className="h-5 flex-1 rounded"
                          style={{ backgroundColor: preset.surface }}
                          title={`Surface: ${preset.surface}`}
                        />
                        <div
                          className="h-5 flex-1 rounded"
                          style={{ backgroundColor: preset.primary }}
                          title={`Primary: ${preset.primary}`}
                        />
                        <div
                          className="h-5 flex-1 rounded"
                          style={{ backgroundColor: preset.accent }}
                          title={`Accent: ${preset.accent}`}
                        />
                        <div
                          className="h-5 flex-1 rounded border border-white/20"
                          style={{ backgroundColor: preset.text }}
                          title={`Text: ${preset.text}`}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Custom 5-Color Builder */}
            {activeTab === "custom" && (
              <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4 sm:p-5">
                <div className="mb-4 flex items-center justify-between border-b border-white/8 pb-3">
                  <div>
                    <p className="text-[12px] font-semibold text-white">Live 5-Color Token Builder</p>
                    <p className="mono text-[8px] uppercase tracking-[0.1em] text-white/50">
                      Changes map directly to :root in real-time
                    </p>
                  </div>
                  <span className="mono rounded bg-white/5 px-2 py-0.5 text-[7.5px] uppercase tracking-[0.12em] text-white/60">
                    Active: {currentTheme.name}
                  </span>
                </div>

                <div className="space-y-3">
                  {roles.map((r) => {
                    const colorVal = currentTheme[r.key];
                    return (
                      <div
                        key={r.key}
                        className="flex flex-col gap-2 rounded-lg border border-white/8 bg-black/30 p-2.5 transition-colors sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="flex items-center gap-3">
                          {/* Color Picker Swatch */}
                          <div className="relative h-8 w-8 flex-none overflow-hidden rounded-md border border-white/20 shadow-inner">
                            <input
                              type="color"
                              value={colorVal}
                              onChange={(e) => handleColorChange(r.key, e.target.value)}
                              className="absolute -inset-2 h-12 w-12 cursor-pointer border-0 p-0"
                              title={`Choose ${r.label}`}
                            />
                          </div>

                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-[11.5px] font-medium text-white">{r.label}</span>
                              <code className="mono rounded bg-white/5 px-1 py-0.5 text-[7.5px] text-white/60">
                                {r.css}
                              </code>
                            </div>
                            <p className="text-[9.5px] text-white/50">{r.desc}</p>
                          </div>
                        </div>

                        {/* Hex text input */}
                        <div className="flex items-center gap-1.5 self-end sm:self-auto">
                          <span className="mono text-[10px] text-white/40">#</span>
                          <input
                            type="text"
                            maxLength={7}
                            value={colorVal.replace(/^#/, "")}
                            onChange={(e) => {
                              const val = "#" + e.target.value.replace(/[^0-9A-Fa-f]/g, "");
                              handleColorChange(r.key, val);
                            }}
                            className="mono w-20 rounded border border-white/12 bg-white/5 px-2 py-1 text-[11px] uppercase tracking-wider text-white focus:border-white/30 focus:outline-none"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Real-time Component Preview Stage (5 Cols) */}
          <div className="lg:col-span-5">
            <div className="sticky top-28 rounded-2xl border border-white/12 bg-black/60 p-5 shadow-2xl backdrop-blur-xl">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <Eye className="h-3.5 w-3.5 text-[var(--color-primary)]" />
                  <span className="mono text-[9px] uppercase tracking-[0.14em] text-white/90">
                    Live UI Preview
                  </span>
                </div>
                <span className="mono rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[7.5px] uppercase tracking-[0.1em] text-white/60">
                  Zero Page Reload
                </span>
              </div>

              {/* Rendered Sample Card that shifts with current theme tokens */}
              <div
                className="mt-4 rounded-xl border p-4 transition-all duration-300"
                style={{
                  backgroundColor: "var(--color-surface)",
                  borderColor: "var(--color-border)",
                  color: "var(--color-text)",
                }}
              >
                <div className="flex items-center justify-between">
                  <span
                    className="mono rounded-full px-2 py-0.5 text-[8px] uppercase tracking-[0.12em] font-medium"
                    style={{
                      backgroundColor: "color-mix(in srgb, var(--color-accent) 15%, transparent)",
                      color: "var(--color-accent)",
                      border: "1px solid color-mix(in srgb, var(--color-accent) 30%, transparent)",
                    }}
                  >
                    Active Token: {currentTheme.name}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span
                      className="h-2 w-2 rounded-full animate-ping"
                      style={{ backgroundColor: "var(--color-primary)" }}
                    />
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: "var(--color-primary)" }}
                    />
                  </div>
                </div>

                <h4 className="mt-3 text-[14px] font-semibold leading-snug">
                  Real-time Theme Synchronization
                </h4>
                <p className="mt-1 text-[11px] leading-relaxed opacity-75">
                  Every button, typography heading, hairline border, and backdrop glow updates seamlessly across the whole site.
                </p>

                {/* Simulated action row */}
                <div className="mt-4 flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    className="rounded-lg px-3.5 py-1.5 text-[11px] font-medium shadow-md transition-transform active:scale-95"
                    style={{
                      backgroundColor: "var(--color-primary)",
                      color: currentTheme.bg === "#F8FAFC" || currentTheme.bg === "#F4F7F4" ? "#FFFFFF" : "var(--color-bg)",
                    }}
                  >
                    Primary Button
                  </button>
                  <button
                    type="button"
                    className="rounded-lg border px-3 py-1.5 text-[11px] transition-colors"
                    style={{
                      borderColor: "var(--color-border)",
                      backgroundColor: "color-mix(in srgb, var(--color-text) 5%, transparent)",
                      color: "var(--color-text)",
                    }}
                  >
                    Secondary Action
                  </button>
                </div>

                {/* Token telemetry readout */}
                <div
                  className="mt-4 rounded-lg border p-2.5"
                  style={{
                    backgroundColor: "color-mix(in srgb, var(--color-bg) 60%, transparent)",
                    borderColor: "var(--color-border)",
                  }}
                >
                  <div className="grid grid-cols-2 gap-2 text-[9px] mono">
                    <div>
                      <span className="opacity-50">--color-bg:</span>
                      <span className="ml-1 font-semibold">{currentTheme.bg}</span>
                    </div>
                    <div>
                      <span className="opacity-50">--color-surface:</span>
                      <span className="ml-1 font-semibold">{currentTheme.surface}</span>
                    </div>
                    <div>
                      <span className="opacity-50">--color-primary:</span>
                      <span className="ml-1 font-semibold">{currentTheme.primary}</span>
                    </div>
                    <div>
                      <span className="opacity-50">--color-accent:</span>
                      <span className="ml-1 font-semibold">{currentTheme.accent}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function FloatingThemeDock() {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState<ThemePalette>(DEFAULT_THEME);

  useEffect(() => {
    setCurrent(getStoredTheme());
    const handler = (e: Event) => {
      const ce = e as CustomEvent<ThemePalette>;
      if (ce.detail) setCurrent(ce.detail);
    };
    window.addEventListener("themechange", handler);
    return () => window.removeEventListener("themechange", handler);
  }, []);

  const select = (p: ThemePalette) => {
    setCurrent(p);
    applyTheme(p);
  };

  return (
    <div className="fixed bottom-5 right-5 z-40">
      {open && (
        <div className="mb-2 w-72 rounded-2xl border border-white/15 bg-black/90 p-3 shadow-2xl backdrop-blur-2xl animate-fade">
          <div className="flex items-center justify-between border-b border-white/10 pb-2">
            <span className="mono text-[8.5px] uppercase tracking-[0.14em] text-white/70">
              1-Click Theme Switcher
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="mono text-[10px] text-white/50 hover:text-white"
            >
              ✕
            </button>
          </div>
          <div className="mt-2.5 space-y-1.5">
            {Object.values(PRESET_THEMES).map((p) => (
              <button
                key={p.name}
                type="button"
                onClick={() => select(p)}
                className={cn(
                  "flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-[11px] transition-colors",
                  current.name === p.name
                    ? "bg-white/15 text-white font-medium"
                    : "text-white/70 hover:bg-white/5 hover:text-white",
                )}
              >
                <span>{p.name}</span>
                <div className="flex items-center gap-1">
                  <span className="h-3 w-3 rounded-full border border-white/20" style={{ backgroundColor: p.bg }} />
                  <span className="h-3 w-3 rounded-full" style={{ backgroundColor: p.primary }} />
                  <span className="h-3 w-3 rounded-full" style={{ backgroundColor: p.accent }} />
                </div>
              </button>
            ))}
          </div>
          <div className="mt-2.5 border-t border-white/10 pt-2 text-center">
            <a
              href="#theme-engine"
              onClick={() => setOpen(false)}
              className="mono text-[8.5px] uppercase tracking-[0.1em] text-white/60 hover:text-white"
            >
              Open Theme Studio →
            </a>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen(!open)}
        title="Quick 1-Click Theme Engine"
        aria-label="Quick 1-Click Theme Engine"
        className="flex items-center gap-2 rounded-full border border-white/20 bg-black/80 px-3.5 py-2 text-[11px] text-white shadow-2xl backdrop-blur-xl transition-all hover:scale-105 hover:border-white/40 active:scale-95"
      >
        <Paintbrush className="h-3.5 w-3.5 text-[var(--color-primary)]" />
        <span className="mono text-[9px] uppercase tracking-[0.14em] font-semibold">Theme</span>
      </button>
    </div>
  );
}
