import {
  Activity,
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Mic,
  MicOff,
  Radio,
  RefreshCw,
  RotateCcw,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Volume2,
  Zap,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { api, type AnalysisReport } from "../../lib/api";
import { cn } from "../../utils/cn";
import { LiquidButton } from "../../components/ui/liquid-glass-button";

const DEFAULT_INTERVAL_SECONDS = 12;
const MAX_TRANSCRIPT_CHARS = 4000;

export function LiveAnalysisPage({
  onExit,
}: {
  onExit?: () => void;
}) {
  // Speech Recognition state
  const [isSupported, setIsSupported] = useState(true);
  const [isListening, setIsListening] = useState(false);
  const [micPermissionDenied, setMicPermissionDenied] = useState(false);
  const [finalTranscript, setFinalTranscript] = useState("");
  const [interimTranscript, setInterimTranscript] = useState("");

  // Analysis & Telemetry state
  const [analysis, setAnalysis] = useState<AnalysisReport | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const [intervalSeconds, setIntervalSeconds] = useState(DEFAULT_INTERVAL_SECONDS);
  const [consecutiveFailures, setConsecutiveFailures] = useState(0);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [isPausedDueToErrors, setIsPausedDueToErrors] = useState(false);

  // References to keep callbacks and timers synchronized
  const recognitionRef = useRef<any>(null);
  const isListeningRef = useRef(false);
  const finalTranscriptRef = useRef("");
  const lastAnalyzedLengthRef = useRef(0);
  const isAnalyzingRef = useRef(false);
  const timerRef = useRef<number | null>(null);
  const failureCountRef = useRef(0);
  const transcriptScrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll transcript container as speech arrives
  useEffect(() => {
    if (transcriptScrollRef.current) {
      transcriptScrollRef.current.scrollTop = transcriptScrollRef.current.scrollHeight;
    }
  }, [finalTranscript, interimTranscript]);

  // Synchronize refs
  useEffect(() => {
    isListeningRef.current = isListening;
  }, [isListening]);

  useEffect(() => {
    finalTranscriptRef.current = finalTranscript;
  }, [finalTranscript]);

  // Check browser SpeechRecognition support on mount
  useEffect(() => {
    const SpeechRecognitionAPI =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognitionAPI) {
      setIsSupported(false);
      return;
    }

    try {
      const recognition = new SpeechRecognitionAPI();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = "en-IN"; // Configured per FR2 for Indian English

      recognition.onstart = () => {
        setMicPermissionDenied(false);
        setStatusNotice(null);
      };

      recognition.onresult = (event: any) => {
        let interimText = "";
        let newFinalText = "";

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const result = event.results[i];
          const transcriptPiece = result[0]?.transcript || "";
          if (result.isFinal) {
            newFinalText += (newFinalText ? " " : "") + transcriptPiece.trim();
          } else {
            interimText += (interimText ? " " : "") + transcriptPiece;
          }
        }

        if (newFinalText) {
          setFinalTranscript((prev) => {
            const combined = prev ? `${prev} ${newFinalText}` : newFinalText;
            finalTranscriptRef.current = combined;
            return combined;
          });
        }
        setInterimTranscript(interimText);
      };

      recognition.onerror = (event: any) => {
        console.warn("[Live SpeechRecognition error]:", event.error);
        if (event.error === "not-allowed" || event.error === "service-not-allowed") {
          setMicPermissionDenied(true);
          setIsListening(false);
          isListeningRef.current = false;
        } else if (event.error === "network") {
          setStatusNotice("Speech recognition network hiccup. Reconnecting...");
        }
      };

      recognition.onend = () => {
        // FR2: Chrome ends recognition on silence or timeout.
        // Automatically restart while session remains active.
        if (isListeningRef.current) {
          try {
            recognition.start();
          } catch (e) {
            console.warn("[Live SpeechRecognition restart failed]:", e);
          }
        }
      };

      recognitionRef.current = recognition;
    } catch (e) {
      console.error("[Live SpeechRecognition init error]:", e);
      setIsSupported(false);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {}
      }
    };
  }, []);

  // Core Analysis Invocation Function
  const triggerAnalysis = async (force: boolean = false) => {
    const currentTranscript = finalTranscriptRef.current.trim();
    if (!currentTranscript) return;

    // Skip if analysis already in flight
    if (isAnalyzingRef.current) return;

    // Check if new speech has arrived since last analysis (unless forced on Stop)
    if (!force && currentTranscript.length <= lastAnalyzedLengthRef.current + 5) {
      return;
    }

    isAnalyzingRef.current = true;
    setIsAnalyzing(true);
    setStatusNotice(null);

    // Context matters: send full transcript capped to the last MAX_TRANSCRIPT_CHARS
    const textToSend = currentTranscript.slice(-MAX_TRANSCRIPT_CHARS);

    try {
      const result = await api.analyzeLiveTranscript(textToSend);
      setAnalysis(result);
      setLastUpdated(new Date().toLocaleTimeString());
      lastAnalyzedLengthRef.current = currentTranscript.length;
      failureCountRef.current = 0;
      setConsecutiveFailures(0);
      setIsPausedDueToErrors(false);
      setStatusNotice(null);
    } catch (err: any) {
      console.warn("[Live analysis request failed]:", err);
      const isRateLimited = err?.message?.includes("RATE_LIMIT") || err?.message?.includes("429");

      if (isRateLimited) {
        // FR6: Rate limit backoff (double interval up to 30s)
        setIntervalSeconds((prev) => Math.min(30, prev * 2));
        setStatusNotice("Rate limited, slowing down analysis interval...");
      } else {
        failureCountRef.current += 1;
        setConsecutiveFailures(failureCountRef.current);

        if (failureCountRef.current >= 3) {
          // Pause auto-analysis after 3 consecutive failures
          setIsPausedDueToErrors(true);
          setStatusNotice("Live analysis paused after multiple connection failures. Click Retry to resume.");
        } else {
          // Keep last good result visible, display subtle retrying notice (FR6)
          setStatusNotice("Update failed, retrying in next cycle...");
        }
      }
    } finally {
      isAnalyzingRef.current = false;
      setIsAnalyzing(false);
    }
  };

  // Periodic Auto-Analysis Timer
  useEffect(() => {
    if (!isListening || isPausedDueToErrors) {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      return;
    }

    timerRef.current = window.setInterval(() => {
      triggerAnalysis(false);
    }, intervalSeconds * 1000);

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [isListening, intervalSeconds, isPausedDueToErrors]);

  // Start Listening Handler
  const startListening = () => {
    if (!recognitionRef.current) return;
    setMicPermissionDenied(false);
    setIsPausedDueToErrors(false);
    failureCountRef.current = 0;
    setConsecutiveFailures(0);
    setStatusNotice(null);

    try {
      recognitionRef.current.start();
      setIsListening(true);
      isListeningRef.current = true;
    } catch (e) {
      console.warn("[SpeechRecognition start error]:", e);
    }
  };

  // Stop Listening Handler (triggers one final analysis)
  const stopListening = () => {
    setIsListening(false);
    isListeningRef.current = false;
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
    }
    // Final analysis on stop
    triggerAnalysis(true);
  };

  // Clear Session Handler
  const clearSession = () => {
    if (isListening) {
      stopListening();
    }
    setFinalTranscript("");
    setInterimTranscript("");
    finalTranscriptRef.current = "";
    lastAnalyzedLengthRef.current = 0;
    setAnalysis(null);
    setLastUpdated(null);
    setStatusNotice(null);
    setConsecutiveFailures(0);
    failureCountRef.current = 0;
    setIsPausedDueToErrors(false);
  };

  // Manual Retry Handler
  const handleRetry = () => {
    setIsPausedDueToErrors(false);
    failureCountRef.current = 0;
    setConsecutiveFailures(0);
    setStatusNotice(null);
    triggerAnalysis(true);
  };

  // Helper color badges
  const getRiskColor = (level?: string) => {
    switch (level) {
      case "Critical Risk":
        return {
          bg: "bg-red-500/15 border-red-500/30 text-red-400",
          ring: "stroke-red-500",
          badge: "bg-red-500 text-white",
          glow: "shadow-[0_0_24px_rgba(239,68,68,0.4)]",
        };
      case "High Risk":
        return {
          bg: "bg-orange-500/15 border-orange-500/30 text-orange-400",
          ring: "stroke-orange-500",
          badge: "bg-orange-500 text-white",
          glow: "shadow-[0_0_24px_rgba(249,115,22,0.4)]",
        };
      case "Medium Risk":
        return {
          bg: "bg-amber-500/15 border-amber-500/30 text-amber-300",
          ring: "stroke-amber-400",
          badge: "bg-amber-500 text-black",
          glow: "shadow-[0_0_24px_rgba(245,158,11,0.4)]",
        };
      case "Low Risk":
        return {
          bg: "bg-blue-500/15 border-blue-500/30 text-blue-400",
          ring: "stroke-blue-400",
          badge: "bg-blue-500 text-white",
          glow: "shadow-[0_0_24px_rgba(59,130,246,0.3)]",
        };
      case "Safe":
      default:
        return {
          bg: "bg-emerald-500/15 border-emerald-500/30 text-emerald-400",
          ring: "stroke-emerald-400",
          badge: "bg-emerald-500 text-black",
          glow: "shadow-[0_0_24px_rgba(16,185,129,0.3)]",
        };
    }
  };

  const riskTheme = getRiskColor(analysis?.risk_level);

  return (
    <div className="space-y-6">
      {/* 1. MANDATORY NOTICE HEADER (FR1 & FR7) */}
      <div className="rounded-2xl border border-blue-500/30 bg-blue-950/30 backdrop-blur-xl p-4 sm:p-5 flex items-start gap-3.5 shadow-lg">
        <Shield className="h-5 w-5 text-blue-400 flex-shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="text-sm font-semibold text-blue-200">
            Demo: analyses speech from your microphone in the browser. This is not phone-call monitoring. Audio is not stored.
          </p>
          <p className="text-xs text-blue-300/70">
            Audio is not stored. Text is sent for analysis to assess risk. Updates every {intervalSeconds}s as new speech is transcribed.
          </p>
        </div>
      </div>

      {/* 2. BROWSER & MIC PERMISSION WARNINGS */}
      {!isSupported && (
        <div className="rounded-2xl border border-amber-500/40 bg-amber-950/40 p-4 sm:p-5 flex items-start gap-3.5">
          <AlertTriangle className="h-5 w-5 text-amber-400 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="text-sm font-bold text-amber-200">Live analysis needs Google Chrome</h4>
            <p className="text-xs text-amber-300/80 mt-0.5">
              Browser speech recognition (SpeechRecognition API) is natively supported in Google Chrome and Chromium browsers. Please open this demo in Google Chrome to use microphone analysis.
            </p>
          </div>
        </div>
      )}

      {micPermissionDenied && (
        <div className="rounded-2xl border border-red-500/40 bg-red-950/40 p-4 sm:p-5 flex items-start gap-3.5 animate-pulse">
          <AlertCircle className="h-5 w-5 text-red-400 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="text-sm font-bold text-red-200">Microphone Permission Denied</h4>
            <p className="text-xs text-red-300/80 mt-0.5">
              To allow live analysis, please click the site security / tune icon (camera/mic icon) in your browser's address bar, change Microphone to <strong>"Allow"</strong>, and reload this page.
            </p>
          </div>
        </div>
      )}

      {/* 3. CONTROL PANEL & LIVE MIC STATUS */}
      <div className="rounded-[26px] border border-white/12 bg-[rgba(15,15,20,0.65)] backdrop-blur-[32px] p-5 sm:p-6 shadow-2xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div
              className={cn(
                "h-11 w-11 rounded-2xl grid place-items-center transition-all",
                isListening
                  ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 shadow-[0_0_20px_rgba(16,185,129,0.35)]"
                  : "bg-white/5 text-white/50 border border-white/10"
              )}
            >
              <Mic className={cn("h-5 w-5", isListening && "animate-pulse")} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-white tracking-tight">
                  Live Conversation Analysis (Demo)
                </h2>
                {isListening && (
                  <span className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 animate-pulse">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    Listening
                  </span>
                )}
              </div>
              <p className="text-xs text-white/50 mt-0.5">
                Indian English (en-IN) · Browser Speech-to-Text · 12s Adaptive Cadence
              </p>
            </div>
          </div>

          {/* Action Buttons: Start, Stop, Clear */}
          <div className="flex items-center gap-2.5">
            {!isListening ? (
              <LiquidButton
                size="sm"
                onClick={startListening}
                disabled={!isSupported}
                className="px-5 py-2.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 border border-emerald-400/40 rounded-full shadow-lg disabled:opacity-40 disabled:pointer-events-none transition-transform hover:scale-105"
              >
                <span className="flex items-center gap-1.5">
                  <Mic className="h-3.5 w-3.5" /> Start Listening
                </span>
              </LiquidButton>
            ) : (
              <button
                type="button"
                onClick={stopListening}
                className="flex items-center gap-1.5 px-5 py-2.5 text-xs font-semibold text-white bg-red-600 hover:bg-red-500 border border-red-400/40 rounded-full shadow-lg transition-transform hover:scale-105"
              >
                <MicOff className="h-3.5 w-3.5" /> Stop & Finalize
              </button>
            )}

            <button
              type="button"
              onClick={clearSession}
              disabled={!finalTranscript && !analysis}
              title="Reset transcript and results"
              className="flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold text-white/70 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 rounded-full transition-colors disabled:opacity-30 disabled:pointer-events-none"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Clear</span>
            </button>
          </div>
        </div>

        {/* Live Status Notices & Resilience State */}
        {statusNotice && (
          <div className="mt-4 p-3 rounded-xl border border-amber-500/30 bg-amber-500/10 text-xs text-amber-200 flex items-center justify-between gap-3">
            <span className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-amber-400 flex-shrink-0" />
              {statusNotice}
            </span>
            {isPausedDueToErrors && (
              <button
                type="button"
                onClick={handleRetry}
                className="px-3 py-1 bg-amber-500 text-black font-semibold rounded-lg text-xs hover:bg-amber-400"
              >
                Retry
              </button>
            )}
          </div>
        )}

        {/* 4. SPLIT LAYOUT: LIVE TRANSCRIPT (LEFT) & LIVE FORENSIC RISK (RIGHT) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-6">
          {/* LEFT: Running Speech-to-Text Transcript */}
          <div className="lg:col-span-6 flex flex-col h-[480px] rounded-2xl border border-white/10 bg-black/40 p-4 sm:p-5 overflow-hidden">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <span className="text-xs font-semibold text-white/70 uppercase tracking-wider flex items-center gap-2">
                <Volume2 className="h-3.5 w-3.5 text-white/50" />
                Live Running Transcript
              </span>
              <span className="text-[11px] text-white/40">
                {finalTranscript.length} / {MAX_TRANSCRIPT_CHARS} chars
              </span>
            </div>

            <div
              ref={transcriptScrollRef}
              className="flex-1 overflow-y-auto py-4 space-y-3 font-sans text-sm leading-relaxed pr-1"
            >
              {!finalTranscript && !interimTranscript ? (
                <div className="h-full grid place-items-center text-center p-6 text-white/30 text-xs">
                  <div>
                    <Radio className="h-8 w-8 mx-auto mb-2 text-white/20 animate-pulse" />
                    <p className="font-medium text-white/50">Ready to capture live conversation</p>
                    <p className="mt-1">
                      Click <strong>"Start Listening"</strong> and speak into your microphone or play an audio recording aloud.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="text-white/90 whitespace-pre-wrap">
                  {/* Finalized transcript (solid, high contrast) */}
                  <span className="text-white">{finalTranscript}</span>
                  {/* Interim transcript (visually lighter per FR2) */}
                  {interimTranscript && (
                    <span className="text-white/45 italic ml-1">
                      {interimTranscript}…
                    </span>
                  )}
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-white/10 flex items-center justify-between text-[11px] text-white/40">
              <span>Speech-to-text processed locally in browser</span>
              {isListening && (
                <span className="flex items-center gap-1.5 text-emerald-400">
                  <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
                  Live Audio Stream
                </span>
              )}
            </div>
          </div>

          {/* RIGHT: Live Forensic Risk Assessment */}
          <div className="lg:col-span-6 flex flex-col h-[480px] rounded-2xl border border-white/10 bg-black/40 p-4 sm:p-5 overflow-y-auto">
            {/* Header: Status & Last Updated */}
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-2">
                <ShieldAlert className="h-4 w-4 text-white/60" />
                <span className="text-xs font-semibold text-white/70 uppercase tracking-wider">
                  Live Coercion & Fraud Assessment
                </span>
              </div>
              <div className="flex items-center gap-2 text-[11px]">
                {isAnalyzing ? (
                  <span className="flex items-center gap-1.5 text-blue-400 animate-pulse font-medium">
                    <RefreshCw className="h-3 w-3 animate-spin" /> Analysing...
                  </span>
                ) : lastUpdated ? (
                  <span className="text-white/40 flex items-center gap-1">
                    <Clock className="h-3 w-3" /> Updated {lastUpdated}
                  </span>
                ) : (
                  <span className="text-white/30">Awaiting audio</span>
                )}
              </div>
            </div>

            {/* Score & Risk Level Display */}
            {analysis ? (
              <div className="space-y-4 pt-4">
                {/* Score Banner */}
                <div
                  className={cn(
                    "rounded-2xl border p-4 sm:p-5 flex items-center justify-between transition-all",
                    riskTheme.bg,
                    riskTheme.glow
                  )}
                >
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-white/60">
                      Indicative Risk Score
                    </span>
                    <div className="flex items-baseline gap-2 mt-1">
                      <span className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                        {analysis.risk_score}
                      </span>
                      <span className="text-sm font-semibold text-white/50">/ 100</span>
                    </div>
                    <p className="text-[11px] text-white/60 mt-1">
                      Confidence: {Math.round((analysis.confidence || 0.9) * 100)}%
                    </p>
                  </div>

                  <div className="text-right">
                    <span
                      className={cn(
                        "inline-block px-3.5 py-1.5 rounded-full text-xs font-extrabold uppercase tracking-wider shadow-md",
                        riskTheme.badge
                      )}
                    >
                      {analysis.risk_level}
                    </span>
                  </div>
                </div>

                {/* Executive Summary */}
                {analysis.summary && (
                  <div className="p-3.5 rounded-xl border border-white/10 bg-white/[0.04]">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-white/50 block mb-1">
                      Summary of Findings
                    </span>
                    <p className="text-xs text-white/80 leading-relaxed">
                      {analysis.summary}
                    </p>
                  </div>
                )}

                {/* Detected Coercion & Fraud Indicators */}
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-white/50 block mb-2">
                    Detected Indicators ({analysis.fraud_indicators?.length || 0})
                  </span>
                  {!analysis.fraud_indicators || analysis.fraud_indicators.length === 0 ? (
                    <div className="p-3 rounded-xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-300 text-xs flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 flex-shrink-0" />
                      <span>No active coercion, impersonation, or credential theft patterns flagged.</span>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {analysis.fraud_indicators.map((ind, idx) => (
                        <div
                          key={idx}
                          className="p-3 rounded-xl border border-white/10 bg-white/[0.03] space-y-1.5"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-white">
                              {ind.category}
                            </span>
                            <span
                              className={cn(
                                "text-[10px] font-bold px-2 py-0.5 rounded-md uppercase tracking-wider",
                                ind.severity === "Critical"
                                  ? "bg-red-500/20 text-red-300 border border-red-500/30"
                                  : ind.severity === "High"
                                  ? "bg-orange-500/20 text-orange-300 border border-orange-500/30"
                                  : "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                              )}
                            >
                              {ind.severity}
                            </span>
                          </div>
                          <p className="text-xs text-white/70">{ind.detail}</p>
                          {ind.evidence_quote && (
                            <div className="text-[11px] text-white/90 italic bg-black/40 px-2.5 py-1.5 rounded-lg border-l-2 border-red-400">
                              "{ind.evidence_quote}"
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Recommended Safety Actions */}
                {analysis.recommended_actions && analysis.recommended_actions.length > 0 && (
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-white/50 block mb-2">
                      Recommended Action
                    </span>
                    <ul className="space-y-1.5 text-xs text-white/80">
                      {analysis.recommended_actions.map((act, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <ArrowRight className="h-3.5 w-3.5 text-emerald-400 flex-shrink-0 mt-0.5" />
                          <span>{act}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ) : (
              <div className="h-full grid place-items-center text-center p-6 text-white/30 text-xs">
                <div>
                  <ShieldCheck className="h-8 w-8 mx-auto mb-2 text-white/20" />
                  <p className="font-medium text-white/50">Forensic Risk Monitor Idle</p>
                  <p className="mt-1">
                    Risk assessment updates every {intervalSeconds}s as conversation text accumulates.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
