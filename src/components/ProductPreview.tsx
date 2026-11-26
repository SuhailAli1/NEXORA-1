import { ChevronDown, Mic, Monitor, Pause, Play, ShieldAlert, Sparkles } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { cn } from "../utils/cn";
import { riskLevel, scenarios } from "../lib/data";
import { LiveDot, RiskBadge, RiskRing, ScoreBar, Waveform } from "./ui";

const SUSPICIOUS = [
  "warrant",
  "urgent",
  "confidential",
  "£4,850",
  "evidence holding account",
  "don't speak",
  "cannot discuss",
  "not safe",
  "read it back",
  "six-digit",
  "code",
];

const SUSPICIOUS_TEST = new RegExp(
  `^(${SUSPICIOUS.map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})$`,
  "i",
);

function Highlighted({ text }: { text: string }) {
  const re = new RegExp(`(${SUSPICIOUS.map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "gi");
  const parts = text.split(re);
  return (
    <>
      {parts.map((part, i) =>
        SUSPICIOUS_TEST.test(part) ? (
          <mark
            key={i}
            className="rounded-[3px] px-[2px] py-[1px] text-[#f5f5f7]"
            style={{ background: "rgba(255,120,104,.16)", boxDecorationBreak: "clone" }}
          >
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  );
}

function SpeakerTag({ speaker }: { speaker: string }) {
  return (
    <span
      className={cn(
        "mono mr-2 inline-block align-[1px] text-[8px] uppercase tracking-[0.12em]",
        speaker === "you" ? "text-[#f5f5f75c]" : "text-[#f5f5f7a8]",
      )}
    >
      {speaker === "you" ? "You" : speaker === "system" ? "Shield" : "Caller"}
    </span>
  );
}

export function ScreenEvidenceCard({
  className,
  compact = false,
}: {
  className?: string;
  compact?: boolean;
}) {
  const screen = scenarios[0].screen;
  return (
    <div className={cn("relative overflow-hidden rounded-xl border border-white/12 bg-[rgba(16,16,22,0.65)] backdrop-blur-xl shadow-lg", className)}>
      <div className="flex items-center justify-between border-b border-white/8 px-3 py-2">
        <div className="flex items-center gap-2">
          <Monitor className="h-3 w-3 text-[#f5f5f799]" strokeWidth={1.7} />
          <span className="mono text-[8.5px] uppercase tracking-[0.12em] text-[#f5f5f7a8]">Screen evidence</span>
        </div>
        <span className="mono rounded-full border border-white/10 bg-white/5 px-1.5 py-0.5 text-[7.5px] uppercase tracking-[0.1em] text-[#f5f5f766]">
          Simulated
        </span>
      </div>
      <div className="relative p-3">
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-8 animate-scan"
          style={{ background: "linear-gradient(180deg, transparent, rgba(255,255,255,.055), transparent)" }}
        />
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[10.5px] font-semibold text-[#f5f5f7d9]">{screen.title}</p>
            <p className="mono mt-0.5 text-[7.5px] uppercase tracking-[0.08em] text-[#f5f5f75c]">{screen.sub}</p>
          </div>
          <span className="mono rounded border border-white/10 px-1.5 py-0.5 text-[7px] tracking-[0.08em] text-[#f5f5f766]">
            OCR
          </span>
        </div>
        <div className="mt-2.5 space-y-1">
          {screen.lines.slice(0, compact ? 4 : 6).map((line, i) => (
            <div
              key={i}
              className={cn(
                "flex items-center justify-between rounded px-1.5 py-[3px] text-[8.5px] leading-tight",
                line.flag
                  ? "border border-[#ff78683d] bg-[#ff786810] text-[#f5f5f7]"
                  : "text-[#f5f5f7a8]",
              )}
            >
              <span className={cn(line.strong && "font-medium text-[#f5f5f7d9]")}>{line.text}</span>
              {line.flag && <span className="mono text-[6.5px] uppercase tracking-[0.1em] text-[#ff7868]">flag</span>}
            </div>
          ))}
        </div>
        {!compact && (
          <p className="mt-2.5 border-t border-white/8 pt-2 text-[8px] leading-relaxed text-[#f5f5f766]">
            {screen.reading}
          </p>
        )}
      </div>
    </div>
  );
}

export function ProductPreview({ className }: { className?: string }) {
  const script = scenarios[0].script;
  const [step, setStep] = useState(2);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (!playing) return;
    const t = window.setInterval(() => {
      setStep((s) => (s + 1) % (script.length + 1));
    }, 3400);
    return () => window.clearInterval(t);
  }, [playing, script.length]);

  const current = script[Math.max(0, Math.min(step, script.length - 1))];
  const visible = useMemo(() => script.slice(Math.max(0, step - 2), Math.max(1, step + 1)).slice(0, 3), [script, step]);
  const score = step === 0 ? 8 : current?.risk ?? 8;
  const level = riskLevel(score);
  const flags = current?.flags ?? [];
  const high = level === "high";

  return (
    <div className={cn("relative", className)}>
      <div className="relative overflow-hidden rounded-[26px] border border-white/14 bg-[rgba(15,15,20,0.65)] backdrop-blur-[32px] shadow-[0_30px_70px_rgba(0,0,0,0.7)]">
        {/* window chrome */}
        <div className="flex items-center justify-between gap-3 border-b border-white/8 bg-white/[0.018] px-3 py-2.5 sm:px-4">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="grid h-6 w-6 flex-none place-items-center rounded-[7px] bg-[#f5f5f7] text-black">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M12 2.6 20 5.7v6.1c0 5.1-3.4 8.6-8 9.8-4.6-1.2-8-4.7-8-9.8V5.7L12 2.6Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
                <path d="M7.6 12.1h2.3l1.4-2.9 1.8 5.3 1.2-2.4h2.1" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <div className="min-w-0">
              <p className="truncate text-[10.5px] font-semibold text-[#f5f5f7e6]">Shield session</p>
              <p className="mono truncate text-[7.5px] uppercase tracking-[0.1em] text-[#f5f5f75c]">Demo · simulated evidence</p>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <LiveDot label="Listening" />
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? "Pause preview" : "Play preview"}
              className="grid h-6 w-6 place-items-center rounded-full border border-white/12 bg-white/5 text-[#f5f5f7b3] transition-colors hover:border-white/30 hover:text-white"
            >
              {playing ? <Pause className="h-2.5 w-2.5" /> : <Play className="h-2.5 w-2.5" />}
            </button>
          </div>
        </div>

        <div className="grid lg:grid-cols-[1.2fr_0.95fr]">
          {/* voice column */}
          <div className="border-b border-white/8 p-3.5 sm:p-4 lg:border-b-0 lg:border-r">
            {/* caller */}
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-2.5">
                <div className="relative grid h-9 w-9 flex-none place-items-center rounded-full border border-white/12 bg-white/[0.06]">
                  <span className="text-[11px] font-semibold text-[#f5f5f7]">JH</span>
                  <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#0b0b0d] bg-[#e8c07d]" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-[12px] font-semibold leading-tight text-[#f5f5f7]">Unknown caller</p>
                  <p className="mono mt-0.5 truncate text-[8px] tracking-[0.04em] text-[#f5f5f75c]">
                    +44 7700 900 342 · unverified
                  </p>
                </div>
              </div>
              <span className="mono hidden rounded-full border border-white/10 bg-white/4 px-2 py-1 text-[7.5px] uppercase tracking-[0.1em] text-[#f5f5f766] sm:block">
                Incoming call
              </span>
            </div>

            {/* waveform */}
            <div className="mt-3.5 flex items-center gap-2.5 rounded-lg border border-white/8 bg-white/[0.022] px-2.5 py-2">
              <span className="grid h-6 w-6 flex-none place-items-center rounded-full bg-white/8 text-[#f5f5f7b3]">
                <Mic className="h-3 w-3" strokeWidth={1.7} />
              </span>
              <Waveform bars={38} active={playing} seed={step} className="h-6" />
              <span className="mono flex-none text-[8px] tabular-nums text-[#f5f5f766]">02:47</span>
            </div>

            {/* transcript */}
            <div className="mt-3.5">
              <div className="flex items-center justify-between">
                <span className="mono text-[8px] uppercase tracking-[0.13em] text-[#f5f5f766]">Live transcript</span>
                <span className="mono flex items-center gap-1 text-[8px] uppercase tracking-[0.1em] text-[#f5f5f75c]">
                  <span className="h-1 w-1 rounded-full bg-[#f5f5f7]" /> Voice
                </span>
              </div>
              <div className="mt-2 min-h-[128px] space-y-1.5">
                {visible.map((line, i) => (
                  <div
                    key={`${step}-${i}`}
                    className={cn(
                      "animate-tab rounded-md px-2 py-1.5 text-[10px] leading-[1.5]",
                      line.flags?.includes("Secrecy instruction")
                        ? "border-l border-[#ff7868a8] bg-[#ff78680a]"
                        : "bg-white/[0.022]",
                    )}
                  >
                    <SpeakerTag speaker={line.speaker} />
                    <span className="text-[#f5f5f7c7]">
                      <Highlighted text={line.text} />
                    </span>
                    {line.flags && line.flags.length > 0 && (
                      <div className="mt-1 flex flex-wrap gap-1 pl-[1px]">
                        {line.flags.map((f) => (
                          <span
                            key={f}
                            className="mono rounded border border-[#ff78683d] bg-[#ff78680f] px-1 py-[1px] text-[6.5px] uppercase tracking-[0.08em] text-[#ff9a8f]"
                          >
                            {f}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <ScreenEvidenceCard className="mt-3 hidden sm:block" compact />
          </div>

          {/* reasoning column */}
          <div className="flex flex-col bg-white/[0.012] p-3.5 sm:p-4">
            <div className="flex items-center justify-between">
              <span className="mono flex items-center gap-1.5 text-[8px] uppercase tracking-[0.13em] text-[#f5f5f766]">
                <Sparkles className="h-2.5 w-2.5" strokeWidth={1.8} /> Fused assessment
              </span>
              <RiskBadge level={level} />
            </div>

            <div className="mt-2 flex items-center gap-3">
              <RiskRing score={score} size={92} stroke={6} label="Live score" showScore />
              <div className="min-w-0 flex-1">
                <p className="text-[11.5px] font-semibold leading-tight text-[#f5f5f7]">
                  {high ? "Coercion patterns combining" : "No high-risk pattern yet"}
                </p>
                <p className="mt-1 text-[9px] leading-relaxed text-[#f5f5f799]">
                  {high
                    ? "Authority, secrecy and a live payment screen reinforce one another."
                    : "Authority claim heard. Still watching for isolation or a payment request."}
                </p>
                <div className="mt-2">
                  <ScoreBar score={score} showTicks={false} />
                </div>
              </div>
            </div>

            <div className="mt-3 rounded-lg border border-white/8 bg-white/[0.028] p-2.5">
              <div className="flex items-center justify-between">
                <span className="mono text-[7.5px] uppercase tracking-[0.12em] text-[#f5f5f766]">Detected signals</span>
                <span className="mono text-[7.5px] text-[#f5f5f75c]">{flags.length + 2} found</span>
              </div>
              <div className="mt-1.5 flex flex-wrap gap-1">
                {(flags.length ? flags : ["Authority claim"]).slice(0, 2).map((f) => (
                  <span key={f} className="tag border-white/12 bg-white/5 normal-case tracking-normal text-[8.5px]">
                    <Mic className="h-2.5 w-2.5" strokeWidth={1.8} /> {f}
                  </span>
                ))}
                <span className="tag border-[#ff78683d] bg-[#ff78680d] normal-case tracking-normal text-[8.5px] text-[#f5f5f7c7]">
                  <Monitor className="h-2.5 w-2.5" strokeWidth={1.8} /> Unverified payee
                </span>
              </div>
            </div>

            <div className="mt-auto pt-3">
              {high ? (
                <div className="animate-alert rounded-lg border border-[#ff786845] bg-[#ff78680d] p-2.5">
                  <div className="flex items-center gap-1.5">
                    <ShieldAlert className="h-3.5 w-3.5 text-[#ff7868]" strokeWidth={1.9} />
                    <p className="text-[10px] font-semibold text-[#f5f5f7]">Possible coercion detected</p>
                  </div>
                  <p className="mt-1 pl-5 text-[8.5px] leading-relaxed text-[#f5f5f7a8]">
                    Pause before sharing money or sensitive information. End the call and verify through an official number.
                  </p>
                </div>
              ) : (
                <div className="rounded-lg border border-white/10 bg-white/[0.025] p-2.5">
                  <div className="flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#a5cbb9]" />
                    <p className="text-[10px] font-medium text-[#f5f5f7d9]">Shield is listening quietly</p>
                  </div>
                  <p className="mt-1 pl-3 text-[8.5px] leading-relaxed text-[#f5f5f7a8]">
                    No alert yet. Shield only speaks up when evidence crosses the high-risk threshold.
                  </p>
                </div>
              )}
              <button className="mono mt-2 flex w-full items-center justify-center gap-1 text-[7.5px] uppercase tracking-[0.1em] text-[#f5f5f74d] transition-colors hover:text-[#f5f5f7b3]">
                View evidence trail <ChevronDown className="h-2.5 w-2.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* layered detail */}
      <div className="pointer-events-none absolute -bottom-5 -left-4 hidden w-[240px] rounded-xl border border-white/12 bg-[#101012]/95 p-2.5 shadow-[0_24px_60px_-20px_rgba(0,0,0,.9)] backdrop-blur-xl xl:block">
        <div className="flex items-center gap-2">
          <span className="grid h-6 w-6 place-items-center rounded-md bg-white/8">
            <Monitor className="h-3 w-3 text-[#f5f5f7]" strokeWidth={1.7} />
          </span>
          <div>
            <p className="mono text-[7px] uppercase tracking-[0.12em] text-[#f5f5f766]">Screen match</p>
            <p className="text-[9px] font-medium text-[#f5f5f7d9]">New payee added during call</p>
          </div>
        </div>
        <div className="mt-2 flex items-center justify-between border-t border-white/8 pt-1.5">
          <span className="mono text-[7px] uppercase tracking-[0.08em] text-[#f5f5f74d]">UI · OCR · intent</span>
          <span className="mono text-[7px] uppercase tracking-[0.08em] text-[#ff9a8f]">Payee unverified</span>
        </div>
      </div>
    </div>
  );
}
