import { Box, Maximize2, Minimize2, RotateCw, Sparkles, X } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "../utils/cn";

export function Hero3DModel({ className }: { className?: string }) {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);

  // Close modal on Escape key
  useEffect(() => {
    if (!isFullscreen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsFullscreen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isFullscreen]);

  const handleReset = () => {
    setIsLoaded(false);
    setReloadKey((prev) => prev + 1);
  };

  return (
    <>
      <div className={cn("relative group", className)}>
        {/* Ambient atmospheric backdrop glow */}
        <div className="pointer-events-none absolute -inset-1.5 rounded-[22px] bg-gradient-to-r from-white/[0.06] via-white/[0.12] to-white/[0.04] opacity-40 blur-xl transition-opacity duration-700 group-hover:opacity-75" />

        <div className="relative overflow-hidden rounded-[20px] border border-white/12 bg-[#08080a] shadow-[0_30px_90px_-25px_rgba(0,0,0,0.9)] backdrop-blur-xl">
          {/* HUD Top Bar */}
          <div className="flex items-center justify-between border-b border-white/8 bg-white/[0.025] px-3.5 py-2.5 sm:px-4">
            <div className="flex items-center gap-2.5">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              <div className="flex items-center gap-1.5">
                <Box className="h-3 w-3 text-[#f5f5f7a8]" strokeWidth={1.8} />
                <span className="mono text-[8.5px] uppercase tracking-[0.14em] text-[#f5f5f7e6]">
                  Shield 3D Sentinel
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="mono hidden rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[7.5px] uppercase tracking-[0.12em] text-[#f5f5f77a] sm:inline-block">
                Interactive WebGL
              </span>
              <button
                type="button"
                onClick={handleReset}
                title="Reset 3D camera"
                aria-label="Reset 3D camera"
                className="grid h-6 w-6 place-items-center rounded-md border border-white/10 bg-white/[0.04] text-[#f5f5f78c] transition-colors hover:border-white/25 hover:bg-white/10 hover:text-white"
              >
                <RotateCw className="h-2.5 w-2.5" />
              </button>
              <button
                type="button"
                onClick={() => setIsFullscreen(true)}
                title="Expand 3D view"
                aria-label="Expand 3D view"
                className="grid h-6 w-6 place-items-center rounded-md border border-white/10 bg-white/[0.04] text-[#f5f5f78c] transition-colors hover:border-white/25 hover:bg-white/10 hover:text-white"
              >
                <Maximize2 className="h-2.5 w-2.5" />
              </button>
            </div>
          </div>

          {/* 3D Canvas Viewport */}
          <div className="relative h-[290px] w-full overflow-hidden bg-[#000000] sm:h-[340px] lg:h-[380px]">
            {/* Loading placeholder skeleton */}
            {!isLoaded && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2.5 bg-[#050507]">
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-white/20 border-t-white" />
                <span className="mono text-[8px] uppercase tracking-[0.16em] text-[#f5f5f75c]">
                  Initializing 3D Sentinel Core...
                </span>
              </div>
            )}

            {/* Corner cyber reticles */}
            <div className="pointer-events-none absolute left-2.5 top-2.5 z-20 font-mono text-[9px] text-white/20 select-none">
              +
            </div>
            <div className="pointer-events-none absolute right-2.5 top-2.5 z-20 font-mono text-[9px] text-white/20 select-none">
              +
            </div>
            <div className="pointer-events-none absolute bottom-2.5 left-2.5 z-20 font-mono text-[9px] text-white/20 select-none">
              +
            </div>
            <div className="pointer-events-none absolute bottom-2.5 right-2.5 z-20 font-mono text-[9px] text-white/20 select-none">
              +
            </div>

            {/* Spline 3D Embed */}
            <iframe
              key={reloadKey}
              src="https://my.spline.design/logoreveal-JnVHWxrK7E24FzppNEiR9EQ0/"
              frameBorder="0"
              width="100%"
              height="100%"
              title="Shield 3D Interactive Sentinel"
              loading="eager"
              onLoad={() => setIsLoaded(true)}
              className={cn(
                "h-full w-full border-0 transition-opacity duration-700",
                isLoaded ? "opacity-100" : "opacity-0",
              )}
            />
          </div>

          {/* HUD Bottom Bar */}
          <div className="flex items-center justify-between border-t border-white/8 bg-white/[0.015] px-3.5 py-2 text-[8px] sm:px-4">
            <span className="mono flex items-center gap-1.5 text-[#f5f5f766]">
              <Sparkles className="h-2.5 w-2.5 text-[#f5f5f78c]" />
              <span className="tracking-[0.08em]">Drag to rotate · Scroll to zoom</span>
            </span>
            <span className="mono uppercase tracking-[0.12em] text-[#f5f5f74d]">
              Spline · 60 FPS
            </span>
          </div>
        </div>
      </div>

      {/* Expanded Fullscreen Modal */}
      {isFullscreen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md sm:p-8 animate-fade">
          <div className="relative flex h-[85vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#08080a] shadow-[0_0_120px_rgba(0,0,0,1)]">
            {/* Modal header */}
            <div className="flex items-center justify-between border-b border-white/10 bg-white/[0.03] px-5 py-3">
              <div className="flex items-center gap-3">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
                </span>
                <span className="mono text-[10px] uppercase tracking-[0.16em] text-[#f5f5f7]">
                  Shield 3D Sentinel Core · Expanded View
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleReset}
                  className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-[9px] text-[#f5f5f7a8] transition-colors hover:border-white/20 hover:text-white"
                >
                  <RotateCw className="h-3 w-3" />
                  <span className="mono uppercase tracking-[0.1em]">Reset</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsFullscreen(false)}
                  className="grid h-7 w-7 place-items-center rounded-lg border border-white/10 bg-white/5 text-[#f5f5f7a8] transition-colors hover:border-white/20 hover:text-white"
                  aria-label="Close expanded view"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Modal 3D canvas */}
            <div className="relative flex-1 bg-black">
              <iframe
                key={`modal-${reloadKey}`}
                src="https://my.spline.design/logoreveal-JnVHWxrK7E24FzppNEiR9EQ0/"
                frameBorder="0"
                width="100%"
                height="100%"
                title="Shield 3D Interactive Sentinel (Full view)"
                className="h-full w-full border-0"
              />
            </div>

            {/* Modal footer */}
            <div className="flex items-center justify-between border-t border-white/10 bg-white/[0.02] px-5 py-2.5 text-[9px] text-[#f5f5f766]">
              <span className="mono tracking-[0.06em]">Click and drag anywhere to inspect the 3D model geometry</span>
              <span className="mono text-[8px] uppercase tracking-[0.12em] text-[#f5f5f74d]">Press ESC to exit</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
