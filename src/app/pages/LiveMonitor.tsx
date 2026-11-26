import {
  Activity,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Clock3,
  FileAudio,
  FlaskConical,
  History,
  Lock,
  Mic,
  Monitor,
  Pause,
  Play,
  RotateCcw,
  Save,
  ScanText,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Upload,
  Waypoints,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "../../utils/cn";
import { riskLevel, scenarios, type Scenario } from "../../lib/data";
import { LiveDot, RiskBadge, RiskRing, ScoreBar, Toggle, Waveform } from "../../components/ui";
import { ActionButton, formatDuration, PageHeader, Panel, StatusPill } from "../ui";
import {
  api,
  LiveAudioCaptureService,
  LiveScreenCaptureService,
  connectLiveWebSocket,
  type LiveTranscriptItem,
  type AnalysisResult,
} from "../../lib/api";

const SUSPICIOUS = [
  "warrant",
  "urgent",
  "confidential",
  "£4,850",
  "evidence holding",
  "don't speak",
  "cannot discuss",
  "not safe",
  "read it back",
  "six-digit",
  "code",
  "thirty seconds",
  "don't send",
  "fraud team",
  "inspector",
  "police",
  "transfer",
  "otp",
  "password",
  "pin",
  "account",
  "safe account",
  "arrest",
];
const SUSPICIOUS_TEST = new RegExp(`^(${SUSPICIOUS.map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})$`, "i");

function Highlight({ text }: { text: string }) {
  const re = new RegExp(`(${SUSPICIOUS.map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "gi");
  return (
    <>
      {text.split(re).map((part, i) =>
        SUSPICIOUS_TEST.test(part) ? (
          <mark key={i} className="rounded-[2px] px-[1px] text-[#f5f5f7]" style={{ background: "rgba(255,120,104,.18)" }}>
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  );
}

export function LiveMonitor({
  monitoring,
  onMonitoring,
  mic,
  screen,
  onMic,
  onScreen,
  seconds,
  scenarioId,
  onScenario,
  onOpenSimulator,
  onSaveIncident,
}: {
  monitoring: boolean;
  onMonitoring: (v: boolean) => void;
  mic: boolean;
  screen: boolean;
  onMic: (v: boolean) => void;
  onScreen: (v: boolean) => void;
  seconds: number;
  scenarioId: string;
  onScenario: (id: string) => void;
  onOpenSimulator: () => void;
  onSaveIncident: () => void;
}) {
  const [mode, setMode] = useState<"live" | "simulated" | "upload">("live");
  const scenario = scenarios.find((s) => s.id === scenarioId) ?? scenarios[0];

  // Simulation state
  const [step, setStep] = useState(5);
  const [playing, setPlaying] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const transcriptRef = useRef<HTMLDivElement>(null);

  // Live hardware state
  const [liveMicActive, setLiveMicActive] = useState(false);
  const [liveScreenActive, setLiveScreenActive] = useState(false);
  const [micStatus, setMicStatus] = useState<"idle" | "listening" | "transcribing" | "error">("idle");
  const [deviceError, setDeviceError] = useState<string | null>(null);

  // Dynamic analysis & live transcript state
  const [liveTranscript, setLiveTranscript] = useState<LiveTranscriptItem[]>([]);
  const [liveScreenText, setLiveScreenText] = useState("");
  const [liveScreenLines, setLiveScreenLines] = useState<{ text: string; flag?: boolean; strong?: boolean }[]>([]);
  const [liveAnalysis, setLiveAnalysis] = useState<AnalysisResult | null>(null);
  const [savingRecord, setSavingRecord] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [uploadingAudio, setUploadingAudio] = useState(false);

  // Service refs
  const audioServiceRef = useRef<LiveAudioCaptureService | null>(null);
  const screenServiceRef = useRef<LiveScreenCaptureService | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const sessionId = useRef(`session-${Date.now()}`).current;

  // 1. Connect WebSocket for live telemetry
  useEffect(() => {
    const ws = connectLiveWebSocket((msg) => {
      if (msg.type === "TRANSCRIPT_UPDATE" && msg.turn) {
        setLiveTranscript((prev) => {
          // Avoid duplicate additions
          if (prev.some((p) => p.text === msg.turn.text && p.timestamp === msg.turn.timestamp)) return prev;
          return [...prev, msg.turn];
        });
        if (msg.analysis) {
          setLiveAnalysis(msg.analysis);
        }
      } else if (msg.type === "ANALYSIS_UPDATE" && msg.analysis) {
        setLiveAnalysis(msg.analysis);
      } else if (msg.type === "SCREEN_OCR_UPDATE" && msg.screen_text) {
        setLiveScreenText(msg.screen_text);
        if (msg.analysis) setLiveAnalysis(msg.analysis);
      }
    });

    return () => {
      ws.disconnect();
    };
  }, []);

  // 2. Initialize or cleanup Audio Capture Service
  useEffect(() => {
    audioServiceRef.current = new LiveAudioCaptureService(
      sessionId,
      (newTurn) => {
        setLiveTranscript((prev) => [...prev, newTurn]);
        // Trigger contextual analysis
        api
          .analyze([...liveTranscript, newTurn], liveScreenText, "Active Window", sessionId)
          .then((res) => {
            setLiveAnalysis(res);
          })
          .catch(() => {});
      },
      (err) => {
        setDeviceError(err);
        setLiveMicActive(false);
        onMic(false);
      },
      (status) => {
        setMicStatus(status);
      }
    );

    return () => {
      audioServiceRef.current?.stop();
    };
  }, [sessionId, liveScreenText, liveTranscript, onMic]);

  // 3. Initialize Screen Capture Service
  useEffect(() => {
    screenServiceRef.current = new LiveScreenCaptureService(
      sessionId,
      (text, lines) => {
        setLiveScreenText(text);
        setLiveScreenLines(lines);
      },
      (err) => {
        setDeviceError(err);
        setLiveScreenActive(false);
        onScreen(false);
      }
    );

    return () => {
      screenServiceRef.current?.stop();
    };
  }, [sessionId, onScreen]);

  // 4. Handle Start Live Protection
  const startLiveProtection = async () => {
    setDeviceError(null);
    onMonitoring(true);
    setMode("live");

    const micOk = await audioServiceRef.current?.start();
    if (micOk) {
      setLiveMicActive(true);
      onMic(true);
    }
  };

  const stopMonitoring = () => {
    audioServiceRef.current?.stop();
    screenServiceRef.current?.stop();
    setLiveMicActive(false);
    setLiveScreenActive(false);
    onMic(false);
    onScreen(false);
    onMonitoring(false);
    setPlaying(false);
  };

  const toggleScreenAnalysis = async () => {
    if (liveScreenActive) {
      screenServiceRef.current?.stop();
      setLiveScreenActive(false);
      onScreen(false);
    } else {
      setDeviceError(null);
      const ok = await screenServiceRef.current?.start();
      if (ok) {
        setLiveScreenActive(true);
        onScreen(true);
      }
    }
  };

  // 5. Handle simulated scenario stepping
  useEffect(() => {
    if (mode === "simulated") {
      setStep(4);
      setPlaying(false);
      setDismissed(false);
    }
  }, [scenarioId, mode]);

  useEffect(() => {
    if (mode !== "simulated" || !playing || !monitoring) return;
    const t = window.setInterval(() => {
      setStep((s) => {
        if (s >= scenario.script.length) {
          setPlaying(false);
          return s;
        }
        return s + 1;
      });
    }, 2600);
    return () => window.clearInterval(t);
  }, [mode, playing, monitoring, scenario.script.length]);

  useEffect(() => {
    setDismissed(false);
  }, [step, liveAnalysis?.risk_score]);

  useEffect(() => {
    const el = transcriptRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [step, liveTranscript.length]);

  // Handle Audio File Upload (Demo Mode)
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingAudio(true);
    setDeviceError(null);
    setMode("upload");
    onMonitoring(true);

    try {
      const res = await api.transcribeChunk(file, sessionId, "caller");
      if (res.turn) {
        setLiveTranscript((prev) => [...prev, res.turn]);
      }
      if (res.analysis) {
        setLiveAnalysis(res.analysis);
      }
    } catch (err: any) {
      setDeviceError(`Audio processing failed: ${err.message || "Invalid audio file"}`);
    } finally {
      setUploadingAudio(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  // Save Incident to SQLite database
  const handleSaveToIncidentHistory = async () => {
    setSavingRecord(true);
    try {
      const currentRisk = liveAnalysis?.risk_score ?? score;
      const currentLevel = liveAnalysis?.risk_level ?? level.toUpperCase();
      const currentExplanation =
        liveAnalysis?.explanation ??
        (scenario.emergency
          ? "Legitimate emergency context recognized. Alarm suppressed."
          : scenario.assessment[0] ?? "Analysis based on voice and screen context.");

      await api.saveIncident({
        id: `INC-${Math.floor(1000 + Math.random() * 9000)}`,
        session_id: sessionId,
        timestamp: "Today · Just now",
        channel: mode === "live" ? "Live Microphone Protection" : mode === "upload" ? "Uploaded Audio Recording" : scenario.channel,
        caller: mode === "live" ? "Live Inbound Audio" : scenario.caller,
        caller_meta: mode === "live" ? "Live Microphone Telemetry" : scenario.callerMeta,
        risk: currentRisk,
        status: currentRisk >= 60 ? "Blocked" : "Reviewed",
        title:
          currentRisk >= 60
            ? "Live Coercion Attempt Detected"
            : scenario.emergency
            ? "Legitimate Emergency Context (Safe)"
            : "Live Monitored Session",
        summary: currentExplanation,
        explanation: currentExplanation,
        recommended_action: liveAnalysis?.recommended_action ?? scenario.nextSteps[0] ?? "Verify identity independently.",
        transcript: mode === "live" || mode === "upload" ? liveTranscript : visible,
        indicators: liveAnalysis?.indicators?.length
          ? liveAnalysis.indicators
          : scenario.indicators.slice(0, shownVoice + shownScreen),
        next_steps: liveAnalysis?.next_steps ?? scenario.nextSteps,
      });

      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 2500);
      onSaveIncident();
    } catch (err) {
      console.warn("Failed to save incident record", err);
    } finally {
      setSavingRecord(false);
    }
  };

  // Determine current display values
  const isLiveOrUpload = mode === "live" || mode === "upload";
  const visible = isLiveOrUpload
    ? liveTranscript
    : scenario.script.slice(0, Math.max(1, step));

  const current = visible[visible.length - 1] ?? scenario.script[0];

  const score = isLiveOrUpload
    ? (liveAnalysis?.risk_score ?? (visible.length ? 15 : 0))
    : (liveAnalysis?.risk_score ?? visible.reduce((max, line) => Math.max(max, line.risk ?? 0), 4));

  const level = riskLevel(score);
  const high = score >= 60;
  const isEmergency = isLiveOrUpload
    ? (liveAnalysis?.emergency_context ?? false)
    : (scenario.emergency ?? false);

  const voiceIndicators = isLiveOrUpload
    ? (liveAnalysis?.indicators?.filter((i) => i.kind === "voice") ?? [])
    : scenario.indicators.filter((i) => i.kind === "voice");

  const screenIndicators = isLiveOrUpload
    ? (liveAnalysis?.indicators?.filter((i) => i.kind === "screen") ?? [])
    : scenario.indicators.filter((i) => i.kind === "screen");

  const shownVoice = Math.max(1, voiceIndicators.length || 1);
  const shownScreen = Math.max(1, screenIndicators.length || 1);

  const replay = () => {
    setStep(1);
    setDismissed(false);
    onMonitoring(true);
    setPlaying(true);
  };

  return (
    <div className="space-y-3.5">
      {/* Hidden file input for audio upload demo */}
      <input
        ref={fileInputRef}
        type="file"
        accept="audio/*"
        className="hidden"
        onChange={handleFileUpload}
      />

      <PageHeader
        eyebrow={
          mode === "live"
            ? "Live Protection · Real-Time AI Defense"
            : mode === "upload"
            ? "Audio Demo · Uploaded Recording Analysis"
            : "Live Monitor · Simulated Session"
        }
        meta={
          <>
            <StatusPill tone={monitoring && (mic || liveMicActive) ? "live" : "neutral"}>
              {liveMicActive ? "Live Mic: Active" : monitoring ? "Monitoring: Listening" : "Paused"}
            </StatusPill>
            {liveScreenActive && (
              <StatusPill tone="good">
                <ScanText className="h-2.5 w-2.5" /> Screen OCR Active
              </StatusPill>
            )}
            <StatusPill tone="neutral">
              <Lock className="h-2.5 w-2.5" /> Zero Cloud Storage · Edge Privacy
            </StatusPill>
          </>
        }
        title="Live Coercion & Vishing Shield."
        body="Autonomous dual-stream AI defense fusing live audio with real-time screen vision to stop coercion before money, passwords, or credentials are lost."
        actions={
          <>
            <ActionButton
              variant="ghost"
              icon={<Upload className="h-3 w-3" />}
              onClick={() => fileInputRef.current?.click()}
            >
              {uploadingAudio ? "Analyzing Audio..." : "Upload Audio Recording"}
            </ActionButton>
            <ActionButton
              variant={monitoring ? "danger" : "primary"}
              icon={monitoring ? <Pause className="h-3 w-3" /> : <ShieldCheck className="h-3 w-3" />}
              onClick={monitoring ? stopMonitoring : startLiveProtection}
            >
              {monitoring ? "Stop Monitoring" : "Start Live Protection"}
            </ActionButton>
          </>
        }
      />

      {/* Device Error Notification */}
      {deviceError && (
        <div className="flex items-center justify-between gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-[11px] text-red-200">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-red-400 flex-none" />
            <span>{deviceError}</span>
          </div>
          <button
            type="button"
            onClick={() => setDeviceError(null)}
            className="text-red-400 hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Mode Switcher & Session Control Bar */}
      <div className="app-card flex flex-col gap-3 p-3 sm:p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <span
              className="relative grid h-9 w-9 flex-none place-items-center rounded-full border text-[11px] font-semibold"
              style={
                isEmergency
                  ? { borderColor: "rgba(165,203,185,.3)", background: "rgba(165,203,185,.1)", color: "#a5cbb9" }
                  : { borderColor: "rgba(255,255,255,.14)", background: "rgba(255,255,255,.06)", color: "#f5f5f7" }
              }
            >
              {isEmergency ? "S" : mode === "live" ? "AI" : "?"}
              <span
                className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#111]"
                style={{ background: monitoring ? "#a5cbb9" : "#888" }}
              />
            </span>
            <div className="min-w-0">
              <p className="truncate text-[11.5px] font-semibold text-[#f5f5f7]">
                {mode === "live"
                  ? "Live Microphone Protection"
                  : mode === "upload"
                  ? "Uploaded Audio Recording"
                  : scenario.caller}
              </p>
              <p className="mono mt-0.5 truncate text-[7.5px] uppercase tracking-[0.06em] text-[#f5f5f75c]">
                {mode === "live"
                  ? "Browser getUserMedia · Edge Inference < 200ms"
                  : mode === "upload"
                  ? "Chunked Whisper STT + GPT-4o-mini Evaluation"
                  : scenario.callerMeta}
              </p>
            </div>
            <span className="mono hidden rounded-full border border-white/10 bg-white/4 px-2 py-0.5 text-[7px] uppercase tracking-[0.08em] text-[#f5f5f766] sm:block">
              {mode === "live" ? "Real-Time Input" : mode === "upload" ? "Uploaded File" : "Pre-recorded Scenario"}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-1.5 sm:flex">
              <Clock3 className="h-3 w-3 text-[#f5f5f766]" strokeWidth={1.7} />
              <span className="mono text-[9px] tabular-nums text-[#f5f5f7a8]">{formatDuration(seconds)}</span>
            </div>

            {/* Mode Controls */}
            {mode === "simulated" ? (
              <div className="flex items-center gap-1">
                <span className="mono mr-1 rounded-full border border-white/10 px-2 py-1 text-[7.5px] uppercase tracking-[0.08em] text-[#f5f5f766]">
                  Turn {Math.min(step, scenario.script.length)} / {scenario.script.length}
                </span>
                <button
                  type="button"
                  aria-label="Previous turn"
                  onClick={() => setStep((s) => Math.max(1, s - 1))}
                  className="grid h-7 w-7 place-items-center rounded-full border border-white/12 text-[#f5f5f7a8] transition-colors hover:border-white/30 hover:text-white"
                >
                  <ChevronLeft className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!monitoring) onMonitoring(true);
                    if (step >= scenario.script.length) setStep(1);
                    setPlaying((p) => !p);
                  }}
                  className="mono flex h-7 items-center gap-1 rounded-full bg-[#f5f5f7] px-2.5 text-[7.5px] font-semibold uppercase tracking-[0.08em] text-black transition-colors hover:bg-white"
                >
                  {playing ? <Pause className="h-2.5 w-2.5" /> : <Play className="h-2.5 w-2.5" />}
                  {playing ? "Pause" : step >= scenario.script.length ? "Replay" : "Play"}
                </button>
                <button
                  type="button"
                  aria-label="Next turn"
                  onClick={() => setStep((s) => Math.min(scenario.script.length, s + 1))}
                  className="grid h-7 w-7 place-items-center rounded-full border border-white/12 text-[#f5f5f7a8] transition-colors hover:border-white/30 hover:text-white"
                >
                  <ChevronRight className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  aria-label="Reset session"
                  onClick={replay}
                  className="grid h-7 w-7 place-items-center rounded-full border border-white/12 text-[#f5f5f7a8] transition-colors hover:border-white/30 hover:text-white"
                >
                  <RotateCcw className="h-3 w-3" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <ActionButton
                  variant={liveScreenActive ? "danger" : "ghost"}
                  icon={<ScanText className="h-3 w-3" />}
                  onClick={toggleScreenAnalysis}
                >
                  {liveScreenActive ? "Stop Screen OCR" : "Start Screen Analysis"}
                </ActionButton>
              </div>
            )}
          </div>
        </div>

        {/* Input Mode Selector Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/6 pt-2.5">
          <div className="no-scrollbar flex items-center gap-1 overflow-x-auto">
            <span className="mono mr-1 flex-none text-[6.5px] uppercase tracking-[0.1em] text-[#f5f5f74d]">
              Input Source
            </span>
            <button
              type="button"
              onClick={() => {
                setMode("live");
                if (!monitoring) startLiveProtection();
              }}
              className={cn(
                "mono flex flex-none items-center gap-1.5 rounded-full border px-2.5 py-1 text-[7px] uppercase tracking-[0.07em] transition-colors",
                mode === "live"
                  ? "border-white/30 bg-white/15 text-white font-semibold"
                  : "border-white/10 text-[#f5f5f766] hover:text-[#f5f5f7d9]"
              )}
            >
              <Mic className="h-2.5 w-2.5 text-emerald-400" />
              Live Microphone
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className={cn(
                "mono flex flex-none items-center gap-1.5 rounded-full border px-2.5 py-1 text-[7px] uppercase tracking-[0.07em] transition-colors",
                mode === "upload"
                  ? "border-white/30 bg-white/15 text-white font-semibold"
                  : "border-white/10 text-[#f5f5f766] hover:text-[#f5f5f7d9]"
              )}
            >
              <FileAudio className="h-2.5 w-2.5 text-amber-400" />
              Audio Upload
            </button>

            <span className="mono mx-1 flex-none text-[6.5px] uppercase tracking-[0.1em] text-[#f5f5f74d]">
              Demo Scenarios:
            </span>
            {scenarios.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  setMode("simulated");
                  onScenario(s.id);
                  if (audioServiceRef.current) audioServiceRef.current.stop();
                }}
                className={cn(
                  "mono flex flex-none items-center gap-1.5 rounded-full border px-2 py-1 text-[7px] uppercase tracking-[0.07em] transition-colors",
                  mode === "simulated" && s.id === scenarioId
                    ? "border-white/30 bg-white/15 text-white font-semibold"
                    : "border-white/10 text-[#f5f5f766] hover:text-[#f5f5f7d9]"
                )}
              >
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{
                    background: s.emergency ? "#a5cbb9" : s.risk >= 60 ? "#ff7868" : "#e8c07d",
                  }}
                />
                {s.name}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <span className="mono text-[6.5px] uppercase tracking-[0.1em] text-[#f5f5f74d]">Live Audio</span>
            <Toggle
              checked={mic || liveMicActive}
              onChange={(v) => {
                onMic(v);
                if (v) startLiveProtection();
                else audioServiceRef.current?.stop();
              }}
              label="Audio monitoring"
              disabled={!monitoring}
            />
            <span className="mono ml-1 text-[6.5px] uppercase tracking-[0.1em] text-[#f5f5f74d]">Screen OCR</span>
            <Toggle
              checked={screen || liveScreenActive}
              onChange={toggleScreenAnalysis}
              label="Screen monitoring"
              disabled={!monitoring}
            />
          </div>
        </div>
      </div>

      {/* ALERT BANNER: POTENTIAL SCAM DETECTED */}
      <div aria-live="polite">
        {high && !dismissed ? (
          <div className="animate-alert overflow-hidden rounded-xl border border-[#ff786845] bg-[#ff786809]">
            <div className="flex flex-col gap-3 p-3.5 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex items-start gap-2.5">
                <span className="grid h-8 w-8 flex-none place-items-center rounded-lg border border-[#ff78683d] bg-[#ff786814]">
                  <ShieldAlert className="h-4 w-4 text-[#ff7868]" strokeWidth={1.9} />
                </span>
                <div>
                  <p className="text-[13px] font-semibold tracking-[-0.01em] text-[#f5f5f7]">
                    POTENTIAL SCAM DETECTED · Risk Score {score}/100
                  </p>
                  <p className="mt-1 max-w-[80ch] text-[10.5px] leading-relaxed text-[#f5f5f7a8]">
                    {liveAnalysis?.explanation ??
                      "High-risk coercion patterns identified: caller impersonates an authority figure, creates artificial urgency, enforces secrecy, or requests credentials."}
                  </p>

                  {/* Detected Pattern Badges */}
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {(liveAnalysis?.detected_patterns?.length
                      ? liveAnalysis.detected_patterns
                      : ["AUTHORITY_IMPERSONATION", "ARTIFICIAL_URGENCY", "SECRECY_ENFORCEMENT"]
                    ).map((pat) => (
                      <span
                        key={pat}
                        className="mono flex items-center gap-1 rounded-full border border-[#ff786838] bg-[#ff786814] px-2 py-0.5 text-[7px] uppercase tracking-[0.08em] text-[#ff9a8f]"
                      >
                        <AlertTriangle className="h-2 w-2" />
                        {pat.replace(/_/g, " ")}
                      </span>
                    ))}
                  </div>

                  {/* Safety Guidance */}
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {(liveAnalysis?.next_steps?.slice(0, 2) ?? scenario.nextSteps.slice(0, 2)).map((s, i) => (
                      <span
                        key={s}
                        className="flex items-center gap-1.5 rounded-full border border-white/12 bg-black/25 px-2 py-1 text-[8.5px] text-[#f5f5f7b3]"
                      >
                        <span className="mono text-[6.5px] text-[#ff9a8f]">0{i + 1}</span>
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex flex-none items-center gap-1.5 pl-10 sm:pl-0">
                <ActionButton variant="danger" icon={<Pause className="h-2.5 w-2.5" />} onClick={stopMonitoring}>
                  Pause &amp; Verify
                </ActionButton>
                <ActionButton variant="subtle" onClick={() => setDismissed(true)}>
                  Dismiss
                </ActionButton>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 border-t border-[#ff786826] bg-black/20 px-3.5 py-1.5">
              <span className="mono text-[6.5px] uppercase tracking-[0.1em] text-[#ff9a8faa]">
                High-Risk Warning Active · Critical Coercion Indicators Identified
              </span>
              <span className="mono text-[6.5px] uppercase tracking-[0.1em] text-[#f5f5f752]">
                Threshold 60 · Current Score {score}
              </span>
            </div>
          </div>
        ) : (
          <div
            className="overflow-hidden rounded-xl border"
            style={
              isEmergency
                ? { borderColor: "rgba(165,203,185,.28)", background: "rgba(165,203,185,.055)" }
                : { borderColor: "rgba(255,255,255,.09)", background: "rgba(255,255,255,.022)" }
            }
          >
            <div className="flex flex-col gap-2 p-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2.5">
                <ShieldCheck
                  className={cn("h-4 w-4 flex-none", isEmergency ? "text-[#a5cbb9]" : "text-[#f5f5f78c]")}
                  strokeWidth={1.8}
                />
                <p className="text-[10.5px] leading-relaxed text-[#f5f5f7b3]">
                  {isEmergency
                    ? "EMERGENCY-AWARE SAFEGUARD: Urgent distress detected, but zero credentials, secrecy, or financial redirection requested. Context supports a legitimate emergency — coercion alarm suppressed."
                    : "Shield is monitoring quietly. No high-risk coercion pattern has crossed the alert threshold."}
                </p>
              </div>
              <span className="mono flex-none text-[7px] uppercase tracking-[0.1em] text-[#f5f5f766]">
                {isEmergency ? "Legitimate Emergency Pass" : `Current score ${score} · ${level.toUpperCase()}`}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* MAIN 3-PANEL BENTO GRID */}
      <div className="grid items-start gap-3 xl:grid-cols-[1.05fr_1.05fr_0.92fr]">
        {/* PANEL 1: AUDIO INTELLIGENCE */}
        <Panel
          title="Audio · Voice Intelligence"
          icon={<Mic className="h-3.5 w-3.5" strokeWidth={1.7} />}
          right={
            <LiveDot
              label={
                liveMicActive
                  ? micStatus === "transcribing"
                    ? "Transcribing"
                    : "Listening Live"
                  : playing && monitoring
                  ? "Transcribing"
                  : "Ready"
              }
            />
          }
          bodyClassName="p-0"
        >
          <div className="flex items-center justify-between gap-2 border-b border-white/6 px-3.5 py-2">
            <div className="flex min-w-0 items-center gap-1.5">
              <span
                className="h-1.5 w-1.5 flex-none rounded-full"
                style={{ background: (mic || liveMicActive) && monitoring ? "#a5cbb9" : "#888" }}
              />
              <span className="truncate text-[9px] text-[#f5f5f7a8]">
                Microphone {(mic || liveMicActive) && monitoring ? (liveMicActive ? "Live Hardware Capture" : "Monitoring Active") : "Off"}
              </span>
            </div>
            <span className="mono flex-none text-[7px] uppercase tracking-[0.08em] text-[#f5f5f766]">
              {mode === "live" ? "Web Audio Stream" : mode === "upload" ? "Whisper Transcription" : "Pre-recorded Stream"}
            </span>
          </div>

          <div className="p-3">
            {/* Waveform Visualization */}
            <div className="flex items-center gap-2 rounded-lg border border-white/8 bg-white/[0.022] px-2.5 py-2">
              <span className="grid h-6 w-6 flex-none place-items-center rounded-full bg-white/8">
                <Mic className="h-3 w-3 text-[#f5f5f7a8]" strokeWidth={1.7} />
              </span>
              <Waveform
                bars={40}
                active={monitoring && (liveMicActive || playing)}
                seed={step}
                className="h-6"
                color={isEmergency ? "rgba(165,203,185,.8)" : "rgba(245,245,247,.8)"}
              />
              <span className="mono flex-none text-[7px] text-[#f5f5f75c]">
                {liveMicActive ? "live" : playing ? "rec" : "idle"}
              </span>
            </div>

            {/* Live Transcript Header */}
            <div className="mt-2.5 flex items-center justify-between">
              <span className="mono text-[7.5px] uppercase tracking-[0.1em] text-[#f5f5f766]">Live Transcript</span>
              <span className="mono text-[7px] text-[#f5f5f74d]">
                {visible.length} utterance{visible.length === 1 ? "" : "s"} · Suspicious phrases marked
              </span>
            </div>

            {/* Scrollable Transcript Body */}
            <div ref={transcriptRef} className="mt-1.5 max-h-[330px] space-y-1.5 overflow-y-auto pr-0.5" aria-live="polite">
              {visible.length === 0 ? (
                <div className="grid h-[140px] place-items-center rounded-md border border-dashed border-white/8 bg-white/[0.01] text-center p-4">
                  <div>
                    <Mic className="mx-auto h-5 w-5 text-white/30" />
                    <p className="mt-2 text-[10px] text-white/60">No speech recorded yet</p>
                    <p className="mt-0.5 text-[8px] text-white/40">
                      Click "Start Live Protection" and speak into your microphone, or upload an audio file.
                    </p>
                  </div>
                </div>
              ) : (
                visible.map((line, i) => (
                  <div
                    key={`${i}-${line.timestamp || ""}`}
                    className={cn(
                      "rounded-md border px-2 py-1.5 transition-all",
                      line.speaker === "system"
                        ? "border-[#a5cbb93d] bg-[#a5cbb908]"
                        : line.flags && line.flags.length
                        ? "border-white/10 bg-white/[0.04]"
                        : "border-transparent bg-white/[0.02]"
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="mono text-[6.5px] uppercase tracking-[0.1em] text-[#f5f5f766]">
                        {line.speaker === "you" ? "You" : line.speaker === "system" ? "Shield Defense" : "Caller"}
                      </span>
                      <span className="mono text-[6px] uppercase tracking-[0.08em] text-[#f5f5f74d]">
                        {line.timestamp || (i === visible.length - 1 && playing ? "now" : `0${i + 1}`)}
                      </span>
                    </div>
                    <p className="mt-1 text-[10px] leading-relaxed text-[#f5f5f7c7]">
                      <Highlight text={line.text} />
                    </p>
                    {line.flags && line.flags.length > 0 && (
                      <div className="mt-1 flex flex-wrap gap-1">
                        {line.flags.map((f) => (
                          <span
                            key={f}
                            className={cn(
                              "mono rounded border px-1 py-[1px] text-[6px] uppercase tracking-[0.07em]",
                              isEmergency
                                ? "border-[#a5cbb93d] bg-[#a5cbb90d] text-[#a5cbb9]"
                                : "border-[#ff786838] bg-[#ff78680d] text-[#ff9a8f]"
                            )}
                          >
                            {f.replace(/_/g, " ")}
                          </span>
                        ))}
                      </div>
                    )}
                    {line.note && (
                      <p className="mt-1.5 border-l border-white/15 pl-2 text-[8px] italic leading-relaxed text-[#f5f5f766]">
                        {line.note}
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>

            {/* Voice Signals Attribution */}
            <div className="mt-2.5 border-t border-white/6 pt-2">
              <div className="flex items-center justify-between">
                <span className="mono text-[7px] uppercase tracking-[0.1em] text-[#f5f5f766]">Voice Signals</span>
                <span className="mono text-[7px] text-[#f5f5f74d]">
                  {voiceIndicators.length} identified
                </span>
              </div>
              <div className="mt-1 flex flex-wrap gap-1">
                {voiceIndicators.length === 0 ? (
                  <span className="text-[8px] text-white/40">Baseline conversational signal</span>
                ) : (
                  voiceIndicators.map((ind) => (
                    <span key={ind.label} className="tag normal-case tracking-normal text-[8px]">
                      <Mic className="h-2.5 w-2.5" strokeWidth={1.8} /> {ind.label}
                    </span>
                  ))
                )}
              </div>
            </div>
          </div>
        </Panel>

        {/* PANEL 2: SCREEN VISUAL CONTEXT & OCR */}
        <Panel
          title="Screen · Visual Context"
          icon={<Monitor className="h-3.5 w-3.5" strokeWidth={1.7} />}
          right={
            <StatusPill tone={screen || liveScreenActive ? "good" : "neutral"}>
              <ScanText className="h-2.5 w-2.5" /> {liveScreenActive ? "Live OCR Active" : screen ? "Simulated OCR" : "Off"}
            </StatusPill>
          }
          bodyClassName="p-0"
        >
          <div className="flex items-center justify-between gap-2 border-b border-white/6 px-3.5 py-2">
            <div className="flex min-w-0 items-center gap-1.5">
              <span
                className="h-1.5 w-1.5 flex-none rounded-full"
                style={{ background: (screen || liveScreenActive) && monitoring ? "#a5cbb9" : "#888" }}
              />
              <span className="truncate text-[9px] text-[#f5f5f7a8]">
                {liveScreenActive
                  ? "Live Shared Display OCR"
                  : screen
                  ? `${scenario.screen.app} · Active Window`
                  : "Screen Context Off"}
              </span>
            </div>
            <Toggle
              checked={screen || liveScreenActive}
              onChange={toggleScreenAnalysis}
              label="Screen context"
              disabled={!monitoring}
            />
          </div>

          <div className="p-3">
            {screen || liveScreenActive ? (
              liveScreenActive ? (
                /* Live OCR Screen Preview */
                <div className="relative overflow-hidden rounded-lg border border-white/12 bg-[#121217] p-3 text-white">
                  <div className="flex items-center justify-between border-b border-white/10 pb-2 mb-2">
                    <span className="mono text-[7px] uppercase tracking-wider text-emerald-400 flex items-center gap-1">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      Live Window Frame OCR
                    </span>
                    <span className="mono text-[6.5px] uppercase tracking-wider text-white/50">
                      Tesseract.js Engine
                    </span>
                  </div>
                  <div className="space-y-1 max-h-[140px] overflow-y-auto">
                    {liveScreenLines.length === 0 ? (
                      <p className="text-[9px] text-white/50 italic">
                        Scanning active window for banking destinations, OTP inputs, and credential prompts...
                      </p>
                    ) : (
                      liveScreenLines.map((l, i) => (
                        <div
                          key={i}
                          className={cn(
                            "flex items-center justify-between rounded px-2 py-1 text-[8.5px]",
                            l.flag ? "border border-[#ff786845] bg-[#ff786814] text-white" : "bg-white/5 text-white/80"
                          )}
                        >
                          <span className={cn(l.strong && "font-semibold")}>{l.text}</span>
                          {l.flag && (
                            <span className="mono text-[6px] uppercase text-[#ff9a8f] font-semibold">Flag</span>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                  <div className="pointer-events-none absolute inset-x-0 top-0 h-6 animate-scan bg-gradient-to-b from-transparent via-white/10 to-transparent" />
                </div>
              ) : (
                /* Simulated Scenario Screen Mock */
                <ScreenMock scenario={scenario} />
              )
            ) : (
              <div className="grid h-[228px] place-items-center rounded-lg border border-dashed border-white/12 bg-white/[0.02]">
                <div className="text-center">
                  <Monitor className="mx-auto h-5 w-5 text-[#f5f5f766]" strokeWidth={1.5} />
                  <p className="mt-2 text-[10px] text-[#f5f5f7a8]">Screen permission is off</p>
                  <p className="mt-0.5 text-[8.5px] text-[#f5f5f766]">
                    Click "Start Screen Analysis" to enable real-time OCR telemetry.
                  </p>
                </div>
              </div>
            )}

            <div className="mt-2 flex items-center justify-between">
              <span className="mono text-[7.5px] uppercase tracking-[0.1em] text-[#f5f5f766]">Extracted Context</span>
              <span className="mono text-[6.5px] uppercase tracking-[0.08em] text-[#f5f5f74d]">
                {liveScreenActive ? "Real-Time OCR Stream" : "Simulated OCR"}
              </span>
            </div>

            <div className="mt-1.5 space-y-0.5">
              {(liveScreenActive && liveScreenLines.length > 0 ? liveScreenLines : scenario.screen.lines)
                .slice(0, 5)
                .map((line, i) => (
                  <div
                    key={i}
                    className={cn(
                      "flex items-start justify-between gap-2 rounded px-1.5 py-1 text-[8.5px] leading-relaxed",
                      line.flag ? "border border-[#ff786838] bg-[#ff78680d] text-[#f5f5f7]" : "bg-white/[0.022] text-[#f5f5f7a8]"
                    )}
                  >
                    <span className={cn(line.strong && "font-medium")}>{line.text}</span>
                    {line.flag && (
                      <span className="mono flex-none text-[6px] uppercase tracking-[0.08em] text-[#ff9a8f]">flag</span>
                    )}
                  </div>
                ))}
            </div>

            <p className="mt-2 border-t border-white/6 pt-2 text-[8.5px] leading-relaxed text-[#f5f5f766]">
              {liveScreenActive && liveScreenText
                ? `OCR extracted ${liveScreenText.length} characters from the user-shared viewport.`
                : scenario.screen.reading}
            </p>

            <div className="mt-1.5 flex items-center justify-between">
              <span className="mono text-[7px] uppercase tracking-[0.1em] text-[#f5f5f766]">Screen Signals</span>
              <span className="mono text-[7px] text-[#f5f5f74d]">
                {shownScreen} / {screenIndicators.length || 1}
              </span>
            </div>
          </div>
        </Panel>

        {/* PANEL 3: AI REASONING & FUSION */}
        <Panel
          title="AI Reasoning · Fused"
          icon={<Sparkles className="h-3.5 w-3.5" strokeWidth={1.7} />}
          right={<RiskBadge level={level} />}
          bodyClassName="p-3"
        >
          <div className="flex items-center gap-3">
            <RiskRing score={score} size={98} stroke={6} label="Risk" />
            <div className="min-w-0">
              <p className="text-[12px] font-semibold leading-tight text-[#f5f5f7]">
                {isEmergency ? "Urgent, Not Coercive" : high ? "Pressure is Compounding" : "Assessment Forming"}
              </p>
              <p className="mt-1 text-[8.5px] leading-relaxed text-[#f5f5f799]">
                {isEmergency
                  ? "Medical or safety emergency detected. No financial or credential extraction requested."
                  : `Fused from ${shownVoice} voice and ${shownScreen} screen indicators.`}
              </p>
              <div className="mt-2">
                <ScoreBar score={score} showTicks={false} />
              </div>
            </div>
          </div>

          {/* AI Explanation Text */}
          <div className="mt-3 rounded-lg border border-white/8 bg-white/[0.022] p-2.5">
            <span className="mono block text-[6.5px] uppercase tracking-[0.1em] text-[#f5f5f766]">
              Explainable AI Rationale
            </span>
            <p className="mt-1 text-[8.5px] leading-relaxed text-[#f5f5f7b3]">
              {liveAnalysis?.explanation ??
                (isEmergency
                  ? "Distress keywords detected without coercion, secrecy or financial redirection."
                  : "Continuous multi-turn evaluation of linguistic pressure, authority claims, and credential requests.")}
            </p>
          </div>

          {/* Evidence Breakdown */}
          <div className="mt-3">
            <div className="flex items-center justify-between">
              <span className="mono text-[7px] uppercase tracking-[0.1em] text-[#f5f5f766]">Voice Evidence</span>
              <span className="mono text-[7px] text-[#f5f5f74d]">{shownVoice}</span>
            </div>
            <div className="mt-1 space-y-0.5">
              {(voiceIndicators.length ? voiceIndicators : scenario.indicators.filter((i) => i.kind === "voice"))
                .slice(0, shownVoice)
                .map((ind) => (
                  <div key={ind.label} className="flex items-start gap-1.5 rounded bg-white/[0.022] px-1.5 py-1">
                    <span className="mt-[3px] h-1 w-1 flex-none rounded-full bg-[#f5f5f78c]" />
                    <div className="min-w-0">
                      <p className="text-[8.5px] font-medium text-[#f5f5f7d9]">{ind.label}</p>
                      <p className="text-[7.5px] leading-relaxed text-[#f5f5f766]">{ind.detail}</p>
                    </div>
                  </div>
                ))}
            </div>

            <div className="mt-2 flex items-center justify-between">
              <span className="mono text-[7px] uppercase tracking-[0.1em] text-[#f5f5f766]">Screen Evidence</span>
              <span className="mono text-[7px] text-[#f5f5f74d]">{shownScreen}</span>
            </div>
            <div className="mt-1 space-y-0.5">
              {(screenIndicators.length ? screenIndicators : scenario.indicators.filter((i) => i.kind === "screen"))
                .slice(0, shownScreen)
                .map((ind) => (
                  <div key={ind.label} className="flex items-start gap-1.5 rounded bg-white/[0.022] px-1.5 py-1">
                    <span className="mt-[3px] h-1 w-1 flex-none rounded-full bg-[#f5f5f78c]" />
                    <div className="min-w-0">
                      <p className="text-[8.5px] font-medium text-[#f5f5f7d9]">{ind.label}</p>
                      <p className="text-[7.5px] leading-relaxed text-[#f5f5f766]">{ind.detail}</p>
                    </div>
                  </div>
                ))}
            </div>
          </div>

          {/* Emergency Check Indicator */}
          <div className="mt-2.5 rounded-lg border border-white/8 bg-white/[0.02] p-2">
            <div className="flex items-center justify-between">
              <span className="mono flex items-center gap-1 text-[7px] uppercase tracking-[0.1em] text-[#f5f5f766]">
                <Waypoints className="h-2.5 w-2.5" /> Emergency Check
              </span>
              <span
                className="mono text-[6.5px] uppercase tracking-[0.08em] font-semibold"
                style={{ color: isEmergency ? "#a5cbb9" : high ? "#ff7868" : "#f5f5f78c" }}
              >
                {isEmergency ? "Legitimate Emergency Pass" : high ? "Coercion Detected" : "Baseline"}
              </span>
            </div>
            <p className="mt-1 text-[8px] leading-relaxed text-[#f5f5f766]">
              {isEmergency
                ? "Legitimate emergency context recognized. No money, credential or remote-access demands."
                : high
                ? "Pressure framing does not justify secrecy or urgent transfer of assets."
                : "Continuous monitoring for genuine emergency indicators and coercion signals."}
            </p>
          </div>

          {/* Recommended Next Steps */}
          <div className="mt-2.5">
            <span className="mono text-[7px] uppercase tracking-[0.1em] text-[#f5f5f766]">
              Recommended Safety Action
            </span>
            <div className="mt-1 space-y-1">
              {(liveAnalysis?.next_steps ?? scenario.nextSteps).slice(0, 2).map((s, i) => (
                <div key={s} className="flex items-start gap-1.5">
                  <span className="mono mt-[1px] flex-none text-[6.5px] text-[#f5f5f74d]">0{i + 1}</span>
                  <p className="text-[8px] leading-relaxed text-[#f5f5f7a8]">{s}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Save Incident Button */}
          <button
            type="button"
            onClick={handleSaveToIncidentHistory}
            disabled={savingRecord}
            className="mono mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-full border border-white/12 py-1.5 text-[7px] uppercase tracking-[0.1em] text-[#f5f5f7a8] transition-colors hover:border-white/30 hover:text-white"
          >
            {savingRecord ? (
              <span>Saving to SQLite...</span>
            ) : saveSuccess ? (
              <span className="text-emerald-400">Incident Record Saved!</span>
            ) : (
              <>
                <Save className="h-2.5 w-2.5" /> Save Incident to Records
              </>
            )}
          </button>
        </Panel>
      </div>

      {/* TRAJECTORY + EVENT LOG */}
      <div className="grid gap-3 xl:grid-cols-[1.05fr_0.95fr]">
        <Panel
          title="Risk Trajectory"
          icon={<Activity className="h-3.5 w-3.5" strokeWidth={1.7} />}
          right={<span className="mono text-[7px] uppercase tracking-[0.1em] text-[#f5f5f74d]">Threshold · 60</span>}
        >
          <RiskTrajectory
            values={
              isLiveOrUpload && liveTranscript.length > 0
                ? liveTranscript.map((t) => t.risk ?? (score > 10 ? score : 15))
                : scenario.script.map((s) => s.risk)
            }
            step={isLiveOrUpload ? liveTranscript.length : step}
            emergency={!!isEmergency}
          />
          <div className="mt-2 grid grid-cols-3 gap-2">
            {[
              { l: "Voice Evidence", v: shownVoice, i: Mic },
              { l: "Screen Evidence", v: shownScreen, i: Monitor },
              { l: "Current Risk", v: score, i: AlertTriangle },
            ].map((x) => (
              <div key={x.l} className="flex items-center gap-2 rounded-md border border-white/8 bg-white/[0.022] px-2 py-1.5">
                <x.i className="h-3 w-3 flex-none text-[#f5f5f766]" strokeWidth={1.7} />
                <div>
                  <p className="mono text-[6px] uppercase tracking-[0.08em] text-[#f5f5f766]">{x.l}</p>
                  <p className="text-[10px] font-medium tabular-nums text-[#f5f5f7d9]">{x.v}</p>
                </div>
              </div>
            ))}
          </div>
        </Panel>

        <Panel
          title="Event Log"
          icon={<Activity className="h-3.5 w-3.5" strokeWidth={1.7} />}
          right={<span className="mono text-[7px] text-[#f5f5f74d]">Audit Telemetry</span>}
          bodyClassName="p-0"
        >
          <div className="max-h-[196px] overflow-y-auto">
            {visible.length === 0 ? (
              <div className="p-4 text-center text-[9px] text-[#f5f5f766]">No events logged in current session.</div>
            ) : (
              visible.map((line, i) => (
                <div key={i} className="flex items-start gap-2 border-b border-white/6 px-3 py-2 last:border-0">
                  <span className="mono mt-[1px] w-12 flex-none text-[7px] tabular-nums text-[#f5f5f74d]">
                    {line.timestamp || `14:3${i}`}
                  </span>
                  <span
                    className="mt-[3px] h-1.5 w-1.5 flex-none rounded-full"
                    style={{
                      background:
                        line.speaker === "system"
                          ? "#a5cbb9"
                          : (line.risk ?? 0) >= 60
                          ? "#ff7868"
                          : line.flags?.length
                          ? "#e8c07d"
                          : "rgba(255,255,255,.25)",
                    }}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[8.5px] text-[#f5f5f7b3]">
                      {line.speaker === "system" ? "Shield Defense Fused Update" : line.flags?.[0] ?? "Speech Transcribed"}
                    </p>
                    <p className="truncate text-[7.5px] text-[#f5f5f766]">{line.text}</p>
                  </div>
                  <span
                    className="mono flex-none text-[7px] tabular-nums"
                    style={{
                      color:
                        (line.risk ?? 0) >= 60
                          ? "#ff9a8f"
                          : (line.risk ?? 0) >= 30
                          ? "#e8c07d"
                          : "#a5cbb9",
                    }}
                  >
                    {line.risk ?? score}
                  </span>
                </div>
              ))
            )}
          </div>
        </Panel>
      </div>

      {/* Telemetry Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/8 bg-white/[0.015] px-3 py-2">
        <p className="mono flex items-center gap-1.5 text-[7px] uppercase tracking-[0.1em] text-[#f5f5f74d]">
          <Lock className="h-2.5 w-2.5" />{" "}
          {mode === "live"
            ? "Live Session · Real-Time Browser Audio & Screen Processing"
            : mode === "upload"
            ? "Demo Mode · Prerecorded Audio File Input"
            : "Simulated Session · Pre-recorded Benchmark Scenarios"}
        </p>
        <span className="mono text-[7px] uppercase tracking-[0.1em] text-[#f5f5f74d]">
          {mode === "live" ? "Live Stream Telemetry" : scenario.channel}
        </span>
      </div>
    </div>
  );
}

/* ------------------------- Simulated Screen ------------------------- */
function ScreenMock({ scenario }: { scenario: Scenario }) {
  const isMap = scenario.screen.app === "Maps";
  const isMessages = scenario.screen.app === "Messages";

  return (
    <div className="relative overflow-hidden rounded-lg border border-white/12 bg-[#e9e8e3] text-[#141414]">
      <div className="flex items-center justify-between border-b border-black/10 bg-[#f4f3ef] px-2.5 py-1.5">
        <div className="flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-black/20" />
          <span className="h-1.5 w-1.5 rounded-full bg-black/20" />
          <span className="h-1.5 w-1.5 rounded-full bg-black/20" />
          <span className="mono ml-1.5 text-[6.5px] uppercase tracking-[0.08em] text-black/45">Simulated window</span>
        </div>
        <span className="mono rounded border border-black/15 px-1 py-[1px] text-[6px] uppercase tracking-[0.08em] text-black/50">
          {scenario.screen.app}
        </span>
      </div>

      {isMap ? (
        <div className="relative h-[190px] overflow-hidden bg-[#dfe4da]">
          <div
            className="absolute inset-0 opacity-60"
            style={{
              backgroundImage:
                "linear-gradient(rgba(20,40,25,.09) 1px, transparent 1px), linear-gradient(90deg, rgba(20,40,25,.09) 1px, transparent 1px)",
              backgroundSize: "26px 26px",
            }}
          />
          <div className="absolute left-[12%] top-[18%] h-10 w-24 rounded-sm bg-[#cdd7c8]" />
          <div className="absolute bottom-[14%] right-[10%] h-14 w-28 rounded-sm bg-[#cdd7c8]" />
          <svg className="absolute inset-0 h-full w-full" viewBox="0 0 300 190" fill="none" aria-hidden="true">
            <path d="M26 158 C 70 130, 86 84, 138 86 S 210 116, 252 52" stroke="#3f7d5a" strokeWidth="3.5" strokeLinecap="round" />
            <circle cx="26" cy="158" r="5" fill="#3f7d5a" />
            <circle cx="252" cy="52" r="6" fill="#f5f5f7" stroke="#3f7d5a" strokeWidth="3" />
          </svg>
          <div className="absolute inset-x-2.5 bottom-2.5 rounded-md border border-black/10 bg-white/95 p-2 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[8px] font-semibold">Royal Infirmary</p>
                <p className="mono text-[6.5px] uppercase tracking-[0.08em] text-black/45">14 min · no payment screen</p>
              </div>
              <span className="mono rounded border border-[#3f7d5a]/30 bg-[#3f7d5a]/10 px-1.5 py-0.5 text-[6px] uppercase tracking-[0.08em] text-[#2f6245]">
                Context supported
              </span>
            </div>
          </div>
        </div>
      ) : isMessages ? (
        <div className="h-[190px] overflow-hidden p-2.5">
          <div className="rounded-md border border-black/10 bg-white p-2">
            <p className="mono text-[6.5px] uppercase tracking-[0.08em] text-black/45">Your Bank · now</p>
            <p className="mt-1 text-[8px] text-black/60">Your one-time code is</p>
            <p className="my-1 font-mono text-[20px] font-semibold tracking-[0.16em] text-black">481 902</p>
            <p className="text-[7.5px] leading-relaxed text-black/55">Never share this code. Our team will never ask for it.</p>
          </div>
          <div className="mt-1.5 flex items-start gap-1.5 rounded-md border border-[#b4472e]/40 bg-[#b4472e]/8 p-1.5">
            <span className="mono flex-none rounded bg-[#b4472e] px-1 py-[1px] text-[6px] uppercase tracking-[0.06em] text-white">Flag</span>
            <p className="text-[7.5px] leading-relaxed text-black/70">Live OTP visible while caller asks for a six-digit code.</p>
          </div>
        </div>
      ) : (
        <div className="h-[190px] overflow-hidden p-2.5">
          <div className="flex items-center justify-between border-b border-black/10 pb-1.5">
            <div className="flex items-center gap-1">
              <span className="mono text-[6.5px] uppercase tracking-[0.08em] text-black/45">Payments / New payee</span>
            </div>
            <span className="mono text-[6px] uppercase tracking-[0.08em] text-black/40">Faster payments</span>
          </div>
          <div className="mt-1.5 grid grid-cols-2 gap-x-2 gap-y-1">
            {scenario.screen.lines.map((line, i) => (
              <div key={i} className={cn("rounded border px-1.5 py-1", line.flag ? "border-[#b4472e]/45 bg-[#b4472e]/8" : "border-black/8 bg-white/60")}>
                <p className="mono text-[5.5px] uppercase tracking-[0.08em] text-black/40">{line.text.split("  ")[0]}</p>
                <p className={cn("truncate text-[7.5px] text-black/75", line.strong && "font-semibold text-black")}>
                  {line.text.includes("  ") ? line.text.split("  ").slice(1).join("  ") : line.text}
                </p>
              </div>
            ))}
          </div>
          <div className="mt-1.5 flex items-center justify-between rounded bg-[#151515] px-2 py-1.5">
            <span className="mono text-[6px] uppercase tracking-[0.08em] text-white/60">Confirm transfer</span>
            <span className="mono flex items-center gap-1 rounded bg-[#b4472e]/25 px-1 py-[1px] text-[5.5px] uppercase tracking-[0.06em] text-[#ffb2a4]">
              <ShieldAlert className="h-2 w-2" /> Shield pause
            </span>
          </div>
        </div>
      )}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-8 animate-scan" style={{ background: "linear-gradient(180deg, transparent, rgba(60,60,60,.12), transparent)" }} />
    </div>
  );
}

function RiskTrajectory({ values, step, emergency }: { values: number[]; step: number; emergency: boolean }) {
  const w = 560;
  const h = 120;
  const pad = 8;
  const safeValues = values.length ? values : [0];
  const xs = safeValues.map((_, i) => pad + (i * (w - pad * 2)) / Math.max(1, safeValues.length - 1));
  const solid = safeValues.slice(0, Math.max(1, Math.min(step, safeValues.length)));
  const solidPath = solid.map((v, i) => `${i === 0 ? "M" : "L"}${xs[i]},${h - pad - (v / 100) * (h - pad * 2)}`).join(" ");
  const fullPath = safeValues.map((v, i) => `${i === 0 ? "M" : "L"}${xs[i]},${h - pad - (v / 100) * (h - pad * 2)}`).join(" ");
  const thresholdY = h - pad - (60 / 100) * (h - pad * 2);
  const lastIndex = Math.min(step, safeValues.length) - 1;
  return (
    <div className="rounded-lg border border-white/8 bg-[#0c0c0e] p-2">
      <svg viewBox={`0 0 ${w} ${h}`} className="h-[104px] w-full" role="img" aria-label="Risk score over the conversation">
        <defs>
          <linearGradient id="riskGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={emergency ? "#a5cbb9" : "#ff7868"} stopOpacity="0.22" />
            <stop offset="100%" stopColor={emergency ? "#a5cbb9" : "#ff7868"} stopOpacity="0" />
          </linearGradient>
        </defs>
        <line x1={pad} y1={thresholdY} x2={w - pad} y2={thresholdY} stroke="rgba(255,120,104,.35)" strokeDasharray="4 4" strokeWidth="1" />
        <text x={w - pad} y={thresholdY - 4} textAnchor="end" fill="rgba(255,255,255,.32)" fontSize="7" fontFamily="monospace">
          ALERT THRESHOLD 60
        </text>
        <path d={`${fullPath} L${xs[xs.length - 1]},${h - pad} L${xs[0]},${h - pad} Z`} fill="url(#riskGrad)" opacity="0.7" />
        <path d={fullPath} fill="none" stroke="rgba(255,255,255,.15)" strokeWidth="1.5" strokeDasharray="3 4" />
        <path d={solidPath} fill="none" stroke={emergency ? "#a5cbb9" : "#ff7868"} strokeWidth="2" strokeLinecap="round" />
        {safeValues.map((v, i) => (
          <circle
            key={i}
            cx={xs[i]}
            cy={h - pad - (v / 100) * (h - pad * 2)}
            r={i === lastIndex ? 3.5 : 2.2}
            fill={i <= lastIndex ? (v >= 60 ? "#ff7868" : v >= 30 ? "#e8c07d" : "#a5cbb9") : "rgba(255,255,255,.22)"}
            stroke={i === lastIndex ? "#0c0c0e" : "none"}
            strokeWidth="1.5"
          />
        ))}
      </svg>
      <div className="mt-1 flex justify-between">
        <span className="mono text-[6px] uppercase tracking-[0.08em] text-[#f5f5f74d]">Session Start</span>
        <span className="mono text-[6px] uppercase tracking-[0.08em] text-[#f5f5f74d]">Live Assessment</span>
        <span className="mono text-[6px] uppercase tracking-[0.08em] text-[#f5f5f74d]">Current State</span>
      </div>
    </div>
  );
}
