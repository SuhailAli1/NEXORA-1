import {
  Activity,
  ArrowUpRight,
  ChevronRight,
  History,
  LayoutDashboard,
  Mic,
  Monitor,
  Pause,
  Search,
  ShieldCheck,
  SlidersHorizontal,
} from "lucide-react";
import { useState } from "react";
import { cn } from "../utils/cn";
import { incidents, riskLevel } from "../lib/data";
import { LiveDot, RiskBadge, RiskRing, ScoreBar, Waveform } from "../components/ui";
import { ScreenEvidenceCard } from "../components/ProductPreview";

const tabs = ["Overview", "Live monitor", "Incidents"] as const;
type Tab = (typeof tabs)[number];

export function DashboardShowcase({ onOpenApp }: { onOpenApp: (tab?: string) => void }) {
  const [tab, setTab] = useState<Tab>("Overview");

  return (
    <div className="overflow-hidden rounded-[18px] border border-white/12 bg-[#070708] shadow-[0_50px_120px_-50px_rgba(0,0,0,1)]">
      {/* window top */}
      <div className="flex items-center justify-between gap-3 border-b border-white/8 bg-white/[0.018] px-3 py-2.5">
        <div className="flex items-center gap-2">
          <span className="flex gap-1.5">
            <span className="h-2 w-2 rounded-full bg-white/16" />
            <span className="h-2 w-2 rounded-full bg-white/16" />
            <span className="h-2 w-2 rounded-full bg-white/16" />
          </span>
          <span className="mono ml-2 hidden text-[8px] uppercase tracking-[0.12em] text-[#f5f5f75c] sm:block">
            Nexora · Enterprise Suite preview
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="mono rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[7px] uppercase tracking-[0.1em] text-[#f5f5f766]">
            Demo data
          </span>
          <button
            type="button"
            onClick={() => onOpenApp(tab === "Incidents" ? "incidents" : tab === "Live monitor" ? "live" : "overview")}
            className="mono flex items-center gap-1 rounded-full border border-white/12 px-2 py-0.5 text-[7px] uppercase tracking-[0.1em] text-[#f5f5f7a8] transition-colors hover:border-white/30 hover:text-white"
          >
            Open <ArrowUpRight className="h-2 w-2" />
          </button>
        </div>
      </div>

      <div className="flex">
        {/* mini sidebar */}
        <div className="hidden w-[148px] flex-none border-r border-white/8 bg-[#0a0a0c] p-2.5 md:block">
          <div className="flex items-center gap-2 rounded-lg bg-white/[0.03] px-2 py-2">
            <span className="grid h-5 w-5 place-items-center rounded-[5px] bg-white text-black">
              <ShieldCheck className="h-3 w-3" strokeWidth={2} />
            </span>
            <span className="text-[9.5px] font-semibold text-[#f5f5f7]">Nexora</span>
          </div>
          <div className="mt-3 space-y-0.5">
            {[
              { icon: LayoutDashboard, label: "Overview", active: tab === "Overview" },
              { icon: Activity, label: "Live Monitor", active: tab === "Live monitor" },
              { icon: History, label: "Incident History", active: tab === "Incidents" },
              { icon: SlidersHorizontal, label: "Settings", active: false },
            ].map((item) => (
              <div
                key={item.label}
                className={cn(
                  "flex items-center gap-2 rounded-md px-2 py-1.5 text-[9px]",
                  item.active ? "bg-white/8 text-[#f5f5f7]" : "text-[#f5f5f766]",
                )}
              >
                <item.icon className="h-2.5 w-2.5" strokeWidth={1.7} />
                {item.label}
              </div>
            ))}
          </div>
          <div className="mt-5 rounded-lg border border-white/8 bg-white/[0.02] p-2">
            <div className="flex items-center justify-between">
              <span className="mono text-[6.5px] uppercase tracking-[0.1em] text-[#f5f5f766]">Microphone</span>
              <span className="h-1.5 w-1.5 rounded-full bg-[#a5cbb9]" />
            </div>
            <div className="mt-1 flex items-center gap-1 text-[8px] text-[#f5f5f7a8]">
              <Mic className="h-2 w-2" /> Monitoring
            </div>
            <div className="mt-2 flex items-center justify-between">
              <span className="mono text-[6.5px] uppercase tracking-[0.1em] text-[#f5f5f766]">Screen</span>
              <span className="h-1.5 w-1.5 rounded-full bg-[#a5cbb9]" />
            </div>
            <div className="mt-1 flex items-center gap-1 text-[8px] text-[#f5f5f7a8]">
              <Monitor className="h-2 w-2" /> Permission on
            </div>
          </div>
          <div className="mt-3 flex items-center gap-1.5 px-1">
            <span className="h-1.5 w-1.5 rounded-full bg-[#a5cbb9]" />
            <span className="mono text-[6.5px] uppercase tracking-[0.1em] text-[#f5f5f766]">System healthy</span>
          </div>
        </div>

        {/* main */}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/8 px-3 py-2.5">
            <div className="flex items-center gap-2">
              <span className="text-[10.5px] font-semibold text-[#f5f5f7]">Dashboard</span>
              <span className="mono text-[7px] text-[#f5f5f74d]">/ demo workspace</span>
            </div>
            <div className="no-scrollbar flex overflow-x-auto rounded-full border border-white/10 bg-white/[0.025] p-0.5">
              {tabs.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTab(t)}
                  className={cn(
                    "whitespace-nowrap rounded-full px-2.5 py-1 text-[8.5px] font-medium transition-colors",
                    tab === t ? "bg-white text-black" : "text-[#f5f5f766] hover:text-white",
                  )}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="relative min-h-[300px] p-3">
            <div className="pointer-events-none absolute inset-0 grid-lines opacity-40" />
            {tab === "Overview" && <Overview />}
            {tab === "Live monitor" && <LiveMini />}
            {tab === "Incidents" && <IncidentsMini onOpenApp={onOpenApp} />}
          </div>
        </div>
      </div>
    </div>
  );
}

function Overview() {
  return (
    <div className="relative animate-tab">
      <div className="grid gap-2 sm:grid-cols-[1.4fr_1fr]">
        <div className="rounded-xl border border-white/10 bg-[#101013] p-3">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="h-3 w-3 text-[#a5cbb9]" strokeWidth={1.8} />
                <span className="mono text-[7px] uppercase tracking-[0.12em] text-[#a5cbb9]">Shield active</span>
              </div>
              <p className="mt-1.5 text-[12px] font-semibold text-[#f5f5f7]">You're covered in this demo</p>
              <p className="mt-0.5 text-[8px] leading-relaxed text-[#f5f5f766]">
                Call audio and screen context are being watched together.
              </p>
            </div>
            <button
              type="button"
              className="grid h-6 w-6 place-items-center rounded-full border border-white/12 text-[#f5f5f7a8]"
              aria-label="Pause monitoring"
            >
              <Pause className="h-2.5 w-2.5" />
            </button>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2 border-t border-white/8 pt-2.5">
            {[
              { l: "Session", v: "24:18", s: "mm:ss" },
              { l: "Risk", v: "14", s: "low" },
              { l: "Incidents", v: "5", s: "demo" },
            ].map((x) => (
              <div key={x.l}>
                <p className="mono text-[6px] uppercase tracking-[0.1em] text-[#f5f5f74d]">{x.l}</p>
                <p className="mt-0.5 text-[13px] font-semibold tabular-nums text-[#f5f5f7]">{x.v}</p>
                <p className="mono text-[6px] uppercase tracking-[0.1em] text-[#f5f5f766]">{x.s}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#101013] p-3">
          <div>
            <p className="mono text-[7px] uppercase tracking-[0.11em] text-[#f5f5f766]">Current risk</p>
            <p className="mt-1 text-[10px] font-semibold text-[#f5f5f7]">Low</p>
            <p className="mt-0.5 text-[7.5px] leading-snug text-[#f5f5f766]">No coercion patterns detected.</p>
            <span className="mt-2 inline-flex rounded-full border border-[#a5cbb92e] bg-[#a5cbb90d] px-1.5 py-0.5">
              <span className="mono text-[6px] uppercase tracking-[0.1em] text-[#a5cbb9]">Quiet monitoring</span>
            </span>
          </div>
          <RiskRing score={14} size={64} stroke={5} label="Score" />
        </div>
      </div>

      <div className="mt-2 grid gap-2 sm:grid-cols-2">
        <div className="rounded-xl border border-white/10 bg-[#0e0e10] p-2.5">
          <div className="flex items-center justify-between">
            <span className="mono text-[6.5px] uppercase tracking-[0.11em] text-[#f5f5f766]">Recent detections</span>
            <Search className="h-2.5 w-2.5 text-[#f5f5f74d]" />
          </div>
          <div className="mt-1.5 space-y-1">
            {[
              { t: "Payment destination mismatch", m: "Screen · 2m ago", r: "high" as const },
              { t: "Secrecy instruction", m: "Voice · 2m ago", r: "high" as const },
              { t: "Authority claim", m: "Voice · 3m ago", r: "medium" as const },
            ].map((x, i) => (
              <div key={i} className="flex items-center justify-between gap-2 rounded-md bg-white/[0.025] px-2 py-1.5">
                <div>
                  <p className="text-[8px] font-medium text-[#f5f5f7d9]">{x.t}</p>
                  <p className="mono text-[6px] uppercase tracking-[0.08em] text-[#f5f5f74d]">{x.m}</p>
                </div>
                <RiskBadge level={x.r} label={x.r === "high" ? "High" : "Elev."} className="px-1 py-[1px] text-[6px]" />
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-xl border border-white/10 bg-[#0e0e10] p-2.5">
          <div className="flex items-center justify-between">
            <span className="mono text-[6.5px] uppercase tracking-[0.11em] text-[#f5f5f766]">Recent incidents</span>
            <span className="mono text-[6px] text-[#f5f5f74d]">View all</span>
          </div>
          <div className="mt-1.5 space-y-1">
            {incidents.slice(0, 3).map((inc) => (
              <div key={inc.id} className="flex items-center justify-between gap-2 rounded-md bg-white/[0.025] px-2 py-1.5">
                <div className="min-w-0">
                  <p className="truncate text-[8px] font-medium text-[#f5f5f7d9]">{inc.title}</p>
                  <p className="mono text-[6px] uppercase tracking-[0.08em] text-[#f5f5f74d]">{inc.when}</p>
                </div>
                <span className="mono flex-none text-[8px] tabular-nums" style={{ color: inc.risk >= 60 ? "#ff7868" : inc.risk >= 30 ? "#e8c07d" : "#a5cbb9" }}>
                  {inc.risk}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function LiveMini() {
  return (
    <div className="relative animate-tab grid gap-2 sm:grid-cols-[1.15fr_1fr]">
      <div className="rounded-xl border border-white/10 bg-[#101013] p-2.5">
        <div className="flex items-center justify-between">
          <LiveDot label="Live session" />
          <span className="mono text-[6.5px] uppercase tracking-[0.1em] text-[#f5f5f74d]">02:47</span>
        </div>
        <div className="mt-2 rounded-lg bg-white/[0.025] px-2 py-1.5">
          <Waveform bars={40} seed={4} className="h-5" />
        </div>
        <div className="mt-2 space-y-1">
          <div className="rounded-md bg-white/[0.025] p-1.5 text-[8px] leading-relaxed text-[#f5f5f7a8]">
            <span className="mono mr-1 text-[6px] uppercase tracking-[0.1em] text-[#f5f5f75c]">Caller</span>
            "This is confidential. You cannot discuss the investigation with anyone."
          </div>
          <div className="rounded-md border border-white/8 bg-white/[0.04] p-1.5 text-[8px] leading-relaxed text-[#f5f5f7c7]">
            <span className="mono mr-1 text-[6px] uppercase tracking-[0.1em] text-[#f5f5f75c]">Caller</span>
            "Transfer £4,850 to the <span className="bg-[#ff786826] px-0.5 text-white">evidence holding account</span>."
          </div>
          <div className="rounded-md bg-white/[0.025] p-1.5 text-[8px] leading-relaxed text-[#f5f5f7a8]">
            <span className="mono mr-1 text-[6px] uppercase tracking-[0.1em] text-[#f5f5f75c]">Screen</span>
            New payee "UK Evidence Holding" · £4,850.00
          </div>
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#101013] p-2.5">
          <RiskRing score={84} size={64} stroke={5} label="Fused" />
          <div>
            <p className="text-[9px] font-semibold text-[#f5f5f7]">High coercion risk</p>
            <p className="mt-0.5 text-[7.5px] leading-snug text-[#f5f5f766]">Voice + screen evidence agree.</p>
            <div className="mt-1.5">
              <RiskBadge level="high" label="Pause" />
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-[#ff78683d] bg-[#ff78680a] p-2.5">
          <p className="text-[8.5px] font-semibold text-[#f5f5f7]">Possible coercion detected</p>
          <p className="mt-1 text-[7.5px] leading-relaxed text-[#f5f5f7a8]">
            Pause before sharing money or sensitive information. End the call and verify through an official number.
          </p>
        </div>
        <ScreenEvidenceCard compact />
        <button
          type="button"
          onClick={() => document.getElementById("scenarios")?.scrollIntoView({ behavior: "smooth" })}
          className="mono flex items-center justify-center gap-1 rounded-full border border-white/12 py-1.5 text-[7px] uppercase tracking-[0.1em] text-[#f5f5f766] transition-colors hover:text-white"
        >
          Open detailed live view <ChevronRight className="h-2.5 w-2.5" />
        </button>
      </div>
    </div>
  );
}

function IncidentsMini({ onOpenApp }: { onOpenApp: (tab?: string) => void }) {
  return (
    <div className="relative animate-tab">
      <div className="flex items-center justify-between">
        <span className="mono text-[7px] uppercase tracking-[0.12em] text-[#f5f5f766]">All demo incidents</span>
        <span className="mono text-[6.5px] text-[#f5f5f74d]">Search · Filter · Delete</span>
      </div>
      <div className="mt-2 overflow-hidden rounded-lg border border-white/8">
        {incidents.slice(0, 4).map((inc) => (
          <div key={inc.id} className="flex items-center justify-between gap-2 border-b border-white/6 px-2 py-2 last:border-0">
            <div className="min-w-0">
              <p className="truncate text-[9px] font-medium text-[#f5f5f7d9]">{inc.title}</p>
              <p className="mono text-[6.5px] uppercase tracking-[0.06em] text-[#f5f5f74d]">
                {inc.id} · {inc.when}
              </p>
            </div>
            <div className="flex flex-none items-center gap-2">
              <span className="mono hidden text-[6.5px] text-[#f5f5f766] sm:block">{riskLevel(inc.risk)}</span>
              <span className="text-[9px] font-semibold tabular-nums" style={{ color: inc.risk >= 60 ? "#ff7868" : inc.risk >= 30 ? "#e8c07d" : "#a5cbb9" }}>
                {inc.risk}
              </span>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {["All", "High", "Elevated", "Low", "Flagged & paused"].map((f, i) => (
          <span
            key={f}
            className={cn(
              "mono rounded-full border px-1.5 py-0.5 text-[6.5px] uppercase tracking-[0.08em]",
              i === 0 ? "border-white/30 bg-white/10 text-white" : "border-white/10 text-[#f5f5f7a8]",
            )}
          >
            {f}
          </span>
        ))}
      </div>
      <div className="mt-2 flex items-center justify-between gap-2">
        <ScoreBar score={68} />
        <button
          type="button"
          onClick={() => onOpenApp("incidents")}
          className="mono flex flex-none items-center gap-1 rounded-full border border-white/12 px-2.5 py-1 text-[7px] uppercase tracking-[0.1em] text-[#f5f5f7a8] transition-colors hover:text-white"
        >
          Open <ArrowUpRight className="h-2 w-2" />
        </button>
      </div>
    </div>
  );
}
