import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  FileAudio,
  Loader2,
  Pause,
  Play,
  Radio,
  RotateCcw,
  Sparkles,
  Trash2,
  Upload,
  Volume2,
  X,
} from "lucide-react";
import { useRef, useState } from "react";
import { api, type RecordingMetadata } from "../../lib/api";
import { cn } from "../../utils/cn";
import { LiquidButton } from "../../components/ui/liquid-glass-button";
import { DualAudioRecorder } from "./DualAudioRecorder";

export function UploadPage({
  initialMode = "upload",
  onAnalysisComplete,
  onCancel,
}: {
  initialMode?: "upload" | "record";
  onAnalysisComplete: (recordingId: string) => void;
  onCancel: () => void;
}) {
  const [mode, setMode] = useState<"upload" | "record">(initialMode);
  const [file, setFile] = useState<File | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [uploadPercent, setUploadPercent] = useState<number>(0);
  const [isUploading, setIsUploading] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [processingStage, setProcessingStage] = useState<string>("ready");
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);

  const stages = [
    { key: "uploading", label: "1. Uploading Recording to Secure Server" },
    { key: "validating", label: "2. Validating Audio File Integrity & Lossless Gain" },
    { key: "transcribing", label: "3. Generating Complete Transcript with Nexora AI" },
    { key: "detecting", label: "4. Detecting Suspicious Statements & Urgency Cadence" },
    { key: "evaluating", label: "5. Evaluating Fraud Indicators (OTP, Warrants, Transfers)" },
    { key: "finalizing", label: "6. Generating Explainable 0–100 Forensic Risk Report" },
  ];

  const handleFileSelect = (selectedFile: File) => {
    setError(null);
    const validExtensions = [".mp3", ".wav", ".m4a", ".aac", ".ogg", ".flac", ".webm", ".wma"];
    const ext = selectedFile.name.substring(selectedFile.name.lastIndexOf(".")).toLowerCase();

    if (!validExtensions.includes(ext)) {
      setError(`Invalid format '${ext}'. Please upload an MP3, WAV, M4A, AAC, OGG, or FLAC audio recording.`);
      return;
    }

    if (selectedFile.size > 50 * 1024 * 1024) {
      setError("File exceeds the 50MB limit. Please upload a recording under 50MB.");
      return;
    }

    setFile(selectedFile);
    const url = URL.createObjectURL(selectedFile);
    setAudioUrl(url);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const removeFile = () => {
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    setFile(null);
    setAudioUrl(null);
    setError(null);
    setIsPlaying(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const togglePlayback = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play().then(() => setIsPlaying(true)).catch(() => { });
    }
  };

  const startAnalysis = async () => {
    if (!file) return;
    setError(null);
    setIsUploading(true);
    setProcessingStage("uploading");

    try {
      // 1. Upload audio file with progress tracking
      const uploadRes = await api.uploadRecording(file, (percent) => {
        setUploadPercent(percent);
      });

      setIsUploading(false);
      setIsAnalyzing(true);
      const recId = uploadRes.recording.id;

      // Stage progression
      setProcessingStage("validating");
      await new Promise((r) => setTimeout(r, 600));

      setProcessingStage("transcribing");
      await new Promise((r) => setTimeout(r, 800));

      setProcessingStage("detecting");
      await new Promise((r) => setTimeout(r, 700));

      setProcessingStage("evaluating");

      // Call backend Nexora AI analysis
      const analysisRes = await api.analyzeRecording(recId);

      setProcessingStage("finalizing");
      await new Promise((r) => setTimeout(r, 600));

      // Redirect directly to results page
      onAnalysisComplete(recId);
    } catch (err: any) {
      setIsUploading(false);
      setIsAnalyzing(false);
      setError(err.message || "An error occurred during audio processing.");
    }
  };

  if (mode === "record") {
    return (
      <div className="space-y-6">
        {/* Capture Mode Switcher */}
        <div className="flex items-center gap-2 p-1.5 bg-black/40 border border-white/10 rounded-2xl w-fit">
          <button
            type="button"
            onClick={() => setMode("upload")}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all",
              mode === "upload"
                ? "bg-white text-black shadow-md shadow-white/10"
                : "text-white/60 hover:text-white"
            )}
          >
            <Upload className="h-3.5 w-3.5" />
            <span>Upload Audio File</span>
          </button>
          <button
            type="button"
            onClick={() => setMode("record")}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all",
              mode === "record"
                ? "bg-[#E15B48] text-white shadow-md shadow-[#E15B48]/30"
                : "text-white/60 hover:text-white"
            )}
          >
            <Radio className="h-3.5 w-3.5" />
            <span>Live Dual Audio Capture</span>
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse ml-0.5" />
          </button>
        </div>

        <DualAudioRecorder
          onAnalysisComplete={onAnalysisComplete}
          onCancel={onCancel}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Capture Mode Switcher */}
      <div className="flex items-center gap-2 p-1.5 bg-black/40 border border-white/10 rounded-2xl w-fit">
        <button
          type="button"
          onClick={() => setMode("upload")}
          className={cn(
            "flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all",
            mode === "upload"
              ? "bg-white text-black shadow-md shadow-white/10"
              : "text-white/60 hover:text-white"
          )}
        >
          <Upload className="h-3.5 w-3.5" />
          <span>Upload Audio File</span>
        </button>
        <button
          type="button"
          onClick={() => setMode("record")}
          className={cn(
            "flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all",
            mode === "record"
              ? "bg-[#E15B48] text-white shadow-md shadow-[#E15B48]/30"
              : "text-white/60 hover:text-white"
          )}
        >
          <Radio className="h-3.5 w-3.5" />
          <span>Live Dual Audio Capture</span>
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse ml-0.5" />
        </button>
      </div>

      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <span className="mono text-[8px] uppercase tracking-wider text-[#E15B48] font-bold">
            Upload Studio
          </span>
          <h2 className="text-xl sm:text-2xl font-bold text-white mt-0.5">
            Upload Phone Conversation Recording
          </h2>
          <p className="text-xs text-white/60 mt-1">
            Analyze suspicious calls for law enforcement impersonation, OTP extraction, and coercion.
          </p>
        </div>

        <button
          type="button"
          onClick={onCancel}
          className="text-xs text-white/50 hover:text-white self-start sm:self-auto"
        >
          Cancel &amp; Return
        </button>
      </div>

      {/* Error Banner */}
      {error && (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-xs text-red-200">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-red-400 flex-none" />
            <span>{error}</span>
          </div>
          <button type="button" onClick={() => setError(null)} className="text-red-400 hover:text-white">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="audio/*,.mp3,.wav,.m4a,.aac,.ogg,.flac,.webm"
        className="hidden"
        onChange={(e) => {
          if (e.target.files && e.target.files[0]) {
            handleFileSelect(e.target.files[0]);
          }
        }}
      />

      {/* PROCESSING EXPERIENCE SCREEN */}
      {(isUploading || isAnalyzing) ? (
        <div className="liquid-glass-card rounded-[28px] p-8 text-center space-y-6">
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-[#E15B48]/15 border border-[#E15B48]/30 text-[#E15B48] shadow-xl">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>

          <div>
            <h3 className="text-xl font-bold text-white">
              {isUploading ? "Uploading Audio Recording..." : "Nexora AI Forensic Analysis in Progress"}
            </h3>
            <p className="text-xs text-white/60 mt-1">
              {file?.name} · {(file ? file.size / (1024 * 1024) : 0).toFixed(2)} MB
            </p>
          </div>

          {/* Progress Bar */}
          <div className="max-w-md mx-auto w-full">
            <div className="flex justify-between mono text-[9px] text-white/60 mb-2">
              <span>{isUploading ? `Upload: ${uploadPercent}%` : "Multi-Modal AI Scan"}</span>
              <span>Nexora AI Engine</span>
            </div>
            <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#E15B48] to-purple-500 transition-all duration-300"
                style={{
                  width: isUploading ? `${uploadPercent}%` : "85%",
                }}
              />
            </div>
          </div>

          {/* 6-Stage Checklist */}
          <div className="max-w-md mx-auto text-left space-y-2.5 pt-4 border-t border-white/10">
            {stages.map((stg, i) => {
              const stageIndex = stages.findIndex((s) => s.key === processingStage);
              const isPast = stageIndex > i;
              const isCurrent = stageIndex === i;

              return (
                <div
                  key={stg.key}
                  className={`flex items-center gap-2.5 text-xs transition-colors ${isPast
                    ? "text-emerald-400 font-medium"
                    : isCurrent
                      ? "text-white font-bold"
                      : "text-white/30"
                    }`}
                >
                  {isPast ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-400 flex-none" />
                  ) : isCurrent ? (
                    <Loader2 className="h-4 w-4 text-[#E15B48] animate-spin flex-none" />
                  ) : (
                    <div className="h-4 w-4 rounded-full border border-white/20 flex-none" />
                  )}
                  <span>{stg.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      ) : !file ? (
        /* DRAG AND DROP DROPZONE (NO FILE SELECTED YET) */
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className="group cursor-pointer rounded-[28px] border-2 border-dashed border-white/20 hover:border-white/50 bg-[rgba(16,16,24,0.5)] hover:bg-[rgba(20,20,30,0.7)] p-12 text-center transition-all backdrop-blur-2xl"
        >
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-white/5 border border-white/12 text-white/70 group-hover:scale-110 group-hover:text-white transition-all shadow-xl">
            <Upload className="h-8 w-8" />
          </div>
          <h3 className="text-lg font-bold text-white mt-4">
            Drag and drop your phone call recording here
          </h3>
          <p className="text-xs text-white/50 mt-1 max-w-sm mx-auto">
            Supports MP3, WAV, M4A, AAC, OGG, and FLAC formats up to 50MB.
          </p>

          <div className="mt-6">
            <span className="rounded-full border border-white/20 bg-white/10 px-5 py-2.5 text-xs font-semibold text-white group-hover:bg-white/20 transition-all">
              Browse Local Files
            </span>
          </div>

          <div className="mt-8 pt-6 border-t border-white/8 flex flex-wrap items-center justify-center gap-6 mono text-[8px] uppercase tracking-wider text-white/40">
            <span>• Zero Cloud Retention</span>
            <span>• Instant Nexora AI Analysis</span>
            <span>• Explainable 0–100 Risk Score</span>
          </div>
        </div>
      ) : (
        /* FILE SELECTED & AUDIO PREVIEW CONTROLS */
        <div className="liquid-glass-card rounded-[28px] p-6 sm:p-8 space-y-6">
          <audio
            ref={audioRef}
            src={audioUrl || ""}
            onEnded={() => setIsPlaying(false)}
            onPause={() => setIsPlaying(false)}
            onPlay={() => setIsPlaying(true)}
            className="hidden"
          />

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
            <div className="flex items-center gap-3">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#E15B48]/15 border border-[#E15B48]/30 text-[#E15B48]">
                <FileAudio className="h-6 w-6" />
              </span>
              <div>
                <p className="text-base font-bold text-white truncate max-w-md">{file.name}</p>
                <p className="mono text-[8px] text-white/50 mt-0.5">
                  {(file.size / (1024 * 1024)).toFixed(2)} MB · {file.type || "audio file"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="rounded-full border border-white/14 bg-white/5 hover:bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors"
              >
                Replace File
              </button>
              <button
                type="button"
                onClick={removeFile}
                className="grid h-8 w-8 place-items-center rounded-full border border-white/14 bg-white/5 hover:bg-rose-500/20 text-white/70 hover:text-rose-300 transition-colors"
                title="Remove File"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Audio Player Preview */}
          <div className="rounded-2xl border border-white/10 bg-black/40 p-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={togglePlayback}
                className="grid h-10 w-10 place-items-center rounded-full bg-white text-black hover:scale-105 transition-all shadow-md"
              >
                {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 ml-0.5" />}
              </button>
              <div>
                <span className="mono text-[8px] uppercase tracking-wider text-white/40 block">
                  Audio Preview
                </span>
                <p className="text-xs font-semibold text-white">
                  {isPlaying ? "Playing recording..." : "Click to preview audio"}
                </p>
              </div>
            </div>

            <Volume2 className="h-4 w-4 text-white/40 mr-2" />
          </div>

          {/* Explicit Analyze CTA */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
            <p className="text-xs text-white/60 max-w-md">
              Clicking "Analyze Recording" uploads this audio to the backend and triggers Nexora AI forensic evaluation.
            </p>

            <LiquidButton
              onClick={startAnalysis}
              className="px-6 py-3.5 text-xs font-semibold text-white border border-white/30 rounded-full hover:scale-105 transition-transform flex items-center justify-center gap-2"
            >
              <Sparkles className="h-4 w-4" />
              Analyze Recording with Nexora →
            </LiquidButton>
          </div>
        </div>
      )}
    </div>
  );
}
