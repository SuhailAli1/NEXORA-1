import {
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Clock,
  Download,
  FileAudio,
  FileText,
  KeyRound,
  Lock,
  Pause,
  Play,
  RotateCcw,
  Search,
  Share2,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trash2,
  Volume2,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { api, type RecordingReportResponse, type TranscriptTurn } from "../../lib/api";
import { LiquidButton } from "../../components/ui/liquid-glass-button";

export function ReportPage({
  recordingId,
  onBack,
  onDelete,
}: {
  recordingId: string;
  onBack: () => void;
  onDelete: (id: string) => void;
}) {
  const [data, setData] = useState<RecordingReportResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);

  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    let mounted = true;
    api
      .getRecordingReport(recordingId)
      .then((res) => {
        if (mounted) {
          setData(res);
          setLoading(false);
        }
      })
      .catch((err) => {
        console.error("Failed to load report", err);
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [recordingId]);

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
    }
  };

  const seekToTimestamp = (ts: string) => {
    if (!audioRef.current || !ts) return;
    const parts = ts.split(":").map(Number);
    let seconds = 0;
    if (parts.length === 2) {
      seconds = parts[0] * 60 + parts[1];
    } else if (parts.length === 3) {
      seconds = parts[0] * 3600 + parts[1] * 60 + parts[2];
    }
    audioRef.current.currentTime = seconds;
    audioRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
  };

  if (loading) {
    return (
      <div className="p-16 text-center space-y-4">
        <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-white/20 border-t-[#E15B48]" />
        <p className="text-xs text-white/60">Loading forensic analysis report...</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="p-12 text-center space-y-4">
        <AlertTriangle className="mx-auto h-8 w-8 text-[#ff7868]" />
        <h3 className="text-lg font-bold text-white">Report Not Found</h3>
        <p className="text-xs text-white/60">The requested analysis report could not be loaded.</p>
        <button
          type="button"
          onClick={onBack}
          className="rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-white"
        >
          Return to Dashboard
        </button>
      </div>
    );
  }

  const { recording, report } = data;
  const isCritical = report.risk_score >= 80;
  const isHigh = report.risk_score >= 60;
  const isSafe = report.risk_score < 20;

  const filteredTranscript = report.transcript.filter((t) => {
    if (!searchQuery.trim()) return true;
    return (
      t.text.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.speaker.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.flags?.some((f) => f.toLowerCase().includes(searchQuery.toLowerCase()))
    );
  });

  return (
    <div className="space-y-6">
      {/* Hidden Audio Player */}
      <audio
        ref={audioRef}
        src={recording.audio_url || `/api/recordings/${recording.id}/audio`}
        onTimeUpdate={() => setCurrentTime(audioRef.current?.currentTime || 0)}
        onEnded={() => setIsPlaying(false)}
        onPause={() => setIsPlaying(false)}
        onPlay={() => setIsPlaying(true)}
      />

      {/* TOP BREADCRUMB & HEADER ACTIONS */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="flex items-center gap-1.5 rounded-lg border border-white/12 bg-white/5 px-3 py-1.5 text-xs text-white/70 hover:text-white transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Audits
          </button>
          <span className="mono text-[9px] uppercase tracking-wider text-[#E15B48] font-bold">
            Gemini Forensic Report · {recording.id}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="rounded-full border border-white/14 bg-white/5 hover:bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors flex items-center gap-1.5"
          >
            <Download className="h-3.5 w-3.5" /> Export PDF
          </button>
          <button
            type="button"
            onClick={() => onDelete(recording.id)}
            className="rounded-full border border-white/14 bg-white/5 hover:bg-rose-500/20 px-3.5 py-1.5 text-xs font-semibold text-white hover:text-rose-300 transition-colors flex items-center gap-1.5"
          >
            <Trash2 className="h-3.5 w-3.5" /> Delete Recording
          </button>
        </div>
      </div>

      {/* 1. SCORE HERO CARD & OVERVIEW */}
      <div className="liquid-glass-card rounded-[28px] p-6 sm:p-8">
        <div className="grid gap-6 lg:grid-cols-12 items-center">
          {/* Left: Overall Risk Score Gauge */}
          <div className="lg:col-span-4 rounded-2xl border border-white/12 bg-black/50 p-6 text-center flex flex-col items-center justify-center">
            <span className="mono text-[8px] uppercase tracking-wider text-white/50 block">
              Overall Risk Score
            </span>

            <div className="my-4 relative grid h-28 w-28 place-items-center">
              <div
                className={`grid h-28 w-28 place-items-center rounded-full border-4 ${
                  isHigh
                    ? "border-[#ff7868] text-[#ff7868] shadow-[0_0_30px_rgba(255,120,104,0.3)]"
                    : isSafe
                    ? "border-emerald-400 text-emerald-400 shadow-[0_0_30px_rgba(52,211,153,0.3)]"
                    : "border-amber-400 text-amber-400 shadow-[0_0_30px_rgba(251,191,36,0.3)]"
                }`}
              >
                <div className="text-center">
                  <span className="text-4xl font-bold tabular-nums block leading-none">
                    {report.risk_score}
                  </span>
                  <span className="mono text-[7px] text-white/40 uppercase">/ 100</span>
                </div>
              </div>
            </div>

            <p
              className={`text-sm font-bold uppercase tracking-wider ${
                isHigh ? "text-[#ff9a8f]" : isSafe ? "text-emerald-400" : "text-amber-400"
              }`}
            >
              {report.risk_level}
            </p>
            <p className="mono text-[8px] text-white/50 mt-1">
              Confidence: {((report.confidence || 0.94) * 100).toFixed(0)}% · {report.detected_language || "English"}
            </p>
          </div>

          {/* Right: AI Executive Summary & Audio Player Strip */}
          <div className="lg:col-span-8 space-y-4">
            <div>
              <span className="mono text-[8px] uppercase tracking-wider text-[#E15B48] font-bold block mb-1">
                Executive Forensic Summary
              </span>
              <h2 className="text-xl font-bold text-white tracking-tight">{recording.original_name}</h2>
              <p className="mt-2 text-xs sm:text-sm text-white/80 leading-relaxed font-sans">
                {report.summary}
              </p>
            </div>

            {/* Audio Scrubber & Controls */}
            <div className="rounded-2xl border border-white/10 bg-black/40 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={togglePlay}
                  className="grid h-10 w-10 flex-none place-items-center rounded-full bg-white text-black hover:scale-105 transition-all shadow-md"
                >
                  {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 ml-0.5" />}
                </button>
                <div className="min-w-0">
                  <span className="mono text-[8px] uppercase tracking-wider text-white/40 block">
                    Synced Audio Recording
                  </span>
                  <p className="text-xs font-semibold text-white truncate">
                    {recording.original_name}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 self-end sm:self-auto mono text-xs text-white/60">
                <Volume2 className="h-4 w-4 text-white/40" />
                <span>
                  {Math.floor(currentTime / 60)}:
                  {String(Math.floor(currentTime % 60)).padStart(2, "0")} /{" "}
                  {Math.floor((recording.duration_seconds || 60) / 60)}:
                  {String(Math.floor((recording.duration_seconds || 60) % 60)).padStart(2, "0")}
                </span>
              </div>
            </div>

            {/* Manipulation Tactics Badges */}
            {report.manipulation_tactics && report.manipulation_tactics.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="mono text-[8px] uppercase tracking-wider text-white/40 mr-1">
                  Tactics:
                </span>
                {report.manipulation_tactics.map((t, idx) => (
                  <span
                    key={idx}
                    className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[8.5px] font-semibold text-white/80"
                  >
                    {t}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 2. FRAUD INDICATORS & SUSPICIOUS STATEMENTS (TWO COLUMNS) */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Left: Fraud Indicators */}
        <div className="rounded-[26px] border border-white/14 bg-[rgba(15,15,20,0.65)] p-6 backdrop-blur-2xl">
          <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-4">
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-[#ff7868]" />
              <h3 className="text-sm font-bold text-white">Detected Fraud Indicators</h3>
            </div>
            <span className="mono text-[8px] text-white/40">
              {report.fraud_indicators?.length || 0} finding{report.fraud_indicators?.length === 1 ? "" : "s"}
            </span>
          </div>

          <div className="space-y-3">
            {!report.fraud_indicators || report.fraud_indicators.length === 0 ? (
              <div className="p-6 text-center text-xs text-emerald-400/80 rounded-xl border border-emerald-400/20 bg-emerald-400/5">
                <ShieldCheck className="mx-auto h-6 w-6 text-emerald-400 mb-1" />
                Zero high-risk fraud indicators detected. Normal conversational baseline.
              </div>
            ) : (
              report.fraud_indicators.map((ind, i) => (
                <div
                  key={i}
                  className="rounded-xl border border-white/8 bg-white/[0.02] p-3.5 space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white">{ind.category}</span>
                    <span
                      className={`mono text-[7px] uppercase font-bold rounded px-1.5 py-0.5 ${
                        ind.severity === "Critical"
                          ? "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                          : "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                      }`}
                    >
                      {ind.severity}
                    </span>
                  </div>
                  <p className="text-[11.5px] text-white/70 leading-relaxed">{ind.detail}</p>
                  {ind.evidence_quote && (
                    <div
                      onClick={() => seekToTimestamp(ind.timestamp)}
                      className="cursor-pointer group flex items-start gap-1.5 rounded-lg border border-white/6 bg-black/40 p-2 text-xs italic text-white/60 hover:text-white hover:border-white/20 transition-all font-serif"
                    >
                      <Play className="h-3 w-3 text-white/40 group-hover:text-white flex-none mt-0.5" />
                      <span>“{ind.evidence_quote}”</span>
                      {ind.timestamp && (
                        <span className="mono text-[8px] text-[#E15B48] not-italic ml-auto flex-none">
                          {ind.timestamp}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right: Flagged Suspicious Statements */}
        <div className="rounded-[26px] border border-white/14 bg-[rgba(15,15,20,0.65)] p-6 backdrop-blur-2xl">
          <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-400" />
              <h3 className="text-sm font-bold text-white">Suspicious Verbal Statements</h3>
            </div>
            <span className="mono text-[8px] text-white/40">
              {report.suspicious_statements?.length || 0} flagged
            </span>
          </div>

          <div className="space-y-3">
            {!report.suspicious_statements || report.suspicious_statements.length === 0 ? (
              <div className="p-6 text-center text-xs text-white/60 rounded-xl border border-white/8 bg-white/[0.02]">
                No suspicious statements flagged in this conversation.
              </div>
            ) : (
              report.suspicious_statements.map((stmt, idx) => (
                <div
                  key={idx}
                  onClick={() => seekToTimestamp(stmt.timestamp)}
                  className="cursor-pointer group rounded-xl border border-white/8 bg-white/[0.02] hover:bg-white/[0.05] p-3.5 space-y-1.5 transition-all"
                >
                  <div className="flex items-center justify-between">
                    <span className="mono text-[8px] text-white/50 uppercase">{stmt.speaker}</span>
                    <span className="mono text-[8px] text-[#E15B48] flex items-center gap-1 group-hover:underline">
                      <Play className="h-2.5 w-2.5" /> {stmt.timestamp}
                    </span>
                  </div>
                  <p className="text-xs font-serif italic text-white/90">“{stmt.text}”</p>
                  <p className="text-[11px] text-white/60">{stmt.reason}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* 3. SYNCED CLICKABLE TRANSCRIPT WITH SEARCH */}
      <div className="rounded-[26px] border border-white/14 bg-[rgba(15,15,20,0.65)] p-6 sm:p-8 backdrop-blur-2xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4 mb-4">
          <div>
            <span className="mono text-[8px] uppercase tracking-wider text-[#E15B48] font-semibold">
              Word-for-Word Diarization
            </span>
            <h3 className="text-lg font-bold text-white mt-0.5">Complete Conversation Transcript</h3>
            <p className="text-xs text-white/50">
              Click any timestamp to seek the audio player to that exact utterance.
            </p>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/40" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search transcript turns..."
              className="w-full rounded-full border border-white/12 bg-white/5 pl-9 pr-3 py-1.5 text-xs text-white placeholder-white/40 focus:outline-none focus:border-white/30"
            />
          </div>
        </div>

        <div className="space-y-2 max-h-[360px] overflow-y-auto pr-1">
          {filteredTranscript.length === 0 ? (
            <div className="p-8 text-center text-xs text-white/50">
              No matching statements found for "{searchQuery}".
            </div>
          ) : (
            filteredTranscript.map((turn, i) => (
              <div
                key={i}
                className={`rounded-xl border p-3 text-xs transition-all ${
                  turn.is_suspicious || (turn.flags && turn.flags.length > 0)
                    ? "border-[#ff7868]/30 bg-[#ff7868]/5"
                    : "border-white/6 bg-white/[0.02]"
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <span className="mono text-[8.5px] font-bold uppercase tracking-wider text-white/60">
                      {turn.speaker}
                    </span>
                    {turn.flags && turn.flags.length > 0 && (
                      <div className="flex gap-1">
                        {turn.flags.map((f) => (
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

                  <button
                    type="button"
                    onClick={() => seekToTimestamp(turn.timestamp)}
                    className="mono text-[8px] text-white/40 hover:text-white flex items-center gap-1 transition-colors"
                  >
                    <Play className="h-2.5 w-2.5 text-[#E15B48]" />
                    {turn.timestamp || "00:00"}
                  </button>
                </div>
                <p className="text-white/85 leading-relaxed font-sans">{turn.text}</p>
              </div>
            ))
          )}
        </div>
      </div>

      {/* 4. RECOMMENDED ACTION PROTOCOL */}
      <div className="rounded-[26px] border border-white/14 bg-[rgba(15,15,20,0.65)] p-6 sm:p-8 backdrop-blur-2xl">
        <div className="flex items-center gap-2.5 border-b border-white/10 pb-4 mb-4">
          <ShieldCheck className="h-5 w-5 text-emerald-400" />
          <div>
            <h3 className="text-base font-bold text-white">Recommended Safety Actions</h3>
            <p className="text-xs text-white/60">Follow this protection protocol immediately.</p>
          </div>
        </div>

        <div className="space-y-3">
          {report.recommended_actions?.map((act, idx) => (
            <div
              key={idx}
              className="flex items-start gap-3 rounded-xl border border-white/8 bg-white/[0.02] p-3.5 text-xs text-white/80"
            >
              <span className="mono grid h-5 w-5 flex-none place-items-center rounded-full bg-white/10 text-[9px] font-bold text-white">
                0{idx + 1}
              </span>
              <span className="leading-relaxed">{act}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
