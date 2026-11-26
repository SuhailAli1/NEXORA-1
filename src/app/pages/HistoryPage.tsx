import {
  AlertTriangle,
  ArrowRight,
  ChevronDown,
  Download,
  Eye,
  FileAudio,
  Filter,
  History,
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { useEffect, useState } from "react";
import { api, type RecordingMetadata } from "../../lib/api";

export function HistoryPage({
  onOpenReport,
  onOpenUpload,
}: {
  onOpenReport: (recordingId: string) => void;
  onOpenUpload: () => void;
}) {
  const [recordings, setRecordings] = useState<RecordingMetadata[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterLevel, setFilterLevel] = useState<string>("all");

  const loadHistory = async () => {
    try {
      const data = await api.getHistory();
      setRecordings(data);
    } catch (err) {
      console.error("Failed to load history", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const handleDelete = async (e: React.MouseEvent, recId: string) => {
    e.stopPropagation();
    if (!window.confirm("Permanently delete this call recording and its forensic report?")) return;
    try {
      await api.deleteRecording(recId);
      setRecordings((prev) => prev.filter((r) => r.id !== recId));
    } catch (err) {
      alert("Failed to delete recording");
    }
  };

  const filtered = recordings.filter((r) => {
    const matchesSearch =
      r.original_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (r.summary && r.summary.toLowerCase().includes(searchQuery.toLowerCase()));

    if (!matchesSearch) return false;

    if (filterLevel === "all") return true;
    if (filterLevel === "critical") return (r.risk_score ?? 0) >= 80;
    if (filterLevel === "high") return (r.risk_score ?? 0) >= 60 && (r.risk_score ?? 0) < 80;
    if (filterLevel === "medium") return (r.risk_score ?? 0) >= 40 && (r.risk_score ?? 0) < 60;
    if (filterLevel === "safe") return (r.risk_score ?? 0) < 40;
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <span className="mono text-[8px] uppercase tracking-wider text-[#E15B48] font-bold">
            Audit Archive
          </span>
          <h2 className="text-xl sm:text-2xl font-bold text-white mt-0.5">Analysis History</h2>
          <p className="text-xs text-white/60 mt-1">
            Browse, search, and reopen all previously audited phone recordings.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenUpload}
          className="rounded-full border border-white/20 bg-white/10 hover:bg-white/15 px-4 py-2 text-xs font-semibold text-white transition-colors self-start sm:self-auto"
        >
          + Upload New Recording
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/40" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search recordings by name, ID, or summary..."
            className="w-full rounded-full border border-white/12 bg-[rgba(16,16,22,0.6)] pl-9 pr-4 py-2 text-xs text-white placeholder-white/40 focus:outline-none focus:border-white/30 backdrop-blur-xl"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5 self-start sm:self-auto">
          {[
            { id: "all", label: "All Audits" },
            { id: "critical", label: "Critical Risk" },
            { id: "high", label: "High Risk" },
            { id: "medium", label: "Medium Risk" },
            { id: "safe", label: "Safe / Low" },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilterLevel(f.id)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-all ${
                filterLevel === f.id
                  ? "bg-white text-black shadow-sm"
                  : "bg-white/5 text-white/60 hover:text-white hover:bg-white/10"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Recordings Table / Cards */}
      <div className="rounded-[26px] border border-white/14 bg-[rgba(15,15,20,0.65)] p-5 sm:p-7 backdrop-blur-[32px] shadow-2xl">
        {loading ? (
          <div className="p-12 text-center text-xs text-white/50">Loading archive records...</div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <FileAudio className="mx-auto h-8 w-8 text-white/20" />
            <p className="text-xs font-semibold text-white/60">No matching recording records found.</p>
            <p className="text-[11px] text-white/40">Try adjusting your search query or risk filter.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((rec) => {
              const isHigh = (rec.risk_score ?? 0) >= 60;
              const isSafe = (rec.risk_score ?? 0) < 20;

              return (
                <div
                  key={rec.id}
                  onClick={() => onOpenReport(rec.id)}
                  className="group cursor-pointer rounded-2xl border border-white/8 bg-white/[0.02] hover:bg-white/[0.05] p-4 sm:p-5 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                    <span
                      className={`grid h-11 w-11 flex-none place-items-center rounded-2xl border ${
                        isHigh
                          ? "border-[#ff7868]/30 bg-[#ff7868]/10 text-[#ff7868]"
                          : isSafe
                          ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-400"
                          : "border-amber-400/30 bg-amber-400/10 text-amber-400"
                      }`}
                    >
                      <FileAudio className="h-5 w-5" />
                    </span>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="mono text-[8.5px] uppercase font-bold text-white/40">
                          {rec.id}
                        </span>
                        <span className="mono text-[8px] text-white/30">•</span>
                        <span className="mono text-[8px] text-white/40">{rec.created_at}</span>
                      </div>
                      <h4 className="text-sm font-bold text-white truncate mt-0.5 group-hover:text-emerald-300 transition-colors">
                        {rec.original_name}
                      </h4>
                      {rec.summary && (
                        <p className="text-xs text-white/60 line-clamp-1 mt-1 font-normal">
                          {rec.summary}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 self-end sm:self-auto flex-none">
                    <div className="text-right">
                      <span className="mono text-[8px] text-white/40 block">Risk Score</span>
                      <span
                        className={`text-base font-bold tabular-nums ${
                          isHigh ? "text-[#ff7868]" : isSafe ? "text-emerald-400" : "text-amber-400"
                        }`}
                      >
                        {rec.risk_score ?? 0}/100
                      </span>
                    </div>

                    <span
                      className={`rounded-full px-3 py-1 text-[8.5px] font-bold uppercase tracking-wider border ${
                        isHigh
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
                      onClick={(e) => handleDelete(e, rec.id)}
                      className="grid h-8 w-8 place-items-center rounded-full border border-white/10 hover:border-rose-500/30 hover:bg-rose-500/20 text-white/40 hover:text-rose-300 transition-colors"
                      title="Delete recording"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>

                    <button
                      type="button"
                      className="grid h-8 w-8 place-items-center rounded-full border border-white/10 text-white/60 group-hover:text-white group-hover:border-white/30"
                      title="Open Report"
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
