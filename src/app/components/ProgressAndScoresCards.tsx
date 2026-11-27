import React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "../../utils/cn";

export function StudentProgressCard({ className }: { className?: string }) {
  const rows = [
    { label: "Finished Lessons", current: 65, total: 100, barWidth: "65%" },
    { label: "Ongoing Lessons", current: 38, total: 100, barWidth: "38%" },
    { label: "Lab Practice", current: 82, total: 100, barWidth: "82%" },
  ];

  return (
    <div
      className={cn(
        "rounded-[24px] border border-white/10 p-5 sm:p-6 transition-all duration-300",
        "bg-[rgba(15,15,20,0.62)] backdrop-blur-[24px] shadow-[0_20px_50px_rgba(0,0,0,0.6)] flex flex-col justify-between",
        className
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h4 className="text-base sm:text-lg font-bold text-white tracking-tight">
            Student Progress
          </h4>
          <p className="text-xs text-[#9CA3AF] mt-0.5">
            Weekly learning activity
          </p>
        </div>

        {/* Dropdown pill */}
        <button
          type="button"
          className="flex items-center gap-1.5 rounded-full border border-white/10 bg-black/40 px-3 py-1 text-xs text-[#9CA3AF] hover:text-white transition-colors"
        >
          <span>Last Month</span>
          <ChevronDown className="h-3 w-3" />
        </button>
      </div>

      {/* Progress Bars with thick horizontal pill tracks */}
      <div className="mt-5 space-y-4">
        {rows.map((row) => (
          <div key={row.label} className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-medium">
              <span className="text-[#9CA3AF]">{row.label}</span>
              <span className="text-white">
                {row.current}/{row.total}%
              </span>
            </div>
            {/* Thick horizontal pill track (height 24px, border-radius 8px) */}
            <div className="relative h-[22px] w-full overflow-hidden rounded-[8px] bg-white/[0.06] p-0.5 border border-white/5">
              <div
                className="h-full rounded-[6px] transition-all duration-500"
                style={{
                  width: row.barWidth,
                  background:
                    "linear-gradient(90deg, #FFFFFF 0%, #E2E8F0 60%, rgba(225, 91, 72, 0.9) 100%)",
                  boxShadow: "0 0 14px rgba(225, 91, 72, 0.4)",
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function FriendsScoreCard({ className }: { className?: string }) {
  const friends = [
    {
      name: "Sophia Bennett",
      role: "Intermediate",
      pct: 57,
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=80&auto=format&fit=crop&q=80",
    },
    {
      name: "Jack Brown",
      role: "Advanced",
      pct: 42,
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80&auto=format&fit=crop&q=80",
    },
    {
      name: "Charlotte Anderson",
      role: "Master Class",
      pct: 84,
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80&auto=format&fit=crop&q=80",
    },
  ];

  return (
    <div
      className={cn(
        "rounded-[24px] border border-white/10 p-5 sm:p-6 transition-all duration-300",
        "bg-[rgba(15,15,20,0.62)] backdrop-blur-[24px] shadow-[0_20px_50px_rgba(0,0,0,0.6)] flex flex-col justify-between",
        className
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h4 className="text-base sm:text-lg font-bold text-white tracking-tight">
            Friends Score
          </h4>
          <p className="text-xs text-[#9CA3AF] mt-0.5">
            See how you rank among friends
          </p>
        </div>

        {/* Dropdown pill */}
        <button
          type="button"
          className="flex items-center gap-1.5 rounded-full border border-white/10 bg-black/40 px-3 py-1 text-xs text-[#9CA3AF] hover:text-white transition-colors"
        >
          <span>Last Week</span>
          <ChevronDown className="h-3 w-3" />
        </button>
      </div>

      {/* Friends Leaderboard List */}
      <div className="mt-5 space-y-3.5">
        {friends.map((f) => (
          <div key={f.name} className="flex items-center justify-between gap-3">
            {/* Avatar & Name */}
            <div className="flex items-center gap-3 min-w-0 flex-1 sm:min-w-[130px] sm:flex-none">
              <img
                src={f.avatar}
                alt={f.name}
                className="h-8 w-8 rounded-full object-cover border border-white/15"
              />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-white truncate">{f.name}</p>
                <p className="text-[10px] text-[#9CA3AF] truncate">{f.role}</p>
              </div>
            </div>

            {/* Thin Horizontal White Progress Bar */}
            <div className="flex-1 h-1.5 rounded-full bg-white/10 overflow-hidden hidden sm:block">
              <div
                className="h-full rounded-full bg-white transition-all duration-500"
                style={{ width: `${f.pct}%` }}
              />
            </div>

            {/* Percentage Figure */}
            <div className="min-w-[42px] text-right">
              <span className="text-sm font-bold text-white">{f.pct}%</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
