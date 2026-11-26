export interface ThemePalette {
  id?: string;
  name: string;
  bg: string;
  surface: string;
  primary: string;
  accent: string;
  text: string;
  styleDescription?: string;
}

export const PRESET_THEMES: Record<string, ThemePalette> = {
  monochrome: {
    id: "monochrome",
    name: "Pure Black & White",
    styleDescription: "Monochrome Noir & Liquid Glass",
    bg: "#000000",
    surface: "rgba(18, 18, 22, 0.72)",
    primary: "#FFFFFF",
    accent: "#E2E8F0",
    text: "#FFFFFF",
  },
  cinematic: {
    id: "cinematic",
    name: "Cinematic Crimson",
    styleDescription: "Space & Volcanic Coral (PRD Blueprint)",
    bg: "#070709",
    surface: "rgba(18, 18, 24, 0.72)",
    primary: "#E15B48",
    accent: "#D94E3B",
    text: "#FFFFFF",
  },
  original: {
    id: "original",
    name: "Original Theme",
    styleDescription: "Original Midnight Violet & Pink",
    bg: "#09090B",
    surface: "#18181B",
    primary: "#8B5CF6",
    accent: "#EC4899",
    text: "#FAFAFA",
  },
  obsidian: {
    id: "obsidian",
    name: "Obsidian Cobalt",
    styleDescription: "Executive Cyber Defense",
    bg: "#07090E",
    surface: "#0F131C",
    primary: "#3B82F6",
    accent: "#60A5FA",
    text: "#F1F5F9",
  },
  stealth: {
    id: "stealth",
    name: "Stealth Titanium",
    styleDescription: "Minimalist Monolith Dark",
    bg: "#050507",
    surface: "#111115",
    primary: "#E2E8F0",
    accent: "#38BDF8",
    text: "#F8FAFC",
  },
  navy: {
    id: "navy",
    name: "Defense Navy",
    styleDescription: "Enterprise Intelligence & SecOps",
    bg: "#090D1A",
    surface: "#10172A",
    primary: "#0284C7",
    accent: "#38BDF8",
    text: "#F8FAFC",
  },
  quartz: {
    id: "quartz",
    name: "Nordic Quartz",
    styleDescription: "Crisp Executive Daylight",
    bg: "#F8FAFC",
    surface: "#FFFFFF",
    primary: "#0F172A",
    accent: "#2563EB",
    text: "#0F172A",
  },
  emerald: {
    id: "emerald",
    name: "Cyber Sentinel",
    styleDescription: "Tactical SecOps Terminal",
    bg: "#050C0A",
    surface: "#0C1814",
    primary: "#10B981",
    accent: "#34D399",
    text: "#ECFDF5",
  },
  amber: {
    id: "amber",
    name: "Carbon Telemetry",
    styleDescription: "High-Contrast Mission Control",
    bg: "#0A0A0C",
    surface: "#141418",
    primary: "#F59E0B",
    accent: "#FB923C",
    text: "#FAFAFA",
  },
};

export const DEFAULT_THEME = PRESET_THEMES.monochrome;

const STORAGE_KEY = "app_theme_palette";

export function applyTheme(palette: ThemePalette) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.setAttribute("data-theme-active", "true");
  root.style.setProperty("--color-bg", palette.bg);
  root.style.setProperty("--color-surface", palette.surface);
  root.style.setProperty("--color-primary", palette.primary);
  root.style.setProperty("--color-accent", palette.accent);
  root.style.setProperty("--color-text", palette.text);

  root.style.setProperty("--bg", palette.bg);
  root.style.setProperty("--surface", palette.surface);
  root.style.setProperty("--accent", palette.primary);
  root.style.setProperty("--ink", palette.text);

  if (document.body) {
    document.body.style.backgroundColor = palette.bg;
    document.body.style.color = palette.text;
  }

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(palette));
  } catch (e) {
    console.warn("Unable to save theme to localStorage:", e);
  }

  // Notify components
  window.dispatchEvent(new CustomEvent("themechange", { detail: palette }));
}

export function getStoredTheme(): ThemePalette {
  if (typeof window === "undefined") return DEFAULT_THEME;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.bg && parsed.text) return parsed;
    }
  } catch (e) {
    console.warn("Unable to read theme from localStorage:", e);
  }
  return DEFAULT_THEME;
}

export function getRandomHarmoniousPalette(): ThemePalette {
  const harmonies: ThemePalette[] = [
    {
      name: "Glacier Blue",
      styleDescription: "Alpine sub-zero telemetry",
      bg: "#080F1E",
      surface: "#111B30",
      primary: "#38BDF8",
      accent: "#7DD3FC",
      text: "#F0F9FF",
    },
    {
      name: "Obsidian Violet",
      styleDescription: "Deep quantum intelligence",
      bg: "#0B0914",
      surface: "#151224",
      primary: "#8B5CF6",
      accent: "#A78BFA",
      text: "#F5F3FF",
    },
    {
      name: "Stealth Slate",
      styleDescription: "Neutral aeronautic graphite",
      bg: "#0B0D10",
      surface: "#14171D",
      primary: "#94A3B8",
      accent: "#38BDF8",
      text: "#F8FAFC",
    },
    {
      name: "Tactical Emerald",
      styleDescription: "Bio-metric defense radar",
      bg: "#040D0A",
      surface: "#0A1713",
      primary: "#059669",
      accent: "#34D399",
      text: "#ECFDF5",
    },
    {
      name: "Pure Titanium",
      styleDescription: "Precision daylight cleanroom",
      bg: "#F1F5F9",
      surface: "#FFFFFF",
      primary: "#1E293B",
      accent: "#2563EB",
      text: "#0F172A",
    },
  ];

  const idx = Math.floor(Math.random() * harmonies.length);
  return harmonies[idx];
}
