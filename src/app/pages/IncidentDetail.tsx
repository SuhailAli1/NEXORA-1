import {
  Activity,
  ArrowLeft,
  Check,
  ChevronRight,
  Clock3,
  FileText,
  FlaskConical,
  History,
  Lock,
  Mic,
  Monitor,
  Play,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trash2,
  Waypoints,
} from "lucide-react";
import { useState } from "react";
import { cn } from "../../utils/cn";
import { riskLevel, scenarios, type Incident } from "../../lib/data";
import { RiskBadge, RiskRing, ScoreBar, Waveform } from "../../components/ui";
import { ActionButton, InlineConfirm, MiniLabel, Panel, StatusPill } from "../ui";

export function IncidentDetail({
  incident,
  onBack,
  onDelete,
  onReviewed,
  onOpenSimulator,
  onMonitor,
}: {
  incident: Incident;
  onBack: () => void;
  onDelete: () => void;
  onReviewed: () => void;
  onOpenSimulator: () => void;
  onMonitor: () => void;
}) {
  const [tab, setTab] = useState<"transcript" | "screen" | "trail">("transcript");
  const [confirm, setConfirm] = useState(false);
  const scenario = scenarios.find((s) => s.id === incident.scenarioId);
  const level = riskLevel(incident.risk);
  const high = incident.risk >= 60;

  const fallbackScreen = incident.indicators
    .filter((i) => i.kind === "screen")
    .map((i) => ({ text: `${i.label} — ${i.detail}`, flag: true }));
  const screenLines = scenario ? scenario.screen.lines : fallbackScreen;
  const screenReading =
    scenario?.screen.reading ??
    "On-screen evidence for this demo incident is summarised from the detected interface elements. No live screen was captured.";

  return (
    <div className="space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button type="button" onClick={onBack} className="mono group flex items-center gap-1.5 text-[8px] uppercase tracking-[0.1em] text-[#f5f5f7a8] transition-colors hover:text-white">
          <ArrowLeft className="h-3 w-3 transition-transform group-hover:-translate-x-0.5" />
          All incidents
        </button>
        <div className="flex items-center gap-1.5">
          <StatusPill tone="neutral"><Lock className="h-2.5 w-2.5" /> Simulated record</StatusPill>
          <StatusPill tone={high ? "danger" : "good"}>{incident.status}</StatusPill>
        </div>
      </div>

      <div className="border-b border-white/8 pb-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="mono text-[8px] uppercase tracking-[0.16em] text-[#f5f5f752]">{incident.id} · Voice + screen incident</p>
            <h1 className="mt-2 text-[clamp(1.6rem,3vw,2.3rem)] font-semibold leading-[1.05] tracking-[-0.04em] text-[#f5f5f7]">
              {incident.title}
            </h1>
            <p className="mt-2 max-w-[70ch] text-[11.5px] leading-relaxed text-[#f5f5f780]">{incident.summary}</p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <ActionButton variant="ghost" icon={<FlaskConical className="h-3 w-3" />} onClick={onOpenSimulator}>
              Replay scenario
            </ActionButton>
            <ActionButton variant="ghost" icon={<Activity className="h-3 w-3" />} onClick={onMonitor}>
              Monitor live
            </ActionButton>
            <ActionButton variant="danger" icon={<Trash2 className="h-3 w-3" />} onClick={() => setConfirm(true)}>
              Delete
            </ActionButton>
          </div>
        </div>
      </div>

      {confirm && (
        <InlineConfirm
          prompt={`Delete ${incident.id}? This removes the transcript, screen evidence and assessment from this demo session.`}
          onCancel={() => setConfirm(false)}
          onConfirm={() => {
            setConfirm(false);
            onDelete();
          }}
        />
      )}

      {high ? (
        <div className="flex flex-col gap-2 rounded-xl border border-[#ff786845] bg-[#ff786809] p-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-2.5">
            <ShieldAlert className="mt-0.5 h-4 w-4 flex-none text-[#ff7868]" strokeWidth={1.9} />
            <div>
              <p className="text-[11.5px] font-semibold text-[#f5f5f7]">Possible coercion detected. Pause before sharing money or sensitive information.</p>
              <p className="mt-1 text-[9.5px] leading-relaxed text-[#f5f5f7a8]">{incident.excerpt}</p>
            </div>
          </div>
          <span className="mono flex-none rounded-full border border-[#ff78683d] px-2 py-1 text-[6.5px] uppercase tracking-[0.08em] text-[#ff9a8f]">
            High risk · {incident.risk}
          </span>
        </div>
      ) : (
        <div className="flex flex-col gap-2 rounded-xl border border-[#a5cbb92e] bg-[#a5cbb908] p-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-2.5">
            <ShieldCheck className="mt-0.5 h-4 w-4 flex-none text-[#a5cbb9]" strokeWidth={1.9} />
            <div>
              <p className="text-[11.5px] font-semibold text-[#f5f5f7]">No coercion alarm was raised.</p>
              <p className="mt-1 text-[9.5px] leading-relaxed text-[#f5f5f7a8]">{incident.excerpt}</p>
            </div>
          </div>
          <span className="mono flex-none rounded-full border border-[#a5cbb93d] px-2 py-1 text-[6.5px] uppercase tracking-[0.08em] text-[#a5cbb9]">
            Low risk · {incident.risk}
          </span>
        </div>
      )}

      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-white/8 bg-white/8 sm:grid-cols-3 lg:grid-cols-6">
        {[
          { l: "Date", v: incident.when },
          { l: "Duration", v: incident.duration },
          { l: "Channel", v: incident.channel },
          { l: "Caller", v: incident.caller },
          { l: "Source", v: incident.source },
          { l: "Status", v: incident.status },
        ].map((m) => (
          <div key={m.l} className="bg-[#0b0b0d] px-2.5 py-2">
            <p className="mono text-[6px] uppercase tracking-[0.1em] text-[#f5f5f74d]">{m.l}</p>
            <p className="mt-1 truncate text-[8.5px] font-medium text-[#f5f5f7d9]" title={m.v}>{m.v}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-3 xl:grid-cols-[0.9fr_1.35fr]">
        <div className="space-y-3">
          <Panel title="Risk assessment" icon={<Sparkles className="h-3.5 w-3.5" strokeWidth={1.7} />} right={<RiskBadge level={level} />}>
            <div className="flex items-center gap-4">
              <RiskRing score={incident.risk} size={114} stroke={6} label="Final score" />
              <div className="min-w-0">
                <p className="text-[13px] font-semibold text-[#f5f5f7]">
                  {high ? "High coercion risk" : incident.risk >= 30 ? "Elevated risk" : "Low coercion risk"}
                </p>
                <p className="mt-1 text-[9px] leading-relaxed text-[#f5f5f799]">
                  {scenario?.verdict ?? "Retained for review after the simulated call ended."}
                </p>
                <div className="mt-2">
                  <ScoreBar score={incident.risk} showTicks={false} />
                </div>
              </div>
            </div>
            <div className="mt-3 border-t border-white/8 pt-2.5">
              <div className="flex items-center justify-between">
                <MiniLabel>Detected indicators</MiniLabel>
                <span className="mono text-[7px] text-[#f5f5f74d]">{incident.indicators.length} total</span>
              </div>
              <div className="mt-1.5 space-y-1">
                {incident.indicators.map((ind) => (
                  <div key={ind.label} className="flex items-start gap-1.5 rounded bg-white/[0.022] px-1.5 py-1.5">
                    {ind.kind === "voice" ? (
                      <Mic className="mt-[1px] h-2.5 w-2.5 flex-none text-[#f5f5f766]" strokeWidth={1.8} />
                    ) : (
                      <Monitor className="mt-[1px] h-2.5 w-2.5 flex-none text-[#f5f5f766]" strokeWidth={1.8} />
                    )}
                    <div className="min-w-0">
                      <p className="text-[8.5px] font-medium text-[#f5f5f7d9]">{ind.label}</p>
                      <p className="text-[7.5px] leading-relaxed text-[#f5f5f766]">{ind.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <ActionButton
              variant={incident.status === "Reviewed" ? "subtle" : "ghost"}
              full
              className="mt-2.5"
              icon={<Check className="h-2.5 w-2.5" />}
              onClick={onReviewed}
            >
              {incident.status === "Reviewed" ? "Marked reviewed" : "Mark as reviewed"}
            </ActionButton>
          </Panel>

          <Panel title="Recommended next steps" icon={<ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.7} />} bodyClassName="p-3">
            <div className="space-y-1.5">
              {incident.nextSteps.map((s, i) => (
                <div key={s} className="flex items-start gap-2 rounded-md border border-white/8 bg-white/[0.022] px-2 py-1.5">
                  <span className="mono mt-[1px] flex-none text-[7px] text-[#f5f5f74d]">0{i + 1}</span>
                  <p className="text-[8.5px] leading-relaxed text-[#f5f5f7b3]">{s}</p>
                </div>
              ))}
            </div>
            <p className="mono mt-2 text-[6.5px] uppercase tracking-[0.08em] text-[#f5f5f74d]">
              Automated SecOps Remediation Guidance
            </p>
          </Panel>
        </div>

        <Panel
          title="Evidence record"
          icon={<FileText className="h-3.5 w-3.5" strokeWidth={1.7} />}
          right={
            <div className="no-scrollbar flex overflow-x-auto rounded-full border border-white/10 bg-white/[0.025] p-0.5">
              {(
                [
                  { k: "transcript", l: "Transcript" },
                  { k: "screen", l: "Screen" },
                  { k: "trail", l: "Timeline" },
                ] as const
              ).map((t) => (
                <button
                  key={t.k}
                  type="button"
                  onClick={() => setTab(t.k)}
                  className={cn(
                    "mono flex-none rounded-full px-2 py-0.5 text-[7px] uppercase tracking-[0.08em] transition-colors",
                    tab === t.k ? "bg-white text-black" : "text-[#f5f5f766] hover:text-white",
                  )}
                >
                  {t.l}
                </button>
              ))}
            </div>
          }
          bodyClassName="p-3"
        >
          {tab === "transcript" && (
            <div className="animate-tab">
              <div className="flex items-center justify-between">
                <span className="mono text-[7px] uppercase tracking-[0.1em] text-[#f5f5f766]">Call transcript excerpt</span>
                <span className="mono text-[6.5px] uppercase tracking-[0.08em] text-[#f5f5f74d]">Simulated</span>
              </div>
              {scenario ? (
                <div className="mt-2 space-y-1.5">
                  {scenario.script.map((line, i) => (
                    <div
                      key={i}
                      className={cn(
                        "rounded-md border px-2 py-1.5",
                        line.speaker === "system"
                          ? "border-[#a5cbb93d] bg-[#a5cbb908]"
                          : line.flags?.length
                            ? "border-[#ff786826] bg-[#ff786806]"
                            : "border-white/8 bg-white/[0.022]",
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="mono text-[6.5px] uppercase tracking-[0.1em] text-[#f5f5f766]">
                          {line.speaker === "you" ? "You" : line.speaker === "system" ? "Shield assessment" : "Caller"}
                        </span>
                        <span className="mono text-[6.5px] tabular-nums text-[#f5f5f74d]">{line.risk}</span>
                      </div>
                      <p className="mt-1 text-[9.5px] leading-relaxed text-[#f5f5f7c7]">{line.text}</p>
                      {line.flags && (
                        <div className="mt-1 flex flex-wrap gap-1">
                          {line.flags.map((f) => (
                            <span key={f} className="mono rounded border border-[#ff786833] bg-[#ff78680a] px-1 py-[1px] text-[6px] uppercase tracking-[0.07em] text-[#ff9a8f]">{f}</span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="mt-2 space-y-1.5">
                  <div className="rounded-md border border-white/8 bg-white/[0.025] px-2 py-1.5">
                    <span className="mono text-[6.5px] uppercase tracking-[0.1em] text-[#f5f5f766]">Caller · excerpt</span>
                    <p className="mt-1 text-[9.5px] leading-relaxed text-[#f5f5f7c7]">{incident.excerpt}</p>
                  </div>
                  {incident.indicators.map((i) => (
                    <div key={i.label} className="rounded-md border border-white/8 bg-white/[0.022] px-2 py-1.5">
                      <span className="mono text-[6.5px] uppercase tracking-[0.1em] text-[#f5f5f766]">{i.label}</span>
                      <p className="mt-0.5 text-[8.5px] leading-relaxed text-[#f5f5f7a8]">{i.detail}</p>
                    </div>
                  ))}
                </div>
              )}
              <div className="mt-2 flex items-center gap-2 rounded-md border border-white/8 bg-white/[0.02] px-2 py-1.5">
                <Waveform bars={30} active={false} seed={3} className="h-4" color="rgba(245,245,247,.4)" />
                <span className="mono flex-none text-[6.5px] uppercase tracking-[0.08em] text-[#f5f5f74d]">Audio evidence · simulated</span>
              </div>
            </div>
          )}

          {tab === "screen" && (
            <div className="animate-tab">
              <div className="flex items-center justify-between">
                <span className="mono text-[7px] uppercase tracking-[0.1em] text-[#f5f5f766]">Extracted screen context</span>
                <StatusPill tone="neutral"><Monitor className="h-2.5 w-2.5" /> OCR</StatusPill>
              </div>
              <div className="mt-2 rounded-lg border border-white/10 bg-[#0e0e10]">
                <div className="flex items-center justify-between border-b border-white/8 px-2.5 py-1.5">
                  <span className="text-[9px] font-medium text-[#f5f5f7d9]">{scenario?.screen.title ?? "Active window"}</span>
                  <span className="mono text-[6px] uppercase tracking-[0.08em] text-[#f5f5f74d]">{scenario?.screen.app ?? "Application"} · simulated</span>
                </div>
                <div className="space-y-1 p-2">
                  {screenLines.map((l, i) => (
                    <div
                      key={i}
                      className={cn(
                        "flex items-start justify-between gap-2 rounded px-1.5 py-1 text-[8.5px] leading-relaxed",
                        l.flag ? "border border-[#ff786833] bg-[#ff78680a] text-[#f5f5f7]" : "bg-white/[0.022] text-[#f5f5f7a8]",
                      )}
                    >
                      <span>{l.text}</span>
                      {l.flag && <span className="mono flex-none text-[6px] uppercase tracking-[0.07em] text-[#ff9a8f]">flag</span>}
                    </div>
                  ))}
                </div>
              </div>
              <p className="mt-2 border-t border-white/8 pt-2 text-[8.5px] leading-relaxed text-[#f5f5f766]">{screenReading}</p>
            </div>
          )}

          {tab === "trail" && (
            <div className="animate-tab">
              <div className="flex items-center justify-between">
                <span className="mono text-[7px] uppercase tracking-[0.1em] text-[#f5f5f766]">Evidence timeline</span>
                <span className="mono text-[6.5px] uppercase tracking-[0.08em] text-[#f5f5f74d]">{incident.duration}</span>
              </div>
              <div className="mt-2">
                {(scenario ? scenario.script.map((s, i) => ({ at: `14:3${i}`, title: s.flags?.[0] ?? (s.speaker === "system" ? "Assessment updated" : "Speech transcribed"), body: s.text, risk: s.risk, kind: s.speaker === "system" ? "assess" : "voice" })) : incident.indicators.map((i, idx) => ({ at: `14:2${idx}`, title: i.label, body: i.detail, risk: incident.risk, kind: i.kind }))).map((e, i, arr) => (
                  <div key={i} className="relative flex gap-2 pb-3 last:pb-0">
                    {i < arr.length - 1 && <span className="absolute left-[7px] top-4 h-full border-l border-dashed border-white/12" />}
                    <span
                      className="relative z-10 mt-[2px] grid h-[15px] w-[15px] flex-none place-items-center rounded-full border border-white/15 bg-[#0f0f11]"
                    >
                      <span className="h-1 w-1 rounded-full" style={{ background: e.risk >= 60 ? "#ff7868" : e.risk >= 30 ? "#e8c07d" : "#a5cbb9" }} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[8.5px] font-medium text-[#f5f5f7d9]">{e.title}</p>
                        <span className="mono flex-none text-[6.5px] tabular-nums text-[#f5f5f74d]">{e.at}</span>
                      </div>
                      <p className="truncate text-[7.5px] text-[#f5f5f766]">{e.body}</p>
                    </div>
                  </div>
                ))}
              </div>
              <p className="mt-2 flex items-center gap-1.5 border-t border-white/8 pt-2 text-[8px] text-[#f5f5f766]">
                <Waypoints className="h-2.5 w-2.5 flex-none" /> Evidence can be reviewed but not edited.
              </p>
            </div>
          )}
        </Panel>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <Panel title="Explainable reasoning" icon={<Sparkles className="h-3.5 w-3.5" strokeWidth={1.7} />}>
          <div className="space-y-1.5">
            {(scenario?.assessment ?? [incident.summary, "Risk retained based on the indicators recorded during the simulated call."]).map((a, i) => (
              <div key={i} className="flex items-start gap-2 rounded-md bg-white/[0.022] px-2 py-1.5">
                <span className="mono mt-[1px] flex-none text-[6.5px] text-[#f5f5f74d]">0{i + 1}</span>
                <p className="text-[8.5px] leading-relaxed text-[#f5f5f7a8]">{a}</p>
              </div>
            ))}
          </div>
        </Panel>
        <Panel title="Record controls" icon={<History className="h-3.5 w-3.5" strokeWidth={1.7} />}>
          <div className="flex flex-wrap gap-1.5">
            <ActionButton variant="ghost" icon={<Play className="h-2.5 w-2.5" />} onClick={onMonitor}>Re-run monitored call</ActionButton>
            <ActionButton variant="ghost" icon={<RotateCcw className="h-2.5 w-2.5" />} onClick={onOpenSimulator}>Replay from start</ActionButton>
            <ActionButton variant="ghost" icon={<Check className="h-2.5 w-2.5" />} onClick={onReviewed}>
              {incident.status === "Reviewed" ? "Reviewed" : "Mark reviewed"}
            </ActionButton>
            <ActionButton variant="danger" icon={<Trash2 className="h-2.5 w-2.5" />} onClick={() => setConfirm(true)}>Delete incident</ActionButton>
          </div>
          <div className="mt-2.5 flex items-start gap-2 border-t border-white/8 pt-2">
            <ShieldCheck className="mt-0.5 h-3 w-3 flex-none text-[#a5cbb9]" strokeWidth={1.8} />
            <p className="text-[8px] leading-relaxed text-[#f5f5f766]">
              Deletion is immediate and permanent across active telemetry cache and forensic indices.
            </p>
          </div>
        </Panel>
      </div>

      <div className="flex items-center justify-between gap-2">
        <button type="button" onClick={onBack} className="mono flex items-center gap-1.5 text-[7.5px] uppercase tracking-[0.1em] text-[#f5f5f7a8] transition-colors hover:text-white">
          <ArrowLeft className="h-2.5 w-2.5" /> Back to incidents
        </button>
        <span className="mono flex items-center gap-1.5 text-[7px] uppercase tracking-[0.1em] text-[#f5f5f74d]">
          <Clock3 className="h-2.5 w-2.5" /> Demo record · not real customer data
        </span>
        <ChevronRight className="hidden h-3 w-3 text-[#f5f5f745]" />
      </div>
    </div>
  );
}
