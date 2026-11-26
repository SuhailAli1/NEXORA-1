import React, { useState } from "react";
import { ArrowUpRight, Bookmark, Calendar, ArrowRight } from "lucide-react";
import { cn } from "../../utils/cn";

export function CourseSelectionCard({
  className,
  onOpenSimulator,
}: {
  className?: string;
  onOpenSimulator: (scenarioId?: string) => void;
}) {
  const [bookmarked, setBookmarked] = useState<Record<string, boolean>>({
    course1: true,
  });

  const toggleBookmark = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setBookmarked((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const courses = [
    {
      id: "course1",
      scenarioId: "fake-police",
      title: "Expand Your English Vocabulary",
      altTitle: "Executive Wire Defense",
      subtitle: "Learn new useful words & idioms",
      date: "Nov 22, 2024",
      featured: true,
    },
    {
      id: "course2",
      scenarioId: "fake-bank",
      title: "Build Strong Grammar Skills",
      altTitle: "Remote IT Takeover Protocol",
      subtitle: "Practice tenses, clauses & structures",
      date: "Nov 25, 2024",
      featured: false,
    },
    {
      id: "course3",
      scenarioId: "fake-family",
      title: "Master Everyday Conversations",
      altTitle: "Urgent Family Emergency Scam",
      subtitle: "Natural fluency in daily dialogs",
      date: "Nov 28, 2024",
      featured: false,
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
      {/* Outer Card Header */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="text-lg sm:text-xl font-bold text-white tracking-tight">
            Select a course
          </h3>
          <p className="text-xs text-[#9CA3AF] mt-0.5">Start learning today.</p>
        </div>

        {/* Circular Expand Button (40x40) */}
        <button
          type="button"
          onClick={() => onOpenSimulator()}
          className="grid h-9 w-9 place-items-center rounded-full border border-white/10 bg-white/[0.05] text-[#9CA3AF] transition-all hover:border-white/30 hover:bg-white/[0.1] hover:text-white"
          aria-label="View all courses"
        >
          <ArrowUpRight className="h-4 w-4" />
        </button>
      </div>

      {/* Stack of 3 Rounded Interactive Sub-Cards */}
      <div className="mt-5 space-y-3.5">
        {courses.map((course) => (
          <div
            key={course.id}
            onClick={() => onOpenSimulator(course.scenarioId)}
            className={cn(
              "group relative overflow-hidden rounded-[18px] border p-4 sm:p-5 transition-all duration-300 cursor-pointer",
              course.featured
                ? "border-[#E15B48]/40 bg-gradient-to-b from-[#E15B48]/15 via-[rgba(25,20,25,0.7)] to-[rgba(15,15,20,0.85)] shadow-[0_8px_30px_rgba(225,91,72,0.15)]"
                : "border-white/10 bg-white/[0.035] hover:border-white/20 hover:bg-white/[0.06]"
            )}
          >
            {/* Top glowing crimson edge highlight for featured card */}
            {course.featured && (
              <div className="pointer-events-none absolute inset-x-0 -top-px h-[2px] bg-gradient-to-r from-transparent via-[#E15B48] to-transparent" />
            )}

            {/* Header inside card: Title + Subtitle & Bookmark Icon */}
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 pr-2">
                <h4 className="text-sm sm:text-base font-bold text-white tracking-tight group-hover:text-white transition-colors">
                  {course.title}
                </h4>
                <p className="text-xs text-[#9CA3AF] mt-1 leading-snug">
                  {course.subtitle}
                </p>
              </div>

              {/* Circular Bookmark Icon Button */}
              <button
                type="button"
                onClick={(e) => toggleBookmark(course.id, e)}
                className={cn(
                  "grid h-8 w-8 flex-none place-items-center rounded-full border transition-all",
                  bookmarked[course.id]
                    ? "border-[#E15B48]/50 bg-[#E15B48]/20 text-[#E15B48]"
                    : "border-white/10 bg-white/[0.05] text-[#9CA3AF] hover:text-white hover:border-white/20"
                )}
                aria-label="Bookmark course"
              >
                <Bookmark
                  className={cn(
                    "h-3.5 w-3.5",
                    bookmarked[course.id] ? "fill-current" : ""
                  )}
                />
              </button>
            </div>

            {/* Bottom Row: Calendar Date on left + CTA on right */}
            <div className="mt-4 flex items-center justify-between pt-3 border-t border-white/8 text-xs">
              <span className="flex items-center gap-1.5 text-[#9CA3AF]">
                <Calendar className="h-3.5 w-3.5 opacity-75" />
                <span>{course.date}</span>
              </span>

              {/* Dark Pill CTA Button */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenSimulator(course.scenarioId);
                }}
                className={cn(
                  "flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all duration-200",
                  course.featured
                    ? "bg-[#E15B48] text-white shadow-[0_0_15px_rgba(225,91,72,0.5)] hover:bg-[#D94E3B]"
                    : "border border-white/15 bg-white/10 text-white hover:bg-white/20 hover:border-white/30"
                )}
              >
                <span>Join Now</span>
                <ArrowRight className="h-3 w-3" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
