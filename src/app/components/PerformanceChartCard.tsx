import React, { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { cn } from "../../utils/cn";

export function PerformanceChartCard({
  className,
}: {
  className?: string;
}) {
  const [range, setRange] = useState<"week" | "month" | "year">("month");

  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug"];

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-[24px] border border-white/10 p-5 sm:p-6 transition-all duration-300",
        "bg-[rgba(15,15,20,0.62)] backdrop-blur-[24px] shadow-[0_20px_50px_rgba(0,0,0,0.6)]",
        className
      )}
    >
      {/* Subtle top-left ambient crimson sheen */}
      <div className="pointer-events-none absolute -left-20 -top-20 h-44 w-44 rounded-full bg-[#E15B48]/15 blur-3xl" />

      {/* Header: Title + Subtitle & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h3 className="text-lg sm:text-xl font-bold tracking-tight text-white">
            Performance Chart
          </h3>
          <p className="text-xs text-[#9CA3AF] mt-0.5">
            Track results and watch your progress rise
          </p>
        </div>

        {/* Right Switcher & Expand Button */}
        <div className="flex items-center gap-2.5">
          {/* Segmented Glass Pill Switcher */}
          <div className="flex items-center rounded-full border border-white/10 bg-black/40 p-1 backdrop-blur-md">
            {(["week", "month", "year"] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRange(r)}
                className={cn(
                  "rounded-full px-3 py-1 text-[11px] font-medium capitalize transition-all duration-200",
                  range === r
                    ? "bg-white/15 text-white shadow-sm border border-white/20"
                    : "text-[#9CA3AF] hover:text-white"
                )}
              >
                {r}
              </button>
            ))}
          </div>

          {/* Circular Expand Icon Button (40x40) */}
          <button
            type="button"
            className="grid h-9 w-9 place-items-center rounded-full border border-white/10 bg-white/[0.05] text-[#9CA3AF] transition-all hover:border-white/30 hover:bg-white/[0.1] hover:text-white"
            aria-label="Expand chart"
          >
            <ArrowUpRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Legend Row */}
      <div className="mt-5 flex items-center gap-5 text-xs text-[#9CA3AF]">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.8)]" />
          <span className="font-medium text-white/90">Theory</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-[#E15B48] shadow-[0_0_8px_rgba(225,91,72,0.8)]" />
          <span className="font-medium text-white/90">Practice</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-white/30" />
          <span>Lexicon</span>
        </div>
      </div>

      {/* Main Spline SVG Chart with Floating Popover Tooltip */}
      <div className="relative mt-4 h-[220px] sm:h-[250px] w-full select-none">
        <svg
          viewBox="0 0 700 240"
          className="h-full w-full overflow-visible"
          preserveAspectRatio="none"
        >
          <defs>
            {/* White Line Gradient Drop */}
            <linearGradient id="whiteCurveGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.0" />
            </linearGradient>

            {/* Coral Line Gradient Drop */}
            <linearGradient id="coralCurveGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#E15B48" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#E15B48" stopOpacity="0.0" />
            </linearGradient>

            {/* Vertical Drop Line Gradient */}
            <linearGradient id="verticalDropGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#E15B48" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#E15B48" stopOpacity="0.05" />
            </linearGradient>
          </defs>

          {/* Horizontal Grid lines */}
          <line x1="30" y1="50" x2="680" y2="50" stroke="rgba(255,255,255,0.06)" strokeDasharray="3 3" />
          <line x1="30" y1="110" x2="680" y2="110" stroke="rgba(255,255,255,0.06)" strokeDasharray="3 3" />
          <line x1="30" y1="170" x2="680" y2="170" stroke="rgba(255,255,255,0.06)" strokeDasharray="3 3" />

          {/* Area under Coral Curve */}
          <path
            d="M 40 180 Q 120 140, 200 130 T 360 85 T 520 110 T 670 70 L 670 210 L 40 210 Z"
            fill="url(#coralCurveGrad)"
          />

          {/* Area under White Curve */}
          <path
            d="M 40 160 Q 120 110, 200 115 T 360 60 T 520 90 T 670 45 L 670 210 L 40 210 Z"
            fill="url(#whiteCurveGrad)"
          />

          {/* Vertical Drop Lines to X Axis */}
          <line x1="360" y1="60" x2="360" y2="210" stroke="url(#verticalDropGrad)" strokeWidth="1.5" strokeDasharray="4 3" />

          {/* Curve 1: Crisp White Smooth Spline */}
          <path
            d="M 40 160 Q 120 110, 200 115 T 360 60 T 520 90 T 670 45"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2.5"
            strokeLinecap="round"
          />

          {/* Curve 2: Warm Coral-Red Smooth Spline */}
          <path
            d="M 40 180 Q 120 140, 200 130 T 360 85 T 520 110 T 670 70"
            fill="none"
            stroke="#E15B48"
            strokeWidth="2.5"
            strokeLinecap="round"
          />

          {/* Glowing Active Node on White Curve at X=360, Y=60 */}
          <circle cx="360" cy="60" r="5" fill="#FFFFFF" />
          <circle cx="360" cy="60" r="9" fill="none" stroke="#FFFFFF" strokeWidth="1.5" opacity="0.6" />

          {/* Glowing Active Node on Coral Curve at X=360, Y=85 */}
          <circle cx="360" cy="85" r="5" fill="#E15B48" />
          <circle cx="360" cy="85" r="9" fill="none" stroke="#E15B48" strokeWidth="1.5" opacity="0.6" />
        </svg>

        {/* Floating Tooltip Card: Frosted dark glass popover hovering over X=51% */}
        <div
          className="absolute left-[44%] sm:left-[47%] -top-2 -translate-x-1/2 pointer-events-none z-10
                     rounded-xl border border-white/20 bg-[rgba(18,18,24,0.88)] px-3.5 py-2
                     backdrop-blur-xl shadow-[0_12px_28px_rgba(0,0,0,0.7)]"
        >
          <div className="flex items-center gap-1.5">
            <span className="text-sm font-bold text-white tracking-tight">+24%</span>
            <span className="h-1.5 w-1.5 rounded-full bg-[#E15B48] animate-pulse" />
          </div>
          <p className="text-[10px] text-[#9CA3AF] whitespace-nowrap mt-0.5">
            Recent Lessons this week: <span className="text-white font-medium">23</span>
          </p>
        </div>

        {/* X-Axis Month Labels */}
        <div className="absolute inset-x-0 bottom-0 flex justify-between px-2 pt-2 border-t border-white/10 text-[11px] font-medium text-[#9CA3AF]">
          {months.map((m, idx) => (
            <span
              key={m}
              className={cn(
                "transition-colors",
                idx === 4 ? "text-white font-semibold" : "opacity-75"
              )}
            >
              {m}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
