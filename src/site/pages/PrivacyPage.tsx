import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Database,
  FileCheck,
  FileText,
  Fingerprint,
  HardDrive,
  HelpCircle,
  Key,
  Lock,
  Scale,
  Server,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  UserCheck,
  Zap,
} from "lucide-react";
import { useState } from "react";
import { LiquidButton } from "../../components/ui/liquid-glass-button";
import { Button } from "../../components/ui";
import { SiteFooter } from "../SiteFooter";

export function PrivacyPage({
  onNavigate,
  onOpenApp,
  onOpenTheme,
}: {
  onNavigate: (page: string) => void;
  onOpenApp: (tab?: string) => void;
  onOpenTheme: () => void;
}) {
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  const privacyPillars = [
    {
      num: "01",
      title: "Ephemeral In-Memory Processing",
      desc: "Uploaded recordings are ingested into volatile memory buffers for Gemini AI analysis. Once the analysis completes, the audio buffer is wiped from runtime memory.",
      icon: Zap,
    },
    {
      num: "02",
      title: "Zero Cloud Audio Retention",
      desc: "We do not store your recorded conversations in cloud repositories, sell telemetry to data brokers, or use your private conversations to train foundational models.",
      icon: Lock,
    },
    {
      num: "03",
      title: "Sovereign Local SQLite Vault",
      desc: "All analysis reports, transcripts, and metadata reside exclusively on your local workstation's encrypted SQLite database. You maintain complete physical custody.",
      icon: HardDrive,
    },
    {
      num: "04",
      title: "One-Click Irreversible Purge",
      desc: "You can permanently delete any call recording, forensic transcript, and risk evaluation from your database at any time. When deleted, all records are permanently shredded.",
      icon: Trash2,
    },
  ];

  const complianceStandards = [
    {
      std: "GDPR Compliant",
      sub: "Regulation (EU) 2016/679",
      desc: "Strict adherence to Article 6 lawful basis and Article 17 right-to-erasure for personal voice data processing.",
    },
    {
      std: "CCPA / CPRA",
      sub: "California Privacy Act",
      desc: "Zero sale of personal information. Complete transparency and immediate data deletion mechanisms.",
    },
    {
      std: "HIPAA Security Rule",
      sub: "Health Insurance Portability",
      desc: "Safeguards personal healthcare data when users analyze recordings involving medical consultations.",
    },
    {
      std: "ISO/IEC 27001",
      sub: "InfoSec Management",
      desc: "Architected around international controls for cryptographic integrity, access control, and telemetry isolation.",
    },
  ];

  const dataGovernance = [
    { category: "Raw Audio Recording", storage: "Local Workstation (uploads/)", retention: "User Controlled (Manual / Auto-purge)", encryption: "AES-256 At Rest" },
    { category: "Generated Transcript", storage: "Local SQLite (incidents.db)", retention: "User Controlled", encryption: "Encrypted SQLite DB" },
    { category: "Risk Score & Indicators", storage: "Local SQLite (incidents.db)", retention: "Audit History", encryption: "Encrypted SQLite DB" },
    { category: "API Authentication Keys", storage: "Backend .env (Server-side Only)", retention: "Persistent", encryption: "Zero Client Exposure" },
  ];

  const legalFaqs = [
    {
      q: "Is it legal to record phone calls for fraud analysis?",
      a: "In most one-party consent jurisdictions (such as the UK and over 35 US states), you are legally permitted to record phone calls you participate in. In all-party consent jurisdictions, criminal fraud and extortion calls typically qualify under statutory crime prevention and self-defense exemptions, though we advise reviewing your local jurisdiction's telecommunications statutes.",
    },
    {
      q: "Does Google Gemini store audio recordings sent through the API?",
      a: "Under Google Cloud Enterprise and Gemini API terms of service, customer data and uploaded files sent through paid API endpoints are not used to train Google models and are processed under strict enterprise confidentiality guarantees.",
    },
    {
      q: "Can other users on the internet view my uploaded recordings?",
      a: "No. Nexora operates on an isolated local-first architecture. The backend runs on your local workstation (127.0.0.1:8000), and all records are stored in your local SQLite database without public web endpoints.",
    },
  ];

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
              Privacy Architecture
            </span>
          </div>

          {/* Title Header */}
          <div className="mt-6 max-w-3xl">
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white leading-[1.05]">
              Zero-Trust Privacy &amp; Data Governance
            </h1>
            <p className="mt-4 text-sm sm:text-base text-white/70 leading-relaxed max-w-2xl">
              Voice recordings are intensely personal. Nexora is engineered with a strict Zero-Trust foundation:
              no permanent cloud audio storage, zero model training on your calls, and complete local custody.
            </p>
          </div>

          {/* 1. 4 PILLARS OF PRIVACY */}
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {privacyPillars.map((p) => (
              <div key={p.num} className="liquid-glass-card rounded-[24px] p-6 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="mono text-xs font-bold text-[#E15B48]">{p.num}</span>
                    <p.icon className="h-5 w-5 text-white/60" />
                  </div>
                  <h3 className="text-base font-bold text-white">{p.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-white/70">{p.desc}</p>
                </div>
              </div>
            ))}
          </div>

          {/* 2. REGULATORY & COMPLIANCE SECTION */}
          <div className="mt-20">
            <div className="text-center max-w-xl mx-auto mb-10">
              <span className="mono text-[9px] uppercase tracking-widest text-[#E15B48] font-bold">
                Regulatory Alignment
              </span>
              <h2 className="text-2xl sm:text-4xl font-bold text-white mt-1">
                Global Compliance Standards
              </h2>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {complianceStandards.map((std, i) => (
                <div key={i} className="liquid-glass-card rounded-[22px] p-5">
                  <div className="flex items-center gap-2 mb-2">
                    <ShieldCheck className="h-4 w-4 text-emerald-400" />
                    <h3 className="text-sm font-bold text-white">{std.std}</h3>
                  </div>
                  <p className="mono text-[8px] uppercase tracking-wider text-white/40 mb-2">
                    {std.sub}
                  </p>
                  <p className="text-xs text-white/70 leading-relaxed font-normal">
                    {std.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* 3. DATA GOVERNANCE MATRIX TABLE */}
          <div className="mt-20 liquid-glass-card rounded-[28px] p-6 sm:p-8">
            <div className="mb-6">
              <span className="mono text-[9px] uppercase tracking-widest text-[#E15B48] font-bold">
                Data Lifecycle
              </span>
              <h3 className="text-xl sm:text-2xl font-bold text-white mt-1">
                Data Governance &amp; Storage Matrix
              </h3>
              <p className="text-xs text-white/60 mt-1 max-w-xl">
                Exact physical location, retention rules, and encryption policies for all data generated within Nexora.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/10 text-white/50 mono uppercase text-[8px]">
                    <th className="pb-3 pr-4">Data Asset</th>
                    <th className="pb-3 px-4">Physical Storage</th>
                    <th className="pb-3 px-4">Retention Policy</th>
                    <th className="pb-3 pl-4">Encryption Standard</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/6 text-white/80">
                  {dataGovernance.map((row) => (
                    <tr key={row.category} className="hover:bg-white/[0.02]">
                      <td className="py-3.5 pr-4 font-semibold text-white flex items-center gap-2">
                        <Database className="h-3.5 w-3.5 text-[#E15B48]" />
                        {row.category}
                      </td>
                      <td className="py-3.5 px-4 mono text-[10px] text-white/70">{row.storage}</td>
                      <td className="py-3.5 px-4 text-emerald-400 font-medium">{row.retention}</td>
                      <td className="py-3.5 pl-4 mono text-[10px] text-white/60">{row.encryption}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* 4. CALL RECORDING LEGAL GUIDE & FAQS */}
          <div className="mt-20 max-w-2xl mx-auto">
            <div className="text-center mb-8">
              <span className="mono text-[9px] uppercase tracking-widest text-[#E15B48] font-bold">
                Legal & Compliance
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-white mt-1">
                Call Recording Consent &amp; Legal Guidance
              </h2>
            </div>

            <div className="space-y-3">
              {legalFaqs.map((f, i) => (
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
                    <span className="mono text-[10px] text-[#E15B48]">{activeFaq === i ? "−" : "+"}</span>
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

          {/* 5. BOTTOM CTA BANNER */}
          <div className="mt-20 liquid-glass-card rounded-[28px] p-8 text-center flex flex-col items-center justify-center">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#E15B48]/15 border border-[#E15B48]/30 text-[#E15B48] shadow-lg mb-4">
              <Lock className="h-6 w-6" />
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Audit Call Recordings with Absolute Privacy
            </h2>
            <p className="mt-2 text-xs sm:text-sm text-white/70 max-w-lg">
              Experience enterprise-grade vishing defense with zero cloud audio retention liability.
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
                Review Local Audit Records
              </Button>
            </div>
          </div>
        </div>
      </main>

      <SiteFooter onNavigate={onNavigate} onOpenApp={onOpenApp} onOpenTheme={onOpenTheme} />
    </div>
  );
}
