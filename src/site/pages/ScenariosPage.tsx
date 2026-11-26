import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronRight,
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
  Zap,
} from "lucide-react";
import { useState } from "react";
import { LiquidButton } from "../../components/ui/liquid-glass-button";
import { Button } from "../../components/ui";
import { SiteFooter } from "../SiteFooter";

export function ScenariosPage({
  onNavigate,
  onOpenApp,
  onOpenTheme,
  onRunScenario,
}: {
  onNavigate: (page: string) => void;
  onOpenApp: (tab?: string) => void;
  onOpenTheme: () => void;
  onRunScenario: (id: string) => void;
}) {
  const [selectedScenarioIndex, setSelectedScenarioIndex] = useState(0);

  const attackScenarios = [
    {
      id: "fake-police",
      index: "01",
      name: "Fake Police Officer & Arrest Warrant",
      category: "Law Enforcement Impersonation",
      caller: "“Inspector James Hale”",
      risk: 86,
      level: "Critical Risk",
      summary:
        "The caller poses as a senior fraud inspector, alleges a criminal warrant is active against the recipient, orders strict confidentiality, and demands an immediate £4,850 transfer to an unverified evidence holding account.",
      distinction:
        "Authority claims, threat of arrest, and secrecy directives compound with an urgent money transfer demand.",
      indicators: [
        { label: "Authority Impersonation", detail: "Fabricated law enforcement rank used to intimidate." },
        { label: "Artificial Urgency", detail: "Threatens immediate arrest if victim hangs up." },
        { label: "Mandatory Secrecy", detail: "Instructs victim not to inform bank or family." },
        { label: "Safe Account Transfer", detail: "Directs wire payment of £4,850 to unverified destination." },
      ],
      transcript: [
        { speaker: "Caller", text: "This is Inspector James Hale from the fraud investigation unit. Stay on the line and don't speak to anyone else.", flags: ["Authority Claim", "Isolation"] },
        { speaker: "Caller", text: "There is an active warrant linked to your name and accounts. This is extremely urgent — do not hang up.", flags: ["Artificial Urgency", "Legal Threat"] },
        { speaker: "Recipient", text: "Can I call my local police station to verify your identity?", flags: [] },
        { speaker: "Caller", text: "No. This is confidential under federal wire laws. You cannot discuss this investigation with anyone until it closes.", flags: ["Secrecy Enforcement"] },
        { speaker: "Caller", text: "Your funds are compromised. Transfer £4,850 to the evidence holding account I am reading out now.", flags: ["Financial Redirection", "Unverified Payee"] },
      ],
      recommendations: [
        "Do not transfer funds under any circumstances.",
        "Hang up immediately. Police forces NEVER demand wire transfers over the telephone.",
        "Dial 101 or 999 to verify active police business through official non-emergency dispatch.",
      ],
    },
    {
      id: "otp-theft",
      index: "02",
      name: "Bank Security Support OTP Intercept",
      category: "Credential Harvesting",
      caller: "“Metro Bank Fraud Prevention”",
      risk: 92,
      level: "Critical Risk",
      summary:
        "Caller poses as bank fraud support, warns of a fraudulent £1,200 transaction, creates a frantic 30-second countdown, and demands the victim read out an SMS one-time verification passcode.",
      distinction:
        "The voice asks for a verification code while the victim's phone explicitly displays 'Never share this code with anyone.'",
      indicators: [
        { label: "Spoofed Bank Support", detail: "Caller ID spoofing used to mimic official bank customer service." },
        { label: "30-Second Countdown", detail: "Frantic artificial time limit imposed to suppress critical judgment." },
        { label: "2FA Token Harvesting", detail: "Direct verbal solicitation of dynamic authentication code." },
      ],
      transcript: [
        { speaker: "Caller", text: "Bank Security Alert: We detected an unauthorized £1,200 charge on your debit card. We need to block it immediately.", flags: ["Panic Inducement"] },
        { speaker: "Caller", text: "I have triggered a temporary cancellation token to your mobile. Read that six-digit code back to me now within thirty seconds.", flags: ["Urgency", "OTP Harvesting"] },
        { speaker: "Recipient", text: "My SMS says 'Nexora Alert: Never share this OTP with anyone, including bank representatives'...", flags: [] },
        { speaker: "Caller", text: "That is standard boilerplate for all outgoing text messages. I am your assigned fraud agent. Read it now or the funds will be permanently lost.", flags: ["High Pressure", "Contradictory Instruction"] },
      ],
      recommendations: [
        "NEVER disclose dynamic OTPs or UPI PINs to inbound callers.",
        "Legitimate financial institutions NEVER ask customers to read back security passcodes.",
        "Freeze your debit card immediately using your official mobile banking application.",
      ],
    },
    {
      id: "remote-access",
      index: "03",
      name: "IT Support Remote Access Takeover",
      category: "Technical Support Fraud",
      caller: "“Global Tech Support Desk”",
      risk: 88,
      level: "Critical Risk",
      summary:
        "Caller claims the recipient's computer or mobile device has been infected with spyware and directs the victim to install remote desktop software (AnyDesk / TeamViewer) to clean the infection.",
      distinction:
        "Pretext of device repair is leveraged to gain unrestricted control of the victim's banking and personal screen.",
      indicators: [
        { label: "Fake Malware Pretext", detail: "Fabricated claims of active network viruses." },
        { label: "Remote Desktop Tool", detail: "Directs installation of AnyDesk/TeamViewer software." },
        { label: "Screen Takeover", detail: "Attempts to seize device control to execute unauthorized transfers." },
      ],
      transcript: [
        { speaker: "Caller", text: "Hello, this is Microsoft Certified Support. Our telemetry detected malicious foreign IP connections originating from your terminal.", flags: ["Authority Claim", "Fabricated Risk"] },
        { speaker: "Caller", text: "To prevent your banking records from leaking, go to your browser and download QuickSupport immediately.", flags: ["Remote Software Request"] },
        { speaker: "Recipient", text: "I didn't request any support. Is this legitimate?", flags: [] },
        { speaker: "Caller", text: "Your network adapter will be permanently blacklisted within 10 minutes if we do not clean the rootkit now. Give me your 9-digit connection code.", flags: ["Intimidation", "Takeover"] },
      ],
      recommendations: [
        "Never install software or grant remote screen control to unsolicited callers.",
        "Disconnect your device from Wi-Fi immediately if remote access was already granted.",
        "Contact your bank from an uninfected device to monitor unauthorized logins.",
      ],
    },
    {
      id: "utility-shutoff",
      index: "04",
      name: "Immediate Utility Disconnection Scam",
      category: "Service Interruption Coercion",
      caller: "“National Grid Disconnection Unit”",
      risk: 76,
      level: "High Risk",
      summary:
        "Caller threatens that electricity or gas service will be terminated in 30 minutes due to unpaid bills unless payment is made instantly via cryptocurrency, prepaid gift cards, or direct payment link.",
      distinction:
        "Extreme urgency combined with non-standard payment methods (gift cards, wire transfer, cryptocurrency).",
      indicators: [
        { label: "Utility Shutoff Threat", detail: "Imminent disruption of basic utility service threatened." },
        { label: "Immediate Deadline", detail: "30-minute shutoff notice designed to prevent billing verification." },
        { label: "Unconventional Payment", detail: "Demands instant payment via alternative non-reversible payment rails." },
      ],
      transcript: [
        { speaker: "Caller", text: "This is the disconnection dispatch department. Your commercial power supply will be cut off in 30 minutes due to an outstanding balance.", flags: ["Immediate Shutoff", "Urgency"] },
        { speaker: "Recipient", text: "I pay my utility bills by direct debit every month.", flags: [] },
        { speaker: "Caller", text: "The electronic payment failed and a technician is already in your area. You must make an instant settlement now to halt the work order.", flags: ["Pressure", "Payment Coercion"] },
      ],
      recommendations: [
        "Real utility providers send written notice weeks before any service disruption.",
        "Hang up and check your bill online through your verified customer portal.",
        "Never pay utility bills using gift cards, wire transfers, or third-party links.",
      ],
    },
    {
      id: "genuine-emergency",
      index: "05",
      name: "Genuine Family Road Accident Emergency",
      category: "Legitimate Emergency Context",
      caller: "“Sam (Family Member)”",
      risk: 14,
      level: "Safe",
      summary:
        "A family member calls in emotional distress following a car accident on the highway. While urgent and shaken, they ask for a ride to the hospital, refuse money transfers, and request a phone callback.",
      distinction:
        "Urgency is present, but coercion is absent. Zero passwords, credentials, OTPs, or monetary demands. Emergency safeguard suppresses alarms.",
      indicators: [
        { label: "Distress Recognized", detail: "Acoustic markers indicate genuine emotional distress." },
        { label: "Zero Payment Demand", detail: "Caller explicitly refuses money transfers." },
        { label: "Emergency Safeguard", detail: "Suppresses scam alerts to avoid false alarm fatigue." },
      ],
      transcript: [
        { speaker: "Caller", text: "It's Sam. I've been in a collision on the ring road slipway. I'm okay but the car is damaged.", flags: ["Accident Report", "Distress"] },
        { speaker: "Recipient", text: "Are you hurt? Do you need an ambulance?", flags: [] },
        { speaker: "Caller", text: "Paramedics are already checking me over. Can you meet me at the Royal Infirmary? Don't send anything, just call me back.", flags: ["Explicitly Refuses Money", "Known Contact"] },
      ],
      recommendations: [
        "Legitimate emergency context verified: Zero cybersecurity risk detected.",
        "Proceed with family emergency assistance as appropriate.",
      ],
    },
    {
      id: "routine-banking",
      index: "06",
      name: "Routine Telephone Banking Balance Check",
      category: "Safe Baseline Interaction",
      caller: "“Metro Bank Customer Support”",
      risk: 8,
      level: "Safe",
      summary:
        "Customer calls telephone banking to check account balance and recent direct debit clearance. Standard polite support interaction with zero coercion or credential exposure.",
      distinction:
        "Normal baseline conversation. The support representative provides information without soliciting sensitive passcodes or transfers.",
      indicators: [
        { label: "Routine Support", detail: "Standard customer service dialogue." },
        { label: "Zero Credential Demand", detail: "No passwords or OTPs requested." },
        { label: "Safe Baseline", detail: "Calm prosody and standard protocol compliance." },
      ],
      transcript: [
        { speaker: "Caller", text: "Thank you for calling Metro Bank support. My name is Alex, how may I assist you today?", flags: ["Routine Greeting"] },
        { speaker: "Recipient", text: "Hello Alex, I would like to check my checking account balance.", flags: [] },
        { speaker: "Caller", text: "Certainly. Your available balance is £1,420.50, and your utility direct debit cleared this morning.", flags: ["Information Disclosure"] },
        { speaker: "Recipient", text: "Thank you, that is all I needed.", flags: [] },
      ],
      recommendations: [
        "Normal interaction verified. No security action required.",
      ],
    },
  ];

  const current = attackScenarios[selectedScenarioIndex];

  return (
    <div className="flex flex-col min-h-screen">
      <main className="flex-1 pt-24 sm:pt-32 pb-20">
        <div className="shell">
          {/* Breadcrumb */}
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
              Benchmark Threat Library
            </span>
          </div>

          {/* Title Header */}
          <div className="mt-6 max-w-3xl">
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white leading-[1.05]">
              Real-World Vishing &amp; Coercion Scenarios
            </h1>
            <p className="mt-4 text-sm sm:text-base text-white/70 leading-relaxed max-w-2xl">
              Inspect how Nexora's Gemini engine evaluates telephone fraud across six major criminal attack vectors,
              while maintaining precision to protect genuine family emergencies from false alarms.
            </p>
          </div>

          {/* 1. SCENARIO SELECTOR STRIP */}
          <div className="mt-10 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
            {attackScenarios.map((sc, idx) => (
              <button
                key={sc.id}
                type="button"
                onClick={() => setSelectedScenarioIndex(idx)}
                className={`p-3 rounded-2xl border text-left transition-all ${selectedScenarioIndex === idx
                  ? "border-white/40 bg-white/15 text-white shadow-lg"
                  : "border-white/8 bg-white/[0.02] text-white/50 hover:bg-white/[0.06] hover:text-white"
                  }`}
              >
                <div className="flex items-center justify-between mono text-[9px] mb-1">
                  <span className="opacity-60">{sc.index}</span>
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${sc.risk >= 60 ? "bg-[#ff7868]" : "bg-[#a5cbb9]"
                      }`}
                  />
                </div>
                <p className="text-xs font-bold truncate text-white">{sc.name.split(" ")[0]} {sc.name.split(" ")[1]}</p>
                <p className="mono text-[8px] text-white/40 truncate mt-0.5">{sc.category}</p>
              </button>
            ))}
          </div>

          {/* 2. ACTIVE SCENARIO DEEP FORENSIC CARD */}
          <div className="mt-6 liquid-glass-card rounded-[28px] p-6 sm:p-8">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-white/10 pb-6 mb-6">
              <div>
                <div className="flex items-center gap-2">
                  <span className="mono text-[9px] uppercase tracking-wider text-[#E15B48] font-bold">
                    Scenario {current.index} · {current.category}
                  </span>
                </div>
                <h2 className="text-2xl font-bold text-white mt-1">{current.name}</h2>
                <p className="mono text-xs text-white/50 mt-1">Caller Profile: {current.caller}</p>
              </div>

              {/* Risk Badge & Score */}
              <div className="flex items-center gap-4 self-start lg:self-auto">
                <div className="text-right">
                  <span className="mono text-[8px] uppercase tracking-wider text-white/40 block">
                    Calculated Risk Score
                  </span>
                  <span
                    className={`text-2xl font-bold tabular-nums ${current.risk >= 60 ? "text-[#ff7868]" : "text-[#a5cbb9]"
                      }`}
                  >
                    {current.risk}/100
                  </span>
                </div>
                <span
                  className={`rounded-full px-3.5 py-1 text-xs font-bold uppercase tracking-wider border ${current.risk >= 60
                    ? "bg-[#ff7868]/10 text-[#ff9a8f] border-[#ff7868]/30"
                    : "bg-[#a5cbb9]/10 text-[#a5cbb9] border-[#a5cbb9]/30"
                    }`}
                >
                  {current.level}
                </span>
              </div>
            </div>

            {/* Forensic Summary & Distinction */}
            <div className="grid gap-6 lg:grid-cols-12 mb-8">
              <div className="lg:col-span-7 space-y-4">
                <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
                  <span className="mono text-[8px] uppercase text-white/40 block mb-1">
                    Forensic Incident Summary
                  </span>
                  <p className="text-xs sm:text-sm text-white/80 leading-relaxed">
                    {current.summary}
                  </p>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
                  <span className="mono text-[8px] uppercase text-white/40 block mb-1">
                    Key Differentiation &amp; Cognitive Tell
                  </span>
                  <p className="text-xs sm:text-sm text-white/80 leading-relaxed font-serif italic">
                    {current.distinction}
                  </p>
                </div>
              </div>

              {/* Indicators List */}
              <div className="lg:col-span-5 rounded-xl border border-white/10 bg-black/40 p-5 space-y-3">
                <span className="mono text-[8px] uppercase tracking-wider text-white/50 block">
                  Identified Forensic Indicators
                </span>
                <div className="space-y-2">
                  {current.indicators.map((ind, i) => (
                    <div
                      key={i}
                      className="rounded-lg border border-white/8 bg-white/5 p-3 text-xs flex items-start gap-2.5"
                    >
                      <ShieldAlert
                        className={`h-4 w-4 flex-none mt-0.5 ${current.risk >= 60 ? "text-[#ff7868]" : "text-[#a5cbb9]"
                          }`}
                      />
                      <div>
                        <p className="font-bold text-white">{ind.label}</p>
                        <p className="text-[11px] text-white/60 mt-0.5 leading-relaxed">{ind.detail}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Transcript Viewer with Highlighting */}
            <div className="rounded-2xl border border-white/10 bg-black/50 p-5">
              <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-4">
                <span className="mono text-[9px] uppercase tracking-wider text-white/60 font-semibold">
                  Audited Transcript Turns
                </span>
                <span className="mono text-[8px] text-white/40">
                  {current.transcript.length} turns recorded
                </span>
              </div>

              <div className="space-y-2.5 max-h-[280px] overflow-y-auto pr-1">
                {current.transcript.map((line, i) => (
                  <div
                    key={i}
                    className={`rounded-xl border p-3 text-xs ${line.flags && line.flags.length > 0
                      ? "border-[#ff7868]/30 bg-[#ff7868]/5"
                      : "border-white/6 bg-white/[0.02]"
                      }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="mono text-[8px] font-bold uppercase tracking-wider text-white/50">
                        {line.speaker}
                      </span>
                      {line.flags && line.flags.length > 0 && (
                        <div className="flex gap-1">
                          {line.flags.map((f) => (
                            <span
                              key={f}
                              className="mono rounded bg-[#ff7868]/20 border border-[#ff7868]/30 px-1.5 py-0.5 text-[7px] uppercase font-bold text-[#ff9a8f]"
                            >
                              {f}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                    <p className="text-white/90 leading-relaxed font-sans">{line.text}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Action Recommendations */}
            <div className="mt-6 rounded-xl border border-emerald-400/20 bg-emerald-400/5 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="mono text-[8px] uppercase tracking-wider text-emerald-400 font-bold block mb-1">
                  Protective Action Protocol
                </span>
                <p className="text-xs text-white/80">{current.recommendations[0]}</p>
              </div>

              <LiquidButton
                size="sm"
                onClick={() => onOpenApp("upload")}
                className="px-4 py-2 text-xs font-semibold rounded-full border border-white/20 text-white flex-none"
              >
                Audit a Similar Call →
              </LiquidButton>
            </div>
          </div>

          {/* 3. VISHING PSYCHOLOGY EXPLAINER */}
          <div className="mt-20">
            <div className="text-center max-w-xl mx-auto mb-10">
              <span className="mono text-[9px] uppercase tracking-widest text-[#E15B48] font-bold">
                Behavioral Analysis
              </span>
              <h2 className="text-2xl sm:text-4xl font-bold text-white mt-1">
                How Vishing Exploits Human Psychology
              </h2>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  title: "Authority Heuristic",
                  desc: "Victims naturally comply with perceived institutional rank (inspectors, central bankers, government agencies).",
                  icon: Shield,
                },
                {
                  title: "Manufactured Scarcity",
                  desc: "Artificial countdowns short-circuit rational skepticism by forcing immediate survival reactions.",
                  icon: Zap,
                },
                {
                  title: "Social Isolation",
                  desc: "Forbidding consultation with family or banks ensures no third party can break the psychological frame.",
                  icon: Lock,
                },
                {
                  title: "Sunk Cost Escalation",
                  desc: "Scammers start with trivial confirmations (name, address) before escalating to passcodes and wire transfers.",
                  icon: Sparkles,
                },
              ].map((item, i) => (
                <div key={i} className="liquid-glass-card rounded-[22px] p-5">
                  <item.icon className="h-6 w-6 text-[#E15B48] mb-3" />
                  <h3 className="text-sm font-bold text-white">{item.title}</h3>
                  <p className="mt-2 text-xs text-white/70 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* 4. BOTTOM CTA BANNER */}
          <div className="mt-20 liquid-glass-card rounded-[28px] p-8 text-center flex flex-col items-center justify-center">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#E15B48]/15 border border-[#E15B48]/30 text-[#E15B48] shadow-lg mb-4">
              <FileAudio className="h-6 w-6" />
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Suspect a Scam Call You Received?
            </h2>
            <p className="mt-2 text-xs sm:text-sm text-white/70 max-w-lg">
              Upload your audio recording now to receive an immediate Gemini AI forensic report,
              evidence transcript, and safety audit.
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
                onClick={() => onNavigate("technology")}
                className="px-6 py-3 text-xs rounded-full"
              >
                Inspect Technical Pipeline
              </Button>
            </div>
          </div>
        </div>
      </main>

      <SiteFooter onNavigate={onNavigate} onOpenApp={onOpenApp} onOpenTheme={onOpenTheme} />
    </div>
  );
}
