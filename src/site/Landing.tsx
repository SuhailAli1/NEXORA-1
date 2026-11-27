import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronRight,
  Clock3,
  Eye,
  Fingerprint,
  Lock,
  Mic,
  Monitor,
  MoveRight,
  Paintbrush,
  Play,
  Shield,
  ShieldCheck,
  Sliders,
  Sparkles,
  Trash2,
  Waypoints,
} from "lucide-react";
import { useState } from "react";
import { cn } from "../utils/cn";
import {
  architecture,
  faqs,
  features,
  patterns,
  privacyPrinciples,
} from "../lib/data";
import {
  Accordion,
  ArrowLink,
  Button,
  Chip,
  Icon,
  LiveDot,
  MetaRow,
  Reveal,
  RiskBadge,
  RiskRing,
  ScoreBar,
  SectionHead,
  TextLink,
  Toggle,
} from "../components/ui";
import { ProductPreview } from "../components/ProductPreview";
import { ScenarioExplorer } from "../components/ScenarioExplorer";
import { SiteNav } from "./SiteNav";
import { DashboardShowcase } from "./DashboardShowcase";

export function Landing({
  onOpenApp,
  onOpenTheme,
  onRunScenario,
}: {
  onOpenApp: (tab?: string) => void;
  onOpenTheme?: () => void;
  onRunScenario: (id: string) => void;
}) {
  return (
    <div
      className="min-h-screen pb-20 md:pb-0 transition-colors duration-300"
      style={{ backgroundColor: "var(--color-bg)", color: "var(--color-text)" }}
    >
      <SiteNav onOpenApp={() => onOpenApp("overview")} onOpenTheme={onOpenTheme} />
      <Hero onOpenApp={onOpenApp} />
      <StatementStrip />
      <Problem />
      <HowItWorks />
      <ScenarioSection onOpenApp={onOpenApp} onRunScenario={onRunScenario} />
      <PlatformSection onOpenApp={onOpenApp} />
      <Features />
      <Technology />
      <ThemePreviewBanner onOpenTheme={onOpenTheme} />
      <Privacy onOpenApp={onOpenApp} />
      <FAQ />
      <FinalCTA onOpenApp={onOpenApp} />
      <SiteFooter onOpenApp={onOpenApp} />
    </div>
  );
}

/* ================================================================
   HERO
=============================================================== */
function Hero({ onOpenApp }: { onOpenApp: (tab?: string) => void }) {
  return (
    <section className="relative overflow-hidden pb-0">
      {/* 3D Spline Model Background */}
      <div className="absolute inset-x-0 top-0 z-0 h-[680px] sm:h-[800px] lg:h-[880px] overflow-hidden pointer-events-auto select-none">
        <iframe
          src="https://my.spline.design/logoreveal-JnVHWxrK7E24FzppNEiR9EQ0/"
          frameBorder="0"
          width="100%"
          height="100%"
          title="Shield 3D Sentinel Interactive Background"
          className="h-full w-full border-0 opacity-70 transition-opacity duration-1000 sm:opacity-85"
        />

        {/* Seamless edge blending and contrast vignettes */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black via-black/70 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-black via-black/85 to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 left-0 w-28 bg-gradient-to-r from-black via-black/40 to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-28 bg-gradient-to-l from-black via-black/40 to-transparent" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.18)_0%,rgba(0,0,0,0.65)_100%)]" />
      </div>

      {/* Decorative ambient grid overlay */}
      <div className="pointer-events-none absolute inset-0 z-[1]">
        <div className="grid-lines absolute inset-x-0 top-0 h-[760px] opacity-[0.4] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_0%,#000_10%,transparent_75%)]" />
        <div className="absolute -top-40 left-1/2 h-[560px] w-[min(1100px,100%)] -translate-x-1/2 rounded-full bg-white/[0.04] blur-[120px]" />
        <div className="hero-veil absolute inset-x-0 top-[520px] h-[520px] opacity-80" />
      </div>

      <div className="shell relative z-10 pt-[108px] sm:pt-[128px] pointer-events-none">
        <div className="animate-fade flex flex-wrap items-center justify-between gap-4 pointer-events-auto" style={{ "--d": "80ms" } as React.CSSProperties}>
          <div className="flex flex-wrap items-center gap-3">
            <Chip dot>AI security prototype · Hackathon build</Chip>
            <span className="mono hidden items-center gap-2 rounded-full border border-white/10 bg-black/60 px-3 py-1 text-[8.5px] uppercase tracking-[0.14em] text-[#f5f5f7a8] backdrop-blur-md sm:flex">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
              </span>
              Interactive 3D Sentinel · Drag to rotate
            </span>
          </div>

          <div className="mono hidden items-center gap-3 text-[9px] uppercase tracking-[0.15em] text-[#f5f5f75c] md:flex">
            <span>Voice</span>
            <span className="h-px w-5 bg-white/20" />
            <span>Screen</span>
            <span className="h-px w-5 bg-white/20" />
            <span>Context</span>
          </div>
        </div>

        <h1 className="display-1 animate-rise mt-6 max-w-[1180px] text-[#f5f5f7] sm:mt-8 pointer-events-auto select-text drop-shadow-[0_2px_24px_rgba(0,0,0,0.8)]">
          <span className="block">Scammers use pressure.</span>
          <span className="block text-[#f5f5f759]">
            We give you <span className="text-[#f5f5f7]">time</span> to think.
          </span>
        </h1>

        <div className="animate-rise mt-8 grid gap-7 border-t border-white/8 pt-7 sm:mt-10 lg:grid-cols-[1.05fr_auto] lg:items-start pointer-events-auto" style={{ "--d": "240ms" } as React.CSSProperties}>
          <div>
            <p className="lede max-w-[56ch] drop-shadow-[0_2px_12px_rgba(0,0,0,0.8)]">
              An AI-powered safety shield that listens to suspicious call conversations and checks what's on your screen
              to detect coercion before you share money, passwords, or private information.
            </p>
            <p className="mono mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-[9px] uppercase tracking-[0.13em] text-[#f5f5f74d]">
              <span className="flex items-center gap-1.5">
                <Lock className="h-2.5 w-2.5" strokeWidth={2} /> Permission-first
              </span>
              <span className="h-1 w-1 rounded-full bg-white/20" />
              <span>Simulated evidence</span>
              <span className="h-1 w-1 rounded-full bg-white/20" />
              <span>No live recording</span>
            </p>
          </div>
          <div className="flex flex-col gap-2.5 sm:flex-row pointer-events-auto">
            <Button
              onClick={() => onOpenApp("live")}
              className="px-6 py-3.5 text-[13.5px]"
              icon={<ArrowRight className="h-4 w-4" />}
            >
              Experience Live Demo
            </Button>
            <Button variant="glass" href="#how-it-works" className="px-6 py-3.5 text-[13.5px]" icon={<Play className="h-3.5 w-3.5" />}>
              Explore How It Works
            </Button>
          </div>
        </div>

        {/* signal annotations */}
        <div className="mt-10 sm:mt-12 pointer-events-auto">
          <div className="flex items-center gap-3">
            <span className="mono flex items-center gap-2 whitespace-nowrap text-[8px] uppercase tracking-[0.14em] text-[#f5f5f766]">
              <Mic className="h-2.5 w-2.5" /> 01 Voice
            </span>
            <span className="h-px flex-1 bg-gradient-to-r from-white/20 via-white/8 to-white/20" />
            <span className="mono flex items-center gap-1.5 whitespace-nowrap rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[8px] uppercase tracking-[0.12em] text-[#f5f5f766]">
              <Waypoints className="h-2.5 w-2.5" /> Fused
            </span>
            <span className="h-px flex-1 bg-gradient-to-r from-white/20 via-white/8 to-white/20" />
            <span className="mono flex items-center gap-2 whitespace-nowrap text-[8px] uppercase tracking-[0.14em] text-[#f5f5f766]">
              Screen 02 <Monitor className="h-2.5 w-2.5" />
            </span>
          </div>
        </div>

        <div className="animate-rise relative mt-3 pointer-events-auto" style={{ "--d": "380ms" } as React.CSSProperties}>
          <div className="pointer-events-none absolute inset-x-10 -top-3 h-24 rounded-full bg-white/[0.055] blur-3xl" />
          <ProductPreview />
        </div>

        <div className="mt-8 grid gap-px overflow-hidden rounded-xl border border-white/8 bg-white/8 sm:grid-cols-3 pointer-events-auto">
          {[
            { icon: Mic, k: "Voice intelligence", v: "Authority · urgency · secrecy · payment asks" },
            { icon: Monitor, k: "Screen intelligence", v: "Payees · OTP prompts · remote-access installers" },
            { icon: ShieldCheck, k: "Contextual reasoning", v: "Real emergencies stay quiet. Scams get a pause." },
          ].map((x) => (
            <div key={x.k} className="group bg-[#070708] px-4 py-4 transition-colors hover:bg-white/[0.035] sm:px-5">
              <div className="flex items-center gap-2">
                <x.icon className="h-3.5 w-3.5 text-[#f5f5f7b3]" strokeWidth={1.7} />
                <p className="mono text-[8px] uppercase tracking-[0.13em] text-[#f5f5f7a8]">{x.k}</p>
              </div>
              <p className="mt-1.5 text-[11.5px] leading-relaxed text-[#f5f5f766]">{x.v}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="h-10 sm:h-14" />
    </section>
  );
}

function StatementStrip() {
  const items = [
    "Permission-first by design",
    "Voice + screen, never in isolation",
    "Explainable risk, not a black box",
    "Built to skip genuine emergencies",
    "Calm guidance before the mistake",
  ];
  const row = [...items, ...items];
  return (
    <div className="relative overflow-hidden border-y border-white/8 bg-[#070708] py-4">
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-[#070708] to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-[#070708] to-transparent" />
      <div className="flex w-max" style={{ animation: "marquee 64s linear infinite" }}>
        {row.map((item, i) => (
          <span key={i} className="mono flex items-center gap-5 whitespace-nowrap px-5 text-[9px] uppercase tracking-[0.17em] text-[#f5f5f766]">
            <span className="h-1 w-1 rotate-45 bg-white/30" />
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ================================================================
   THE PROBLEM
=============================================================== */
function Problem() {
  return (
    <section id="problem" className="section scroll-mt-20">
      <div className="shell">
        <Reveal>
          <SectionHead
            monoIndex="01"
            eyebrow="The problem"
            title={
              <>
                A scam doesn't always
                <br />
                <span className="text-[#f5f5f754]">sound like a scam.</span>
              </>
            }
            body="Scams borrow authority, manufacture urgency, and isolate victims. Shield detects coercion choreography in real time before funds or passwords are lost."
            right={
              <div className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-2 lg:flex">
                <Fingerprint className="h-3.5 w-3.5 text-[#f5f5f77a]" strokeWidth={1.7} />
                <span className="mono text-[8.5px] uppercase tracking-[0.12em] text-[#f5f5f766]">Six coercion patterns</span>
              </div>
            }
          />
        </Reveal>

        <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:mt-14 lg:grid-cols-3">
          {patterns.map((p, i) => (
            <Reveal key={p.n} delay={i * 55}>
              <article className="card card-hover group relative flex h-full min-h-[224px] flex-col overflow-hidden p-5 sm:p-6">
                <div className="flex items-start justify-between">
                  <span className="icon-tile transition-colors duration-500 group-hover:border-white/25 group-hover:bg-white group-hover:text-black">
                    <Icon name={p.icon} className="h-[18px] w-[18px]" />
                  </span>
                  <span className="mono text-[9px] tracking-[0.1em] text-[#f5f5f74d]">{p.n}</span>
                </div>
                <h3 className="mt-5 text-[19px] font-medium tracking-[-0.02em] text-[#f5f5f7]">{p.title}</h3>
                <p className="mt-2 text-[12.5px] leading-relaxed text-[#f5f5f799]">{p.body}</p>
                <div className="mt-auto pt-5">
                  <p className="border-l border-white/15 pl-2.5 text-[11px] italic leading-relaxed text-[#f5f5f766]">“{p.quote.replace(/[“”]/g, "")}”</p>
                  <div className="mt-3 flex items-center justify-between border-t border-white/8 pt-2.5">
                    <span className="mono text-[7.5px] uppercase tracking-[0.12em] text-[#f5f5f74d]">{p.signal}</span>
                    <ArrowUpRight className="h-3 w-3 -translate-x-1 text-[#f5f5f75c] opacity-0 transition-all duration-500 group-hover:translate-x-0 group-hover:text-white group-hover:opacity-100" />
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        <Reveal delay={120}>
          <div className="mt-4 flex flex-col items-start justify-between gap-3 rounded-xl border border-white/8 bg-white/[0.02] px-4 py-3.5 sm:flex-row sm:items-center sm:px-5">
            <p className="flex items-start gap-2.5 text-[11.5px] leading-relaxed text-[#f5f5f77a]">
              <Eye className="mt-0.5 h-3.5 w-3.5 flex-none" strokeWidth={1.7} />
              No single cue decides the outcome. Shield weighs how the signals combine — and what the caller actually asks you to do.
            </p>
            <span className="mono flex-none rounded-full border border-white/10 px-2.5 py-1 text-[7.5px] uppercase tracking-[0.12em] text-[#f5f5f75c]">
              Context &gt; keywords
            </span>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ================================================================
   HOW IT WORKS
=============================================================== */
function HowItWorks() {
  return (
    <section id="how-it-works" className="section scroll-mt-16 border-y border-white/8 bg-[#08080a]">
      <div className="shell">
        <Reveal>
          <SectionHead
            monoIndex="02"
            eyebrow="How it works"
            title={
              <>
                Two signals.
                <br />
                <span className="text-[#f5f5f754]">One smarter safety check.</span>
              </>
            }
            body="Voice captures verbal manipulation. Screen checks active apps and payees. Shield cross-verifies both before sounding an alarm."
          />
        </Reveal>

        <Reveal delay={80}>
          <div className="mt-10 overflow-hidden rounded-[22px] border border-white/10 bg-[#0b0b0d] lg:mt-14">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/8 px-4 py-3">
              <div className="flex items-center gap-3">
                <LiveDot label="Evidence fusion" />
                <span className="mono hidden text-[8px] uppercase tracking-[0.12em] text-[#f5f5f74d] sm:block">
                  Authorised inputs only
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="tag border-white/12 text-[8px] normal-case tracking-normal">
                  <Mic className="h-2.5 w-2.5" /> Voice
                </span>
                <MoveRight className="h-3 w-3 text-[#f5f5f745]" />
                <span className="tag border-white/12 text-[8px] normal-case tracking-normal">
                  <Monitor className="h-2.5 w-2.5" /> Screen
                </span>
                <MoveRight className="h-3 w-3 text-[#f5f5f745]" />
                <span className="tag border-white/20 bg-white/10 text-[8px] normal-case tracking-normal text-white">
                  <Waypoints className="h-2.5 w-2.5" /> Context
                </span>
              </div>
            </div>

            <div className="grid gap-3 p-3.5 sm:p-5 lg:grid-cols-[1fr_1.08fr_1fr] lg:items-stretch lg:gap-4">
              <PipelineCard
                label="Voice analysis"
                icon={<Mic className="h-4 w-4" strokeWidth={1.7} />}
                steps={[
                  { n: "01", title: "Microphone", body: "Call audio enters only when you start a monitored session." },
                  { n: "02", title: "Speech-to-text", body: "Live transcription preserves who said what, and when." },
                  { n: "03", title: "Manipulation detection", body: "Authority claims, urgency, secrecy and credential asks are tagged." },
                ]}
              />

              <div className="relative flex flex-col overflow-hidden rounded-2xl border border-white/14 bg-gradient-to-b from-white/[0.075] to-white/[0.018] p-4">
                <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-white/10 blur-3xl" />
                <div className="flex items-center justify-between">
                  <span className="mono flex items-center gap-1.5 text-[8px] uppercase tracking-[0.13em] text-[#f5f5f7a8]">
                    <Sparkles className="h-2.5 w-2.5" /> Contextual AI reasoning
                  </span>
                  <span className="mono rounded-full border border-white/12 bg-black/30 px-2 py-0.5 text-[7px] uppercase tracking-[0.1em] text-[#f5f5f766]">
                    Fusion
                  </span>
                </div>
                <div className="mt-3 flex items-center gap-3">
                  <RiskRing score={84} size={104} stroke={6} label="Combined" />
                  <div className="min-w-0">
                    <RiskBadge level="high" />
                    <p className="mt-1.5 text-[12px] font-semibold leading-tight text-[#f5f5f7]">Pressure compounds</p>
                    <p className="mt-1 text-[9.5px] leading-relaxed text-[#f5f5f799]">
                      Authority + secrecy + a live payment screen. Shield connects the three.
                    </p>
                  </div>
                </div>
                <div className="mt-3">
                  <ScoreBar score={84} />
                </div>
                <div className="mt-3 space-y-1">
                  {[
                    { k: "Voice", v: "“Don't discuss this with anyone.”", tag: "Secrecy" },
                    { k: "Screen", v: "New payee: UK Evidence Holding · £4,850", tag: "Payee" },
                    { k: "Check", v: "No emergency context justifies the request", tag: "Context" },
                  ].map((r) => (
                    <div key={r.k} className="flex items-center gap-2 rounded-md border border-white/8 bg-black/25 px-2 py-1.5">
                      <span className="mono w-10 flex-none text-[6.5px] uppercase tracking-[0.1em] text-[#f5f5f766]">{r.k}</span>
                      <p className="min-w-0 flex-1 truncate text-[8.5px] text-[#f5f5f7b3]">{r.v}</p>
                      <span className="mono flex-none rounded border border-white/10 px-1 py-[1px] text-[6px] uppercase tracking-[0.08em] text-[#f5f5f766]">
                        {r.tag}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="mt-auto flex items-center gap-2 rounded-lg border border-white/12 bg-white/[0.04] px-2.5 py-2 pt-2.5">
                  <ShieldCheck className="h-3.5 w-3.5 flex-none text-[#a5cbb9]" strokeWidth={1.8} />
                  <p className="text-[8.5px] leading-relaxed text-[#f5f5f7a8]">
                    Emergency-aware: urgent language alone stays below the alert threshold.
                  </p>
                </div>
              </div>

              <PipelineCard
                label="Screen analysis"
                icon={<Monitor className="h-4 w-4" strokeWidth={1.7} />}
                steps={[
                  { n: "01", title: "Screen capture", body: "A temporary, permissioned view of the active window." },
                  { n: "02", title: "OCR + interface layout", body: "Text and structure become readable evidence." },
                  { n: "03", title: "Visual context detection", body: "Payees, OTP prompts and remote tools are identified." },
                ]}
              />
            </div>

            <div className="grid gap-px border-t border-white/8 bg-white/6 sm:grid-cols-3">
              {[
                { range: "0–29", name: "Low", body: "Stay quiet and keep monitoring.", level: "low" as const },
                { range: "30–59", name: "Elevated", body: "Show the evidence. Suggest verification.", level: "medium" as const },
                { range: "60–100", name: "High", body: "Pause the moment. Offer a clear next step.", level: "high" as const },
              ].map((x) => (
                <div key={x.range} className="flex items-center gap-3 bg-[#0b0b0d] px-4 py-3.5">
                  <RiskBadge level={x.level} label={x.name} className="flex-none px-2 py-1 text-[8px]" />
                  <span className="mono flex-none text-[8px] tabular-nums text-[#f5f5f766]">{x.range}</span>
                  <span className="text-[10px] leading-snug text-[#f5f5f799]">{x.body}</span>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function PipelineCard({
  label,
  icon,
  steps,
}: {
  label: string;
  icon: React.ReactNode;
  steps: { n: string; title: string; body: string }[];
}) {
  return (
    <div className="flex flex-col rounded-2xl border border-white/10 bg-white/[0.028] p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="grid h-7 w-7 place-items-center rounded-lg border border-white/12 bg-white/6 text-[#f5f5f7]">{icon}</span>
          <span className="mono text-[8px] uppercase tracking-[0.13em] text-[#f5f5f7a8]">{label}</span>
        </div>
        <span className="mono text-[7px] uppercase tracking-[0.12em] text-[#f5f5f74d]">{steps.length} stages</span>
      </div>
      <div className="mt-4 flex flex-1 flex-col gap-0">
        {steps.map((s, i) => (
          <div key={s.n} className="relative flex gap-2.5 pb-5 last:pb-0">
            {i < steps.length - 1 && (
              <span className="absolute left-[9px] top-5 h-full border-l border-dashed border-white/15" />
            )}
            <span className="mono relative z-10 grid h-[18px] w-[18px] flex-none place-items-center rounded-full border border-white/15 bg-[#0f0f11] text-[6.5px] text-[#f5f5f7a8]">
              {s.n}
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-medium leading-tight text-[#f5f5f7d9]">{s.title}</p>
              <p className="mt-1 text-[9.5px] leading-relaxed text-[#f5f5f766]">{s.body}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ================================================================
   SCENARIOS
=============================================================== */
function ScenarioSection({
  onOpenApp,
  onRunScenario,
}: {
  onOpenApp: (tab?: string) => void;
  onRunScenario: (id: string) => void;
}) {
  const [active, setActive] = useState("fake-police");
  return (
    <section id="scenarios" className="section scroll-mt-16">
      <div className="shell">
        <Reveal>
          <SectionHead
            monoIndex="03"
            eyebrow="Interactive scenarios"
            title={
              <>
                See a manipulation
                <br />
                <span className="text-[#f5f5f754]">attempt unfold.</span>
              </>
            }
            body="Play each conversation and watch evidence accumulate. The same Shield should know when not to raise an alarm."
            right={
              <div className="hidden items-center gap-2 lg:flex">
                <span className="mono rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-[8px] uppercase tracking-[0.12em] text-[#f5f5f766]">
                  Simulated calls
                </span>
              </div>
            }
          />
        </Reveal>

        <Reveal delay={90}>
          <div className="mt-9 lg:mt-12">
            <ScenarioExplorer scenarioId={active} onScenarioChange={setActive} onRun={onRunScenario} />
          </div>
        </Reveal>

        <Reveal delay={120}>
          <div className="mt-4 grid gap-3 sm:grid-cols-[1.4fr_1fr]">
            <div className="flex items-start gap-3 rounded-xl border border-white/8 bg-white/[0.022] px-4 py-3.5">
              <ShieldCheck className="mt-0.5 h-4 w-4 flex-none text-[#a5cbb9]" strokeWidth={1.7} />
              <div>
                <p className="text-[11.5px] font-medium text-[#f5f5f7d9]">Why the genuine emergency matters</p>
                <p className="mt-1 text-[10.5px] leading-relaxed text-[#f5f5f766]">
                  Urgency is not guilt. Shield stays quiet when the caller asks for a person, refuses money and nothing
                  sensitive is open on screen — because context changes the answer.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onOpenApp("simulator")}
              className="group flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.035] px-4 py-3.5 text-left transition-colors hover:border-white/25 hover:bg-white/[0.06]"
            >
              <div>
                <p className="text-[11.5px] font-medium text-[#f5f5f7]">Open the scenario simulator</p>
                <p className="mono mt-1 text-[8px] uppercase tracking-[0.1em] text-[#f5f5f75c]">Run · pause · replay</p>
              </div>
              <ChevronRight className="h-4 w-4 text-[#f5f5f77a] transition-transform group-hover:translate-x-0.5 group-hover:text-white" />
            </button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ================================================================
   PLATFORM
=============================================================== */
function PlatformSection({ onOpenApp }: { onOpenApp: (tab?: string) => void }) {
  return (
    <section id="platform" className="section scroll-mt-16 border-y border-white/8 bg-[#08080a]">
      <div className="shell">
        <Reveal>
          <SectionHead
            monoIndex="04"
            eyebrow="The product"
            title={
              <>
                Protection you can
                <br />
                <span className="text-[#f5f5f754]">understand at a glance.</span>
              </>
            }
            body="Real-time coercion scores, live transcript streams, and calm actionable intervention."
            right={
              <Button variant="glass" size="sm" onClick={() => onOpenApp("overview")} icon={<ArrowUpRight className="h-3.5 w-3.5" />}>
                Open the dashboard
              </Button>
            }
          />
        </Reveal>

        <Reveal delay={70}>
          <div className="mt-8 grid gap-px overflow-hidden rounded-xl border border-white/8 bg-white/8 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: Activity, k: "Monitoring state", v: "Know when Shield is listening and whether screen context is on." },
              { icon: Waypoints, k: "Fused reasoning", v: "Voice and screen indicators shown side by side, with attribution." },
              { icon: Clock3, k: "Explainable risk", v: "A score you can trace, not a label you have to trust." },
              { icon: Trash2, k: "Your records", v: "Review any incident, then delete it in one action." },
            ].map((x) => (
              <div key={x.k} className="bg-[#08080a] p-4">
                <x.icon className="h-3.5 w-3.5 text-[#f5f5f78c]" strokeWidth={1.7} />
                <p className="mt-2.5 text-[11.5px] font-medium text-[#f5f5f7d9]">{x.k}</p>
                <p className="mt-1 text-[10px] leading-relaxed text-[#f5f5f766]">{x.v}</p>
              </div>
            ))}
          </div>
        </Reveal>

        <Reveal delay={120}>
          <div className="relative mt-3">
            <div className="pointer-events-none absolute inset-x-16 -top-6 h-32 rounded-full bg-white/[0.045] blur-3xl" />
            <DashboardShowcase onOpenApp={onOpenApp} />
          </div>
        </Reveal>

        <Reveal delay={150}>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="mono flex items-center gap-2 text-[8px] uppercase tracking-[0.12em] text-[#f5f5f74d]">
              <span className="h-1.5 w-1.5 rounded-full bg-white/40" />
              All data in this preview is simulated for demonstration
            </p>
            <div className="flex flex-wrap gap-4">
              <ArrowLink onClick={() => onOpenApp("live")}>Open live monitor</ArrowLink>
              <ArrowLink onClick={() => onOpenApp("incidents")}>View incident history</ArrowLink>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ================================================================
   FEATURES
=============================================================== */
function Features() {
  return (
    <section id="features" className="section scroll-mt-16">
      <div className="shell">
        <Reveal>
          <SectionHead
            monoIndex="05"
            eyebrow="Capabilities"
            title={
              <>
                A quieter kind
                <br />
                <span className="text-[#f5f5f754]">of protection.</span>
              </>
            }
            body="Eight parts of one safety loop — from the first suspicious phrase to the record you can review, or delete, afterwards."
          />
        </Reveal>

        <div className="mt-10 grid gap-x-10 lg:mt-14 lg:grid-cols-2">
          {[features.slice(0, 4), features.slice(4)].map((group, gi) => (
            <div key={gi} className="border-t border-white/8">
              {group.map((f, i) => (
                <Reveal key={f.title} delay={i * 50 + gi * 40}>
                  <div className="group relative flex items-start gap-4 border-b border-white/8 py-5 transition-colors sm:py-6">
                    <span className="mono mt-1 w-5 flex-none text-[9px] tracking-[0.08em] text-[#f5f5f745]">
                      {String(gi * 4 + i + 1).padStart(2, "0")}
                    </span>
                    <span className="icon-tile h-9 w-9 rounded-[10px] transition-colors duration-500 group-hover:border-white/25 group-hover:bg-white group-hover:text-black">
                      <Icon name={f.icon} className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-[15px] font-medium tracking-[-0.015em] text-[#f5f5f7d9] transition-colors group-hover:text-white">
                          {f.title}
                        </h3>
                        <span className="mono text-[7px] uppercase tracking-[0.11em] text-[#f5f5f74d]">{f.meta}</span>
                      </div>
                      <p className="mt-1.5 max-w-[46ch] text-[11.5px] leading-relaxed text-[#f5f5f77a]">{f.body}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ================================================================
   TECHNOLOGY
=============================================================== */
function Technology() {
  return (
    <section id="technology" className="section scroll-mt-16 border-y border-white/8 bg-[#08080a]">
      <div className="shell">
        <Reveal>
          <SectionHead
            monoIndex="06"
            eyebrow="Technology"
            title={
              <>
                Built to understand the situation,
                <br />
                <span className="text-[#f5f5f754]">not just individual words.</span>
              </>
            }
            body="Multi-modal on-device pipeline: audio analysis, screen OCR, and contextual safety verification."
          />
        </Reveal>

        <Reveal delay={80}>
          <div className="mt-10 overflow-hidden rounded-[22px] border border-white/10 bg-[#0c0c0e]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/8 px-4 py-3">
              <span className="mono flex items-center gap-2 text-[8px] uppercase tracking-[0.13em] text-[#f5f5f766]">
                <Waypoints className="h-3 w-3" /> Evidence architecture
              </span>
              <span className="mono rounded-full border border-white/10 px-2 py-0.5 text-[7px] uppercase tracking-[0.1em] text-[#f5f5f74d]">
                Prototype · inference simulated
              </span>
            </div>

            <div className="grid gap-3 p-3.5 sm:p-5 md:grid-cols-2 xl:grid-cols-4">
              {architecture.layers.map((layer, i) => (
                <div key={layer.stage} className="relative flex flex-col rounded-xl border border-white/10 bg-white/[0.025] p-4">
                  {i < architecture.layers.length - 1 && (
                    <span className="absolute -right-2.5 top-1/2 z-10 hidden h-4 w-4 -translate-y-1/2 place-items-center rounded-full border border-white/12 bg-[#0c0c0e] xl:grid">
                      <ChevronRight className="h-2.5 w-2.5 text-[#f5f5f766]" />
                    </span>
                  )}
                  <div className="flex items-center justify-between">
                    <span className="mono text-[8px] tracking-[0.12em] text-[#f5f5f75c]">{layer.stage}</span>
                    <span className="h-1 w-1 rounded-full bg-white/40" />
                  </div>
                  <p className="mt-3 text-[13px] font-medium leading-tight text-[#f5f5f7d9]">{layer.name}</p>
                  <div className="mt-2.5 space-y-1.5">
                    {layer.inputs.map((inp) => (
                      <div key={inp} className="flex items-center gap-1.5 rounded border border-white/8 bg-black/30 px-2 py-1.5">
                        <Check className="h-2.5 w-2.5 flex-none text-[#f5f5f75c]" strokeWidth={2.4} />
                        <span className="text-[9px] text-[#f5f5f7a8]">{inp}</span>
                      </div>
                    ))}
                  </div>
                  <p className="mt-3 text-[9px] leading-relaxed text-[#f5f5f766]">{layer.note}</p>
                  <div className="mt-auto flex items-end gap-[3px] pt-4" aria-hidden="true">
                    {Array.from({ length: 18 }).map((_, bi) => (
                      <span
                        key={bi}
                        className="flex-1 rounded-sm bg-white/16"
                        style={{ height: `${6 + Math.abs(Math.sin((bi + i) * 0.85)) * 22}px` }}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-col gap-3 border-t border-white/8 bg-white/[0.018] px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-2.5">
                <span className="mt-0.5 grid h-6 w-6 flex-none place-items-center rounded-md border border-white/12 bg-white/6">
                  <Waypoints className="h-3 w-3" strokeWidth={1.8} />
                </span>
                <div>
                  <p className="mono text-[7.5px] uppercase tracking-[0.12em] text-[#f5f5f766]">Combined assessment</p>
                  <p className="mt-0.5 text-[10.5px] text-[#f5f5f7b3]">
                    Authority + secrecy + live payee → <span className="text-[#f5f5f7]">high coercion risk</span>
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {["Explainable", "Emergency-aware", "Permission-first"].map((tag) => (
                  <span key={tag} className="mono rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[7.5px] uppercase tracking-[0.1em] text-[#f5f5f766]">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </Reveal>
        <Reveal delay={120}>
          <p className="mt-4 max-w-[70ch] text-[10.5px] leading-relaxed text-[#f5f5f75c]">
            This is a hackathon prototype. Speech recognition, OCR and risk inference are represented by scripted evidence;
            no live microphone or screen content is captured in this demo.
          </p>
        </Reveal>
      </div>
    </section>
  );
}

function ThemePreviewBanner({ onOpenTheme }: { onOpenTheme?: () => void }) {
  return (
    <section id="theme-engine" className="section scroll-mt-16 border-t border-white/8">
      <div className="shell">
        <div
          className="relative overflow-hidden rounded-2xl border p-6 sm:p-8 transition-colors"
          style={{
            backgroundColor: "var(--color-surface)",
            borderColor: "var(--color-border)",
          }}
        >
          <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="max-w-xl">
              <div
                className="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[8.5px] mono uppercase tracking-wider"
                style={{
                  borderColor: "var(--color-border)",
                  color: "var(--color-accent)",
                  backgroundColor: "color-mix(in srgb, var(--color-accent) 15%, transparent)",
                }}
              >
                <Paintbrush className="h-3 w-3" />
                One-Click Dynamic Theme Engine
              </div>
              <h3 className="mt-3 text-xl sm:text-3xl font-bold tracking-tight">
                Transform the Entire Website in 1-Click
              </h3>
              <p className="mt-1 text-xs opacity-75 leading-relaxed">
                Choose from 5 curated palettes (Clean Daylight, Midnight Obsidian, Cyberpunk Neon, Matcha Forest, Sunset Terracotta) or build custom 5-color schemes with zero latency.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                data-magnetic
                onClick={onOpenTheme}
                className="flex items-center gap-2 rounded-xl px-5 py-3 text-xs sm:text-sm font-semibold shadow-lg transition-transform active:scale-95"
                style={{
                  backgroundColor: "var(--color-primary)",
                  color: "var(--color-bg)",
                }}
              >
                <Sliders className="h-4 w-4" />
                <span>Open Theme Studio</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ================================================================
   PRIVACY
=============================================================== */
function Privacy({ onOpenApp }: { onOpenApp: (tab?: string) => void }) {
  const [mic, setMic] = useState(true);
  const [screen, setScreen] = useState(true);
  const [history, setHistory] = useState(true);
  const paused = !mic && !screen;

  return (
    <section id="privacy" className="section scroll-mt-16">
      <div className="shell">
        <Reveal>
          <SectionHead
            monoIndex="07"
            eyebrow="Privacy"
            title={
              <>
                Your safety should not come
                <br />
                <span className="text-[#f5f5f754]">at the cost of your privacy.</span>
              </>
            }
            body="Safety tools see sensitive moments. Shield is designed to ask first, show its evidence, and forget on request."
          />
        </Reveal>

        <div className="mt-10 grid gap-4 lg:mt-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-6">
          <Reveal>
            <div className="flex h-full flex-col">
              <div className="space-y-0 border-t border-white/8">
                {privacyPrinciples.map((p, i) => (
                  <div key={p.title} className="group flex items-start gap-4 border-b border-white/8 py-4 transition-colors hover:bg-white/[0.018]">
                    <span className="mono mt-0.5 w-5 flex-none text-[8.5px] tracking-[0.08em] text-[#f5f5f74d]">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <p className="text-[13px] font-medium text-[#f5f5f7d9]">{p.title}</p>
                      <p className="mt-1 max-w-[48ch] text-[11.5px] leading-relaxed text-[#f5f5f766]">{p.body}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-5">
                <TextLink onClick={() => onOpenApp("privacy")}>Open privacy &amp; settings</TextLink>
              </div>
            </div>
          </Reveal>

          <Reveal delay={90}>
            <div className="overflow-hidden rounded-[18px] border border-white/12 bg-[#0d0d0f]">
              <div className="flex items-center justify-between border-b border-white/8 px-4 py-3">
                <div className="flex items-center gap-2">
                  <Lock className="h-3.5 w-3.5 text-[#f5f5f78c]" strokeWidth={1.7} />
                  <span className="mono text-[8px] uppercase tracking-[0.12em] text-[#f5f5f7a8]">Permission centre</span>
                </div>
                <span
                  className={cn(
                    "mono rounded-full border px-2 py-0.5 text-[7px] uppercase tracking-[0.1em]",
                    paused ? "border-white/12 text-[#f5f5f766]" : "border-[#a5cbb92e] bg-[#a5cbb90d] text-[#a5cbb9]",
                  )}
                >
                  {paused ? "Paused" : "Shield active"}
                </span>
              </div>
              <div className="p-4">
                <div className="flex items-start justify-between gap-4 rounded-xl border border-white/8 bg-white/[0.025] p-3">
                  <div className="flex items-start gap-2.5">
                    <Mic className="mt-0.5 h-3.5 w-3.5 text-[#f5f5f7a8]" strokeWidth={1.7} />
                    <div>
                      <p className="text-[11px] font-medium text-[#f5f5f7d9]">Call audio</p>
                      <p className="mt-0.5 text-[9px] leading-relaxed text-[#f5f5f766]">Transcribe only the active, monitored call.</p>
                    </div>
                  </div>
                  <Toggle checked={mic} onChange={setMic} label="Call audio permission" />
                </div>
                <div className="mt-2 flex items-start justify-between gap-4 rounded-xl border border-white/8 bg-white/[0.025] p-3">
                  <div className="flex items-start gap-2.5">
                    <Monitor className="mt-0.5 h-3.5 w-3.5 text-[#f5f5f7a8]" strokeWidth={1.7} />
                    <div>
                      <p className="text-[11px] font-medium text-[#f5f5f7d9]">Screen context</p>
                      <p className="mt-0.5 text-[9px] leading-relaxed text-[#f5f5f766]">Read the active window only while monitoring.</p>
                    </div>
                  </div>
                  <Toggle checked={screen} onChange={setScreen} label="Screen context permission" />
                </div>
                <div className="mt-2 flex items-start justify-between gap-4 rounded-xl border border-white/8 bg-white/[0.025] p-3">
                  <div className="flex items-start gap-2.5">
                    <Clock3 className="mt-0.5 h-3.5 w-3.5 text-[#f5f5f7a8]" strokeWidth={1.7} />
                    <div>
                      <p className="text-[11px] font-medium text-[#f5f5f7d9]">Incident record</p>
                      <p className="mt-0.5 text-[9px] leading-relaxed text-[#f5f5f766]">Keep a local record so you can review later.</p>
                    </div>
                  </div>
                  <Toggle checked={history} onChange={setHistory} label="Incident record permission" />
                </div>

                <div className="mt-3 rounded-xl border border-white/8 bg-black/25 p-3">
                  <MetaRow label="Retention" value="Session only · demo" />
                  <div className="h-px w-full bg-white/6" />
                  <MetaRow label="Processing" value="On-device preferred" />
                  <div className="h-px w-full bg-white/6" />
                  <MetaRow label="Live recording" value={<span className="text-[#f5f5f766]">Off in this prototype</span>} />
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setMic(true);
                    setScreen(true);
                    setHistory(true);
                  }}
                  className="mt-3 flex w-full items-center justify-center gap-2 rounded-full border border-white/12 bg-white/5 py-2.5 text-[11px] font-medium text-[#f5f5f7c7] transition-colors hover:border-white/30 hover:bg-white/10 hover:text-white"
                >
                  <Shield className="h-3.5 w-3.5" strokeWidth={1.8} /> Restore recommended defaults
                </button>
                <p className="mono mt-3 text-center text-[7px] uppercase tracking-[0.1em] text-[#f5f5f74d]">
                  Controls are interactive · nothing is captured in this prototype
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ================================================================
   FAQ
=============================================================== */
function FAQ() {
  return (
    <section id="faq" className="section scroll-mt-16 border-y border-white/8 bg-[#08080a]">
      <div className="shell grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <Reveal>
          <div className="lg:sticky lg:top-24">
            <div className="mb-5 flex items-center gap-3">
              <span className="mono text-[10px] tracking-[0.16em] text-[#f5f5f75c]">08</span>
              <span className="eyebrow">
                <span className="tick" /> FAQ
              </span>
            </div>
            <h2 className="display-2">
              Everything you
              <br />
              <span className="text-[#f5f5f754]">need to know.</span>
            </h2>
            <p className="lede mt-5 text-[14px]">Clear answers about what Shield does, what it deliberately doesn't do, and how this prototype handles data.</p>
            <div className="mt-7 rounded-xl border border-white/10 bg-white/[0.025] p-4">
              <p className="mono text-[7.5px] uppercase tracking-[0.12em] text-[#f5f5f766]">Prototype note</p>
              <p className="mt-1.5 text-[11px] leading-relaxed text-[#f5f5f77a]">
                Built for a graduate AI Security hackathon. Scenarios, transcripts, incidents and scores are illustrative.
                Shield is not a substitute for emergency services or regulated financial advice.
              </p>
            </div>
          </div>
        </Reveal>
        <Reveal delay={80}>
          <Accordion items={faqs} />
        </Reveal>
      </div>
    </section>
  );
}

/* ================================================================
   FINAL CTA
=============================================================== */
function FinalCTA({ onOpenApp }: { onOpenApp: (tab?: string) => void }) {
  return (
    <section className="section">
      <div className="shell">
        <Reveal>
          <div className="relative overflow-hidden rounded-[26px] bg-[#f5f5f7] p-6 text-black sm:p-10 lg:p-14">
            <div className="pointer-events-none absolute inset-0 grid-lines opacity-[0.06]" />
            <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-black/[0.045] blur-3xl" />
            <div className="relative grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
              <div>
                <div className="flex items-center gap-2">
                  <span className="grid h-6 w-6 place-items-center rounded-full bg-black text-white">
                    <ShieldCheck className="h-3 w-3" strokeWidth={2} />
                  </span>
                  <span className="mono text-[8.5px] uppercase tracking-[0.16em] text-black/50">The point of Shield</span>
                </div>
                <h2 className="mt-6 text-[clamp(2rem,4.6vw,4rem)] font-semibold leading-[0.98] tracking-[-0.05em] text-black">
                  Before you trust the voice,
                  <br />
                  <span className="text-black/38">check the signals.</span>
                </h2>
                <p className="mt-5 max-w-[48ch] text-[14px] leading-relaxed text-black/62">
                  Pressure is the scammer's only real advantage. Shield listens, looks at what is being asked of you, and
                  gives you the moment to decide — including when the emergency is real.
                </p>
                <div className="mt-7 flex flex-col gap-2.5 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => onOpenApp("live")}
                    className="group inline-flex items-center justify-center gap-2 rounded-full bg-black px-6 py-3.5 text-[13.5px] font-semibold text-white transition-all duration-500 hover:-translate-y-0.5 hover:shadow-[0_16px_40px_-16px_rgba(0,0,0,.65)]"
                  >
                    Enter the live demo
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenApp("simulator")}
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-black/18 px-6 py-3.5 text-[13.5px] font-semibold text-black/80 transition-colors hover:border-black/40 hover:bg-black/5"
                  >
                    <Play className="h-3 w-3" /> Replay a scenario
                  </button>
                </div>
                <p className="mono mt-5 text-[8px] uppercase tracking-[0.13em] text-black/38">
                  Voice + screen · Explainable · Emergency-aware
                </p>
              </div>

              {/* verdict card */}
              <div className="rounded-2xl bg-[#0b0b0d] p-4 text-[#f5f5f7] shadow-[0_30px_80px_-30px_rgba(0,0,0,.5)] sm:p-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="grid h-6 w-6 place-items-center rounded-md bg-[#f5f5f7] text-black">
                      <ShieldCheck className="h-3.5 w-3.5" strokeWidth={2} />
                    </span>
                    <div>
                      <p className="text-[10px] font-semibold">Combined assessment</p>
                      <p className="mono text-[6.5px] uppercase tracking-[0.1em] text-[#f5f5f766]">Voice + screen evidence</p>
                    </div>
                  </div>
                  <LiveDot label="Review" />
                </div>
                <div className="mt-4 flex items-center gap-4">
                  <RiskRing score={84} size={104} stroke={6} label="Risk" />
                  <div>
                    <RiskBadge level="high" score={84} />
                    <p className="mt-2 text-[12px] font-semibold">Pressure is building</p>
                    <p className="mt-1 text-[9px] leading-relaxed text-[#f5f5f799]">
                      Authority, secrecy and a new payee appear in the same minute.
                    </p>
                  </div>
                </div>
                <div className="mt-4">
                  <ScoreBar score={84} />
                </div>
                <div className="mt-3 space-y-1">
                  {[
                    ["Voice", "“You cannot discuss this with anyone.”"],
                    ["Screen", "New payee · UK Evidence Holding"],
                    ["Context", "No genuine emergency present"],
                  ].map(([k, v]) => (
                    <div key={k} className="flex items-center gap-2 rounded-md border border-white/8 bg-white/[0.025] px-2 py-1.5">
                      <span className="mono w-10 flex-none text-[6.5px] uppercase tracking-[0.1em] text-[#f5f5f766]">{k}</span>
                      <span className="truncate text-[8.5px] text-[#f5f5f7b3]">{v}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-3 rounded-lg border border-[#ff786845] bg-[#ff78680d] px-3 py-2.5">
                  <p className="text-[10px] font-semibold text-[#f5f5f7]">Pause before you share anything.</p>
                  <p className="mt-0.5 text-[8.5px] leading-relaxed text-[#f5f5f7a8]">
                    End the call. Verify using an official number you look up yourself.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ================================================================
   FOOTER
=============================================================== */
function SiteFooter({ onOpenApp }: { onOpenApp: (tab?: string) => void }) {
  return (
    <footer className="relative overflow-hidden border-t border-white/8 bg-black pt-12">
      <div className="shell">
        <div className="grid gap-8 pb-10 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="grid h-8 w-8 place-items-center rounded-[9px] bg-[#f5f5f7] text-black">
                <ShieldCheck className="h-4 w-4" strokeWidth={1.8} />
              </span>
              <div>
                <p className="text-[13px] font-semibold leading-none">Vishing Shield</p>
                <p className="mono mt-1 text-[8px] tracking-[0.16em] text-[#f5f5f766]">LIVE COERCION &amp; VISHING SHIELD</p>
              </div>
            </div>
            <p className="mt-4 max-w-[34ch] text-[11.5px] leading-relaxed text-[#f5f5f766]">
              A real-time safety helper that checks voice and screen context before money, passwords or private
              information change hands.
            </p>
            <p className="mono mt-4 inline-flex items-center gap-2 rounded-full border border-white/10 px-2.5 py-1 text-[7.5px] uppercase tracking-[0.1em] text-[#f5f5f766]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#f5f5f7] animate-pulse-dot" />
              Hackathon prototype · 2026
            </p>
          </div>

          <div>
            <p className="mono text-[7.5px] uppercase tracking-[0.14em] text-[#f5f5f755]">Product</p>
            <div className="mt-3 space-y-2">
              {[
                ["Overview", "overview"],
                ["Live monitor", "live"],
                ["Scenario simulator", "simulator"],
                ["Incident history", "incidents"],
                ["Privacy & settings", "privacy"],
              ].map(([label, tab]) => (
                <button key={label} type="button" onClick={() => onOpenApp(tab)} className="block text-[11.5px] text-[#f5f5f7a8] transition-colors hover:text-white">
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mono text-[7.5px] uppercase tracking-[0.14em] text-[#f5f5f755]">Explore</p>
            <div className="mt-3 space-y-2">
              {[
                ["The problem", "#problem"],
                ["How it works", "#how-it-works"],
                ["Scenarios", "#scenarios"],
                ["Technology", "#technology"],
                ["FAQ", "#faq"],
              ].map(([label, href]) => (
                <a key={label} href={href} className="block text-[11.5px] text-[#f5f5f7a8] transition-colors hover:text-white">
                  {label}
                </a>
              ))}
            </div>
          </div>

          <div>
            <p className="mono text-[7.5px] uppercase tracking-[0.14em] text-[#f5f5f755]">Status</p>
            <div className="mt-3 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] text-[#f5f5f7a8]">Audio pipeline</span>
                <span className="mono text-[7px] uppercase tracking-[0.1em] text-[#a5cbb9]">Simulated</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] text-[#f5f5f7a8]">Screen pipeline</span>
                <span className="mono text-[7px] uppercase tracking-[0.1em] text-[#a5cbb9]">Simulated</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] text-[#f5f5f7a8]">Data stored</span>
                <span className="mono text-[7px] uppercase tracking-[0.1em] text-[#f5f5f766]">Session only</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] text-[#f5f5f7a8]">Device access</span>
                <span className="mono text-[7px] uppercase tracking-[0.1em] text-[#f5f5f766]">None</span>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-white/8 py-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <p className="max-w-[72ch] text-[9.5px] leading-relaxed text-[#f5f5f752]">
              Hackathon prototype for demonstration. Scenarios, transcripts, screen evidence, risk scores and incidents are
              simulated. No customer logos, certifications or performance claims are made. Not a substitute for emergency
              services, your bank or professional advice.
            </p>
            <p className="mono flex-none text-[8px] uppercase tracking-[0.1em] text-[#f5f5f74d]">© 2026 · Prototype</p>
          </div>
        </div>
      </div>
      <div aria-hidden="true" className="select-none px-4 pb-2 overflow-hidden">
        <p className="mx-auto max-w-full truncate text-[clamp(2.5rem,10.4vw,9.5rem)] font-semibold leading-[0.8] tracking-[-0.06em] text-white/[0.045]">
          Vishing Shield
        </p>
      </div>
    </footer>
  );
}
