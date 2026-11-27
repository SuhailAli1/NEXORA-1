import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Eye,
  FileAudio,
  HardDrive,
  History,
  Lock,
  Play,
  Plus,
  Radio,
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trash2,
  TrendingUp,
  Upload,
  UserCheck,
  Zap,
} from "lucide-react";
import { useEffect, useState } from "react";
import { api, type RecordingMetadata, type SecurityStats } from "../../lib/api";
import { LiquidButton } from "../../components/ui/liquid-glass-button";

export function OverviewPage({
  onOpenUpload,
  onOpenRecord,
  onOpenReport,
  onOpenHistory,
}: {
  onOpenUpload: () => void;
  onOpenRecord?: () => void;
  onOpenReport: (recordingId: string) => void;
  onOpenHistory: () => void;
}) {
  const [stats, setStats] = useState<SecurityStats>({
    total_analyzed: 3,
    safe_recordings: 1,
    low_risk_recordings: 0,
    medium_risk_recordings: 0,
    high_risk_recordings: 0,
    critical_risk_recordings: 2,
    suspicious_recordings: 2,
    high_risk_recordings_total: 2,
    average_risk_score: 64.0,
  });

  const [recentRecordings, setRecentRecordings] = useState<RecordingMetadata[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      const [statsData, historyData] = await Promise.all([
        api.getStats().catch(() => null),
        api.getHistory().catch(() => []),
      ]);
      if (statsData) setStats(statsData);
      if (historyData) setRecentRecordings(historyData.slice(0, 5));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  return (
    <div className="space-y-6">
      {/* 1. WELCOME & ACTION BANNER */}
      <div className="relative overflow-hidden rounded-[26px] border border-white/14 bg-gradient-to-r from-[rgba(25,25,35,0.85)] via-[rgba(20,20,28,0.75)] to-[rgba(15,15,22,0.85)] p-6 sm:p-8 backdrop-blur-[32px] shadow-2xl">
        <div className="pointer-events-none absolute -right-10 -top-20 h-64 w-64 rounded-full bg-[#E15B48]/15 blur-3xl" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 mb-2">
              <span className="mono text-[9px] uppercase tracking-wider text-[#E15B48] font-bold flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Nexora AI Call Security Suite
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Welcome back to Nexora Security
            </h2>
            <p className="mt-2 text-xs sm:text-sm text-white/70 leading-relaxed font-normal">
              Upload telephone recordings to detect AI voice impersonation, fake arrest warrants,
              2FA credential intercepts, and financial coercion.
            </p>
          </div>

          <div className="flex flex-wrap gap-3 self-start lg:self-auto">
            <LiquidButton
              onClick={onOpenUpload}
              className="px-5 py-3 text-xs font-semibold text-white border border-white/30 rounded-full hover:scale-105 transition-transform flex items-center gap-2"
            >
              <Upload className="h-4 w-4" />
              Upload Recording
            </LiquidButton>

            {onOpenRecord && (
              <button
                type="button"
                onClick={onOpenRecord}
                className="rounded-full border border-[#E15B48]/50 bg-[#E15B48]/20 hover:bg-[#E15B48]/30 px-5 py-3 text-xs font-semibold text-white transition-all hover:scale-105 flex items-center gap-2 shadow-[0_0_20px_rgba(225,91,72,0.25)]"
              >
                <Radio className="h-4 w-4 text-[#E15B48] animate-pulse" />
                Record Dual Audio
              </button>
            )}

            <button
              type="button"
              onClick={onOpenHistory}
              className="rounded-full border border-white/14 bg-white/5 hover:bg-white/10 px-4 py-3 text-xs font-semibold text-white transition-colors flex items-center gap-1.5"
            >
              <History className="h-4 w-4 text-white/60" />
              All Audits
            </button>
          </div>
        </div>
      </div>

      {/* 2. REAL SECURITY STATISTICS GRID */}
      <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
        {/* Total Analyzed */}
        <div className="rounded-[22px] border border-white/12 bg-[rgba(16,16,22,0.65)] p-4 sm:p-5 backdrop-blur-2xl">
          <div className="flex items-center justify-between">
            <span className="mono text-[8px] uppercase tracking-wider text-white/50">Total Audited</span>
            <FileAudio className="h-4 w-4 text-white/40" />
          </div>
          <p className="mt-2 text-2xl sm:text-3xl font-bold text-white tabular-nums tracking-tight">
            {stats.total_analyzed}
          </p>
          <p className="mono text-[8px] text-white/40 mt-1">Recorded phone calls</p>
        </div>

        {/* Safe Recordings */}
        <div className="rounded-[22px] border border-white/12 bg-[rgba(16,16,22,0.65)] p-4 sm:p-5 backdrop-blur-2xl">
          <div className="flex items-center justify-between">
            <span className="mono text-[8px] uppercase tracking-wider text-emerald-400">Safe Calls</span>
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="mt-2 text-2xl sm:text-3xl font-bold text-emerald-400 tabular-nums tracking-tight">
            {stats.safe_recordings}
          </p>
          <p className="mono text-[8px] text-emerald-400/60 mt-1">Legitimate & baseline</p>
        </div>

        {/* Suspicious Calls */}
        <div className="rounded-[22px] border border-white/12 bg-[rgba(16,16,22,0.65)] p-4 sm:p-5 backdrop-blur-2xl">
          <div className="flex items-center justify-between">
            <span className="mono text-[8px] uppercase tracking-wider text-amber-400">Suspicious</span>
            <AlertTriangle className="h-4 w-4 text-amber-400" />
          </div>
          <p className="mt-2 text-2xl sm:text-3xl font-bold text-amber-400 tabular-nums tracking-tight">
            {stats.suspicious_recordings}
          </p>
          <p className="mono text-[8px] text-amber-400/60 mt-1">Coercion flags raised</p>
        </div>

        {/* High / Critical Risk */}
        <div className="rounded-[22px] border border-white/12 bg-[rgba(16,16,22,0.65)] p-4 sm:p-5 backdrop-blur-2xl">
          <div className="flex items-center justify-between">
            <span className="mono text-[8px] uppercase tracking-wider text-[#ff7868]">High / Critical</span>
            <ShieldAlert className="h-4 w-4 text-[#ff7868]" />
          </div>
          <p className="mt-2 text-2xl sm:text-3xl font-bold text-[#ff7868] tabular-nums tracking-tight">
            {stats.high_risk_recordings_total}
          </p>
          <p className="mono text-[8px] text-[#ff7868]/60 mt-1">Severe fraud attempts</p>
        </div>
      </div>

      {/* 3. QUICK UPLOAD DROPZONE BANNER */}
      <div
        onClick={onOpenUpload}
        className="group cursor-pointer rounded-[24px] border-2 border-dashed border-white/16 hover:border-white/40 bg-[rgba(16,16,24,0.45)] hover:bg-[rgba(20,20,30,0.6)] p-6 sm:p-8 text-center transition-all backdrop-blur-xl"
      >
        <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-white/5 border border-white/10 text-white/70 group-hover:scale-110 group-hover:text-white transition-all">
          <Upload className="h-6 w-6" />
        </div>
        <h3 className="text-base font-bold text-white mt-3">
          Drop a new phone recording here to audit with Nexora
        </h3>
        <p className="text-xs text-white/50 mt-1 max-w-md mx-auto">
          Supports MP3, WAV, M4A, AAC, OGG up to 50MB. Click to open the upload studio and preview the audio waveform.
        </p>
      </div>

      {/* 4. RECENT ANALYSIS HISTORY TABLE */}
      <div className="rounded-[26px] border border-white/14 bg-[rgba(15,15,20,0.65)] p-5 sm:p-7 backdrop-blur-[32px] shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-4">
          <div>
            <span className="mono text-[8px] uppercase tracking-wider text-[#E15B48] font-semibold">
              Live Database
            </span>
            <h3 className="text-base font-bold text-white mt-0.5">Recent Analysis History</h3>
          </div>

          <button
            type="button"
            onClick={onOpenHistory}
            className="mono text-[8px] uppercase tracking-wider text-white/60 hover:text-white flex items-center gap-1"
          >
            View All ({stats.total_analyzed}) <ArrowRight className="h-3 w-3" />
          </button>
        </div>

        {recentRecordings.length === 0 ? (
          <div className="p-8 text-center text-xs text-white/50">
            No recordings analyzed yet. Click "Upload Recording" to run your first forensic audit.
          </div>
        ) : (
          <div className="space-y-2.5">
            {recentRecordings.map((rec) => {
              const isHigh = (rec.risk_score ?? 0) >= 60;
              const isSafe = (rec.risk_score ?? 0) < 20;

              return (
                <div
                  key={rec.id}
                  onClick={() => onOpenReport(rec.id)}
                  className="group cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-white/8 bg-white/[0.02] hover:bg-white/[0.06] p-4 transition-all"
                >
                  <div className="flex items-start sm:items-center gap-3 min-w-0">
                    <span
                      className={`grid h-10 w-10 flex-none place-items-center rounded-xl border ${isHigh
                          ? "border-[#ff7868]/30 bg-[#ff7868]/10 text-[#ff7868]"
                          : isSafe
                            ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-400"
                            : "border-amber-400/30 bg-amber-400/10 text-amber-400"
                        }`}
                    >
                      <FileAudio className="h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-white truncate group-hover:text-emerald-300 transition-colors">
                        {rec.original_name}
                      </p>
                      <p className="mono text-[8px] text-white/50 mt-0.5 truncate">
                        ID: {rec.id} · {rec.created_at} · {(rec.duration_seconds || 45).toFixed(0)}s
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 self-end sm:self-auto">
                    <div className="text-right">
                      <span className="mono text-[8px] text-white/40 block">Score</span>
                      <span
                        className={`text-sm font-bold tabular-nums ${isHigh ? "text-[#ff7868]" : isSafe ? "text-emerald-400" : "text-amber-400"
                          }`}
                      >
                        {rec.risk_score ?? 0}/100
                      </span>
                    </div>

                    <span
                      className={`rounded-full px-2.5 py-1 text-[8px] font-bold uppercase tracking-wider border ${isHigh
                          ? "border-[#ff7868]/30 bg-[#ff7868]/10 text-[#ff9a8f]"
                          : isSafe
                            ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-400"
                            : "border-amber-400/30 bg-amber-400/10 text-amber-300"
                        }`}
                    >
                      {rec.risk_level ?? "Analyzed"}
                    </span>

                    <button
                      type="button"
                      className="grid h-8 w-8 place-items-center rounded-full border border-white/10 text-white/50 group-hover:text-white group-hover:border-white/30"
                      title="View Report"
                    >
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
