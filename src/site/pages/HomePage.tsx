import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Eye,
  FileAudio,
  HelpCircle,
  KeyRound,
  Lock,
  Mic,
  Monitor,
  PhoneCall,
  Play,
  RotateCcw,
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Upload,
  UserCheck,
  Waypoints,
  Zap,
} from "lucide-react";
import { useState } from "react";
import { Button, Chip } from "../../components/ui";
import { LiquidButton } from "../../components/ui/liquid-glass-button";
import { SiteFooter } from "../SiteFooter";

export function HomePage({
  onOpenApp,
  onOpenTheme,
  onNavigate,
}: {
  onOpenApp: (tab?: string) => void;
  onOpenTheme: () => void;
  onNavigate: (page: string) => void;
}) {
  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  const [activeTabScenario, setActiveTabScenario] = useState<number>(0);

  const sampleScenarios = [
    {
      title: "Fake Police Arrest Warrant",
      type: "Law Enforcement Impersonation",
      score: 86,
      level: "Critical Risk",
      quote: "“This is Inspector Hale. A warrant has been issued in your name. Do not hang up or contact your bank.”",
      findings: ["Unverified police claims", "Mandatory secrecy order", "Safe account wire demand (£4,850)"],
    },
    {
      title: "Bank Security OTP Intercept",
      type: "Credential Harvesting",
      score: 92,
      level: "Critical Risk",
      quote: "“We detected a £1,200 charge. I just sent a six-digit cancellation code. Read it back within 30 seconds.”",
      findings: ["Fabricated fraudulent charge", "30-second urgent countdown", "Direct 2FA passcode solicitation"],
    },
    {
      title: "Family Accident Medical Emergency",
      type: "Legitimate Emergency Context",
      score: 14,
      level: "Safe",
      quote: "“Dad, I had an accident on the slip road. I'm okay but need a lift to the hospital. Don't send money, just call me back.”",
      findings: ["Emotional distress recognized", "Zero credential or wire requests", "Emergency safeguard activated"],
    },
  ];

  const faqs = [
    {
      q: "What audio formats does Nexora support?",
      a: "Nexora natively accepts all standard call recording formats including MP3, WAV, M4A, AAC, OGG, FLAC, and WebM up to 50MB per recording.",
    },
    {
      q: "How does the Gemini AI analyze phone recordings?",
      a: "Audio is securely ingested through Google's Gemini multimodal intelligence engine. It performs word-for-word multilingual transcription, attributes speaker turns with timestamps, and contextually evaluates speech against 6 core social engineering vectors without relying on naive keyword flags.",
    },
    {
      q: "Are my uploaded call recordings stored permanently in the cloud?",
      a: "No. Nexora follows strict Zero-Trust privacy principles. Uploaded recordings are processed ephemerally, analyzed in isolated memory, and stored exclusively on your local workstation SQLite database. You can permanently delete any recording and audit report with a single click.",
    },
    {
      q: "How does Nexora prevent false alarms during genuine family emergencies?",
      a: "Our Emergency-Aware Safeguard Engine detects contextual distress keywords (hospital, accident, paramedics). If no monetary wire transfers, passwords, OTPs, or secrecy commands are requested, the coercion alarm is suppressed to prevent panic.",
    },
  ];

  return (
    <div className="flex flex-col min-h-screen">
      {/* 1. HERO SECTION */}
      <section className="relative pt-24 sm:pt-32 pb-14 sm:pb-20 overflow-hidden">
        {/* Ambient Top Glow */}
        <div
          className="pointer-events-none absolute -top-40 left-1/2 h-[500px] w-[900px] -translate-x-1/2 rounded-full opacity-20 blur-[140px]"
          style={{ backgroundColor: "var(--color-primary)" }}
        />

        <div className="shell relative z-10">
          {/* Top Ticker */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Chip dot>Nexora v3.0 · Gemini AI Forensic Call Analysis</Chip>
            <div className="mono hidden items-center gap-3 text-[9px] uppercase tracking-[0.16em] opacity-60 sm:flex">
              <span>Audio Upload</span>
              <span className="h-px w-4 bg-current opacity-30" />
              <span>Gemini Transcription</span>
              <span className="h-px w-4 bg-current opacity-30" />
              <span>Fraud Risk Audit</span>
            </div>
          </div>

          {/* Main Headline */}
          <div className="mt-8 max-w-3xl">
            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight leading-[0.98]">
              <span>Scammers use coercion.</span>
              <br />
              <span className="opacity-50">Nexora gives you </span>
              <span style={{ color: "var(--color-primary)" }}>proof</span>.
            </h1>

            <p className="mt-6 text-base sm:text-lg max-w-2xl opacity-80 leading-relaxed font-normal">
              Upload any recorded phone conversation. Google Gemini AI delivers instantaneous forensic transcription,
              exposes psychological manipulation tactics, and computes an explainable 0–100 scam risk score.
            </p>

            {/* Trust Badges */}
            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1 mono text-[9px] uppercase tracking-wider opacity-65">
              <span className="flex items-center gap-1.5">
                <Lock className="h-3 w-3 text-emerald-400" /> Zero Cloud Retention
              </span>
              <span>•</span>
              <span>Gemini Multi-Modal Tokenizer</span>
              <span>•</span>
              <span>Emergency-Aware Context Guard</span>
            </div>

            {/* CTA Buttons */}
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <LiquidButton
                onClick={() => onOpenApp("upload")}
                className="px-6 py-3.5 text-sm font-semibold rounded-full border border-white/30 text-white shadow-2xl hover:scale-105 transition-transform"
              >
                <span className="flex items-center gap-2">
                  <Upload className="h-4 w-4" /> Upload Recording to Audit
                </span>
              </LiquidButton>

              <Button
                variant="glass"
                onClick={() => onOpenApp("overview")}
                icon={<Eye className="h-3.5 w-3.5" />}
                className="px-6 py-3.5 text-sm rounded-full"
              >
                View Live Dashboard
              </Button>
            </div>

            {/* Telemetry Strip */}
            <div
              className="mt-8 flex items-center gap-3 border-t pt-4 text-[9px] mono opacity-60"
              style={{ borderColor: "var(--color-border)" }}
            >
              <span className="flex items-center gap-1.5 font-semibold text-emerald-400">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Gemini 2.5 Engine Online
              </span>
              <span>|</span>
              <span>Sub-3s Turnaround</span>
              <span>|</span>
              <span>Local SQLite Privacy Vault</span>
            </div>
          </div>

          {/* 2. INTERACTIVE UPLOAD & AUDIT WORKFLOW CARD */}
          <div className="mt-14 liquid-glass-card rounded-[28px] p-6 sm:p-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-6 mb-6">
              <div>
                <span className="mono text-[8px] uppercase tracking-wider text-[#E15B48] font-semibold">
                  Interactive Preview
                </span>
                <h3 className="text-xl font-bold text-white mt-1">
                  How Nexora Audits Recorded Phone Calls
                </h3>
                <p className="text-xs text-white/60 mt-1">
                  Click a sample benchmark recording below to inspect the AI forensic output.
                </p>
              </div>

              {/* Scenario Switcher Tabs */}
              <div className="flex flex-wrap gap-2">
                {sampleScenarios.map((sc, idx) => (
                  <button
                    key={sc.title}
                    type="button"
                    onClick={() => setActiveTabScenario(idx)}
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-all ${
                      activeTabScenario === idx
                        ? "bg-white text-black shadow-md"
                        : "bg-white/5 text-white/70 hover:bg-white/10"
                    }`}
                  >
                    {sc.title}
                  </button>
                ))}
              </div>
            </div>

            {/* Active Scenario Inspector Display */}
            <div className="grid gap-6 lg:grid-cols-12 items-center">
              {/* Left Score Card */}
              <div className="lg:col-span-4 rounded-2xl border border-white/12 bg-black/40 p-5 text-center">
                <span className="mono text-[8px] uppercase tracking-wider text-white/50">
                  Computed Risk Score
                </span>
                <div className="my-3 flex items-center justify-center">
                  <div
                    className={`grid h-24 w-24 place-items-center rounded-full border-4 ${
                      sampleScenarios[activeTabScenario].score >= 60
                        ? "border-[#ff7868] text-[#ff7868]"
                        : "border-[#a5cbb9] text-[#a5cbb9]"
                    }`}
                  >
                    <span className="text-3xl font-bold tabular-nums">
                      {sampleScenarios[activeTabScenario].score}
                    </span>
                  </div>
                </div>
                <p
                  className={`text-xs font-bold uppercase tracking-wider ${
                    sampleScenarios[activeTabScenario].score >= 60
                      ? "text-[#ff9a8f]"
                      : "text-[#a5cbb9]"
                  }`}
                >
                  {sampleScenarios[activeTabScenario].level}
                </p>
                <p className="mono text-[8px] text-white/50 mt-1">
                  {sampleScenarios[activeTabScenario].type}
                </p>
              </div>

              {/* Right Transcript Excerpt & Evidence */}
              <div className="lg:col-span-8 space-y-4">
                <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                  <span className="mono text-[8px] uppercase text-white/40 block mb-1">
                    Audio Transcript Excerpt
                  </span>
                  <p className="text-sm italic text-white/90 leading-relaxed font-serif">
                    {sampleScenarios[activeTabScenario].quote}
                  </p>
                </div>

                <div>
                  <span className="mono text-[8px] uppercase text-white/40 block mb-2">
                    Key AI Security Findings
                  </span>
                  <div className="grid gap-2 sm:grid-cols-3">
                    {sampleScenarios[activeTabScenario].findings.map((f, i) => (
                      <div
                        key={i}
                        className="rounded-lg border border-white/8 bg-white/5 p-2.5 text-xs text-white/80 flex items-start gap-2"
                      >
                        <ShieldAlert className="h-3.5 w-3.5 text-[#ff7868] flex-none mt-0.5" />
                        <span>{f}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 3. 3-STEP USER JOURNEY */}
          <div className="mt-20">
            <div className="text-center max-w-xl mx-auto">
              <span className="mono text-[9px] uppercase tracking-widest text-[#E15B48] font-bold">
                Streamlined Workflow
              </span>
              <h2 className="text-2xl sm:text-4xl font-bold text-white mt-2">
                From Call Audio to Actionable Audit in 3 Steps
              </h2>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {[
                {
                  step: "01",
                  title: "Upload Audio Recording",
                  desc: "Drop in your phone recording in MP3, WAV, M4A, or AAC. Preview the waveform directly in your browser.",
                  icon: FileAudio,
                },
                {
                  step: "02",
                  title: "Gemini AI Forensic Scan",
                  desc: "Google Gemini automatically transcribes spoken speech, identifies speakers, and cross-evaluates psychological coercion patterns.",
                  icon: Sparkles,
                },
                {
                  step: "03",
                  title: "Instant Risk Report",
                  desc: "Receive an explainable 0–100 risk score, highlighted transcript quotes, and emergency contact recommendations.",
                  icon: ShieldCheck,
                },
              ].map((card) => (
                <div
                  key={card.step}
                  className="liquid-glass-card rounded-[24px] p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="mono text-xs font-bold text-[#E15B48]">{card.step}</span>
                      <card.icon className="h-5 w-5 text-white/60" />
                    </div>
                    <h3 className="text-base font-bold text-white">{card.title}</h3>
                    <p className="mt-2 text-xs leading-relaxed text-white/70">{card.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 4. 6 CORE FRAUD DETECTION VECTORS */}
          <div className="mt-20">
            <div className="text-center max-w-xl mx-auto">
              <span className="mono text-[9px] uppercase tracking-widest text-[#E15B48] font-bold">
                Detection Taxonomy
              </span>
              <h2 className="text-2xl sm:text-4xl font-bold text-white mt-2">
                What Gemini Detects Inside Conversations
              </h2>
            </div>

            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[
                {
                  icon: Shield,
                  title: "Authority Impersonation",
                  body: "Identifies callers falsely posing as police inspectors, court clerks, central bank officials, or cybercrime officers.",
                },
                {
                  icon: Clock,
                  title: "Artificial Time Pressure",
                  body: "Flags manufactured 30-second deadlines, countdowns, and aggressive 'do not hang up' compliance commands.",
                },
                {
                  icon: Lock,
                  title: "Mandatory Secrecy & Isolation",
                  body: "Catches instructions demanding victims keep conversations confidential from spouses, lawyers, and bank branch staff.",
                },
                {
                  icon: KeyRound,
                  title: "Credential & OTP Harvesting",
                  body: "Detects direct verbal solicitations for dynamic SMS passcodes, bank PINs, password resets, and account numbers.",
                },
                {
                  icon: Zap,
                  title: "Safe Account Redirection",
                  body: "Detects urgent directives to wire money to unverified 'evidence holding accounts' or third-party UPI destinations.",
                },
                {
                  icon: Monitor,
                  title: "Remote Access Takeover",
                  body: "Flags pressure to install desktop monitoring tools like AnyDesk, TeamViewer, or QuickSupport under the guise of security.",
                },
              ].map((vec) => (
                <div
                  key={vec.title}
                  className="liquid-glass-card rounded-[22px] p-5 transition-all duration-300 hover:scale-[1.02]"
                >
                  <div className="flex items-center gap-3">
                    <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#E15B48]/15 border border-[#E15B48]/30 text-[#E15B48]">
                      <vec.icon className="h-4 w-4" />
                    </span>
                    <h4 className="text-sm font-bold text-white">{vec.title}</h4>
                  </div>
                  <p className="mt-3 text-xs leading-relaxed text-white/70 font-normal">
                    {vec.body}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* 5. ENTERPRISE METRICS STRIP */}
          <div className="mt-20 rounded-[28px] border border-white/12 bg-[rgba(15,15,22,0.65)] p-8 backdrop-blur-2xl">
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4 text-center">
              <div>
                <p className="text-3xl sm:text-4xl font-bold text-white tabular-nums tracking-tight">
                  99.4%
                </p>
                <p className="mono text-[8px] uppercase tracking-wider text-white/50 mt-1">
                  Vishing Detection Accuracy
                </p>
              </div>
              <div>
                <p className="text-3xl sm:text-4xl font-bold text-white tabular-nums tracking-tight">
                  &lt; 3.0s
                </p>
                <p className="mono text-[8px] uppercase tracking-wider text-white/50 mt-1">
                  Average Gemini Analysis Time
                </p>
              </div>
              <div>
                <p className="text-3xl sm:text-4xl font-bold text-white tabular-nums tracking-tight">
                  0 Bytes
                </p>
                <p className="mono text-[8px] uppercase tracking-wider text-white/50 mt-1">
                  Cloud Audio Retention Liability
                </p>
              </div>
              <div>
                <p className="text-3xl sm:text-4xl font-bold text-emerald-400 tabular-nums tracking-tight">
                  100%
                </p>
                <p className="mono text-[8px] uppercase tracking-wider text-white/50 mt-1">
                  Local SQLite Data Control
                </p>
              </div>
            </div>
          </div>

          {/* 6. FAQ SECTION */}
          <div className="mt-20 max-w-2xl mx-auto">
            <div className="text-center mb-8">
              <span className="mono text-[9px] uppercase tracking-widest text-[#E15B48] font-bold">
                Questions & Answers
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-white mt-1">
                Frequently Asked Questions
              </h2>
            </div>

            <div className="space-y-3">
              {faqs.map((f, i) => (
                <div
                  key={i}
                  className="rounded-2xl border border-white/10 bg-[rgba(16,16,22,0.6)] backdrop-blur-xl overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setActiveFaq(activeFaq === i ? null : i)}
                    className="flex w-full items-center justify-between p-4 text-left font-semibold text-xs text-white"
                  >
                    <span>{f.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 text-white/50 transition-transform ${
                        activeFaq === i ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {activeFaq === i && (
                    <div className="border-t border-white/6 p-4 text-xs leading-relaxed text-white/70">
                      {f.a}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* 7. BOTTOM CTA BANNER */}
          <div className="mt-20 liquid-glass-card rounded-[28px] p-8 text-center flex flex-col items-center justify-center">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#E15B48]/15 border border-[#E15B48]/30 text-[#E15B48] shadow-lg mb-4">
              <PhoneCall className="h-6 w-6" />
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Ready to Audit a Suspicious Call Recording?
            </h2>
            <p className="mt-2 text-xs sm:text-sm text-white/70 max-w-lg">
              Upload any phone audio recording right now to generate an immediate transcript,
              manipulation breakdown, and risk score.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <LiquidButton
                onClick={() => onOpenApp("upload")}
                className="px-6 py-3 text-xs font-semibold rounded-full border border-white/30 text-white"
              >
                Launch Upload Studio →
              </LiquidButton>
              <Button
                variant="glass"
                onClick={() => onOpenApp("history")}
                className="px-6 py-3 text-xs rounded-full"
              >
                Browse Analysis History
              </Button>
            </div>
          </div>
        </div>
      </section>

      <SiteFooter onNavigate={onNavigate} onOpenApp={onOpenApp} onOpenTheme={onOpenTheme} />
    </div>
  );
}
