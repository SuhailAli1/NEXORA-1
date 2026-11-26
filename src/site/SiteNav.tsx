import { ArrowRight, Menu, Paintbrush, Radio, X } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "../utils/cn";
import { Button, Logo } from "../components/ui";
import { LiquidButton } from "../components/ui/liquid-glass-button";

const links = [
  { id: "home", label: "Overview" },
  { id: "technology", label: "Technology" },
  { id: "scenarios", label: "Scenarios" },
  { id: "privacy", label: "Privacy & Security" },
];

export function SiteNav({
  currentPage = "home",
  onNavigate,
  onOpenApp,
  onOpenLive,
  onOpenTheme,
}: {
  currentPage?: string;
  onNavigate?: (page: string) => void;
  onOpenApp: () => void;
  onOpenLive?: () => void;
  onOpenTheme?: () => void;
}) {
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 16);
      const h = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(h > 0 ? Math.min(1, y / h) : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const handleNav = (id: string) => {
    setOpen(false);
    onNavigate?.(id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-all duration-300",
          scrolled ? "border-b border-white/10 bg-[rgba(12,12,16,0.7)] backdrop-blur-2xl shadow-xl" : "border-b border-transparent bg-transparent"
        )}
      >
        <div className="shell flex h-[64px] items-center justify-between gap-4 sm:h-[70px]">
          <Logo onClick={() => handleNav("home")} />

          <nav className="hidden items-center gap-1 lg:flex rounded-full border border-white/12 bg-[rgba(16,16,22,0.65)] p-1.5 backdrop-blur-2xl shadow-lg" aria-label="Primary">
            {links.map((l) => {
              const isActive = currentPage === l.id;
              return (
                <button
                  key={l.id}
                  type="button"
                  data-magnetic
                  onClick={() => handleNav(l.id)}
                  className={cn(
                    "rounded-full px-3.5 py-1.5 text-[12px] font-semibold transition-all duration-200",
                    isActive
                      ? "bg-white/15 text-white shadow-sm border border-white/20"
                      : "text-[#9CA3AF] hover:text-white hover:bg-white/5"
                  )}
                >
                  {l.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            {onOpenLive && (
              <button
                type="button"
                data-magnetic
                onClick={onOpenLive}
                title="Open Live Conversation Analysis Demo"
                className="flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-500/15 hover:bg-emerald-500/25 px-3.5 py-1.5 text-[11px] font-semibold text-emerald-300 transition-all hover:scale-105 active:scale-95 shadow-sm"
              >
                <Radio className="h-3.5 w-3.5 text-emerald-400 animate-pulse" />
                <span className="inline">Live Demo</span>
              </button>
            )}

            {onOpenTheme && (
              <button
                type="button"
                data-magnetic
                onClick={onOpenTheme}
                title="Open Theme Studio"
                className="flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.08] hover:bg-white/15 px-3.5 py-1.5 text-[11px] font-medium text-white transition-all hover:scale-105 active:scale-95 shadow-sm"
              >
                <Paintbrush className="h-3.5 w-3.5 text-[#E15B48]" />
                <span className="hidden sm:inline font-semibold">Themes</span>
              </button>
            )}

            <LiquidButton
              size="sm"
              className="hidden sm:inline-flex rounded-full border border-white/20 px-4 py-1.5 text-xs font-semibold text-white hover:scale-105 transition-transform"
              onClick={onOpenApp}
            >
              <span className="flex items-center gap-1.5">
                Open Dashboard <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </LiquidButton>

            <button
              type="button"
              data-magnetic
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              onClick={() => setOpen((o) => !o)}
              className="grid h-9 w-9 place-items-center rounded-full border lg:hidden"
              style={{
                borderColor: "var(--color-border)",
                backgroundColor: "var(--color-surface)",
                color: "var(--color-text)",
              }}
            >
              {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <div className="h-px w-full" style={{ backgroundColor: "var(--color-border)" }}>
          <div
            className="h-px transition-[width] duration-150 ease-out"
            style={{
              width: `${progress * 100}%`,
              backgroundColor: "var(--color-primary)",
            }}
          />
        </div>
      </header>

      {/* Mobile Menu Sheet */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/80 backdrop-blur-md lg:hidden animate-fade"
          onClick={() => setOpen(false)}
        >
          <div
            className="absolute inset-x-3 top-[76px] overflow-hidden rounded-2xl border p-4 shadow-2xl"
            style={{
              backgroundColor: "var(--color-surface)",
              borderColor: "var(--color-border)",
              color: "var(--color-text)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <p className="mono text-[8.5px] uppercase tracking-widest opacity-50 px-2 pb-2">
              Nexora Navigation
            </p>
            <div className="space-y-1">
              {links.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => handleNav(l.id)}
                  className="flex w-full items-center justify-between rounded-xl px-3 py-3 text-left text-sm font-medium hover:bg-white/5 transition-colors"
                >
                  <span>{l.label}</span>
                  <ArrowRight className="h-3.5 w-3.5 opacity-50" />
                </button>
              ))}

              {onOpenTheme && (
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    onOpenTheme();
                  }}
                  className="flex w-full items-center justify-between rounded-xl px-3 py-3 text-left text-sm font-medium hover:bg-white/5 transition-colors"
                >
                  <span className="flex items-center gap-2">
                    <Paintbrush className="h-4 w-4" style={{ color: "var(--color-primary)" }} />
                    Theme Studio
                  </span>
                  <span className="mono text-[9px] uppercase tracking-wider px-2 py-0.5 rounded border" style={{ borderColor: "var(--color-border)" }}>
                    1-Click
                  </span>
                </button>
              )}
            </div>

            <div className="mt-4 border-t pt-3 space-y-2" style={{ borderColor: "var(--color-border)" }}>
              {onOpenLive && (
                <Button
                  icon={<Radio className="h-3.5 w-3.5 text-emerald-400" />}
                  onClick={() => {
                    setOpen(false);
                    onOpenLive();
                  }}
                  className="w-full justify-center bg-emerald-600 hover:bg-emerald-500 text-white"
                >
                  Live Analysis (Demo)
                </Button>
              )}

              <Button
                icon={<ArrowRight className="h-3.5 w-3.5" />}
                onClick={() => {
                  setOpen(false);
                  onOpenApp();
                }}
                className="w-full justify-center"
              >
                Open Dashboard
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
