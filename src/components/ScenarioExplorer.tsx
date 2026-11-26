import {
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  Mic,
  Monitor,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { cn } from "../utils/cn";
import { riskLevel, scenarios } from "../lib/data";
import { RiskBadge, RiskRing, ScoreBar, Waveform } from "./ui";

const SUSPICIOUS = [
  "warrant",
  "urgent",
  "confidential",
  "£4,850",
  "evidence holding",
  "don't speak",
  "cannot discuss",
  "not safe",
  "read it back",
  "six-digit",
  "code",
  "thirty seconds",
  "don't send",
  "fraud team",
  "inspector",
];

const SUSPICIOUS_TEST = new RegExp(
  `^(${SUSPICIOUS.map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})$`,
  "i",
);

function Marked({ text }: { text: string }) {
  const re = new RegExp(`(${SUSPICIOUS.map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "gi");
  return (
    <>
      {text.split(re).map((part, i) =>
        SUSPICIOUS_TEST.test(part) ? (
          <mark key={i} className="rounded-[2px] px-[1px] text-[#f5f5f7]" style={{ background: "rgba(255,120,104,.16)" }}>
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  );
}

export function ScenarioExplorer({
  scenarioId,
  onScenarioChange,
  onRun,
  variant = "landing",
}: {
  scenarioId: string;
  onScenarioChange: (id: string) => void;
  onRun?: (id: string) => void;
  variant?: "landing" | "app";
}) {
  const index = Math.max(0, scenarios.findIndex((s) => s.id === scenarioId));
  const scenario = scenarios[index];
  const [playing, setPlaying] = useState(false);
  const [revealed, setRevealed] = useState(3);

  useEffect(() => {
    setPlaying(false);
    setRevealed(2);
  }, [scenarioId]);

  useEffect(() => {
    if (!playing) return;
    const t = window.setInterval(() => {
      setRevealed((r) => {
        if (r >= scenario.script.length) {
          setPlaying(false);
          return r;
        }
        return r + 1;
      });
    }, 1800);
    return () => window.clearInterval(t);
  }, [playing, scenario.script.length]);

  const shown = scenario.script.slice(0, Math.max(1, revealed));
  const score = shown.reduce((max, line) => Math.max(max, line.risk), 4);
  const level = riskLevel(score);
  const complete = revealed >= scenario.script.length;
  const indicatorCount = Math.max(1, Math.ceil((revealed / scenario.script.length) * scenario.indicators.length));

  const reset = () => {
    setPlaying(false);
    setRevealed(2);
  };
  const play = () => {
    if (complete) setRevealed(1);
    setPlaying(true);
  };
  const prev = () => onScenarioChange(scenarios[(index - 1 + scenarios.length) % scenarios.length].id);
  const next = () => onScenarioChange(scenarios[(index + 1) % scenarios.length].id);

  const tape = useMemo(() => scenario.script, [scenario]);

  return (
    <div
      className={cn(
        "overflow-hidden rounded-[22px] border border-white/10 bg-[#0a0a0c]",
        variant === "app" && "rounded-[16px]",
      )}
    >
      {/* tab rail */}
      <div className="flex items-stretch border-b border-white/8">
        <div className="no-scrollbar flex flex-1 overflow-x-auto">
          {scenarios.map((s) => {
            const active = s.id === scenarioId;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => onScenarioChange(s.id)}
                className={cn(
                  "group relative flex min-w-0 flex-1 items-center gap-2 border-r border-white/8 px-2.5 py-3 text-left transition-colors sm:gap-2.5 sm:px-4",
                  active ? "bg-white/[0.045]" : "hover:bg-white/[0.025]",
                )}
              >
                <span
                  className={cn(
                    "mono text-[8.5px] tracking-[0.1em]",
                    active ? "text-[#f5f5f7]" : "text-[#f5f5f75c]",
                  )}
                >
                  {s.index}
                </span>
                <span className="min-w-0 flex-1">
                  <span
                    className={cn(
                      "block truncate text-[11.5px] font-medium leading-tight",
                      active ? "text-[#f5f5f7]" : "text-[#f5f5f7a8] group-hover:text-[#f5f5f7d9]",
                    )}
                  >
                    <span className="hidden sm:inline">{s.name}</span>
                    <span className="sm:hidden">
                      {s.id === "fake-police" ? "Police scam" : s.id === "otp-theft" ? "OTP theft" : "Emergency"}
                    </span>
                  </span>
                  <span className="mono mt-0.5 block truncate text-[7.5px] uppercase tracking-[0.06em] text-[#f5f5f74d]">
                    {s.id === "genuine-emergency" ? "Safe context" : `Risk ${s.risk}`}
                  </span>
                </span>
                <span
                  className="h-1.5 w-1.5 flex-none rounded-full"
                  style={{ background: s.emergency ? "#a5cbb9" : s.risk >= 60 ? "#ff7868" : "#e8c07d" }}
                />
                {active && <span className="absolute inset-x-0 bottom-0 h-[1.5px] bg-white/70" />}
              </button>
            );
          })}
        </div>
        <div className="hidden items-center gap-1 px-2 sm:flex">
          <button
            type="button"
            onClick={prev}
            aria-label="Previous scenario"
            className="grid h-7 w-7 place-items-center rounded-full border border-white/10 text-[#f5f5f7a8] transition-colors hover:border-white/30 hover:text-white"
          >
            <ArrowLeft className="h-3 w-3" />
          </button>
          <button
            type="button"
            onClick={next}
            aria-label="Next scenario"
            className="grid h-7 w-7 place-items-center rounded-full border border-white/10 text-[#f5f5f7a8] transition-colors hover:border-white/30 hover:text-white"
          >
            <ArrowRight className="h-3 w-3" />
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-[1.12fr_0.88fr]">
        {/* conversation */}
        <div className="border-b border-white/8 p-4 sm:p-5 lg:border-b-0 lg:border-r">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <span
                className="grid h-9 w-9 flex-none place-items-center rounded-full border text-[11px] font-semibold"
                style={
                  scenario.emergency
                    ? { borderColor: "rgba(165,203,185,.3)", background: "rgba(165,203,185,.1)", color: "#a5cbb9" }
                    : { borderColor: "rgba(255,255,255,.14)", background: "rgba(255,255,255,.06)", color: "#f5f5f7" }
                }
              >
                {scenario.emergency ? "S" : "?"}
              </span>
              <div className="min-w-0">
                <p className="truncate text-[12.5px] font-semibold text-[#f5f5f7]">{scenario.caller}</p>
                <p className="mono mt-0.5 truncate text-[8px] tracking-[0.03em] text-[#f5f5f75c]">{scenario.callerMeta}</p>
              </div>
            </div>
            <span className="mono rounded-full border border-white/10 bg-white/4 px-2 py-1 text-[7.5px] uppercase tracking-[0.1em] text-[#f5f5f766]">
              {scenario.channel}
            </span>
          </div>

          <div className="mt-3.5 flex items-center gap-2.5 rounded-lg border border-white/8 bg-white/[0.022] px-2.5 py-2">
            <span className="grid h-6 w-6 flex-none place-items-center rounded-full bg-white/8">
              <Mic className="h-3 w-3 text-[#f5f5f7b3]" strokeWidth={1.7} />
            </span>
            <Waveform bars={44} active={playing} seed={index + 2} color={scenario.emergency ? "rgba(165,203,185,.8)" : "rgba(245,245,247,.8)"} className="h-6" />
            <button
              type="button"
              onClick={() => (playing ? setPlaying(false) : play())}
              className="mono flex flex-none items-center gap-1.5 rounded-full border border-white/12 bg-white/6 px-2.5 py-1 text-[8px] uppercase tracking-[0.1em] text-[#f5f5f7c7] transition-colors hover:border-white/30 hover:text-white"
            >
              {playing ? <Pause className="h-2.5 w-2.5" /> : <Play className="h-2.5 w-2.5" />}
              {playing ? "Pause" : complete ? "Replay" : "Play"}
            </button>
          </div>

          <div className="mt-4 flex items-center justify-between">
            <span className="mono text-[8px] uppercase tracking-[0.13em] text-[#f5f5f766]">Conversation timeline</span>
            <div className="flex items-center gap-2">
              <span className="mono text-[8px] tabular-nums text-[#f5f5f75c]">
                {Math.min(revealed, tape.length)} / {tape.length}
              </span>
              <button
                type="button"
                onClick={reset}
                aria-label="Reset scenario"
                className="text-[#f5f5f766] transition-colors hover:text-white"
              >
                <RotateCcw className="h-3 w-3" />
              </button>
            </div>
          </div>

          <div className="mt-2.5 space-y-2">
            {tape.slice(0, Math.max(1, revealed)).map((line, i) => (
              <div
                key={`${scenario.id}-${i}`}
                className={cn(
                  "animate-tab rounded-lg border px-2.5 py-2",
                  line.speaker === "system"
                    ? "border-[#a5cbb93d] bg-[#a5cbb908]"
                    : line.flags && line.flags.length > 0
                      ? "border-white/8 bg-white/[0.032]"
                      : "border-transparent bg-white/[0.018]",
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="mono text-[7.5px] uppercase tracking-[0.12em] text-[#f5f5f766]">
                    {line.speaker === "you" ? "You" : line.speaker === "system" ? "Shield assessment" : "Caller"}
                  </span>
                  {line.flags && (
                    <span className="mono hidden text-[7px] uppercase tracking-[0.08em] text-[#f5f5f74d] sm:block">
                      {line.flags.length} signal{line.flags.length > 1 ? "s" : ""}
                    </span>
                  )}
                </div>
                <p className="mt-1 text-[11.5px] leading-relaxed text-[#f5f5f7c7]">
                  <Marked text={line.text} />
                </p>
                {line.flags && (
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {line.flags.map((f) => (
                      <span
                        key={f}
                        className={cn(
                          "mono rounded border px-1 py-[1px] text-[6.5px] uppercase tracking-[0.08em]",
                          scenario.emergency
                            ? "border-[#a5cbb93d] bg-[#a5cbb90d] text-[#a5cbb9]"
                            : "border-[#ff78683d] bg-[#ff78680d] text-[#ff9a8f]",
                        )}
                      >
                        {f}
                      </span>
                    ))}
                  </div>
                )}
                {line.note && (
                  <p className="mt-1.5 border-l border-white/15 pl-2 text-[9px] italic leading-relaxed text-[#f5f5f766]">
                    {line.note}
                  </p>
                )}
              </div>
            ))}
          </div>

          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setRevealed((r) => Math.min(scenario.script.length, r + 1))}
              disabled={complete}
              className="mono flex items-center gap-1 rounded-full border border-white/12 px-2.5 py-1 text-[8px] uppercase tracking-[0.1em] text-[#f5f5f7a8] transition-colors hover:border-white/30 hover:text-white disabled:opacity-30"
            >
              Next turn <ChevronRight className="h-2.5 w-2.5" />
            </button>
            <div className="flex flex-1 gap-1">
              {tape.map((_, i) => (
                <span
                  key={i}
                  className={cn("h-[2px] flex-1 rounded-full transition-colors", i < revealed ? "bg-white/50" : "bg-white/10")}
                />
              ))}
            </div>
          </div>
        </div>

        {/* assessment */}
        <div className="bg-white/[0.012] p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <span className="mono flex items-center gap-1.5 text-[8px] uppercase tracking-[0.13em] text-[#f5f5f766]">
              <Sparkles className="h-2.5 w-2.5" /> Contextual assessment
            </span>
            <RiskBadge level={level} />
          </div>

          <div className="mt-3 flex items-center gap-3.5">
            <RiskRing score={score} size={96} stroke={6} label="Risk score" />
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-semibold leading-tight text-[#f5f5f7]">
                {complete ? scenario.verdict : "Assessment forming"}
              </p>
              <p className="mt-1 text-[9.5px] leading-relaxed text-[#f5f5f799]">
                {complete ? scenario.distinction : "Play the conversation to see how voice and screen evidence combine."}
              </p>
            </div>
          </div>

          <div className="mt-3">
            <ScoreBar score={score} />
          </div>

          <div className="mt-3.5">
            <div className="flex items-center justify-between">
              <span className="mono text-[8px] uppercase tracking-[0.12em] text-[#f5f5f766]">Detected signals</span>
              <span className="mono text-[8px] text-[#f5f5f75c]">
                {indicatorCount} / {scenario.indicators.length}
              </span>
            </div>
            <div className="mt-1.5 space-y-1">
              {scenario.indicators.slice(0, indicatorCount).map((ind) => (
                <div key={ind.label} className="animate-tab flex items-start gap-2 rounded-md bg-white/[0.022] px-2 py-1.5">
                  {ind.kind === "voice" ? (
                    <Mic className="mt-[1px] h-2.5 w-2.5 flex-none text-[#f5f5f799]" strokeWidth={1.8} />
                  ) : (
                    <Monitor className="mt-[1px] h-2.5 w-2.5 flex-none text-[#f5f5f799]" strokeWidth={1.8} />
                  )}
                  <div className="min-w-0">
                    <p className="text-[9px] font-medium text-[#f5f5f7d9]">{ind.label}</p>
                    <p className="text-[8px] leading-relaxed text-[#f5f5f766]">{ind.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-3 overflow-hidden rounded-lg border border-white/8">
            <div className="flex items-center justify-between border-b border-white/8 bg-white/[0.025] px-2 py-1.5">
              <span className="mono flex items-center gap-1.5 text-[7.5px] uppercase tracking-[0.1em] text-[#f5f5f766]">
                <Monitor className="h-2.5 w-2.5" /> {scenario.screen.app} · screen
              </span>
              <span className="mono text-[6.5px] uppercase tracking-[0.1em] text-[#f5f5f74d]">Simulated OCR</span>
            </div>
            <div className="space-y-0.5 p-2">
              {scenario.screen.lines.slice(0, 5).map((l, i) => (
                <div
                  key={i}
                  className={cn(
                    "flex justify-between rounded px-1.5 py-[2.5px] text-[8.5px]",
                    l.flag ? "border border-[#ff78683d] bg-[#ff786810] text-[#f5f5f7]" : "text-[#f5f5f7a8]",
                  )}
                >
                  <span className={cn(l.strong && "font-medium")}>{l.text}</span>
                  {l.flag && <span className="mono text-[6px] uppercase tracking-[0.1em] text-[#ff9a8f]">flag</span>}
                </div>
              ))}
            </div>
          </div>

          <div className="mt-3">
            {!complete ? (
              <div className="rounded-lg border border-white/10 bg-white/[0.025] p-2.5">
                <div className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#e8c07d]" />
                  <p className="text-[10px] font-medium text-[#f5f5f7d9]">Assessment still forming</p>
                </div>
                <p className="mt-1 pl-3 text-[8.5px] leading-relaxed text-[#f5f5f7a8]">
                  {revealed >= scenario.script.length - 2 ? "Signals are accumulating. Step to the final turn for a recommendation." : "Shield is gathering voice and screen context before recommending anything."}
                </p>
              </div>
            ) : level === "high" ? (
              <div className="rounded-lg border border-[#ff786845] bg-[#ff78680d] p-2.5">
                <div className="flex items-center gap-1.5">
                  <ShieldAlert className="h-3.5 w-3.5 text-[#ff7868]" strokeWidth={1.9} />
                  <p className="text-[10px] font-semibold text-[#f5f5f7]">Possible coercion detected</p>
                </div>
                <p className="mt-1 pl-5 text-[8.5px] leading-relaxed text-[#f5f5f7a8]">
                  Pause before sharing money or sensitive information.
                </p>
                {complete && (
                  <ul className="mt-1.5 space-y-0.5 pl-5">
                    {scenario.nextSteps.slice(0, 2).map((s) => (
                      <li key={s} className="flex items-start gap-1 text-[8px] leading-relaxed text-[#f5f5f7b3]">
                        <span className="mt-[4px] h-[3px] w-[3px] flex-none rounded-full bg-[#ff9a8f]" />
                        {s}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ) : (
              <div
                className="rounded-lg border p-2.5"
                style={{ borderColor: "rgba(165,203,185,.28)", background: "rgba(165,203,185,.07)" }}
              >
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#a5cbb9]" strokeWidth={1.9} />
                  <p className="text-[10px] font-semibold text-[#f5f5f7]">No coercion alarm</p>
                </div>
                <p className="mt-1 pl-5 text-[8.5px] leading-relaxed text-[#f5f5f7a8]">
                  {scenario.indicators[2]?.detail ?? "No payment or credential request detected in this context."}
                </p>
              </div>
            )}
          </div>

          {variant === "landing" && onRun && (
            <button
              type="button"
              onClick={() => onRun(scenario.id)}
              className="mono mt-3 flex w-full items-center justify-center gap-1.5 rounded-full border border-white/12 bg-white/5 py-2 text-[8px] uppercase tracking-[0.12em] text-[#f5f5f7b3] transition-colors hover:border-white/30 hover:bg-white/10 hover:text-white"
            >
              Run this scenario in the simulator
              <ChevronRight className="h-3 w-3" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
