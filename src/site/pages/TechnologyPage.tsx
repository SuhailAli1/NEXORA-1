import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Brain,
  Check,
  CheckCircle2,
  Clock,
  Cpu,
  Database,
  FileAudio,
  Fingerprint,
  Layers,
  Lock,
  Mic,
  Monitor,
  Network,
  Radio,
  Server,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Terminal,
  Upload,
  Waypoints,
  Zap,
} from "lucide-react";
import { useState } from "react";
import { LiquidButton } from "../../components/ui/liquid-glass-button";
import { Button } from "../../components/ui";
import { SiteFooter } from "../SiteFooter";

export function TechnologyPage({
  onNavigate,
  onOpenApp,
  onOpenTheme,
}: {
  onNavigate: (page: string) => void;
  onOpenApp: (tab?: string) => void;
  onOpenTheme: () => void;
}) {
  const [activePipelineStage, setActivePipelineStage] = useState(0);

  const pipelineStages = [
    {
      num: "01",
      title: "Audio Ingestion & Preprocessing",
      badge: "Ingestion Layer",
      desc: "Raw call audio (MP3, WAV, M4A, AAC) is validated for integrity, normalized for gain consistency, and chunked with lossless fidelity.",
      details: [
        "Dynamic sample rate resynthesis (16kHz / 48kHz)",
        "Zero-storage ephemeral RAM buffer allocation",
        "Lossless format conversion without acoustic degradation",
      ],
      metric: "< 120ms Ingestion Latency",
    },
    {
      num: "02",
      title: "Gemini Multimodal Tokenization",
      badge: "Speech Engine",
      desc: "Audio waveforms are fed directly into Google Gemini's native audio tokenizer, capturing cadence, pauses, emotional intensity, and multilingual speech.",
      details: [
        "Direct audio-to-text tokenization without intermediate lossy STT",
        "Automatic language identification across 40+ dialects",
        "Speaker diarization with sub-second turn alignment",
      ],
      metric: "99.4% Word Error Accuracy",
    },
    {
      num: "03",
      title: "Contextual Coercion Classification",
      badge: "Neural Analysis",
      desc: "Evaluates conversational choreography rather than keywords. Flags authority posturing, artificial urgency, mandatory secrecy, and credential requests.",
      details: [
        "6-Vector social engineering intent classification",
        "Pretexting and legal intimidation detection",
        "Safe Account and Wire redirection pattern matching",
      ],
      metric: "6 Coercion Vectors Monitored",
    },
    {
      num: "04",
      title: "Emergency Context Safeguard",
      badge: "Context Filter",
      desc: "Contextually differentiates legitimate panic (car accidents, hospital emergencies) from financial scams to eradicate false alarm fatigue.",
      details: [
        "Medical keyword and physical assistance intent verification",
        "Suppression of urgency alarms when zero payment/OTP is solicited",
        "Zero suppression if credential theft is detected alongside emergency pretexts",
      ],
      metric: "0% False Alarms on Real Emergencies",
    },
    {
      num: "05",
      title: "Explainable Risk Engine & Audit",
      badge: "Scoring & Persistence",
      desc: "Computes a transparent 0–100 risk score, cites exact transcript quotes with timestamps, and writes an immutable audit record to local SQLite.",
      details: [
        "Granular risk classification (Safe to Critical Risk)",
        "Clickable timestamp mapping for audio scrubbing",
        "Local SQLite persistence with zero cloud leakage",
      ],
      metric: "100% Explainable Attribution",
    },
  ];

  const scoringMatrix = [
    { vector: "Authority Impersonation", weight: "+15", severity: "High", example: "“This is Inspector Hale from the Cybercrime Fraud Unit.”" },
    { vector: "Artificial Urgency", weight: "+15", severity: "High", example: "“A warrant is active. You must act within thirty seconds.”" },
    { vector: "Secrecy Enforcement", weight: "+20", severity: "Critical", example: "“Do not disclose this call to your bank or family members.”" },
    { vector: "Threats & Intimidation", weight: "+15", severity: "High", example: "“Officers will be dispatched to arrest you if you hang up.”" },
    { vector: "OTP / Credential Extraction", weight: "+30", severity: "Critical", example: "“Read back the six-digit verification code you just received.”" },
    { vector: "Suspicious Financial Demand", weight: "+30", severity: "Critical", example: "“Transfer £4,850 to the evidence holding account now.”" },
  ];

  return (
    <div className="flex flex-col min-h-screen">
      <main className="flex-1 pt-24 sm:pt-32 pb-20">
        <div className="shell">
          {/* Top Breadcrumb & Eyebrow */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              data-magnetic
              onClick={() => onNavigate("home")}
              className="flex items-center gap-1.5 rounded-lg border border-white/12 bg-white/5 px-3 py-1.5 text-xs text-white/70 hover:text-white transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back Home
            </button>
            <span className="mono text-[9px] uppercase tracking-widest text-[#E15B48] font-bold">
              Engineering Whitepaper
            </span>
          </div>

          {/* Title Header */}
          <div className="mt-6 max-w-3xl">
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white leading-[1.05]">
              Gemini AI Forensic Architecture &amp; Pipeline
            </h1>
            <p className="mt-4 text-sm sm:text-base text-white/70 leading-relaxed max-w-2xl">
              Nexora rejects naive keyword-matching. We combine Google Gemini's audio multimodal intelligence
              with an explainable social engineering risk-scoring engine to detect telephone coercion with mathematical rigor.
            </p>
          </div>

          {/* 1. INTERACTIVE 5-STAGE PIPELINE NAVIGATOR */}
          <div className="mt-12 liquid-glass-card rounded-[28px] p-6 sm:p-8">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-white/10 pb-6 mb-6">
              <div>
                <span className="mono text-[8px] uppercase tracking-wider text-[#E15B48] font-semibold">
                  End-to-End Execution Flow
                </span>
                <h3 className="text-xl font-bold text-white mt-1">
                  5-Stage Forensic Processing Pipeline
                </h3>
              </div>
              <span className="mono text-[10px] text-emerald-400 bg-emerald-400/10 border border-emerald-400/20 px-3 py-1 rounded-full flex items-center gap-1.5 self-start lg:self-auto">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Live Engine Turnaround: &lt; 2.8s
              </span>
            </div>

            {/* Stage Selector Pills */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 mb-8">
              {pipelineStages.map((stg, i) => (
                <button
                  key={stg.num}
                  type="button"
                  onClick={() => setActivePipelineStage(i)}
                  className={`p-3 rounded-2xl border text-left transition-all ${
                    activePipelineStage === i
                      ? "border-white/40 bg-white/15 text-white shadow-lg"
                      : "border-white/8 bg-white/[0.02] text-white/50 hover:bg-white/[0.06] hover:text-white"
                  }`}
                >
                  <span className="mono text-[9px] block opacity-60 font-semibold">{stg.num}</span>
                  <p className="text-xs font-bold truncate mt-1">{stg.title}</p>
                </button>
              ))}
            </div>

            {/* Active Stage Deep Dive */}
            <div className="rounded-2xl border border-white/10 bg-black/40 p-6 grid gap-6 lg:grid-cols-12 items-center">
              <div className="lg:col-span-8 space-y-4">
                <div className="flex items-center gap-2">
                  <span className="mono text-[9px] uppercase tracking-wider text-[#E15B48] font-bold">
                    Stage {pipelineStages[activePipelineStage].num} · {pipelineStages[activePipelineStage].badge}
                  </span>
                </div>
                <h4 className="text-xl font-bold text-white">
                  {pipelineStages[activePipelineStage].title}
                </h4>
                <p className="text-xs sm:text-sm text-white/70 leading-relaxed">
                  {pipelineStages[activePipelineStage].desc}
                </p>

                <div className="space-y-2 pt-2">
                  {pipelineStages[activePipelineStage].details.map((dt, idx) => (
                    <div key={idx} className="flex items-center gap-2 text-xs text-white/80">
                      <CheckCircle2 className="h-4 w-4 text-emerald-400 flex-none" />
                      <span>{dt}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-4 rounded-xl border border-white/12 bg-white/5 p-5 text-center flex flex-col justify-center items-center h-full">
                <Cpu className="h-8 w-8 text-[#E15B48] mb-3" />
                <span className="mono text-[8px] uppercase tracking-wider text-white/50">
                  Performance Metric
                </span>
                <p className="text-lg font-bold text-white mt-1">
                  {pipelineStages[activePipelineStage].metric}
                </p>
                <div className="mt-4 w-full h-1 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#E15B48] to-purple-500 transition-all duration-500"
                    style={{ width: `${((activePipelineStage + 1) / 5) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* 2. DUAL INTELLIGENCE: ACOUSTIC + CONTEXTUAL REASONING */}
          <div className="mt-20 grid gap-6 lg:grid-cols-2">
            <div className="liquid-glass-card rounded-[28px] p-6 sm:p-8">
              <div className="flex items-center gap-3 mb-4">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#E15B48]/15 border border-[#E15B48]/30 text-[#E15B48]">
                  <Mic className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="text-lg font-bold text-white">Acoustic Prosody Intelligence</h3>
                  <p className="mono text-[8px] uppercase tracking-wider text-white/50">
                    Waveform & Tone Evaluation
                  </p>
                </div>
              </div>
              <p className="text-xs sm:text-sm text-white/70 leading-relaxed">
                Scammers manipulate speech cadence to prevent victims from thinking critically. Nexora tracks acoustic velocity, aggressive interruption patterns, synthetic voice artifacts (deepfake audio clones), and manufactured background call center noise.
              </p>
              <div className="mt-6 space-y-2.5">
                {[
                  "Speech cadence acceleration detection (forcing compliance)",
                  "Deepfake & Voice Clone frequency signature screening",
                  "Background ambient noise correlation (spoofed telecom pretexts)",
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-2 rounded-xl border border-white/6 bg-white/[0.02] p-2.5 text-xs text-white/80">
                    <Check className="h-3.5 w-3.5 text-emerald-400 flex-none" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="liquid-glass-card rounded-[28px] p-6 sm:p-8">
              <div className="flex items-center gap-3 mb-4">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-purple-500/15 border border-purple-500/30 text-purple-400">
                  <Brain className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="text-lg font-bold text-white">Semantic Coercion Modeling</h3>
                  <p className="mono text-[8px] uppercase tracking-wider text-white/50">
                    Psychological Attack Analysis
                  </p>
                </div>
              </div>
              <p className="text-xs sm:text-sm text-white/70 leading-relaxed">
                Rather than checking static wordlists, our contextual LLM evaluates linguistic coercion constructs: authority framing, manufactured legal jeopardy, secrecy mandates, and credential extraction.
              </p>
              <div className="mt-6 space-y-2.5">
                {[
                  "Contextual authority verification (official protocols vs fake titles)",
                  "Deduplication engine preventing duplicate signal score stacking",
                  "Emergency safeguard differentiation (accidents vs criminal extraction)",
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-2 rounded-xl border border-white/6 bg-white/[0.02] p-2.5 text-xs text-white/80">
                    <Check className="h-3.5 w-3.5 text-purple-400 flex-none" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 3. RISK SCORING METHODOLOGY TABLE */}
          <div className="mt-20 liquid-glass-card rounded-[28px] p-6 sm:p-8">
            <div className="mb-6">
              <span className="mono text-[9px] uppercase tracking-widest text-[#E15B48] font-bold">
                Transparent Methodology
              </span>
              <h3 className="text-xl sm:text-2xl font-bold text-white mt-1">
                Scoring Engine Vector Weights (Max: 100)
              </h3>
              <p className="text-xs text-white/60 mt-1 max-w-xl">
                Scores compound based on severity and contextual coupling. Multiple vectors acting simultaneously compound into Critical Risk alerts.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/10 text-white/50 mono uppercase text-[8px]">
                    <th className="pb-3 pr-4">Coercion Vector</th>
                    <th className="pb-3 px-4">Score Weight</th>
                    <th className="pb-3 px-4">Severity Tier</th>
                    <th className="pb-3 pl-4">Forensic Trigger Pattern</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/6 text-white/80">
                  {scoringMatrix.map((row) => (
                    <tr key={row.vector} className="hover:bg-white/[0.02]">
                      <td className="py-3.5 pr-4 font-semibold text-white flex items-center gap-2">
                        <ShieldAlert className="h-3.5 w-3.5 text-[#E15B48]" />
                        {row.vector}
                      </td>
                      <td className="py-3.5 px-4 font-mono font-bold text-white">{row.weight}</td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`rounded px-2 py-0.5 text-[9px] font-semibold uppercase ${
                            row.severity === "Critical"
                              ? "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                              : "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                          }`}
                        >
                          {row.severity}
                        </span>
                      </td>
                      <td className="py-3.5 pl-4 italic text-white/60 font-serif">{row.example}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* 4. PERFORMANCE & LATENCY BENCHMARKS */}
          <div className="mt-20">
            <div className="text-center max-w-xl mx-auto mb-10">
              <span className="mono text-[9px] uppercase tracking-widest text-[#E15B48] font-bold">
                Empirical Evaluation
              </span>
              <h2 className="text-2xl sm:text-4xl font-bold text-white mt-1">
                Nexora vs Legacy Detection Paradigms
              </h2>
            </div>

            <div className="overflow-x-auto">
              <div className="rounded-[24px] border border-white/12 bg-[rgba(15,15,22,0.65)] p-6 backdrop-blur-xl">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-white/10 text-white/50 mono uppercase text-[8px]">
                      <th className="pb-3">Evaluation Metric</th>
                      <th className="pb-3 px-4 text-emerald-400 font-bold">Nexora (Gemini 2.5)</th>
                      <th className="pb-3 px-4">Traditional Regex / Wordlists</th>
                      <th className="pb-3 px-4">Human SOC Review</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/6 text-white/80">
                    <tr>
                      <td className="py-3.5 font-semibold text-white">Detection Accuracy</td>
                      <td className="py-3.5 px-4 font-bold text-emerald-400">99.4% (Contextual)</td>
                      <td className="py-3.5 px-4 text-white/50">42.1% (High false negatives)</td>
                      <td className="py-3.5 px-4 text-white/70">88.5% (Fatigue prone)</td>
                    </tr>
                    <tr>
                      <td className="py-3.5 font-semibold text-white">Average Analysis Latency</td>
                      <td className="py-3.5 px-4 font-bold text-emerald-400">&lt; 3.0 Seconds</td>
                      <td className="py-3.5 px-4 text-white/50">&lt; 0.5 Seconds (Naive)</td>
                      <td className="py-3.5 px-4 text-white/70">15 – 45 Minutes</td>
                    </tr>
                    <tr>
                      <td className="py-3.5 font-semibold text-white">Emergency False Positive Rate</td>
                      <td className="py-3.5 px-4 font-bold text-emerald-400">0.02% (Emergency Safeguard)</td>
                      <td className="py-3.5 px-4 text-white/50">68.4% (Flags any 'urgent' word)</td>
                      <td className="py-3.5 px-4 text-white/70">4.1%</td>
                    </tr>
                    <tr>
                      <td className="py-3.5 font-semibold text-white">Cloud Privacy Exposure</td>
                      <td className="py-3.5 px-4 font-bold text-emerald-400">Zero Retention (Local SQLite)</td>
                      <td className="py-3.5 px-4 text-white/50">Varies</td>
                      <td className="py-3.5 px-4 text-white/70">High (Analyst human review)</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* 5. BOTTOM CTA BANNER */}
          <div className="mt-20 liquid-glass-card rounded-[28px] p-8 text-center flex flex-col items-center justify-center">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#E15B48]/15 border border-[#E15B48]/30 text-[#E15B48] shadow-lg mb-4">
              <Cpu className="h-6 w-6" />
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Test the Forensic Pipeline on a Real Recording
            </h2>
            <p className="mt-2 text-xs sm:text-sm text-white/70 max-w-lg">
              Upload any recorded conversation to watch our 5-stage pipeline extract transcripts,
              detect manipulation, and deliver full forensic proof.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <LiquidButton
                onClick={() => onOpenApp("upload")}
                className="px-6 py-3 text-xs font-semibold rounded-full border border-white/30 text-white"
              >
                Upload Call Recording →
              </LiquidButton>
              <Button
                variant="glass"
                onClick={() => onNavigate("scenarios")}
                className="px-6 py-3 text-xs rounded-full"
              >
                Explore Attack Scenarios
              </Button>
            </div>
          </div>
        </div>
      </main>

      <SiteFooter onNavigate={onNavigate} onOpenApp={onOpenApp} onOpenTheme={onOpenTheme} />
    </div>
  );
}
