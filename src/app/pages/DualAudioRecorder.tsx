/**
 * NEXORA — Live Dual Audio Capture & Real-Time Speech Analysis Studio
 *
 * Captures user device microphone and optional internal tab/screen audio into a synchronized
 * Web Audio stream, while simultaneously generating live speech-to-text transcript in real time.
 *
 * Allows users to:
 * 1. Watch speech appear in real time while the call is active.
 * 2. Edit / refine the transcript at any time (or paste additional context).
 * 3. Click "Analyse Conversation with Nexora AI" AT ANY POINT while the call is STILL ON or after stopping.
 * 4. Receive instant, explainable 0–100 forensic risk scoring, fraud indicators, and evidence quotes.
 * 5. Preview, scrub, and download the mixed dual audio recording (.webm).
 */

import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Download,
  Edit3,
  HelpCircle,
  Info,
  Loader2,
  Mic,
  MicOff,
  Monitor,
  MonitorOff,
  Pause,
  Play,
  Radio,
  RotateCcw,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Square,
  Volume2,
  X,
  Zap,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { api, getTranscribeWebSocketUrl, type AnalysisReport } from "../../lib/api";
import {
  DualAudioCaptureService,
  type DualRecordingState,
} from "../../lib/dualAudioRecorder";
import { cn } from "../../utils/cn";
import { LiquidButton } from "../../components/ui/liquid-glass-button";

const MAX_TRANSCRIPT_CHARS = 4000;

// High-risk scam trigger patterns for instant live badge detection
const LIVE_KEYWORDS = [
  { term: "police", label: "Police Impersonation", color: "bg-red-500/20 text-red-300 border-red-500/30" },
  { term: "inspector", label: "Authority Claim", color: "bg-red-500/20 text-red-300 border-red-500/30" },
  { term: "warrant", label: "Arrest Warrant Threat", color: "bg-red-500/20 text-red-300 border-red-500/30" },
  { term: "arrest", label: "Legal Intimidation", color: "bg-red-500/20 text-red-300 border-red-500/30" },
  { term: "otp", label: "OTP Credential Solicit", color: "bg-rose-600/30 text-rose-200 border-rose-500/40" },
  { term: "verification code", label: "Verification Code Solicit", color: "bg-rose-600/30 text-rose-200 border-rose-500/40" },
  { term: "safe account", label: "Safe Account Demand", color: "bg-amber-500/20 text-amber-300 border-amber-500/30" },
  { term: "transfer", label: "Wire Transfer Push", color: "bg-amber-500/20 text-amber-300 border-amber-500/30" },
  { term: "urgent", label: "Artificial Urgency", color: "bg-orange-500/20 text-orange-300 border-orange-500/30" },
  { term: "immediately", label: "High Pressure Time Limit", color: "bg-orange-500/20 text-orange-300 border-orange-500/30" },
  { term: "confidential", label: "Secrecy Enforcement", color: "bg-purple-500/20 text-purple-300 border-purple-500/30" },
  { term: "don't tell", label: "Victim Isolation", color: "bg-purple-500/20 text-purple-300 border-purple-500/30" },
];

function formatTime(totalSeconds: number): string {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = Math.floor(totalSeconds % 60);
  const p = (n: number) => n.toString().padStart(2, "0");
  return hrs > 0 ? `${p(hrs)}:${p(mins)}:${p(secs)}` : `${p(mins)}:${p(secs)}`;
}

function getRiskTheme(level?: string) {
  switch (level) {
    case "Critical Risk":
      return { bg: "bg-red-500/15 border-red-500/30 text-red-400", badge: "bg-red-500 text-white", border: "border-red-500/40" };
    case "High Risk":
      return { bg: "bg-orange-500/15 border-orange-500/30 text-orange-400", badge: "bg-orange-500 text-white", border: "border-orange-500/40" };
    case "Medium Risk":
      return { bg: "bg-amber-500/15 border-amber-500/30 text-amber-300", badge: "bg-amber-400 text-black", border: "border-amber-500/40" };
    case "Low Risk":
      return { bg: "bg-blue-500/15 border-blue-500/30 text-blue-400", badge: "bg-blue-500 text-white", border: "border-blue-500/40" };
    default:
      return { bg: "bg-emerald-500/15 border-emerald-500/30 text-emerald-400", badge: "bg-emerald-500 text-black", border: "border-emerald-500/40" };
  }
}

export function DualAudioRecorder({
  onAnalysisComplete,
  onCancel,
}: {
  onAnalysisComplete: (recordingId: string) => void;
  onCancel?: () => void;
}) {
  // ---- Audio capture service ----
  const serviceRef = useRef<DualAudioCaptureService | null>(null);
  const [recState, setRecState] = useState<DualRecordingState | null>(null);

  // ---- Speech recognition (Deepgram) ----
  const deepgramWsRef = useRef<WebSocket | null>(null);
  const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null);
  const deepgramAudioCtxRef = useRef<AudioContext | null>(null);
  const isListeningRef = useRef(false);
  const finalTranscriptRef = useRef("");
  const [finalTranscript, setFinalTranscript] = useState("");
  const [interimTranscript, setInterimTranscript] = useState("");
  const [speechPermissionDenied, setSpeechPermissionDenied] = useState(false);
  const [isEditingTranscript, setIsEditingTranscript] = useState(false);
  const transcriptScrollRef = useRef<HTMLDivElement>(null);
  const [deepgramError, setDeepgramError] = useState<string | null>(null);

  // ---- Waveform canvas ----
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animFrameRef = useRef<number | null>(null);

  // ---- Audio preview player ----
  const audioPreviewRef = useRef<HTMLAudioElement>(null);
  const [isPlayingPreview, setIsPlayingPreview] = useState(false);
  const [previewCurrentTime, setPreviewCurrentTime] = useState(0);
  const [previewDuration, setPreviewDuration] = useState(0);

  // ---- Nexora Analysis state ----
  const [analysis, setAnalysis] = useState<AnalysisReport | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [lastAnalyzedAt, setLastAnalyzedAt] = useState<string | null>(null);
  const [language, setLanguage] = useState("en-IN");
  const [showResults, setShowResults] = useState(true);
  const [autoAnalyzeLive, setAutoAnalyzeLive] = useState(false);
  const autoAnalyzeTimerRef = useRef<number | null>(null);

  // ---- UI Helpers ----
  const [showInternalHelp, setShowInternalHelp] = useState(false);
  const [recorderError, setRecorderError] = useState<string | null>(null);

  // Keep ref synchronized
  useEffect(() => {
    finalTranscriptRef.current = finalTranscript;
  }, [finalTranscript]);

  // Auto-scroll transcript container
  useEffect(() => {
    if (transcriptScrollRef.current && !isEditingTranscript) {
      transcriptScrollRef.current.scrollTop = transcriptScrollRef.current.scrollHeight;
    }
  }, [finalTranscript, interimTranscript, isEditingTranscript]);

  // Initialize service on mount
  useEffect(() => {
    const service = new DualAudioCaptureService();
    serviceRef.current = service;
    const unsub = service.subscribe((s) => setRecState(s));

    const guardUnload = (e: BeforeUnloadEvent) => {
      if (service.getState().isRecording) {
        e.preventDefault();
        return (e.returnValue = "A call recording is in progress. Are you sure you want to exit?");
      }
    };
    window.addEventListener("beforeunload", guardUnload);

    return () => {
      window.removeEventListener("beforeunload", guardUnload);
      unsub();
      service.cleanup();
      serviceRef.current = null;
      stopDeepgramStream();
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      if (autoAnalyzeTimerRef.current) clearInterval(autoAnalyzeTimerRef.current);
    };
  }, []);

  // Periodic Auto-Analysis (if toggled on while recording)
  useEffect(() => {
    if (autoAnalyzeLive && recState?.isRecording) {
      autoAnalyzeTimerRef.current = window.setInterval(() => {
        if (finalTranscriptRef.current.trim().length > 30 && !isAnalyzing) {
          triggerAnalysis(false);
        }
      }, 12000);
    } else {
      if (autoAnalyzeTimerRef.current) {
        clearInterval(autoAnalyzeTimerRef.current);
        autoAnalyzeTimerRef.current = null;
      }
    }
    return () => {
      if (autoAnalyzeTimerRef.current) clearInterval(autoAnalyzeTimerRef.current);
    };
  }, [autoAnalyzeLive, recState?.isRecording, isAnalyzing]);

  // Real-time Canvas Waveform Visualizer
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const buf = new Uint8Array(256);

    const draw = () => {
      const service = serviceRef.current;
      const { width: W, height: H } = canvas;
      ctx.clearRect(0, 0, W, H);

      ctx.strokeStyle = "rgba(255,255,255,0.06)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, H / 2);
      ctx.lineTo(W, H / 2);
      ctx.stroke();

      if (service && recState && (recState.isRecording || recState.micStatus.connected || recState.internalStatus.connected)) {
        service.getWaveformData(buf);
        ctx.lineWidth = 2;
        if (recState.isRecording) {
          ctx.strokeStyle = recState.isPaused ? "rgba(234,179,8,0.85)" : "rgba(239,68,68,0.9)";
        } else {
          ctx.strokeStyle = "rgba(52,211,153,0.8)";
        }
        ctx.beginPath();
        const sliceW = W / buf.length;
        let x = 0;
        for (let i = 0; i < buf.length; i++) {
          const y = (buf[i] / 128.0) * (H / 2);
          i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
          x += sliceW;
        }
        ctx.lineTo(W, H / 2);
        ctx.stroke();
      } else {
        ctx.strokeStyle = "rgba(255,255,255,0.12)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(0, H / 2);
        ctx.lineTo(W, H / 2);
        ctx.stroke();
      }

      animFrameRef.current = requestAnimationFrame(draw);
    };
    animFrameRef.current = requestAnimationFrame(draw);
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [recState?.isRecording, recState?.isPaused, recState?.micStatus.connected, recState?.internalStatus.connected]);

  // Speech Recognition handlers — now powered by Deepgram
  const stopDeepgramStream = () => {
    isListeningRef.current = false;
    // Send CloseStream so Deepgram flushes final transcript
    if (deepgramWsRef.current && deepgramWsRef.current.readyState === WebSocket.OPEN) {
      try { deepgramWsRef.current.send(JSON.stringify({ type: "CloseStream" })); } catch {}
    }
    if (scriptProcessorRef.current) {
      scriptProcessorRef.current.disconnect();
      scriptProcessorRef.current.onaudioprocess = null;
      scriptProcessorRef.current = null;
    }
    if (deepgramWsRef.current) {
      try {
        deepgramWsRef.current.onmessage = null;
        deepgramWsRef.current.onerror = null;
        deepgramWsRef.current.onclose = null;
        deepgramWsRef.current.close(1000);
      } catch {}
      deepgramWsRef.current = null;
    }
    if (deepgramAudioCtxRef.current) {
      deepgramAudioCtxRef.current.close().catch(() => {});
      deepgramAudioCtxRef.current = null;
    }
    setInterimTranscript("");
  };

  // Keep stopSpeechRecognition as an alias for backward compat with cleanup
  const stopSpeechRecognition = stopDeepgramStream;

  /**
   * Start Deepgram streaming.
   * Directly taps the synchronized mixed audio stream (mic + internal tab audio)
   * from DualAudioCaptureService, captures PCM, and streams to Deepgram WebSocket.
   */
  const startSpeechRecognition = async () => {
    setDeepgramError(null);
    setSpeechPermissionDenied(false);
    isListeningRef.current = true;

    const service = serviceRef.current;
    if (!service) return;

    // Retrieve or establish the mixed audio stream
    const mixedStream = service.getMixedStream();
    if (!mixedStream || mixedStream.getAudioTracks().length === 0) {
      console.warn("[DualAudioRecorder] No audio tracks found in mixed stream yet.");
    }

    const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
    const dgCtx = new AudioCtxClass({ sampleRate: 16000 });
    if (dgCtx.state === "suspended") {
      await dgCtx.resume();
    }
    deepgramAudioCtxRef.current = dgCtx;

    let ws: WebSocket;
    try {
      ws = new WebSocket(getTranscribeWebSocketUrl(language));
      deepgramWsRef.current = ws;
    } catch (err: any) {
      setDeepgramError("NEXORA AI transcription connection failed: " + (err.message || "unknown"));
      return;
    }

    ws.onopen = async () => {
      try {
        if (dgCtx.state === "suspended") {
          await dgCtx.resume();
        }
        const streamToCapture = service.getMixedStream();
        if (!streamToCapture) {
          throw new Error("Unable to obtain mixed audio stream for transcription.");
        }

        const source = dgCtx.createMediaStreamSource(streamToCapture);
        // Using buffer size 4096 gives ~256ms chunk windows
        const processor = dgCtx.createScriptProcessor(4096, 1, 1);
        scriptProcessorRef.current = processor;

        // Mute playback to prevent speaker echo while keeping processor active
        const silentGain = dgCtx.createGain();
        silentGain.gain.value = 0;

        source.connect(processor);
        processor.connect(silentGain);
        silentGain.connect(dgCtx.destination);

        processor.onaudioprocess = (e) => {
          if (!isListeningRef.current || ws.readyState !== WebSocket.OPEN) return;
          const inputData = e.inputBuffer.getChannelData(0);
          const sampleRate = e.inputBuffer.sampleRate;

          // Downsample or pass PCM: Convert Float32 to 16-bit PCM
          // If sampleRate is higher (e.g. 48kHz or 44.1kHz), linear downsample to 16kHz for Deepgram
          const targetRate = 16000;
          let pcm16: Int16Array;

          if (sampleRate === targetRate) {
            pcm16 = new Int16Array(inputData.length);
            for (let i = 0; i < inputData.length; i++) {
              const s = Math.max(-1, Math.min(1, inputData[i]));
              pcm16[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
            }
          } else {
            const ratio = sampleRate / targetRate;
            const newLength = Math.round(inputData.length / ratio);
            pcm16 = new Int16Array(newLength);
            for (let i = 0; i < newLength; i++) {
              const originalIndex = Math.min(Math.round(i * ratio), inputData.length - 1);
              const s = Math.max(-1, Math.min(1, inputData[originalIndex]));
              pcm16[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
            }
          }

          ws.send(pcm16.buffer);
        };
      } catch (procErr: any) {
        console.error("[DualAudioRecorder] Failed to initialize transcription processor:", procErr);
        setDeepgramError("Failed to tap audio stream for transcription: " + (procErr.message || "Unknown"));
      }
    };

    ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data as string);
        const alt = msg?.channel?.alternatives?.[0];
        if (!alt) return;
        const text: string = alt.transcript || "";
        const isFinal: boolean = msg.is_final === true;
        const speechFinal: boolean = msg.speech_final === true;
        if (!text) return;

        if (isFinal || speechFinal) {
          setFinalTranscript((prev) => {
            const combined = prev.trim() ? `${prev.trim()} ${text.trim()}` : text.trim();
            finalTranscriptRef.current = combined;
            return combined;
          });
          setInterimTranscript("");
        } else {
          setInterimTranscript(text);
        }
      } catch {}
    };

    ws.onerror = () => {
      setDeepgramError("NEXORA AI transcription: connection error. Check API key or network.");
    };

    ws.onclose = (evt) => {
      if (isListeningRef.current) {
        if (evt.code === 1008) {
          setDeepgramError("NEXORA AI transcription: API key rejected (code 1008). Check DEEPGRAM_API_KEY.");
        }
        setInterimTranscript("");
      }
    };
  };

  // Recording controls
  const handleStartRecording = async () => {
    setRecorderError(null);
    setAnalysisError(null);
    setSpeechPermissionDenied(false);

    const ok = await serviceRef.current?.startRecording();
    if (ok) {
      startSpeechRecognition();
    }
  };

  const handlePauseRecording = () => {
    serviceRef.current?.pauseRecording();
    isListeningRef.current = false;
    // Don't close Deepgram WS on pause — just stop sending audio
    // by setting isListeningRef false (the onaudioprocess guard handles it)
  };

  const handleResumeRecording = () => {
    serviceRef.current?.resumeRecording();
    isListeningRef.current = true;
  };

  const handleStopRecording = () => {
    serviceRef.current?.stopRecording();
    stopDeepgramStream();
    setInterimTranscript("");
  };

  const handleResetRecording = () => {
    stopDeepgramStream();
    setFinalTranscript("");
    setInterimTranscript("");
    finalTranscriptRef.current = "";
    setAnalysis(null);
    setAnalysisError(null);
    setRecorderError(null);
    setLastAnalyzedAt(null);
    setDeepgramError(null);
    setIsPlayingPreview(false);
    if (audioPreviewRef.current) {
      audioPreviewRef.current.pause();
      audioPreviewRef.current.currentTime = 0;
    }
    serviceRef.current?.resetRecording();
  };

  // Core Nexora Analysis trigger (can run WHILE RECORDING IS ON or after stopping)
  const triggerAnalysis = async (showNoticeOnEmpty = true) => {
    setAnalysisError(null);
    const transcript = finalTranscriptRef.current.trim();

    if (!transcript) {
      if (showNoticeOnEmpty) {
        setAnalysisError(
          "No transcript captured yet. Speak into your microphone, play the call on speakerphone, or click 'Edit' to type words manually."
        );
      }
      return;
    }

    setIsAnalyzing(true);
    setShowResults(true);

    try {
      const payload = transcript.slice(-MAX_TRANSCRIPT_CHARS);
      const result = await api.analyzeLiveTranscript(payload);
      setAnalysis(result);
      setLastAnalyzedAt(new Date().toLocaleTimeString());
    } catch (err: any) {
      setAnalysisError(err.message || "Failed to analyze live transcript. Check backend server and API key.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleDownload = () => {
    if (!recState?.recordedBlob) return;
    const url = recState.recordedUrl || URL.createObjectURL(recState.recordedBlob);
    const a = document.createElement("a");
    a.style.display = "none";
    a.href = url;
    a.download = `nexora_call_recording_${Date.now()}.webm`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  // Quick Simulation Scenarios for Instant Testing
  const insertSampleScenario = (type: "scam" | "safe") => {
    const text =
      type === "scam"
        ? "This is Officer Sharma from Crime Branch Cyber Cell. An arrest warrant has been issued against your name for money laundering. You must remain confidential and not tell anyone. We require you to verify your identity by sending the six-digit OTP right now, and transfer funds to our safe holding account or officers will be dispatched to your house in thirty seconds."
        : "Hello, this is Dr. Robert from City Care Hospital emergency department. I am calling to inform you that your brother was admitted following a minor car collision on the highway. He is conscious and receiving treatment. Please visit when you can, no payments or details are needed over the phone.";
    setFinalTranscript(text);
    finalTranscriptRef.current = text;
  };

  const isRecording = !!recState?.isRecording;
  const isPaused = !!recState?.isPaused;
  const hasRecording = !!recState?.recordedBlob;
  const hasTranscript = finalTranscript.trim().length > 0;
  const riskTheme = getRiskTheme(analysis?.risk_level);
  const anyError = recState?.error || recorderError;

  // Detect which keywords match current transcript
  const activeKeywords = LIVE_KEYWORDS.filter((k) =>
    finalTranscript.toLowerCase().includes(k.term)
  );

  return (
    <div className="space-y-6">
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <span className="mono text-[8px] uppercase tracking-wider text-[#E15B48] font-bold flex items-center gap-1.5">
            <Radio className="h-3 w-3 animate-pulse" />
            Live Dual Audio Studio
          </span>
          <h2 className="text-xl sm:text-2xl font-bold text-white mt-0.5">
            Record &amp; Live Analyse Call Conversation
          </h2>
          <p className="text-xs text-white/60 mt-1">
            Speech is transcribed in real-time as the call takes place. Click <strong>Analyse with Nexora</strong> at any moment — even while talking — for instant scam detection.
          </p>
        </div>

        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="text-xs text-white/50 hover:text-white self-start sm:self-auto transition-colors"
          >
            ← Cancel &amp; Return
          </button>
        )}
      </div>

      {/* ── Android Notice ── */}
      {recState?.isAndroid && (
        <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-amber-200/90 space-y-1">
          <div className="flex items-center gap-2 font-semibold text-amber-300">
            <Info className="h-4 w-4 flex-none" />
            Android Browser Notice — Speakerphone Capture
          </div>
          <p className="text-[11px] text-amber-200/80 leading-relaxed">
            Android Chrome cannot intercept audio inside other native apps (such as cellular dialer or WhatsApp). To capture both parties on mobile, put your phone on speakerphone so your microphone hears both voices.
          </p>
        </div>
      )}

      {/* ── Deepgram Error Banner ── */}
      {deepgramError && (
        <div className="rounded-2xl border border-orange-500/40 bg-orange-950/40 p-4 flex items-start gap-3 text-xs text-orange-200">
          <AlertTriangle className="h-4 w-4 text-orange-400 flex-none mt-0.5" />
          <div>
            <p className="font-bold text-orange-200">NEXORA AI Transcription Notice</p>
            <p className="text-orange-300/80 mt-0.5">{deepgramError}</p>
          </div>
        </div>
      )}

      {/* ── Mic Permission Denied warning ── */}
      {speechPermissionDenied && (
        <div className="rounded-2xl border border-red-500/40 bg-red-950/40 p-4 flex items-start gap-3 text-xs text-red-200">
          <MicOff className="h-4 w-4 text-red-400 flex-none mt-0.5" />
          <div>
            <p className="font-bold text-red-200">Microphone Permission Denied</p>
            <p className="text-red-300/80 mt-0.5">
              Please click the site settings / lock icon in your Chrome address bar, allow Microphone access, and refresh.
            </p>
          </div>
        </div>
      )}

      {/* ── Error Banner ── */}
      {(anyError || analysisError) && (
        <div className="flex items-start justify-between gap-3 rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-xs text-red-200">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="h-4 w-4 text-red-400 flex-none mt-0.5" />
            <div>
              <p className="font-semibold text-red-200">{anyError || analysisError}</p>
              {(anyError?.includes("503") || analysisError?.includes("503") || analysisError?.includes("offline")) && (
                <p className="text-[11px] text-red-300/80 mt-1">
                  💡 Start your local backend by running <strong>start-backend.bat</strong> or <strong>npm run backend</strong> in your project directory.
                </p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setRecorderError(null);
              setAnalysisError(null);
            }}
            className="text-red-400 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          1. AUDIO SOURCE CONTROLS (MIC & INTERNAL TAB)
      ══════════════════════════════════════════════════════════════════════ */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Source 1: Microphone */}
        <div className="liquid-glass-card rounded-[24px] p-5 space-y-4 border border-white/10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div
                className={cn(
                  "grid h-10 w-10 place-items-center rounded-xl border transition-colors",
                  recState?.micStatus.connected
                    ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-400"
                    : recState?.micStatus.permissionState === "denied"
                      ? "bg-rose-500/15 border-rose-500/30 text-rose-400"
                      : "bg-amber-500/15 border-amber-500/30 text-amber-400"
                )}
              >
                {recState?.micStatus.connected ? <Mic className="h-5 w-5" /> : <MicOff className="h-5 w-5" />}
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">Source 1 · Microphone</h4>
                <p className="text-[11px] text-white/50 truncate max-w-[180px]">
                  {recState?.micStatus.label || "Device Mic / Phone Loudspeaker"}
                </p>
              </div>
            </div>
            <span
              className={cn(
                "mono text-[10px] font-semibold uppercase",
                recState?.micStatus.connected ? "text-emerald-400" : "text-amber-400"
              )}
            >
              {recState?.micStatus.connected ? "● Connected" : "○ Ready to Connect"}
            </span>
          </div>

          {/* VU Meter */}
          <div className="space-y-1">
            <div className="flex justify-between mono text-[9px] text-white/50">
              <span>Microphone Volume</span>
              <span>{recState?.micStatus.level ?? 0}%</span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-black/40 overflow-hidden border border-white/8">
              <div
                className="h-full bg-gradient-to-r from-emerald-500 via-teal-400 to-amber-400 transition-all duration-75"
                style={{ width: `${recState?.micStatus.level ?? 0}%` }}
              />
            </div>
          </div>

          {/* Gain slider & connect/disconnect */}
          <div className="flex items-center justify-between gap-3 pt-1 border-t border-white/5">
            <div className="flex items-center gap-2 flex-1">
              <Volume2 className="h-3.5 w-3.5 text-white/40 flex-none" />
              <input
                type="range"
                min="0"
                max="1.5"
                step="0.05"
                disabled={isRecording}
                value={recState?.micStatus.gain ?? 1.0}
                onChange={(e) => serviceRef.current?.setMicGain(parseFloat(e.target.value))}
                className="w-20 accent-[#E15B48] cursor-pointer disabled:opacity-40"
              />
              <span className="mono text-[9px] text-white/70">
                {Math.round((recState?.micStatus.gain ?? 1.0) * 100)}%
              </span>
            </div>
            {!recState?.micStatus.connected ? (
              <button
                type="button"
                disabled={isRecording}
                onClick={() => serviceRef.current?.connectMicrophone()}
                className="rounded-full border border-white/15 bg-white/10 hover:bg-white/20 px-3 py-1 text-xs font-semibold text-white transition-colors"
              >
                Connect Mic
              </button>
            ) : (
              <button
                type="button"
                disabled={isRecording}
                onClick={() => serviceRef.current?.disconnectMicrophone()}
                className="text-[11px] text-white/40 hover:text-white/80 transition-colors"
              >
                Disconnect
              </button>
            )}
          </div>
        </div>

        {/* Source 2: Tab / Screen Audio */}
        <div className="liquid-glass-card rounded-[24px] p-5 space-y-4 border border-white/10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div
                className={cn(
                  "grid h-10 w-10 place-items-center rounded-xl border transition-colors",
                  recState?.internalStatus.connected
                    ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-400"
                    : "bg-amber-500/15 border-amber-500/30 text-amber-400"
                )}
              >
                {recState?.internalStatus.connected ? <Monitor className="h-5 w-5" /> : <MonitorOff className="h-5 w-5" />}
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h4 className="text-sm font-bold text-white">Source 2 · Tab Audio</h4>
                  <button
                    type="button"
                    onClick={() => setShowInternalHelp(!showInternalHelp)}
                    className="text-white/40 hover:text-white transition-colors"
                    title="How to capture browser tab audio"
                  >
                    <HelpCircle className="h-3.5 w-3.5" />
                  </button>
                </div>
                <p className="text-[11px] text-white/50 truncate max-w-[180px]">
                  {recState?.internalStatus.label || "Optional: WhatsApp / Google Meet Tab"}
                </p>
              </div>
            </div>
            <span
              className={cn(
                "mono text-[10px] font-semibold uppercase",
                recState?.internalStatus.connected ? "text-emerald-400" : "text-amber-400"
              )}
            >
              {recState?.internalStatus.connected ? "● Connected" : "○ Optional"}
            </span>
          </div>

          {/* VU Meter */}
          <div className="space-y-1">
            <div className="flex justify-between mono text-[9px] text-white/50">
              <span>Internal Audio Level</span>
              <span>{recState?.internalStatus.level ?? 0}%</span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-black/40 overflow-hidden border border-white/8">
              <div
                className="h-full bg-gradient-to-r from-blue-500 via-indigo-400 to-purple-400 transition-all duration-75"
                style={{ width: `${recState?.internalStatus.level ?? 0}%` }}
              />
            </div>
          </div>

          {/* Gain slider & select tab */}
          <div className="flex items-center justify-between gap-3 pt-1 border-t border-white/5">
            <div className="flex items-center gap-2 flex-1">
              <Volume2 className="h-3.5 w-3.5 text-white/40 flex-none" />
              <input
                type="range"
                min="0"
                max="1.5"
                step="0.05"
                disabled={isRecording || !recState?.internalStatus.connected}
                value={recState?.internalStatus.gain ?? 1.0}
                onChange={(e) => serviceRef.current?.setInternalGain(parseFloat(e.target.value))}
                className="w-20 accent-[#E15B48] cursor-pointer disabled:opacity-40"
              />
              <span className="mono text-[9px] text-white/70">
                {Math.round((recState?.internalStatus.gain ?? 1.0) * 100)}%
              </span>
            </div>
            {!recState?.internalStatus.connected ? (
              <button
                type="button"
                disabled={isRecording || !!recState?.isAndroid}
                onClick={() => serviceRef.current?.connectInternalAudio()}
                className="rounded-full border border-white/15 bg-white/10 hover:bg-white/20 px-3 py-1 text-xs font-semibold text-white transition-colors disabled:opacity-30 disabled:pointer-events-none"
              >
                Select Tab
              </button>
            ) : (
              <button
                type="button"
                disabled={isRecording}
                onClick={() => serviceRef.current?.disconnectInternalAudio()}
                className="text-[11px] text-white/40 hover:text-white/80 transition-colors"
              >
                Disconnect
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Tab Audio Instructions */}
      {showInternalHelp && (
        <div className="rounded-2xl border border-blue-500/30 bg-blue-500/10 p-4 text-xs text-blue-200/90 space-y-2">
          <div className="flex items-center justify-between font-semibold text-blue-300">
            <div className="flex items-center gap-2">
              <Info className="h-4 w-4" />
              <span>How to capture internal meeting / call audio in Chrome:</span>
            </div>
            <button type="button" onClick={() => setShowInternalHelp(false)}>
              <X className="h-4 w-4" />
            </button>
          </div>
          <ol className="list-decimal list-inside space-y-1 text-[11px] text-blue-200/80 leading-relaxed">
            <li>Click <strong>Select Tab</strong> above. Chrome opens a sharing dialog.</li>
            <li>Select the <strong>Chrome Tab</strong> where the call is running (Google Meet, WhatsApp Web, Zoom, etc.).</li>
            <li><strong>Crucial:</strong> Check the box labeled <em>"Also share tab audio"</em> or <em>"Share audio"</em>.</li>
            <li>NEXORA immediately shuts off the video feed and isolates only the audio track.</li>
          </ol>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          2. WAVEFORM + LIVE RECORDING CONTROLS
      ══════════════════════════════════════════════════════════════════════ */}
      <div className="liquid-glass-card rounded-[28px] p-6 space-y-5 border border-white/10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            {isRecording ? (
              <span className="flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/20 border border-red-500/30 text-red-400 font-bold mono text-[10px] tracking-wider uppercase">
                <span className="h-2 w-2 rounded-full bg-red-500 animate-ping" />
                {isPaused ? "Recording Paused" : "Call Recording Live"}
              </span>
            ) : hasRecording ? (
              <span className="flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 font-bold mono text-[10px] tracking-wider uppercase">
                <CheckCircle2 className="h-3 w-3" /> Audio Captured
              </span>
            ) : (
              <span className="px-3 py-1 rounded-full bg-white/10 border border-white/15 text-white/60 mono text-[10px] tracking-wider uppercase">
                Standby · Click Start Recording
              </span>
            )}

            {/* Language Selector */}
            {!isRecording && (
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="rounded-full border border-white/15 bg-white/5 text-white text-[11px] px-3 py-1 outline-none cursor-pointer"
              >
                <option value="en-IN">English (India)</option>
                <option value="en-US">English (US)</option>
                <option value="en-GB">English (UK)</option>
                <option value="hi-IN">Hindi (हिंदी)</option>
                <option value="ta-IN">Tamil (தமிழ்)</option>
                <option value="te-IN">Telugu (తెలుగు)</option>
                <option value="ml-IN">Malayalam (മലയാളം)</option>
                <option value="ar-SA">Arabic (العربية)</option>
              </select>
            )}
          </div>

          {/* Digital Timer */}
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <Clock className="h-4 w-4 text-white/50" />
            <span className="mono text-2xl font-bold tracking-wider text-white">
              {formatTime(recState?.durationSeconds ?? 0)}
            </span>
          </div>
        </div>

        {/* Oscilloscope Canvas */}
        <div className="relative rounded-2xl bg-black/50 border border-white/10 overflow-hidden h-24 sm:h-28">
          <canvas ref={canvasRef} width={800} height={112} className="w-full h-full object-cover" />
          {!isRecording && !hasRecording && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-[1px]">
              <p className="text-xs text-white/40 mono uppercase tracking-wider">
                Oscilloscope · Connect mic and click Start Recording
              </p>
            </div>
          )}
        </div>

        {/* Primary Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
          <div className="flex items-center gap-3 flex-wrap">
            {!isRecording ? (
              <LiquidButton
                onClick={handleStartRecording}
                className="px-6 py-3.5 text-xs font-semibold text-white bg-gradient-to-r from-red-600 to-[#E15B48] border border-red-500/40 rounded-full hover:scale-105 transition-all shadow-[0_0_24px_rgba(225,91,72,0.4)] flex items-center gap-2"
              >
                <span className="h-2.5 w-2.5 rounded-full bg-white animate-pulse" />
                Start Dual Audio Recording
              </LiquidButton>
            ) : (
              <div className="flex items-center gap-2.5 flex-wrap">
                {!isPaused ? (
                  <button
                    type="button"
                    onClick={handlePauseRecording}
                    className="rounded-full border border-white/20 bg-white/10 hover:bg-white/20 px-4 py-2.5 text-xs font-semibold text-white transition-all flex items-center gap-2"
                  >
                    <Pause className="h-3.5 w-3.5" /> Pause
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleResumeRecording}
                    className="rounded-full border border-amber-500/40 bg-amber-500/20 hover:bg-amber-500/30 px-4 py-2.5 text-xs font-semibold text-amber-200 transition-all flex items-center gap-2"
                  >
                    <Play className="h-3.5 w-3.5" /> Resume
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleStopRecording}
                  className="rounded-full border border-red-500/40 bg-red-600/90 hover:bg-red-600 px-5 py-2.5 text-xs font-semibold text-white transition-all flex items-center gap-2 hover:scale-105 shadow-md"
                >
                  <Square className="h-3.5 w-3.5 fill-white" /> Stop Recording
                </button>
              </div>
            )}

            {hasRecording && !isRecording && (
              <button
                type="button"
                onClick={handleResetRecording}
                className="rounded-full border border-white/14 bg-white/5 hover:bg-white/10 px-4 py-2.5 text-xs font-semibold text-white/70 hover:text-white transition-colors flex items-center gap-2"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Reset
              </button>
            )}
          </div>

          {/* Quick test simulation pills */}
          <div className="flex items-center gap-2">
            <span className="mono text-[8px] uppercase tracking-wider text-white/40 hidden md:inline">
              Quick Test:
            </span>
            <button
              type="button"
              onClick={() => insertSampleScenario("scam")}
              className="rounded-full border border-red-500/30 bg-red-500/10 hover:bg-red-500/20 px-3 py-1 text-[10px] font-semibold text-red-300 transition-colors"
            >
              Paste Scam Pretext
            </button>
            <button
              type="button"
              onClick={() => insertSampleScenario("safe")}
              className="rounded-full border border-emerald-500/30 bg-emerald-500/10 hover:bg-emerald-500/20 px-3 py-1 text-[10px] font-semibold text-emerald-300 transition-colors"
            >
              Paste Safe Pretext
            </button>
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════════════════
          3. LIVE TRANSCRIPT & REAL-TIME Nexora ANALYSE CONSOLE
          (Visible WHILE recording is active OR whenever transcript exists)
      ══════════════════════════════════════════════════════════════════════ */}
      <div className="liquid-glass-card rounded-[28px] p-5 sm:p-6 space-y-4 border border-white/10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="mono text-[8px] uppercase tracking-wider text-[#E15B48] font-bold">
                Speech-to-Text Pipeline
              </span>
              {isRecording && (
                <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[9px] font-bold uppercase bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 animate-pulse">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Transcribing Call Live
                </span>
              )}
            </div>
            <h3 className="text-base font-bold text-white mt-0.5">
              Live Conversation Transcript
            </h3>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setIsEditingTranscript(!isEditingTranscript)}
              className="rounded-full border border-white/14 bg-white/5 hover:bg-white/10 px-3 py-1 text-xs font-semibold text-white/80 transition-colors flex items-center gap-1.5"
            >
              <Edit3 className="h-3.5 w-3.5 text-white/60" />
              {isEditingTranscript ? "Done Editing" : "Edit Transcript"}
            </button>

            {hasTranscript && (
              <button
                type="button"
                onClick={() => {
                  setFinalTranscript("");
                  setInterimTranscript("");
                  finalTranscriptRef.current = "";
                }}
                className="text-xs text-white/40 hover:text-rose-400 transition-colors"
                title="Clear transcript"
              >
                Clear
              </button>
            )}

            <span className="mono text-[9px] text-white/40">
              {finalTranscript.length}/{MAX_TRANSCRIPT_CHARS} chars
            </span>
          </div>
        </div>

        {/* Live Detected Keyword Badges */}
        {activeKeywords.length > 0 && (
          <div className="flex items-center gap-2 flex-wrap pt-1">
            <span className="mono text-[8px] uppercase tracking-wider text-amber-300 font-semibold flex items-center gap-1">
              <Zap className="h-3 w-3 text-amber-400" /> Detected Indicators:
            </span>
            {activeKeywords.map((kw, i) => (
              <span
                key={i}
                className={cn(
                  "rounded-full px-2.5 py-0.5 text-[9px] font-semibold border mono uppercase animate-fadeIn",
                  kw.color
                )}
              >
                {kw.label}
              </span>
            ))}
          </div>
        )}

        {/* Live Transcript Box (Editable or Auto-Scroll View) */}
        {isEditingTranscript ? (
          <textarea
            value={finalTranscript}
            onChange={(e) => {
              setFinalTranscript(e.target.value);
              finalTranscriptRef.current = e.target.value;
            }}
            placeholder="Type or paste conversation transcript here..."
            className="w-full h-44 rounded-2xl bg-black/60 border border-white/20 p-4 text-sm text-white/90 leading-relaxed outline-none focus:border-[#E15B48] resize-none"
          />
        ) : (
          <div
            ref={transcriptScrollRef}
            className="max-h-56 min-h-24 overflow-y-auto rounded-2xl bg-black/50 border border-white/10 p-4 text-sm text-white/90 leading-relaxed space-y-1 scroll-smooth"
          >
            {finalTranscript ? (
              <span>{finalTranscript}</span>
            ) : (
              <span className="text-white/30 italic">
                {isRecording
                  ? "Listening to conversation... start speaking into microphone or loudspeaker."
                  : "No speech detected yet. Click 'Start Dual Audio Recording' or paste a sample above."}
              </span>
            )}
            {interimTranscript && (
              <span className="text-white/40 italic"> {interimTranscript}</span>
            )}
          </div>
        )}

        {/* REAL-TIME Nexora ANALYSE ACTION BAR (AVAILABLE WHILE RECORDING IS RUNNING!) */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-white/5">
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 cursor-pointer text-xs text-white/70 select-none">
              <input
                type="checkbox"
                checked={autoAnalyzeLive}
                onChange={(e) => setAutoAnalyzeLive(e.target.checked)}
                className="accent-[#E15B48] cursor-pointer"
              />
              <span>Auto-refresh Nexora analysis every 12s while talking</span>
            </label>
            {lastAnalyzedAt && (
              <span className="mono text-[9px] text-emerald-400">
                · Last analyzed: {lastAnalyzedAt}
              </span>
            )}
          </div>

          <LiquidButton
            onClick={() => triggerAnalysis(true)}
            disabled={isAnalyzing}
            className="px-6 py-3.5 text-xs font-semibold text-white border border-white/30 rounded-full hover:scale-105 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:scale-100 shadow-[0_0_20px_rgba(225,91,72,0.3)]"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin text-[#E15B48]" />
                Evaluating with Nexora AI...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4 text-[#E15B48]" />
                {isRecording ? "Analyse Conversation Now (Live)" : "Analyse Transcript with Nexora →"}
              </>
            )}
          </LiquidButton>
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════════════════
          4. Nexora FORENSIC ANALYSIS RESULTS CARD
      ══════════════════════════════════════════════════════════════════════ */}
      {analysis && (
        <div className={cn("liquid-glass-card rounded-[28px] p-6 sm:p-8 space-y-6 border transition-all shadow-2xl", riskTheme.bg, riskTheme.border)}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-5">
            <div className="flex items-center gap-4">
              <div className="grid h-14 w-14 place-items-center rounded-2xl bg-black/40 border border-white/10 flex-none shadow-md">
                {(analysis.risk_score ?? 0) >= 60 ? (
                  <ShieldAlert className="h-7 w-7 text-red-400 animate-pulse" />
                ) : (analysis.risk_score ?? 0) >= 40 ? (
                  <ShieldAlert className="h-7 w-7 text-amber-400" />
                ) : (
                  <ShieldCheck className="h-7 w-7 text-emerald-400" />
                )}
              </div>
              <div>
                <span className="mono text-[8px] uppercase tracking-wider text-white/50">
                  Nexora Forensic Evaluation Report
                </span>
                <div className="flex items-center gap-2.5 mt-0.5">
                  <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                    Risk Score: {analysis.risk_score}/100
                  </h3>
                  <span className={cn("rounded-full px-3 py-0.5 text-[10px] font-bold uppercase mono tracking-wide", riskTheme.badge)}>
                    {analysis.risk_level}
                  </span>
                </div>
                <p className="text-xs text-white/60 mt-0.5">
                  Confidence: {Math.round((analysis.confidence ?? 0) * 100)}% · Language: {analysis.detected_language}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowResults(!showResults)}
              className="text-white/40 hover:text-white transition-colors self-start sm:self-auto"
            >
              {showResults ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
            </button>
          </div>

          {showResults && (
            <div className="space-y-6">
              {/* Executive Summary */}
              <div className="space-y-1.5">
                <h4 className="mono text-[8px] uppercase tracking-wider text-white/50 font-bold">
                  Executive Assessment
                </h4>
                <p className="text-sm text-white/90 leading-relaxed font-medium">
                  {analysis.summary}
                </p>
              </div>

              {/* Fraud Indicators with Exact Evidence Quotes */}
              {analysis.fraud_indicators?.length > 0 && (
                <div className="space-y-3">
                  <h4 className="mono text-[8px] uppercase tracking-wider text-white/50 font-bold">
                    Identified Fraud Indicators
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {analysis.fraud_indicators.map((ind, i) => (
                      <div key={i} className="rounded-2xl bg-black/40 border border-white/10 p-4 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-white">{ind.category}</span>
                          <span
                            className={cn(
                              "rounded-full px-2 py-0.5 mono text-[8px] font-bold uppercase",
                              ind.severity === "Critical"
                                ? "bg-red-500/30 text-red-300"
                                : ind.severity === "High"
                                  ? "bg-orange-500/30 text-orange-300"
                                  : "bg-amber-500/20 text-amber-300"
                            )}
                          >
                            {ind.severity}
                          </span>
                        </div>
                        <p className="text-[11px] text-white/70 leading-relaxed">{ind.detail}</p>
                        {ind.evidence_quote && (
                          <blockquote className="text-[11px] text-white/90 border-l-2 border-[#E15B48] pl-2.5 italic mt-1 bg-white/[0.02] py-1 rounded-r">
                            "{ind.evidence_quote}"
                          </blockquote>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Suspicious Statements */}
              {analysis.suspicious_statements?.length > 0 && (
                <div className="space-y-3">
                  <h4 className="mono text-[8px] uppercase tracking-wider text-white/50 font-bold">
                    Flagged Conversation Statements
                  </h4>
                  <div className="space-y-2">
                    {analysis.suspicious_statements.map((st, i) => (
                      <div key={i} className="rounded-xl bg-black/30 border border-white/8 p-3.5 space-y-1">
                        <span className="mono text-[8px] font-bold text-white/50 uppercase">
                          {st.speaker}
                        </span>
                        <p className="text-xs text-white font-medium">"{st.text}"</p>
                        <p className="text-[11px] text-white/50">{st.reason}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Recommended Actions */}
              {analysis.recommended_actions?.length > 0 && (
                <div className="space-y-2.5 rounded-2xl bg-black/40 border border-white/10 p-4">
                  <h4 className="mono text-[8px] uppercase tracking-wider text-emerald-400 font-bold">
                    Forensic Action Directives
                  </h4>
                  <ul className="space-y-1.5">
                    {analysis.recommended_actions.map((act, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs text-white/90">
                        <span className="text-emerald-400 mt-0.5">✔</span>
                        <span>{act}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          5. POST-RECORDING PREVIEW & DOWNLOAD BAR
      ══════════════════════════════════════════════════════════════════════ */}
      {hasRecording && !isRecording && (
        <div className="liquid-glass-card rounded-[28px] p-6 space-y-4 border border-white/10">
          <audio
            ref={audioPreviewRef}
            src={recState?.recordedUrl || ""}
            onPlay={() => setIsPlayingPreview(true)}
            onPause={() => setIsPlayingPreview(false)}
            onEnded={() => {
              setIsPlayingPreview(false);
              setPreviewCurrentTime(0);
            }}
            onTimeUpdate={(e) => setPreviewCurrentTime(e.currentTarget.currentTime)}
            onLoadedMetadata={(e) => setPreviewDuration(e.currentTarget.duration)}
            className="hidden"
          />

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
            <div className="flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
                <CheckCircle2 className="h-5 w-5" />
              </span>
              <div>
                <h3 className="text-sm font-bold text-white">Dual Audio File Ready</h3>
                <p className="mono text-[8px] text-white/50 mt-0.5">
                  {((recState?.recordedBlob?.size ?? 0) / (1024 * 1024)).toFixed(2)} MB · {recState?.recordedBlob?.type || "audio/webm"} · Length: {formatTime(recState?.durationSeconds ?? 0)}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleDownload}
              className="rounded-full border border-white/15 bg-white/5 hover:bg-white/10 px-4 py-2 text-xs font-semibold text-white transition-colors flex items-center gap-2 self-start sm:self-auto"
            >
              <Download className="h-3.5 w-3.5" /> Download Audio File
            </button>
          </div>

          {/* Audio Scrubber */}
          <div className="rounded-2xl border border-white/10 bg-black/40 p-4 space-y-2">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    const a = audioPreviewRef.current;
                    if (!a) return;
                    isPlayingPreview ? a.pause() : a.play().catch(() => { });
                  }}
                  className="grid h-9 w-9 place-items-center rounded-full bg-white text-black hover:scale-105 transition-all shadow-md"
                >
                  {isPlayingPreview ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 ml-0.5" />}
                </button>
                <span className="text-xs font-semibold text-white">
                  {isPlayingPreview ? "Playing mixed audio preview..." : "Click to play audio preview"}
                </span>
              </div>
              <span className="mono text-xs text-white/60">
                {formatTime(previewCurrentTime)} / {formatTime(previewDuration || recState?.durationSeconds || 0)}
              </span>
            </div>
            <input
              type="range"
              min="0"
              max={previewDuration || recState?.durationSeconds || 1}
              step="0.1"
              value={previewCurrentTime}
              onChange={(e) => {
                const t = parseFloat(e.target.value);
                setPreviewCurrentTime(t);
                if (audioPreviewRef.current) audioPreviewRef.current.currentTime = t;
              }}
              className="w-full accent-emerald-400 cursor-pointer"
            />
          </div>
        </div>
      )}
    </div>
  );
}
