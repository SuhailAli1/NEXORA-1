import {
  ArrowLeft,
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

export function ThemePage({ onExit }: { onExit: () => void }) {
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
    { key: "bg" as const, label: "Background", css: "--color-bg", desc: "Page canvas & main backdrop" },
    { key: "surface" as const, label: "Surface", css: "--color-surface", desc: "Cards, panels & navigation" },
    { key: "primary" as const, label: "Primary", css: "--color-primary", desc: "CTA buttons & key accents" },
    { key: "accent" as const, label: "Accent", css: "--color-accent", desc: "Badges, tags & highlights" },
    { key: "text" as const, label: "Text", css: "--color-text", desc: "Headings & readable body copy" },
  ];

  return (
    <div
      className="min-h-screen transition-colors duration-300 pb-20 sm:pb-12"
      style={{ backgroundColor: "var(--color-bg)", color: "var(--color-text)" }}
    >
      {/* Studio Header Bar */}
      <header
        className="sticky top-0 z-40 border-b backdrop-blur-xl"
        style={{
          backgroundColor: "color-mix(in srgb, var(--color-bg) 85%, transparent)",
          borderColor: "var(--color-border)",
        }}
      >
        <div className="shell flex h-16 items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              data-magnetic
              onClick={onExit}
              className="flex items-center gap-2 rounded-xl border px-3 py-2 text-[12px] font-medium transition-transform active:scale-95"
              style={{
                borderColor: "var(--color-border)",
                backgroundColor: "var(--color-surface)",
                color: "var(--color-text)",
              }}
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Site</span>
            </button>
            <div className="hidden sm:block h-4 w-px bg-current opacity-20" />
            <div className="hidden sm:flex items-center gap-2">
              <Paintbrush className="h-4 w-4" style={{ color: "var(--color-primary)" }} />
              <span className="mono text-[11px] font-semibold uppercase tracking-wider">
                Theme Studio
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              data-magnetic
              onClick={handleRandomize}
              title="Shuffle Palette"
              className="mono flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-[10px] uppercase tracking-wider transition-colors"
              style={{
                borderColor: "var(--color-border)",
                backgroundColor: "var(--color-surface)",
                color: "var(--color-text)",
              }}
            >
              <Dices className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Shuffle</span>
            </button>

            <button
              type="button"
              data-magnetic
              onClick={handleReset}
              title="Reset Default"
              className="mono flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-[10px] uppercase tracking-wider transition-colors"
              style={{
                borderColor: "var(--color-border)",
                backgroundColor: "var(--color-surface)",
                color: "var(--color-text)",
              }}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Reset</span>
            </button>

            <button
              type="button"
              data-magnetic
              onClick={handleCopyCSS}
              className="mono flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-[10px] uppercase tracking-wider transition-colors"
              style={{
                borderColor: "var(--color-border)",
                backgroundColor: "var(--color-primary)",
                color: currentTheme.bg === "#F8FAFC" || currentTheme.bg === "#F4F7F4" ? "#FFFFFF" : "var(--color-bg)",
              }}
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? "Copied" : "Tokens"}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Studio Viewport */}
      <main className="shell pt-8 sm:pt-12">
        {/* Title row */}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-[9px] mono uppercase tracking-widest border"
              style={{
                borderColor: "var(--color-border)",
                backgroundColor: "color-mix(in srgb, var(--color-accent) 15%, transparent)",
                color: "var(--color-accent)",
              }}
            >
              <Sparkles className="h-3 w-3" />
              Zero-Latency Dynamic Theme Engine
            </div>
            <h1 className="mt-3 text-3xl sm:text-5xl font-bold tracking-tight">
              Visual Identity Studio
            </h1>
            <p className="mt-2 text-sm max-w-xl opacity-75">
              Switch themes in 1-click or customize all 5 semantic color tokens. Changes apply instantly across the entire website with zero reloads.
            </p>
          </div>

          <div className="mt-4 sm:mt-0 flex items-center gap-2">
            <span className="mono text-[10px] uppercase tracking-wider opacity-60">
              Active: <strong className="opacity-100">{currentTheme.name}</strong>
            </span>
          </div>
        </div>

        {/* Tab Controls */}
        <div className="mt-8 flex items-center gap-2 border-b pb-4" style={{ borderColor: "var(--color-border)" }}>
          <button
            type="button"
            data-magnetic
            onClick={() => setActiveTab("presets")}
            className={cn(
              "mono flex items-center gap-2 rounded-lg px-4 py-2 text-[11px] uppercase tracking-wider font-semibold transition-all",
              activeTab === "presets"
                ? "shadow-sm"
                : "opacity-60 hover:opacity-100"
            )}
            style={{
              backgroundColor: activeTab === "presets" ? "var(--color-primary)" : "transparent",
              color: activeTab === "presets"
                ? (currentTheme.bg === "#F8FAFC" || currentTheme.bg === "#F4F7F4" ? "#FFFFFF" : "var(--color-bg)")
                : "var(--color-text)",
            }}
          >
            <Sparkles className="h-3.5 w-3.5" />
            1-Click Presets
          </button>
          <button
            type="button"
            data-magnetic
            onClick={() => setActiveTab("custom")}
            className={cn(
              "mono flex items-center gap-2 rounded-lg px-4 py-2 text-[11px] uppercase tracking-wider font-semibold transition-all",
              activeTab === "custom"
                ? "shadow-sm"
                : "opacity-60 hover:opacity-100"
            )}
            style={{
              backgroundColor: activeTab === "custom" ? "var(--color-primary)" : "transparent",
              color: activeTab === "custom"
                ? (currentTheme.bg === "#F8FAFC" || currentTheme.bg === "#F4F7F4" ? "#FFFFFF" : "var(--color-bg)")
                : "var(--color-text)",
            }}
          >
            <Sliders className="h-3.5 w-3.5" />
            Custom 5-Color Builder
          </button>
        </div>

        {/* Content Grid */}
        <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:items-start">
          {/* Left: Presets or Builder (7 Cols) */}
          <div className="lg:col-span-7 space-y-4">
            {activeTab === "presets" ? (
              <div className="grid gap-4 sm:grid-cols-2">
                {Object.values(PRESET_THEMES).map((preset) => {
                  const isSelected = currentTheme.name === preset.name;
                  return (
                    <button
                      key={preset.name}
                      type="button"
                      data-magnetic
                      onClick={() => handleSelectPreset(preset)}
                      className="group relative flex flex-col justify-between rounded-2xl border p-5 text-left transition-all duration-200"
                      style={{
                        backgroundColor: isSelected ? "var(--color-surface)" : "color-mix(in srgb, var(--color-surface) 60%, transparent)",
                        borderColor: isSelected ? "var(--color-primary)" : "var(--color-border)",
                        boxShadow: isSelected ? "0 10px 30px -10px var(--color-primary)" : "none",
                      }}
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="text-base font-semibold leading-tight">{preset.name}</p>
                          <p className="mono mt-1 text-[9px] uppercase tracking-wider opacity-60">
                            {preset.styleDescription}
                          </p>
                        </div>
                        {isSelected && (
                          <span
                            className="grid h-5 w-5 place-items-center rounded-full text-xs font-bold"
                            style={{
                              backgroundColor: "var(--color-primary)",
                              color: currentTheme.bg === "#F8FAFC" || currentTheme.bg === "#F4F7F4" ? "#FFFFFF" : "var(--color-bg)",
                            }}
                          >
                            ✓
                          </span>
                        )}
                      </div>

                      {/* Swatch bars */}
                      <div
                        className="mt-5 flex items-center gap-1.5 rounded-xl border p-1.5"
                        style={{
                          backgroundColor: "color-mix(in srgb, var(--color-bg) 80%, transparent)",
                          borderColor: "var(--color-border)",
                        }}
                      >
                        <div className="h-6 flex-1 rounded-md" style={{ backgroundColor: preset.bg }} title={`Background: ${preset.bg}`} />
                        <div className="h-6 flex-1 rounded-md" style={{ backgroundColor: preset.surface }} title={`Surface: ${preset.surface}`} />
                        <div className="h-6 flex-1 rounded-md" style={{ backgroundColor: preset.primary }} title={`Primary: ${preset.primary}`} />
                        <div className="h-6 flex-1 rounded-md" style={{ backgroundColor: preset.accent }} title={`Accent: ${preset.accent}`} />
                        <div className="h-6 flex-1 rounded-md border" style={{ backgroundColor: preset.text, borderColor: "var(--color-border)" }} title={`Text: ${preset.text}`} />
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div
                className="rounded-2xl border p-6 space-y-4"
                style={{
                  backgroundColor: "var(--color-surface)",
                  borderColor: "var(--color-border)",
                }}
              >
                <div className="border-b pb-3" style={{ borderColor: "var(--color-border)" }}>
                  <h3 className="text-sm font-semibold">Live 5-Color Token Matrix</h3>
                  <p className="text-xs opacity-65">Change any color picker or hex input below to live-render instantly.</p>
                </div>

                <div className="space-y-3">
                  {roles.map((r) => {
                    const colorVal = currentTheme[r.key];
                    return (
                      <div
                        key={r.key}
                        className="flex flex-col gap-2 rounded-xl border p-3 sm:flex-row sm:items-center sm:justify-between"
                        style={{
                          backgroundColor: "color-mix(in srgb, var(--color-bg) 60%, transparent)",
                          borderColor: "var(--color-border)",
                        }}
                      >
                        <div className="flex items-center gap-3">
                          <div className="relative h-10 w-10 flex-none overflow-hidden rounded-lg border shadow-inner" style={{ borderColor: "var(--color-border)" }}>
                            <input
                              type="color"
                              value={colorVal}
                              onChange={(e) => handleColorChange(r.key, e.target.value)}
                              className="absolute -inset-2 h-14 w-14 cursor-pointer border-0 p-0"
                            />
                          </div>

                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-semibold">{r.label}</span>
                              <code className="mono rounded px-1.5 py-0.5 text-[8px] opacity-75 border" style={{ borderColor: "var(--color-border)" }}>
                                {r.css}
                              </code>
                            </div>
                            <p className="text-[10px] opacity-65">{r.desc}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 self-end sm:self-auto">
                          <span className="mono text-xs opacity-50">#</span>
                          <input
                            type="text"
                            maxLength={7}
                            value={colorVal.replace(/^#/, "")}
                            onChange={(e) => {
                              const val = "#" + e.target.value.replace(/[^0-9A-Fa-f]/g, "");
                              handleColorChange(r.key, val);
                            }}
                            className="mono w-24 rounded-lg border px-2.5 py-1 text-xs uppercase font-semibold focus:outline-none"
                            style={{
                              borderColor: "var(--color-border)",
                              backgroundColor: "var(--color-surface)",
                              color: "var(--color-text)",
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Right: Live Interactive Preview Card (5 Cols) */}
          <div className="lg:col-span-5">
            <div
              className="sticky top-24 rounded-2xl border p-6 shadow-2xl"
              style={{
                backgroundColor: "var(--color-surface)",
                borderColor: "var(--color-border)",
              }}
            >
              <div className="flex items-center justify-between border-b pb-4" style={{ borderColor: "var(--color-border)" }}>
                <div className="flex items-center gap-2">
                  <Eye className="h-4 w-4" style={{ color: "var(--color-primary)" }} />
                  <span className="mono text-[10px] uppercase tracking-wider font-semibold">Live System Preview</span>
                </div>
                <span
                  className="mono rounded-full px-2 py-0.5 text-[8px] uppercase tracking-wider font-medium"
                  style={{
                    backgroundColor: "color-mix(in srgb, var(--color-accent) 20%, transparent)",
                    color: "var(--color-accent)",
                  }}
                >
                  Active System
                </span>
              </div>

              {/* Sample rendered component card */}
              <div
                className="mt-5 rounded-xl border p-5"
                style={{
                  backgroundColor: "var(--color-bg)",
                  borderColor: "var(--color-border)",
                }}
              >
                <div className="flex items-center justify-between">
                  <span
                    className="mono rounded-full px-2.5 py-1 text-[8px] uppercase tracking-widest font-semibold"
                    style={{
                      backgroundColor: "var(--color-primary)",
                      color: currentTheme.bg === "#F8FAFC" || currentTheme.bg === "#F4F7F4" ? "#FFFFFF" : "var(--color-bg)",
                    }}
                  >
                    AI Shield Active
                  </span>
                  <span className="text-[10px] mono opacity-60">0.2s Response</span>
                </div>

                <h4 className="mt-4 text-base font-bold">Dual-Stream Coercion Shield</h4>
                <p className="mt-1 text-xs opacity-75 leading-relaxed">
                  Voice audio and screen OCR are fused in real time to stop fraudulent transfers and credential leaks.
                </p>

                <div className="mt-5 flex items-center gap-3">
                  <button
                    type="button"
                    data-magnetic
                    onClick={onExit}
                    className="rounded-xl px-4 py-2.5 text-xs font-semibold shadow-md transition-transform active:scale-95"
                    style={{
                      backgroundColor: "var(--color-primary)",
                      color: currentTheme.bg === "#F8FAFC" || currentTheme.bg === "#F4F7F4" ? "#FFFFFF" : "var(--color-bg)",
                    }}
                  >
                    Apply &amp; Return to Site
                  </button>
                  <button
                    type="button"
                    data-magnetic
                    onClick={handleRandomize}
                    className="rounded-xl border px-3.5 py-2.5 text-xs font-medium transition-colors"
                    style={{
                      borderColor: "var(--color-border)",
                      backgroundColor: "color-mix(in srgb, var(--color-surface) 50%, transparent)",
                      color: "var(--color-text)",
                    }}
                  >
                    Shuffle Next
                  </button>
                </div>
              </div>

              {/* Token Readout */}
              <div
                className="mt-5 rounded-xl border p-3 font-mono text-[9px] space-y-1.5"
                style={{
                  backgroundColor: "color-mix(in srgb, var(--color-bg) 50%, transparent)",
                  borderColor: "var(--color-border)",
                }}
              >
                <div className="flex justify-between">
                  <span className="opacity-50">--color-bg</span>
                  <span className="font-semibold">{currentTheme.bg}</span>
                </div>
                <div className="flex justify-between">
                  <span className="opacity-50">--color-surface</span>
                  <span className="font-semibold">{currentTheme.surface}</span>
                </div>
                <div className="flex justify-between">
                  <span className="opacity-50">--color-primary</span>
                  <span className="font-semibold">{currentTheme.primary}</span>
                </div>
                <div className="flex justify-between">
                  <span className="opacity-50">--color-accent</span>
                  <span className="font-semibold">{currentTheme.accent}</span>
                </div>
                <div className="flex justify-between">
                  <span className="opacity-50">--color-text</span>
                  <span className="font-semibold">{currentTheme.text}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
