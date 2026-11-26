import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Check,
  FlaskConical,
  FlaskRound,
  History,
  Mic,
  Monitor,
  Play,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Waypoints,
} from "lucide-react";
import { scenarios, riskLevel } from "../../lib/data";
import { RiskBadge, RiskRing, ScoreBar, Waveform } from "../../components/ui";
import { ActionButton, MiniLabel, PageHeader, Panel, StatusPill } from "../ui";
import { ScenarioExplorer } from "../../components/ScenarioExplorer";
import { cn } from "../../utils/cn";

export function Simulator({
  scenarioId,
  onScenario,
  onStartLive,
  onOpenIncidents,
}: {
  scenarioId: string;
  onScenario: (id: string) => void;
  onStartLive: (id?: string) => void;
  onOpenIncidents: () => void;
}) {
  const scenario = scenarios.find((s) => s.id === scenarioId) ?? scenarios[0];
  const level = riskLevel(scenario.risk);

  return (
    <div className="space-y-3.5">
      <PageHeader
        eyebrow="Scenario Simulator · safe playground"
        meta={<StatusPill tone="neutral"><FlaskConical className="h-2.5 w-2.5" /> Demo data</StatusPill>}
        title="Simulate the moment."
        body="Choose a scenario, step through the conversation, and watch how voice and screen evidence combine into one explainable decision."
        actions={
          <>
            <ActionButton variant="ghost" icon={<History className="h-3 w-3" />} onClick={onOpenIncidents}>
              Incident history
            </ActionButton>
            <ActionButton variant="primary" icon={<Activity className="h-3 w-3" />} onClick={() => onStartLive(scenarioId)}>
              Open in live monitor
            </ActionButton>
          </>
        }
      />

      <div className="flex flex-col gap-2 rounded-lg border border-white/8 bg-white/[0.02] px-3 py-2.5 sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-start gap-2 text-[10px] leading-relaxed text-[#f5f5f766]">
          <Lockish />
          A safe, simulated playground. No microphone, screen or real call is accessed. All names, numbers and screen content are fictional.
        </p>
        <span className="mono flex-none text-[7px] uppercase tracking-[0.1em] text-[#f5f5f74d]">3 scenarios · explainable evidence</span>
      </div>

      <div className="grid gap-3 xl:grid-cols-[1.75fr_1fr]">
        <div>
          <div className="mb-2 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MiniLabel>Scenario player</MiniLabel>
              <span className="h-1 w-1 rounded-full bg-white/20" />
              <span className="mono text-[7px] uppercase tracking-[0.1em] text-[#f5f5f74d]">{scenario.short}</span>
            </div>
            <span className="mono hidden text-[7px] uppercase tracking-[0.1em] text-[#f5f5f74d] sm:block">Step · play · replay</span>
          </div>
          <ScenarioExplorer scenarioId={scenarioId} onScenarioChange={onScenario} variant="app" />

          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <div className="app-card p-3.5">
              <div className="flex items-center gap-2">
                <span className="grid h-6 w-6 place-items-center rounded-md border border-white/10 bg-white/5">
                  <AlertTriangle className="h-3 w-3 text-[#e8c07d]" strokeWidth={1.8} />
                </span>
                <MiniLabel>Why the score is this high</MiniLabel>
              </div>
              <div className="mt-2 flex items-center gap-2.5">
                <RiskRing score={scenario.risk} size={64} stroke={5} label="Final" />
                <div className="min-w-0">
                  <p className="text-[11px] font-medium text-[#f5f5f7d9]">{scenario.verdict}</p>
                  <p className="mt-1 text-[8.5px] leading-relaxed text-[#f5f5f766]">{scenario.assessment[0]}</p>
                </div>
              </div>
              <div className="mt-2">
                <ScoreBar score={scenario.risk} showTicks={false} />
              </div>
            </div>
            <div className="app-card p-3.5">
              <div className="flex items-center gap-2">
                <span className="grid h-6 w-6 place-items-center rounded-md border border-white/10 bg-white/5">
                  <Waypoints className="h-3 w-3 text-[#f5f5f7a8]" strokeWidth={1.8} />
                </span>
                <MiniLabel>What changed the answer</MiniLabel>
              </div>
              <p className="mt-2 text-[10px] leading-relaxed text-[#f5f5f799]">{scenario.distinction}</p>
              <div className="mt-2 flex flex-wrap gap-1">
                {scenario.emergency ? (
                  <>
                    <span className="tag border-[#a5cbb93d] bg-[#a5cbb90d] text-[#a5cbb9] normal-case tracking-normal">No payment ask</span>
                    <span className="tag border-[#a5cbb93d] bg-[#a5cbb90d] text-[#a5cbb9] normal-case tracking-normal">Known contact</span>
                    <span className="tag border-[#a5cbb93d] bg-[#a5cbb90d] text-[#a5cbb9] normal-case tracking-normal">Quiet alert</span>
                  </>
                ) : (
                  <>
                    <span className="tag border-[#ff786838] bg-[#ff78680d] text-[#ff9a8f] normal-case tracking-normal">Authority</span>
                    <span className="tag border-[#ff786838] bg-[#ff78680d] text-[#ff9a8f] normal-case tracking-normal">Secrecy</span>
                    <span className="tag border-[#ff786838] bg-[#ff78680d] text-[#ff9a8f] normal-case tracking-normal">Payment intent</span>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <Panel title="Selected scenario" icon={<FlaskRound className="h-3.5 w-3.5" strokeWidth={1.7} />} right={<RiskBadge level={level} score={scenario.risk} />}>
            <p className="text-[13px] font-semibold text-[#f5f5f7]">{scenario.name}</p>
            <p className="mono mt-1 text-[7.5px] uppercase tracking-[0.08em] text-[#f5f5f766]">{scenario.channel}</p>
            <p className="mt-2 text-[9.5px] leading-relaxed text-[#f5f5f799]">{scenario.summary}</p>
            <div className="mt-3 flex items-center gap-2 rounded-md border border-white/8 bg-white/[0.022] px-2 py-1.5">
              <Waveform bars={26} active={false} seed={3} className="h-4" color={scenario.emergency ? "rgba(165,203,185,.7)" : "rgba(245,245,247,.6)"} />
              <span className="mono flex-none text-[6.5px] uppercase tracking-[0.1em] text-[#f5f5f766]">
                {scenario.emergency ? "Calm" : "Pressure"}
              </span>
            </div>
            <div className="mt-2.5 grid grid-cols-2 gap-1.5">
              {[
                { l: "Voice signals", v: scenario.indicators.filter((i) => i.kind === "voice").length, i: Mic },
                { l: "Screen signals", v: scenario.indicators.filter((i) => i.kind === "screen").length, i: Monitor },
                { l: "Transcript turns", v: scenario.script.length, i: Activity },
                { l: "Final risk", v: scenario.risk, i: AlertTriangle },
              ].map((x) => (
                <div key={x.l} className="rounded-md border border-white/8 bg-white/[0.02] px-2 py-1.5">
                  <x.i className="h-2.5 w-2.5 text-[#f5f5f766]" strokeWidth={1.8} />
                  <p className="mt-1 text-[11px] font-semibold tabular-nums text-[#f5f5f7d9]">{x.v}</p>
                  <p className="mono text-[6px] uppercase tracking-[0.08em] text-[#f5f5f74d]">{x.l}</p>
                </div>
              ))}
            </div>
            <ActionButton
              variant="primary"
              full
              className="mt-2.5"
              icon={<Play className="h-2.5 w-2.5" />}
              onClick={() => onStartLive(scenarioId)}
            >
              Run this scenario live
            </ActionButton>
            <p className="mono mt-2 text-center text-[6.5px] uppercase tracking-[0.08em] text-[#f5f5f74d]">
              Opened in the simulated live monitor
            </p>
          </Panel>

          <Panel title="How Shield decides" icon={<Sparkles className="h-3.5 w-3.5" strokeWidth={1.7} />}>
            <div className="space-y-1.5">
              {[
                { l: "Weight the combination", b: "One odd phrase is not enough. Authority + secrecy + a payment request compounds." },
                { l: "Read the requested action", b: "What is the caller asking for — a transfer, a code, or help from a person?" },
                { l: "Check emergency context", b: "Distress, hospital or a known contact can explain urgency without coercion." },
                { l: "Explain, then advise", b: "Show the voice and screen evidence, the score, and one calm next step." },
              ].map((x, i) => (
                <div key={x.l} className="flex items-start gap-2 rounded-md bg-white/[0.022] px-2 py-1.5">
                  <span className="mono mt-[1px] w-4 flex-none text-[6.5px] text-[#f5f5f74d]">0{i + 1}</span>
                  <div className="min-w-0">
                    <p className="text-[9px] font-medium text-[#f5f5f7d9]">{x.l}</p>
                    <p className="text-[8px] leading-relaxed text-[#f5f5f766]">{x.b}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-2.5 flex items-center gap-1.5 rounded-md border border-[#a5cbb926] bg-[#a5cbb908] px-2 py-1.5">
              <ShieldCheck className="h-3 w-3 flex-none text-[#a5cbb9]" strokeWidth={1.8} />
              <p className="text-[8px] leading-relaxed text-[#f5f5f799]">The genuine-emergency scenario is a required test, not an edge case.</p>
            </div>
          </Panel>

          <Panel title="Outcome comparison" icon={<Waypoints className="h-3.5 w-3.5" strokeWidth={1.7} />} bodyClassName="p-0">
            {scenarios.map((s) => {
              const active = s.id === scenarioId;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => onScenario(s.id)}
                  className={cn(
                    "flex w-full items-center gap-2 border-b border-white/6 px-3 py-2 text-left transition-colors last:border-0",
                    active ? "bg-white/[0.045]" : "hover:bg-white/[0.025]",
                  )}
                >
                  <span className="mono w-4 flex-none text-[7px] text-[#f5f5f74d]">{s.index}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[9.5px] font-medium text-[#f5f5f7d9]">{s.name}</span>
                    <span className="mono block truncate text-[6.5px] uppercase tracking-[0.06em] text-[#f5f5f74d]">
                      {s.emergency ? "No alarm" : "Alert raised"}
                    </span>
                  </span>
                  <span className="flex flex-none items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full" style={{ background: s.emergency ? "#a5cbb9" : s.risk >= 60 ? "#ff7868" : "#e8c07d" }} />
                    <span className="text-[9px] font-medium tabular-nums" style={{ color: s.emergency ? "#a5cbb9" : "#ff9a8f" }}>{s.risk}</span>
                  </span>
                </button>
              );
            })}
          </Panel>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <div className="app-card p-4">
          <div className="flex items-center gap-2">
            <span className="grid h-7 w-7 place-items-center rounded-md border border-[#ff786838] bg-[#ff78680d]">
              <ShieldAlert className="h-3.5 w-3.5 text-[#ff7868]" strokeWidth={1.8} />
            </span>
            <MiniLabel>Would raise an alert</MiniLabel>
          </div>
          <p className="mt-2.5 text-[14px] font-semibold tracking-[-0.02em] text-[#f5f5f7]">Authority, secrecy, then a payment while the screen is open.</p>
          <p className="mt-1.5 text-[10px] leading-relaxed text-[#f5f5f799]">
            The requested action is financial and irreversible. The caller blocks verification. The score crosses 60 and the user is asked to pause.
          </p>
          <div className="mt-2.5 flex flex-wrap gap-1">
            {["Fake officer", "New payee", "£4,850"].map((t) => (
              <span key={t} className="tag border-[#ff786838] bg-[#ff78680d] text-[#ff9a8f] normal-case tracking-normal">{t}</span>
            ))}
          </div>
        </div>
        <div className="app-card p-4">
          <div className="flex items-center gap-2">
            <span className="grid h-7 w-7 place-items-center rounded-md border border-[#a5cbb92e] bg-[#a5cbb90d]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#a5cbb9]" strokeWidth={1.8} />
            </span>
            <MiniLabel>Stays quiet</MiniLabel>
          </div>
          <p className="mt-2.5 text-[14px] font-semibold tracking-[-0.02em] text-[#f5f5f7]">Urgent language, but the request is for help — not money or a code.</p>
          <p className="mt-1.5 text-[10px] leading-relaxed text-[#f5f5f799]">
            The caller is a saved contact, refuses payment and asks for a lift. The screen shows directions. Shield records context and does not interrupt.
          </p>
          <div className="mt-2.5 flex flex-wrap gap-1">
            {["Known contact", "No payment ask", "Directions open"].map((t) => (
              <span key={t} className="tag border-[#a5cbb93d] bg-[#a5cbb90d] text-[#a5cbb9] normal-case tracking-normal">{t}</span>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-col items-start justify-between gap-2 rounded-lg border border-white/8 bg-white/[0.02] px-3 py-2.5 sm:flex-row sm:items-center">
        <p className="mono flex items-center gap-1.5 text-[7px] uppercase tracking-[0.1em] text-[#f5f5f74d]">
          <Check className="h-2.5 w-2.5" /> Every scenario has a visible evidence trail
        </p>
        <ActionButton variant="subtle" icon={<ArrowRight className="h-2.5 w-2.5" />} onClick={onOpenIncidents}>
          See how incidents are recorded
        </ActionButton>
      </div>
    </div>
  );
}

function Lockish() {
  return (
    <span className="mt-[1px] grid h-3.5 w-3.5 flex-none place-items-center rounded-full border border-white/15">
      <span className="h-1 w-1 rounded-full bg-[#f5f5f7b3]" />
    </span>
  );
}
