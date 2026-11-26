import { Box, Eye, EyeOff, RotateCw, Sparkles } from "lucide-react";
import { useState } from "react";
import { cn } from "../utils/cn";

export function Compressed3DModel({ className }: { className?: string }) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const handleReset = () => {
    setIsLoaded(false);
    setReloadKey((k) => k + 1);
  };

  return (
    <div
      className={cn(
        "relative rounded-2xl border overflow-hidden shadow-2xl transition-all duration-300",
        className
      )}
      style={{
        backgroundColor: "var(--color-surface)",
        borderColor: "var(--color-border)",
        contain: "layout paint",
        transform: "translateZ(0)",
      }}
    >
      {/* HUD Header */}
      <div
        className="flex items-center justify-between border-b px-3.5 py-2.5 text-[10px]"
        style={{ borderColor: "var(--color-border)" }}
      >
        <div className="flex items-center gap-2">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
          </span>
          <div className="flex items-center gap-1.5 font-medium">
            <Box className="h-3 w-3" style={{ color: "var(--color-primary)" }} />
            <span className="mono text-[9px] uppercase tracking-wider font-semibold">
              NullPoint 3D Core
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            data-magnetic
            onClick={() => setIsPaused(!isPaused)}
            title={isPaused ? "Resume 3D" : "Pause 3D (Reduce GPU)"}
            className="flex items-center gap-1 rounded-md border px-2 py-0.5 text-[8px] mono uppercase tracking-wider opacity-75 hover:opacity-100 transition-opacity"
            style={{
              borderColor: "var(--color-border)",
              backgroundColor: "color-mix(in srgb, var(--color-bg) 60%, transparent)",
            }}
          >
            {isPaused ? <Eye className="h-2.5 w-2.5" /> : <EyeOff className="h-2.5 w-2.5" />}
            <span className="hidden sm:inline">{isPaused ? "Resume" : "Pause"}</span>
          </button>
          <button
            type="button"
            data-magnetic
            onClick={handleReset}
            title="Reset Camera"
            className="grid h-6 w-6 place-items-center rounded-md border opacity-75 hover:opacity-100 transition-opacity"
            style={{
              borderColor: "var(--color-border)",
              backgroundColor: "color-mix(in srgb, var(--color-bg) 60%, transparent)",
            }}
          >
            <RotateCw className="h-2.5 w-2.5" />
          </button>
        </div>
      </div>

      {/* 3D Viewport */}
      <div className="relative h-[250px] sm:h-[300px] w-full bg-black overflow-hidden">
        {!isLoaded && !isPaused && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/90 z-10">
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/20 border-t-white" />
            <span className="mono text-[8px] uppercase tracking-widest text-white/50">
              Loading NullPoint 3D...
            </span>
          </div>
        )}

        {isPaused ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/95 text-center p-4 z-10">
            <Box className="h-8 w-8 text-white/30" strokeWidth={1.5} />
            <p className="text-xs font-semibold text-white/80">3D Simulation Paused</p>
            <p className="text-[10px] text-white/50">Paused to maximize device performance and save battery.</p>
            <button
              type="button"
              data-magnetic
              onClick={() => setIsPaused(false)}
              className="mt-2 rounded-lg px-3 py-1.5 text-[10px] font-semibold text-black bg-white"
            >
              Resume 3D Canvas
            </button>
          </div>
        ) : (
          <iframe
            key={reloadKey}
            src="https://my.spline.design/logoreveal-JnVHWxrK7E24FzppNEiR9EQ0/"
            frameBorder="0"
            width="100%"
            height="100%"
            title="NullPoint 3D Core"
            loading="lazy"
            onLoad={() => setIsLoaded(true)}
            className={cn(
              "h-full w-full border-0 transition-opacity duration-500",
              isLoaded ? "opacity-100" : "opacity-0"
            )}
          />
        )}
      </div>

      {/* HUD Footer */}
      <div
        className="flex items-center justify-between border-t px-3.5 py-1.5 text-[8px] mono"
        style={{
          borderColor: "var(--color-border)",
          backgroundColor: "color-mix(in srgb, var(--color-surface) 90%, transparent)",
        }}
      >
        <span className="flex items-center gap-1.5 opacity-60">
          <Sparkles className="h-2.5 w-2.5" />
          <span>Interactive 3D · Drag to rotate</span>
        </span>
        <span className="uppercase opacity-40">WebGL 60FPS</span>
      </div>
    </div>
  );
}
