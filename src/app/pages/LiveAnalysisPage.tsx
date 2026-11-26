import {
  Activity,
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Mic,
  MicOff,
  PhoneCall,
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

const MAX_TRANSCRIPT_CHARS = 4000;

export function LiveAnalysisPage({
  onExit,
}: {
  onExit?: () => void;
}) {
  // Speech Recognition & Hardware state
  const [isSupported, setIsSupported] = useState(true);
  const [isListening, setIsListening] = useState(false);
  const [micPermissionDenied, setMicPermissionDenied] = useState(false);
  const [finalTranscript, setFinalTranscript] = useState("");
  const [interimTranscript, setInterimTranscript] = useState("");
  const [micVolume, setMicVolume] = useState<number>(0);
  const [language, setLanguage] = useState<string>("en-IN");
  const [phoneVoiceBoost, setPhoneVoiceBoost] = useState<boolean>(true);

  // Analysis & Telemetry state
  const [analysis, setAnalysis] = useState<AnalysisReport | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  // References for live streams and callbacks
  const recognitionRef = useRef<any>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const isListeningRef = useRef(false);
  const finalTranscriptRef = useRef("");
  const isAnalyzingRef = useRef(false);
  const transcriptScrollRef = useRef<HTMLDivElement>(null);

  // Synchronize state with refs
  useEffect(() => {
    isListeningRef.current = isListening;
  }, [isListening]);

  useEffect(() => {
    finalTranscriptRef.current = finalTranscript;
  }, [finalTranscript]);

  // Auto-scroll transcript container as speech arrives
  useEffect(() => {
    if (transcriptScrollRef.current) {
      transcriptScrollRef.current.scrollTop = transcriptScrollRef.current.scrollHeight;
    }
  }, [finalTranscript, interimTranscript]);

  // Check browser SpeechRecognition support on mount
  useEffect(() => {
    const SpeechRecognitionAPI =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognitionAPI) {
      setIsSupported(false);
    }

    return () => {
      cleanupAudioStream();
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {}
      }
    };
  }, []);

  const cleanupAudioStream = () => {
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close().catch(() => {});
      audioContextRef.current = null;
    }
    setMicVolume(0);
  };

  // Start Live Audio Stream with Phone Voice Optimization
  const startListening = async () => {
    const SpeechRecognitionAPI =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognitionAPI) {
      setIsSupported(false);
      return;
    }

    setMicPermissionDenied(false);
    setStatusNotice(null);

    // 1. Explicitly acquire microphone with phone-voice-friendly audio constraints
    // Setting echoCancellation: false and noiseSuppression: false prevents Chrome from
    // filtering out loudspeaker audio / phone speakers as background noise.
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: !phoneVoiceBoost,
          noiseSuppression: !phoneVoiceBoost,
          autoGainControl: true,
        },
      });
      mediaStreamRef.current = stream;

      // 2. Set up Web Audio Analyser for live visual VU meter
      try {
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        const ctx = new AudioCtx();
        const source = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 128;
        source.connect(analyser);
        audioContextRef.current = ctx;

        const dataArray = new Uint8Array(analyser.frequencyBinCount);
        const updateMeter = () => {
          if (!isListeningRef.current) return;
          analyser.getByteFrequencyData(dataArray);
          let sum = 0;
          for (let i = 0; i < dataArray.length; i++) {
            sum += dataArray[i];
          }
          const avg = sum / dataArray.length;
          // Normalize volume 0 to 100
          setMicVolume(Math.min(100, Math.round((avg / 128) * 100)));
          animFrameRef.current = requestAnimationFrame(updateMeter);
        };
        animFrameRef.current = requestAnimationFrame(updateMeter);
      } catch (audioErr) {
        console.warn("[Web Audio meter not available]:", audioErr);
      }
    } catch (err: any) {
      console.error("[Microphone permission error]:", err);
      if (err.name === "NotAllowedError" || err.name === "PermissionDeniedError") {
        setMicPermissionDenied(true);
      } else {
        setStatusNotice(`Microphone access error: ${err.message || "Unable to access mic"}`);
      }
      return;
    }

    // 3. Initialize fresh SpeechRecognition instance
    try {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {}
      }

      const recognition = new SpeechRecognitionAPI();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = language;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setIsListening(true);
        isListeningRef.current = true;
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
        console.warn("[SpeechRecognition error]:", event.error);
        if (event.error === "not-allowed" || event.error === "service-not-allowed") {
          setMicPermissionDenied(true);
          stopListening();
        } else if (event.error === "no-speech") {
          // Normal pause in speech, will restart in onend
        } else if (event.error === "network") {
          setStatusNotice("Live speech network sync: Continuing to capture audio...");
        }
      };

      recognition.onend = () => {
        // Automatically restart speech recognition while listening session is active
        if (isListeningRef.current) {
          setTimeout(() => {
            if (isListeningRef.current && recognitionRef.current) {
              try {
                recognitionRef.current.start();
              } catch (e) {
                console.warn("[SpeechRecognition restart skipped]:", e);
              }
            }
          }, 200);
        }
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (startErr: any) {
      console.error("[SpeechRecognition start error]:", startErr);
      setStatusNotice("Failed to start speech recognition. Please click Start again.");
      cleanupAudioStream();
      setIsListening(false);
      isListeningRef.current = false;
    }
  };

  // Stop Listening Handler (cleanly halts mic and triggers full analysis)
  const stopListening = async () => {
    setIsListening(false);
    isListeningRef.current = false;
    cleanupAudioStream();

    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
    }

    // Immediately trigger forensic analysis upon stopping!
    await triggerAnalysis();
  };

  // Core Forensic Analysis Request
  const triggerAnalysis = async (explicitTranscript?: string) => {
    const textToAnalyze = (explicitTranscript !== undefined ? explicitTranscript : finalTranscriptRef.current).trim();
    if (!textToAnalyze) {
      setStatusNotice("No speech detected yet. Speak into your microphone or play a phone call first.");
      return;
    }

    if (isAnalyzingRef.current) return;
    isAnalyzingRef.current = true;
    setIsAnalyzing(true);
    setStatusNotice(null);

    const payload = textToAnalyze.slice(-MAX_TRANSCRIPT_CHARS);

    try {
      const result = await api.analyzeLiveTranscript(payload);
      setAnalysis(result);
      setLastUpdated(new Date().toLocaleTimeString());
      setStatusNotice(null);
    } catch (err: any) {
      console.warn("[Live analysis request failed]:", err);
      setStatusNotice(err?.message || "Analysis request failed. Please click Analyse Conversation to retry.");
    } finally {
      isAnalyzingRef.current = false;
      setIsAnalyzing(false);
    }
  };

  // Clear Session Handler
  const clearSession = () => {
    if (isListening) {
      stopListening();
    }
    setFinalTranscript("");
    setInterimTranscript("");
    finalTranscriptRef.current = "";
    setAnalysis(null);
    setLastUpdated(null);
    setStatusNotice(null);
  };

  // Quick Scenarios for Instant Testing & Phone Voice Simulation
  const loadScenario = (text: string) => {
    if (isListening) {
      stopListening();
    }
    setFinalTranscript(text);
    finalTranscriptRef.current = text;
    setInterimTranscript("");
    triggerAnalysis(text);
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
      {/* 1. MANDATORY NOTICE HEADER */}
      <div className="rounded-2xl border border-blue-500/30 bg-blue-950/30 backdrop-blur-xl p-4 sm:p-5 flex items-start gap-3.5 shadow-lg">
        <Shield className="h-5 w-5 text-blue-400 flex-shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="text-sm font-semibold text-blue-200">
            Demo: analyses speech from your microphone in the browser. This is not phone-call monitoring. Audio is not stored.
          </p>
          <p className="text-xs text-blue-300/70">
            Audio is not stored. Text is sent for analysis to assess risk. Captures live microphone audio and phone loudspeaker voices.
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
              Browser speech-to-text requires Google Chrome or Chromium browsers. Please open this page in Google Chrome to enable live mic transcription.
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
              To allow live listening, click the lock/tune icon in your Chrome address bar, change Microphone to <strong>"Allow"</strong>, and reload this page.
            </p>
          </div>
        </div>
      )}

      {/* 3. CONTROL PANEL: MIC CONTROLS, PHONE VOICE OPTIMIZATION & AUDIO METER */}
      <div className="rounded-[26px] border border-white/12 bg-[rgba(15,15,20,0.65)] backdrop-blur-[32px] p-5 sm:p-6 shadow-2xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div
              className={cn(
                "h-12 w-12 rounded-2xl grid place-items-center transition-all",
                isListening
                  ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 shadow-[0_0_24px_rgba(16,185,129,0.4)]"
                  : "bg-white/5 text-white/50 border border-white/10"
              )}
            >
              <Mic className={cn("h-6 w-6", isListening && "animate-pulse")} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-white tracking-tight">
                  Live Conversation Analysis (Demo)
                </h2>
                {isListening ? (
                  <span className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 animate-pulse">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    Listening Active
                  </span>
                ) : (
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-white/5 text-white/50 border border-white/10">
                    Standby
                  </span>
                )}
              </div>
              <p className="text-xs text-white/50 mt-0.5">
                Speaks live or holds phone speaker next to microphone · Stops and generates risk assessment
              </p>
            </div>
          </div>

          {/* Controls: Start/Stop, Language & Sensitivity */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Phone Speaker Boost Toggle */}
            <button
              type="button"
              onClick={() => setPhoneVoiceBoost((b) => !b)}
              title="Disables noise suppression so phone speaker / ambient voices are picked up clearly"
              className={cn(
                "flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-semibold border transition-all",
                phoneVoiceBoost
                  ? "bg-blue-500/20 text-blue-300 border-blue-500/40"
                  : "bg-white/5 text-white/50 border-white/10"
              )}
            >
              <PhoneCall className="h-3.5 w-3.5" />
              <span>Phone Voice Mode: {phoneVoiceBoost ? "ON" : "OFF"}</span>
            </button>

            {/* Language Selection */}
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              disabled={isListening}
              className="bg-[#12141c] text-white/80 border border-white/15 rounded-full text-xs px-3 py-2 focus:outline-none focus:border-white/40 disabled:opacity-50"
            >
              <option value="en-IN">English (India - en-IN)</option>
              <option value="en-US">English (US/Global - en-US)</option>
              <option value="en-GB">English (UK - en-GB)</option>
            </select>

            {/* Start / Stop & Analyse Buttons */}
            {!isListening ? (
              <LiquidButton
                size="sm"
                onClick={startListening}
                disabled={!isSupported}
                className="px-5 py-2.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 border border-emerald-400/40 rounded-full shadow-lg disabled:opacity-40 disabled:pointer-events-none transition-transform hover:scale-105"
              >
                <span className="flex items-center gap-1.5">
                  <Mic className="h-3.5 w-3.5" /> Start Listening
                </span>
              </LiquidButton>
            ) : (
              <button
                type="button"
                onClick={stopListening}
                className="flex items-center gap-1.5 px-5 py-2.5 text-xs font-bold text-white bg-red-600 hover:bg-red-500 border border-red-400/40 rounded-full shadow-lg transition-transform hover:scale-105 animate-pulse"
              >
                <MicOff className="h-3.5 w-3.5" /> Stop & Analyse
              </button>
            )}

            {/* Manual Analyse Button (if transcript already exists) */}
            {!isListening && finalTranscript && (
              <button
                type="button"
                onClick={() => triggerAnalysis()}
                disabled={isAnalyzing}
                className="flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 border border-blue-400/40 rounded-full transition-all hover:scale-105 disabled:opacity-50"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Analyse Conversation</span>
              </button>
            )}

            {/* Clear Button */}
            <button
              type="button"
              onClick={clearSession}
              disabled={!finalTranscript && !analysis}
              title="Reset transcript and results"
              className="flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold text-white/70 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 rounded-full transition-colors disabled:opacity-30 disabled:pointer-events-none"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Clear</span>
            </button>
          </div>
        </div>

        {/* Live Audio Level Meter (Visual Proof of Microphone & Phone Voice Capture) */}
        {isListening && (
          <div className="mt-4 p-3 rounded-xl border border-emerald-500/30 bg-emerald-950/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-emerald-300 font-medium">
              <Volume2 className="h-4 w-4 animate-bounce" />
              <span>Microphone Sound Level:</span>
              <span className="font-mono font-bold text-white">{micVolume}%</span>
              {micVolume > 15 ? (
                <span className="text-[11px] text-emerald-400 font-semibold">(Voice Detected)</span>
              ) : (
                <span className="text-[11px] text-white/40">(Waiting for speech or phone voice...)</span>
              )}
            </div>

            {/* Visualizer bar */}
            <div className="flex-1 max-w-xs h-2 bg-black/50 rounded-full overflow-hidden border border-emerald-500/20">
              <div
                className="h-full bg-gradient-to-r from-emerald-500 via-teal-400 to-blue-400 transition-all duration-75 rounded-full"
                style={{ width: `${micVolume}%` }}
              />
            </div>
          </div>
        )}

        {/* Live Status Notices */}
        {statusNotice && (
          <div className="mt-4 p-3 rounded-xl border border-amber-500/30 bg-amber-500/10 text-xs text-amber-200 flex items-center justify-between gap-3">
            <span className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-amber-400 flex-shrink-0" />
              {statusNotice}
            </span>
          </div>
        )}

        {/* Quick Phone Scenarios Bar (1-Click Test for Phone Vishing & Verification) */}
        <div className="mt-4 pt-4 border-t border-white/10 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-white/40 font-semibold flex items-center gap-1.5 mr-1">
            <Sparkles className="h-3 w-3 text-amber-400" />
            Quick Test Phone Voice Scenarios:
          </span>
          <button
            type="button"
            onClick={() =>
              loadScenario(
                "This is Inspector James Hale from the fraud investigation unit. There is an active arrest warrant linked to your bank accounts. This is strictly confidential, do not speak with family or bank staff. I have sent an OTP verification passcode to your handset. Read it back to me within thirty seconds right now so we can stop officers dispatching to your house."
              )
            }
            className="px-3 py-1 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-300 border border-red-500/30 transition-colors"
          >
            🚨 Police Arrest Warrant Scam
          </button>
          <button
            type="button"
            onClick={() =>
              loadScenario(
                "NullPoint Security Alert: We detected an unauthorized £1,200 charge on your debit card. To block this transfer, I am sending a 6-digit confirmation code to your handset. Read that six-digit code back to me now within thirty seconds or the funds will be permanently lost."
              )
            }
            className="px-3 py-1 rounded-lg bg-orange-500/10 hover:bg-orange-500/20 text-orange-300 border border-orange-500/30 transition-colors"
          >
            💳 Bank OTP Harvest Call
          </button>
          <button
            type="button"
            onClick={() =>
              loadScenario(
                "Hello, I am calling from your local bank branch to confirm your appointment for tomorrow afternoon at 2 PM. Please bring two forms of photo identification. Remember that our bank staff will never ask for your passwords, OTP codes, or PIN numbers over the phone."
              )
            }
            className="px-3 py-1 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 transition-colors"
          >
            ✅ Legitimate Bank Appointment
          </button>
          <button
            type="button"
            onClick={() =>
              loadScenario(
                "Dad, I had a car accident near the hospital slip road. Paramedics are already checking me over. I'm okay but please come pick me up. Don't send any money, just let me know when you arrive."
              )
            }
            className="px-3 py-1 rounded-lg bg-blue-500/10 hover:bg-blue-500/20 text-blue-300 border border-blue-500/30 transition-colors"
          >
            🏥 Genuine Family Emergency
          </button>
        </div>

        {/* 4. SPLIT LAYOUT: LIVE TRANSCRIPT (LEFT) & FORENSIC RISK REPORT (RIGHT) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-6">
          {/* LEFT: Running Speech-to-Text Transcript */}
          <div className="lg:col-span-6 flex flex-col h-[490px] rounded-2xl border border-white/10 bg-black/40 p-4 sm:p-5 overflow-hidden">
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
                    <p className="font-medium text-white/50">Ready to transcribe speech & phone voices</p>
                    <p className="mt-1">
                      Click <strong>"Start Listening"</strong>, speak or play a phone recording. When finished, click <strong>"Stop & Analyse"</strong> to generate your forensic risk rating.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="text-white/90 whitespace-pre-wrap">
                  {/* Finalized transcript (solid, high contrast) */}
                  <span className="text-white">{finalTranscript}</span>
                  {/* Interim transcript (visually lighter) */}
                  {interimTranscript && (
                    <span className="text-white/45 italic ml-1">
                      {interimTranscript}…
                    </span>
                  )}
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-white/10 flex items-center justify-between text-[11px] text-white/40">
              <span>Speech-to-text processed live in browser</span>
              {isListening && (
                <span className="flex items-center gap-1.5 text-emerald-400 font-medium">
                  <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
                  Live Audio Stream Active
                </span>
              )}
            </div>
          </div>

          {/* RIGHT: Forensic Risk Assessment Report */}
          <div className="lg:col-span-6 flex flex-col h-[490px] rounded-2xl border border-white/10 bg-black/40 p-4 sm:p-5 overflow-y-auto">
            {/* Header: Status & Last Updated */}
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-2">
                <ShieldAlert className="h-4 w-4 text-white/60" />
                <span className="text-xs font-semibold text-white/70 uppercase tracking-wider">
                  Forensic Risk & Coercion Rating
                </span>
              </div>
              <div className="flex items-center gap-2 text-[11px]">
                {isAnalyzing ? (
                  <span className="flex items-center gap-1.5 text-blue-400 animate-pulse font-medium">
                    <RefreshCw className="h-3 w-3 animate-spin" /> Analysing Conversation...
                  </span>
                ) : lastUpdated ? (
                  <span className="text-white/40 flex items-center gap-1">
                    <Clock className="h-3 w-3" /> Rated {lastUpdated}
                  </span>
                ) : (
                  <span className="text-white/30">Awaiting audio finalization</span>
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
                      Forensic Summary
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
                      <span>No social engineering, urgency, or credential theft patterns identified.</span>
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
                      Recommended Protective Actions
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
                  <p className="font-medium text-white/50">Forensic Analysis Ready</p>
                  <p className="mt-1">
                    Press <strong>"Start Listening"</strong> to transcribe your conversation live. When stopped, full forensic risk scoring and indicator detection will be displayed here.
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
