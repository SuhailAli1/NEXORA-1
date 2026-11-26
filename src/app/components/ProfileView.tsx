import React, { useState } from "react";
import {
  Award,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  CreditCard,
  Edit2,
  Globe,
  Mail,
  Shield,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  User,
  Zap,
} from "lucide-react";
import { cn } from "../../utils/cn";

export function ProfileView({
  mic,
  screen,
  onMic,
  onScreen,
  onExit,
}: {
  mic: boolean;
  screen: boolean;
  onMic: (v: boolean) => void;
  onScreen: (v: boolean) => void;
  onExit: () => void;
}) {
  const [activeRange, setActiveRange] = useState("This Month");

  return (
    <div className="space-y-6">
      {/* 1. TOP HERO BANNER CARD */}
      <div
        className="relative overflow-hidden rounded-[26px] border border-white/10 p-6 sm:p-8
                   bg-[rgba(15,15,20,0.65)] backdrop-blur-[24px] shadow-[0_25px_60px_rgba(0,0,0,0.6)]"
      >
        {/* Subtle Ambient Crimson Glow */}
        <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-[#E15B48]/15 blur-3xl" />

        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          {/* Left Avatar + User Bio Details */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
            {/* Avatar with floating edit pencil */}
            <div className="relative">
              <img
                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=160&auto=format&fit=crop&q=80"
                alt="User Profile"
                className="h-20 w-20 sm:h-24 sm:w-24 rounded-full object-cover border-2 border-white/20 shadow-xl"
              />
              <button
                type="button"
                className="absolute bottom-0 right-0 grid h-7 w-7 place-items-center rounded-full border border-white/20 bg-[#E15B48] text-white shadow-md hover:scale-105 transition-transform"
                aria-label="Edit avatar"
              >
                <Edit2 className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Name, Tag, Info */}
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                  Md Ahetesan
                </h2>
                <CheckCircle2 className="h-4 w-4 text-[#E15B48]" />
                <span className="rounded-full border border-[#E15B48]/40 bg-[#E15B48]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#E15B48]">
                  Premium Member
                </span>
              </div>
              <p className="mt-1 text-xs text-[#9CA3AF] max-w-md">
                Continuous AI defense student & cybersecurity engineer specializing in real-time coercion intelligence.
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-[#9CA3AF]">
                <span className="flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5 text-white/60" /> ahetesan@nullpoint.security
                </span>
                <span className="flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-white/60" /> Joined Oct 2024
                </span>
              </div>
            </div>
          </div>

          {/* Right: 3 Centered Stat Blocks & Edit Button */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 border-t lg:border-t-0 pt-4 lg:pt-0 border-white/10">
            <div className="grid grid-cols-3 gap-5 sm:gap-8 text-center">
              <div>
                <p className="text-xl sm:text-2xl font-bold text-white tracking-tight">12</p>
                <p className="text-[11px] text-[#9CA3AF] mt-0.5">Courses Enrolled</p>
              </div>
              <div className="border-x border-white/10 px-4 sm:px-6">
                <p className="text-xl sm:text-2xl font-bold text-white tracking-tight">48</p>
                <p className="text-[11px] text-[#9CA3AF] mt-0.5">Lessons Completed</p>
              </div>
              <div>
                <p className="text-xl sm:text-2xl font-bold text-[#E15B48] tracking-tight">87%</p>
                <p className="text-[11px] text-[#9CA3AF] mt-0.5">Overall Progress</p>
              </div>
            </div>

            <button
              type="button"
              className="flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.08] px-4 py-2 text-xs font-semibold text-white hover:bg-white/15 transition-colors"
            >
              <Edit2 className="h-3.5 w-3.5" />
              <span>Edit Profile</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. BOTTOM 3x2 CARD GRID (6 EQUAL GLASS CARDS) */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* CARD 1: Account Overview */}
        <div className="rounded-[24px] border border-white/10 p-5 sm:p-6 bg-[rgba(15,15,20,0.62)] backdrop-blur-[24px] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <h4 className="text-base font-bold text-white">Account Overview</h4>
              <Shield className="h-4 w-4 text-[#E15B48]" />
            </div>
            <div className="mt-4 space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[#9CA3AF]">Membership Plan</span>
                <span className="font-semibold text-[#E15B48]">Premium Enterprise</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#9CA3AF]">Member Since</span>
                <span className="text-white">Oct 14, 2024</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#9CA3AF]">Plan Renews</span>
                <span className="text-white">Oct 14, 2027</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#9CA3AF]">Payment Method</span>
                <span className="flex items-center gap-1 text-white">
                  <CreditCard className="h-3 w-3 text-[#9CA3AF]" /> •••• 4242
                </span>
              </div>
            </div>
          </div>
          <button
            type="button"
            className="mt-6 w-full rounded-full border border-white/10 bg-white/[0.05] py-2 text-xs font-medium text-white hover:bg-white/10 transition-colors"
          >
            Manage Subscription →
          </button>
        </div>

        {/* CARD 2: Learning Statistics */}
        <div className="rounded-[24px] border border-white/10 p-5 sm:p-6 bg-[rgba(15,15,20,0.62)] backdrop-blur-[24px] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <h4 className="text-base font-bold text-white">Learning Statistics</h4>
              <button
                type="button"
                className="flex items-center gap-1 rounded-full border border-white/10 bg-black/40 px-2.5 py-0.5 text-[11px] text-[#9CA3AF]"
              >
                <span>{activeRange}</span>
                <ChevronDown className="h-3 w-3" />
              </button>
            </div>
            {/* 4 Mini Inner Glass Tiles */}
            <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-xl border border-white/5 bg-white/[0.03] p-2.5">
                <p className="text-[10px] text-[#9CA3AF]">Lessons Completed</p>
                <p className="text-base font-bold text-white mt-1">24</p>
              </div>
              <div className="rounded-xl border border-white/5 bg-white/[0.03] p-2.5">
                <p className="text-[10px] text-[#9CA3AF]">Time Spent</p>
                <p className="text-base font-bold text-white mt-1">18h 32m</p>
              </div>
              <div className="rounded-xl border border-white/5 bg-white/[0.03] p-2.5">
                <p className="text-[10px] text-[#9CA3AF]">Courses Active</p>
                <p className="text-base font-bold text-white mt-1">7</p>
              </div>
              <div className="rounded-xl border border-white/5 bg-white/[0.03] p-2.5">
                <p className="text-[10px] text-[#9CA3AF]">Avg. Score</p>
                <p className="text-base font-bold text-[#E15B48] mt-1">92%</p>
              </div>
            </div>
          </div>
          {/* Weekly Activity Sparkline */}
          <div className="mt-4 pt-3 border-t border-white/10">
            <div className="flex items-center justify-between text-[11px] text-[#9CA3AF] mb-1">
              <span>Weekly Activity</span>
              <span className="text-[#E15B48] font-medium">+16% vs last week</span>
            </div>
            <div className="h-7 w-full flex items-end gap-1.5 pt-1">
              {[40, 65, 80, 50, 95, 75, 90].map((h, i) => (
                <div key={i} className="flex-1 rounded-t bg-white/15 hover:bg-[#E15B48] transition-colors" style={{ height: `${h}%` }} />
              ))}
            </div>
          </div>
        </div>

        {/* CARD 3: Achievements */}
        <div className="rounded-[24px] border border-white/10 p-5 sm:p-6 bg-[rgba(15,15,20,0.62)] backdrop-blur-[24px] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <h4 className="text-base font-bold text-white">Achievements</h4>
              <span className="text-xs text-[#E15B48] font-semibold cursor-pointer hover:underline">
                View All
              </span>
            </div>
            <div className="mt-4 space-y-3.5">
              {[
                { title: "Vocabulary Virtuoso", desc: "Mastered 500+ security terms", date: "Nov 12" },
                { title: "Streak Master", desc: "Maintained 30 days daily practice", date: "Nov 18" },
                { title: "Deep Listening Expert", desc: "Passed 20 voice coercion drills", date: "Nov 22" },
              ].map((ach) => (
                <div key={ach.title} className="flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="grid h-7 w-7 flex-none place-items-center rounded-full border border-[#E15B48]/30 bg-[#E15B48]/10 text-[#E15B48]">
                      <Award className="h-3.5 w-3.5" />
                    </span>
                    <div className="min-w-0">
                      <p className="font-semibold text-white truncate">{ach.title}</p>
                      <p className="text-[10px] text-[#9CA3AF] truncate">{ach.desc}</p>
                    </div>
                  </div>
                  <span className="text-[10px] text-[#9CA3AF] flex-none">{ach.date}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-white/10 text-center">
            <span className="text-[11px] text-[#9CA3AF]">3 of 12 badges unlocked</span>
          </div>
        </div>

        {/* CARD 4: Personal Information */}
        <div className="rounded-[24px] border border-white/10 p-5 sm:p-6 bg-[rgba(15,15,20,0.62)] backdrop-blur-[24px]">
          <div className="flex items-center justify-between pb-3 border-b border-white/10">
            <h4 className="text-base font-bold text-white">Personal Information</h4>
            <button className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-xs text-[#9CA3AF] hover:text-white">
              Edit
            </button>
          </div>
          <div className="mt-4 space-y-3 text-xs">
            <div className="flex justify-between">
              <span className="text-[#9CA3AF]">Full Name</span>
              <span className="text-white font-medium">Md Ahetesan</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#9CA3AF]">Email Address</span>
              <span className="text-white font-medium">ahetesan@nullpoint.security</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#9CA3AF]">Country</span>
              <span className="text-white font-medium">United States</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#9CA3AF]">Language</span>
              <span className="text-white font-medium">English (US)</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#9CA3AF]">Timezone</span>
              <span className="text-white font-medium">UTC-5 (EST)</span>
            </div>
          </div>
        </div>

        {/* CARD 5: Preferences (Interactive Toggles) */}
        <div className="rounded-[24px] border border-white/10 p-5 sm:p-6 bg-[rgba(15,15,20,0.62)] backdrop-blur-[24px]">
          <div className="flex items-center justify-between pb-3 border-b border-white/10">
            <h4 className="text-base font-bold text-white">Preferences</h4>
            <button className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-xs text-[#9CA3AF] hover:text-white">
              Edit
            </button>
          </div>
          <div className="mt-4 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-[#9CA3AF]">Call Audio Stream</span>
              <button
                type="button"
                onClick={() => onMic(!mic)}
                className={cn(
                  "flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition-colors",
                  mic ? "bg-[#E15B48]/20 text-[#E15B48] border border-[#E15B48]/40" : "bg-white/5 text-[#9CA3AF] border border-white/10"
                )}
              >
                {mic ? "Enabled" : "Disabled"} <ChevronRight className="h-3 w-3" />
              </button>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#9CA3AF]">Screen OCR Vision</span>
              <button
                type="button"
                onClick={() => onScreen(!screen)}
                className={cn(
                  "flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition-colors",
                  screen ? "bg-[#E15B48]/20 text-[#E15B48] border border-[#E15B48]/40" : "bg-white/5 text-[#9CA3AF] border border-white/10"
                )}
              >
                {screen ? "Enabled" : "Disabled"} <ChevronRight className="h-3 w-3" />
              </button>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#9CA3AF]">Dark Space Mode</span>
              <span className="flex items-center gap-1 text-white">
                Active <ChevronRight className="h-3 w-3 text-[#9CA3AF]" />
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#9CA3AF]">Push Notifications</span>
              <span className="flex items-center gap-1 text-white">
                Immediate <ChevronRight className="h-3 w-3 text-[#9CA3AF]" />
              </span>
            </div>
          </div>
        </div>

        {/* CARD 6: Recent Activity */}
        <div className="rounded-[24px] border border-white/10 p-5 sm:p-6 bg-[rgba(15,15,20,0.62)] backdrop-blur-[24px]">
          <div className="flex items-center justify-between pb-3 border-b border-white/10">
            <h4 className="text-base font-bold text-white">Recent Activity</h4>
            <span className="text-xs text-[#E15B48] font-semibold cursor-pointer hover:underline">
              View All
            </span>
          </div>
          <div className="mt-4 space-y-3.5 text-xs">
            {[
              { act: "Completed Executive Wire simulation", time: "2 hours ago", icon: Zap },
              { act: "Exported audit evidence report", time: "5 hours ago", icon: ShieldCheck },
              { act: "Enrolled in Remote IT Takeover course", time: "1 day ago", icon: Sparkles },
            ].map((a, i) => (
              <div key={i} className="flex items-start gap-2.5">
                <span className="grid h-6 w-6 place-items-center rounded-full bg-white/5 text-[#E15B48] flex-none mt-0.5">
                  <a.icon className="h-3 w-3" />
                </span>
                <div className="min-w-0">
                  <p className="text-white truncate font-medium">{a.act}</p>
                  <p className="text-[10px] text-[#9CA3AF]">{a.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
