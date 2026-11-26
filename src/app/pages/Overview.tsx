import {
  Activity,
  ArrowRight,
  ChevronRight,
  FlaskConical,
  History,
  Mic,
  Monitor,
  Pause,
  Play,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import { incidents as demoIncidents, patterns, riskLevel } from "../../lib/data";
import { RiskBadge, RiskRing, ScoreBar, Waveform } from "../../components/ui";
import { ActionButton, formatDuration, MiniLabel, PageHeader, Panel, StatusPill, ThresholdLegend } from "../ui";
import { cn } from "../../utils/cn";

type Tab = "overview" | "live" | "simulator" | "incidents" | "privacy";

export function Overview({
  monitoring,
  onMonitoring,
  mic,
  screen,
  seconds,
  incidents,
  onOpenTab,
  onOpenIncident,
  onStartLive,
  onSimulate,
}: {
  monitoring: boolean;
  onMonitoring: (v: boolean) => void;
  mic: boolean;
  screen: boolean;
  seconds: number;
  incidents: typeof demoIncidents;
  onOpenTab: (tab: Tab) => void;
  onOpenIncident: (id: string) => void;
  onStartLive: () => void;
  onSimulate: () => void;
}) {
  const high = incidents.filter((i) => i.risk >= 60).length;
  const safe = incidents.filter((i) => i.risk < 30).length;
  const currentScore = 18;

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="Overview · NullPoint SecOps"
        meta={<StatusPill tone={monitoring ? "good" : "neutral"}>{monitoring ? "Monitoring active" : "Monitoring paused"}</StatusPill>}
        title="Protection at a glance."
        body="Real-time voice and screen intelligence fused into actionable defense telemetry."
        actions={
          <>
            <ActionButton variant="ghost" icon={<FlaskConical className="h-3 w-3" />} onClick={onSimulate}>
              Run a scenario
            </ActionButton>
            <ActionButton variant="primary" icon={monitoring ? <Activity className="h-3 w-3" /> : <Play className="h-3 w-3" />} onClick={onStartLive}>
              {monitoring ? "Open live monitor" : "Start monitoring"}
            </ActionButton>
          </>
        }
      />

      {/* KPI row */}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className="app-card relative overflow-hidden p-4 xl:col-span-1">
          <div className="pointer-events-none absolute -right-8 -top-10 h-28 w-28 rounded-full bg-white/[0.06] blur-2xl" />
          <div className="flex items-start justify-between">
            <div>
              <MiniLabel>Monitoring state</MiniLabel>
              <p className="mt-2 text-[17px] font-semibold tracking-[-0.02em] text-[#f5f5f7]">
                {monitoring ? "Shield active" : "Shield paused"}
              </p>
              <p className="mt-1 text-[9.5px] leading-relaxed text-[#f5f5f766]">
                {monitoring ? "Listening within your permissions." : "No audio or screen is being processed."}
              </p>
            </div>
            <span
              className={cn(
                "grid h-8 w-8 flex-none place-items-center rounded-full border",
                monitoring ? "border-[#a5cbb93d] bg-[#a5cbb90d] text-[#a5cbb9]" : "border-white/12 bg-white/4 text-[#f5f5f766]",
              )}
            >
              <ShieldCheck className="h-4 w-4" strokeWidth={1.7} />
            </span>
          </div>
          <div className="mt-3 space-y-1.5">
            <div className="flex items-center justify-between rounded-md border border-white/8 bg-white/[0.025] px-2 py-1.5">
              <span className="flex items-center gap-1.5 text-[9.5px] text-[#f5f5f7b3]">
                <Mic className="h-3 w-3" strokeWidth={1.7} /> Call audio
              </span>
              <span className={cn("mono text-[7px] uppercase tracking-[0.08em]", mic && monitoring ? "text-[#a5cbb9]" : "text-[#f5f5f766]")}>
                {mic && monitoring ? "On" : "Off"}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-md border border-white/8 bg-white/[0.025] px-2 py-1.5">
              <span className="flex items-center gap-1.5 text-[9.5px] text-[#f5f5f7b3]">
                <Monitor className="h-3 w-3" strokeWidth={1.7} /> Screen context
              </span>
              <span className={cn("mono text-[7px] uppercase tracking-[0.08em]", screen && monitoring ? "text-[#a5cbb9]" : "text-[#f5f5f766]")}>
                {screen && monitoring ? "On" : "Off"}
              </span>
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between border-t border-white/8 pt-2.5">
            <span className="mono text-[7.5px] uppercase tracking-[0.1em] text-[#f5f5f766]">Session {formatDuration(seconds)}</span>
            <button
              type="button"
              onClick={() => onMonitoring(!monitoring)}
              className="mono flex items-center gap-1 rounded-full border border-white/12 px-2 py-1 text-[7px] uppercase tracking-[0.08em] text-[#f5f5f7a8] transition-colors hover:border-white/30 hover:text-white"
            >
              {monitoring ? <Pause className="h-2.5 w-2.5" /> : <Play className="h-2.5 w-2.5" />}
              {monitoring ? "Pause" : "Resume"}
            </button>
          </div>
        </div>

        <div className="app-card flex items-center gap-3.5 p-4">
          <RiskRing score={currentScore} size={92} stroke={6} label="Live score" />
          <div className="min-w-0">
            <MiniLabel>Current threat</MiniLabel>
            <p className="mt-1.5 text-[16px] font-semibold tracking-[-0.02em] text-[#f5f5f7]">Quiet</p>
            <RiskBadge level={riskLevel(currentScore)} score={currentScore} className="mt-1.5" />
            <p className="mt-1.5 text-[9px] leading-relaxed text-[#f5f5f766]">No active call. No coercion pattern detected.</p>
          </div>
        </div>

        <div className="app-card p-4">
          <div className="flex items-center justify-between">
            <MiniLabel>This session</MiniLabel>
            <span className="mono text-[7px] uppercase tracking-[0.08em] text-[#f5f5f74d]">Demo</span>
          </div>
          <div className="mt-2.5 grid grid-cols-3 gap-2">
            {[
              { l: "Incidents", v: incidents.length },
              { l: "High risk", v: high, tone: "text-[#ff9a8f]" },
              { l: "Low risk", v: safe, tone: "text-[#a5cbb9]" },
            ].map((x) => (
              <div key={x.l} className="rounded-md border border-white/8 bg-white/[0.022] px-2 py-2">
                <p className={cn("text-[18px] font-semibold tabular-nums leading-none tracking-[-0.03em]", x.tone ?? "text-[#f5f5f7]")}>
                  {String(x.v).padStart(2, "0")}
                </p>
                <p className="mono mt-1 text-[6.5px] uppercase tracking-[0.08em] text-[#f5f5f766]">{x.l}</p>
              </div>
            ))}
          </div>
          <div className="mt-2 flex items-center gap-2 rounded-md border border-white/8 bg-white/[0.02] px-2 py-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-[#a5cbb9]" />
            <p className="text-[9px] text-[#f5f5f799]">Emergency-aware reasoning active</p>
          </div>
        </div>

        <div className="app-card p-4">
          <MiniLabel>Risk classification</MiniLabel>
          <div className="mt-2">
            <ThresholdLegend />
          </div>
          <p className="mt-2.5 text-[9px] leading-relaxed text-[#f5f5f766]">
            A score is an evidence summary, not a verdict. Every increase is traceable to voice or screen context.
          </p>
        </div>
      </div>

      {/* signal + actions */}
      <div className="grid gap-3 xl:grid-cols-[1.65fr_1fr]">
        <Panel
          title="Last monitored signal"
          icon={<Activity className="h-3.5 w-3.5" strokeWidth={1.7} />}
          right={
            <div className="flex items-center gap-1.5">
              <span className="mono text-[7px] uppercase tracking-[0.1em] text-[#f5f5f74d]">Simulated · 14:32</span>
              <button
                type="button"
                onClick={() => onOpenIncident("INC-2418")}
                className="mono flex items-center gap-0.5 rounded-full border border-white/12 px-2 py-0.5 text-[7px] uppercase tracking-[0.08em] text-[#f5f5f7a8] hover:border-white/30 hover:text-white"
              >
                Evidence <ChevronRight className="h-2 w-2" />
              </button>
            </div>
          }
          bodyClassName="p-0"
        >
          <div className="p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="relative grid h-8 w-8 place-items-center rounded-full border border-white/12 bg-white/5 text-[10px] font-medium">JH</span>
                <div>
                  <p className="text-[11px] font-medium text-[#f5f5f7d9]">Unknown caller · +44 7700 900 342</p>
                  <p className="mono mt-0.5 text-[7px] uppercase tracking-[0.08em] text-[#f5f5f74d]">Inbound · voice + screen · 4m 18s</p>
                </div>
              </div>
              <RiskBadge level="high" score={84} />
            </div>

            <div className="mt-3 flex items-center gap-2.5 rounded-lg border border-white/8 bg-white/[0.022] px-2.5 py-2">
              <span className="grid h-6 w-6 flex-none place-items-center rounded-full bg-white/8">
                <Mic className="h-3 w-3 text-[#f5f5f7a8]" strokeWidth={1.7} />
              </span>
              <Waveform bars={54} active={false} seed={6} className="h-6" color="rgba(245,245,247,.55)" />
              <span className="mono flex-none text-[7px] text-[#f5f5f75c]">02:47</span>
            </div>

            <div className="mt-2 grid gap-1.5 sm:grid-cols-2">
              <div className="rounded-md border border-white/8 bg-white/[0.022] p-2">
                <span className="mono text-[6.5px] uppercase tracking-[0.1em] text-[#f5f5f766]">Voice</span>
                <p className="mt-1 text-[9px] leading-relaxed text-[#f5f5f7a8]">
                  “You cannot discuss the investigation with anyone.”
                </p>
                <span className="mt-1 inline-block rounded border border-[#ff786838] bg-[#ff78680d] px-1 py-[1px] text-[6.5px] uppercase tracking-[0.08em] text-[#ff9a8f]">
                  Secrecy
                </span>
              </div>
              <div className="rounded-md border border-white/8 bg-white/[0.022] p-2">
                <span className="mono text-[6.5px] uppercase tracking-[0.1em] text-[#f5f5f766]">Screen</span>
                <p className="mt-1 text-[9px] leading-relaxed text-[#f5f5f7a8]">New payee “UK Evidence Holding” · £4,850</p>
                <span className="mt-1 inline-block rounded border border-[#ff786838] bg-[#ff78680d] px-1 py-[1px] text-[6.5px] uppercase tracking-[0.08em] text-[#ff9a8f]">
                  Unverified payee
                </span>
              </div>
            </div>

            <div className="mt-2.5">
              <div className="flex items-center justify-between">
                <span className="mono text-[7px] uppercase tracking-[0.1em] text-[#f5f5f766]">Fused risk</span>
                <span className="mono text-[7px] text-[#ff9a8f]">Paused before transfer</span>
              </div>
              <ScoreBar score={84} className="mt-1" />
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/8 bg-white/[0.015] px-3.5 py-2.5">
            <p className="text-[9px] leading-relaxed text-[#f5f5f766]">
              <span className="text-[#f5f5f7a8]">Shield suggested:</span> end the call, then verify with the bank's published number.
            </p>
            <div className="flex gap-1.5">
              <ActionButton variant="ghost" onClick={() => onOpenIncident("INC-2418")}>Open incident</ActionButton>
              <ActionButton variant="ghost" onClick={onStartLive}>Replay live</ActionButton>
            </div>
          </div>
        </Panel>

        <div className="space-y-3">
          <Panel title="Quick actions" icon={<Sparkles className="h-3.5 w-3.5" strokeWidth={1.7} />} bodyClassName="p-2">
            {[
              { icon: Activity, title: "Start a live session", body: "Watch voice + screen evidence together", action: onStartLive },
              { icon: FlaskConical, title: "Run a scenario", body: "Police scam, OTP theft or real emergency", action: onSimulate },
              { icon: History, title: "Review incidents", body: `${incidents.length} simulated records available`, action: () => onOpenTab("incidents") },
              { icon: SlidersHorizontal, title: "Manage privacy", body: "Permissions, retention and deletion", action: () => onOpenTab("privacy") },
            ].map((a) => (
              <button
                key={a.title}
                type="button"
                onClick={a.action}
                className="group flex w-full items-center gap-2.5 rounded-lg px-2 py-2 text-left transition-colors hover:bg-white/[0.04]"
              >
                <span className="grid h-7 w-7 flex-none place-items-center rounded-md border border-white/10 bg-white/[0.035] text-[#f5f5f78c] transition-colors group-hover:border-white/25 group-hover:text-white">
                  <a.icon className="h-3 w-3" strokeWidth={1.7} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[10.5px] font-medium text-[#f5f5f7d9]">{a.title}</span>
                  <span className="mt-0.5 block truncate text-[8.5px] text-[#f5f5f766]">{a.body}</span>
                </span>
                <ChevronRight className="h-3 w-3 flex-none text-[#f5f5f745] transition-transform group-hover:translate-x-0.5 group-hover:text-[#f5f5f7a8]" />
              </button>
            ))}
          </Panel>

          <Panel title="Detected indicators" icon={<Sparkles className="h-3.5 w-3.5" strokeWidth={1.7} />} right={<span className="mono text-[7px] text-[#f5f5f74d]">Across demo</span>}>
            <div className="space-y-1">
              {patterns.map((p, i) => {
                const counts = [2, 3, 2, 1, 2, 1];
                return (
                  <div key={p.n} className="flex items-center gap-2">
                    <span className="mono w-3 flex-none text-[6.5px] text-[#f5f5f745]">{p.n}</span>
                    <span className="min-w-0 flex-1 truncate text-[9px] text-[#f5f5f7a8]">{p.title}</span>
                    <span className="flex flex-none gap-[2px]">
                      {Array.from({ length: 4 }).map((_, j) => (
                        <span
                          key={j}
                          className="h-2 w-[3px] rounded-sm"
                          style={{ background: j < counts[i] ? "rgba(245,245,247,.6)" : "rgba(255,255,255,.08)" }}
                        />
                      ))}
                    </span>
                    <span className="mono w-3 flex-none text-right text-[7px] tabular-nums text-[#f5f5f766]">{counts[i]}</span>
                  </div>
                );
              })}
            </div>
          </Panel>
        </div>
      </div>

      {/* recent incidents */}
      <Panel
        title="Recent incidents"
        icon={<History className="h-3.5 w-3.5" strokeWidth={1.7} />}
        right={
          <button type="button" onClick={() => onOpenTab("incidents")} className="mono flex items-center gap-1 text-[7.5px] uppercase tracking-[0.1em] text-[#f5f5f7a8] transition-colors hover:text-white">
            View all <ArrowRight className="h-2.5 w-2.5" />
          </button>
        }
        bodyClassName="p-0"
      >
        <div className="hidden grid-cols-[1.7fr_0.8fr_0.7fr_0.7fr_auto] gap-2 border-b border-white/6 px-3.5 py-2 sm:grid">
          {["Incident", "When", "Risk", "Status", ""].map((h) => (
            <span key={h} className="mono text-[6.5px] uppercase tracking-[0.1em] text-[#f5f5f74d]">{h}</span>
          ))}
        </div>
        {incidents.slice(0, 4).map((inc) => (
          <button
            key={inc.id}
            type="button"
            onClick={() => onOpenIncident(inc.id)}
            className="group grid w-full grid-cols-[1fr_auto] items-center gap-2 border-b border-white/6 px-3.5 py-2.5 text-left transition-colors last:border-0 hover:bg-white/[0.03] sm:grid-cols-[1.7fr_0.8fr_0.7fr_0.7fr_auto]"
          >
            <span className="min-w-0">
              <span className="block truncate text-[10.5px] font-medium text-[#f5f5f7d9]">{inc.title}</span>
              <span className="mono mt-0.5 block truncate text-[7px] uppercase tracking-[0.06em] text-[#f5f5f74d]">
                {inc.id} · {inc.caller}
              </span>
            </span>
            <span className="mono hidden text-[8px] text-[#f5f5f766] sm:block">{inc.when}</span>
            <span className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full" style={{ background: inc.risk >= 60 ? "#ff7868" : inc.risk >= 30 ? "#e8c07d" : "#a5cbb9" }} />
              <span className="text-[10px] font-medium tabular-nums" style={{ color: inc.risk >= 60 ? "#ff9a8f" : inc.risk >= 30 ? "#e8c07d" : "#a5cbb9" }}>{inc.risk}</span>
            </span>
            <span className="mono hidden truncate text-[7.5px] text-[#f5f5f7a8] sm:block">{inc.status}</span>
            <ChevronRight className="h-3 w-3 text-[#f5f5f745] transition-transform group-hover:translate-x-0.5 group-hover:text-white" />
          </button>
        ))}
        <div className="flex items-center justify-between gap-2 border-t border-white/8 bg-white/[0.015] px-3.5 py-2">
          <span className="mono text-[6.5px] uppercase tracking-[0.1em] text-[#f5f5f74d]">Demo data · not real customer records</span>
          <StatusPill tone="neutral">Session only</StatusPill>
        </div>
      </Panel>
    </div>
  );
}
