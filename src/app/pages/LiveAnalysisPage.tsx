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
import { api, getTranscribeWebSocketUrl, type AnalysisReport } from "../../lib/api";
import { cn } from "../../utils/cn";
import { LiquidButton } from "../../components/ui/liquid-glass-button";

const MAX_TRANSCRIPT_CHARS = 4000;

export function LiveAnalysisPage({
  onExit,
}: {
  onExit?: () => void;
}) {
  // Speech & Hardware state
  const [isListening, setIsListening] = useState(false);
  const [micPermissionDenied, setMicPermissionDenied] = useState(false);
  const [finalTranscript, setFinalTranscript] = useState("");
  const [interimTranscript, setInterimTranscript] = useState("");
  const [micVolume, setMicVolume] = useState<number>(0);
  const [language, setLanguage] = useState<string>("en");
  const [phoneVoiceBoost, setPhoneVoiceBoost] = useState<boolean>(true);
  const [deepgramError, setDeepgramError] = useState<string | null>(null);

  // Analysis & Telemetry state
  const [analysis, setAnalysis] = useState<AnalysisReport | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  // Refs for live streams
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const isListeningRef = useRef(false);
  const finalTranscriptRef = useRef("");
  const isAnalyzingRef = useRef(false);
  const transcriptScrollRef = useRef<HTMLDivElement>(null);

  // Deepgram WebSocket + audio worklet refs
  const deepgramWsRef = useRef<WebSocket | null>(null);
  const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null);

  // Keep refs in sync
  useEffect(() => {
    isListeningRef.current = isListening;
  }, [isListening]);

  useEffect(() => {
    finalTranscriptRef.current = finalTranscript;
  }, [finalTranscript]);

  // Auto-scroll transcript
  useEffect(() => {
    if (transcriptScrollRef.current) {
      transcriptScrollRef.current.scrollTop = transcriptScrollRef.current.scrollHeight;
    }
  }, [finalTranscript, interimTranscript]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      cleanupAll();
    };
  }, []);

  // -------------------------------------------------------------------------
  // Cleanup helpers
  // -------------------------------------------------------------------------

  const cleanupAudioPipeline = () => {
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    if (scriptProcessorRef.current) {
      scriptProcessorRef.current.disconnect();
      scriptProcessorRef.current.onaudioprocess = null;
      scriptProcessorRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close().catch(() => {});
      audioContextRef.current = null;
    }
    setMicVolume(0);
  };

  const cleanupDeepgramSocket = () => {
    if (deepgramWsRef.current) {
      try {
        deepgramWsRef.current.onmessage = null;
        deepgramWsRef.current.onerror = null;
        deepgramWsRef.current.onclose = null;
        deepgramWsRef.current.close(1000);
      } catch {}
      deepgramWsRef.current = null;
    }
  };

  const cleanupAll = () => {
    cleanupAudioPipeline();
    cleanupDeepgramSocket();
  };

  // -------------------------------------------------------------------------
  // Start Deepgram live transcription
  // -------------------------------------------------------------------------

  const startListening = async () => {
    setMicPermissionDenied(false);
    setStatusNotice(null);
    setDeepgramError(null);

    // 1. Get microphone
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: !phoneVoiceBoost,
          noiseSuppression: !phoneVoiceBoost,
          autoGainControl: true,
          sampleRate: 16000,
          channelCount: 1,
        },
      });
      mediaStreamRef.current = stream;
    } catch (err: any) {
      if (err.name === "NotAllowedError" || err.name === "PermissionDeniedError") {
        setMicPermissionDenied(true);
      } else {
        setStatusNotice(`Microphone access error: ${err.message || "Unable to access mic"}`);
      }
      return;
    }

    // 2. Build AudioContext for VU meter + PCM capture
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    const ctx = new AudioCtx({ sampleRate: 16000 });
    if (ctx.state === "suspended") {
      await ctx.resume();
    }
    audioContextRef.current = ctx;

    const source = ctx.createMediaStreamSource(stream);

    // VU meter analyser
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 128;
    source.connect(analyser);

    const dataArray = new Uint8Array(analyser.frequencyBinCount);
    const updateMeter = () => {
      if (!isListeningRef.current) return;
      analyser.getByteFrequencyData(dataArray);
      let sum = 0;
      for (let i = 0; i < dataArray.length; i++) sum += dataArray[i];
      setMicVolume(Math.min(100, Math.round((sum / dataArray.length / 128) * 100)));
      animFrameRef.current = requestAnimationFrame(updateMeter);
    };
    animFrameRef.current = requestAnimationFrame(updateMeter);

    // 3. Open NEXORA AI transcription WebSocket (proxied securely via backend)
    let ws: WebSocket;
    try {
      ws = new WebSocket(getTranscribeWebSocketUrl(language));
      deepgramWsRef.current = ws;
    } catch (err: any) {
      setDeepgramError("Failed to open NEXORA AI connection: " + (err.message || "Unknown"));
      cleanupAudioPipeline();
      return;
    }

    ws.onopen = () => {
      setIsListening(true);
      isListeningRef.current = true;

      // 4. ScriptProcessor to send raw 16kHz Int16 PCM to Deepgram
      const processor = ctx.createScriptProcessor(4096, 1, 1);
      scriptProcessorRef.current = processor;

      const silentGain = ctx.createGain();
      silentGain.gain.value = 0;

      processor.onaudioprocess = (e) => {
        if (!isListeningRef.current || ws.readyState !== WebSocket.OPEN) return;
        const float32 = e.inputBuffer.getChannelData(0);
        const inputRate = e.inputBuffer.sampleRate;
        const targetRate = 16000;

        let pcm16: Int16Array;
        if (inputRate === targetRate) {
          pcm16 = new Int16Array(float32.length);
          for (let i = 0; i < float32.length; i++) {
            const s = Math.max(-1, Math.min(1, float32[i]));
            pcm16[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
          }
        } else {
          const ratio = inputRate / targetRate;
          const newLength = Math.round(float32.length / ratio);
          pcm16 = new Int16Array(newLength);
          for (let i = 0; i < newLength; i++) {
            const idx = Math.min(Math.round(i * ratio), float32.length - 1);
            const s = Math.max(-1, Math.min(1, float32[idx]));
            pcm16[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
          }
        }
        ws.send(pcm16.buffer);
      };

      source.connect(processor);
      processor.connect(silentGain);
      silentGain.connect(ctx.destination);
    };

    ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data as string);

        // Deepgram response shape: msg.channel.alternatives[0].transcript
        const alt = msg?.channel?.alternatives?.[0];
        if (!alt) return;

        const text: string = alt.transcript || "";
        const isFinal: boolean = msg.is_final === true;
        const speechFinal: boolean = msg.speech_final === true;

        if (!text) return;

        if (isFinal || speechFinal) {
          // Commit to final transcript
          setFinalTranscript((prev) => {
            const combined = prev ? `${prev} ${text.trim()}` : text.trim();
            finalTranscriptRef.current = combined;
            return combined;
          });
          setInterimTranscript("");
        } else {
          // Show as interim (live)
          setInterimTranscript(text);
        }
      } catch {}
    };

    ws.onerror = () => {
      setDeepgramError(
        "NEXORA AI transcription connection error. Please check your network or try again."
      );
    };

    ws.onclose = (evt) => {
      if (isListeningRef.current) {
        // Unexpected close while we should still be listening
        setStatusNotice(
          evt.code === 1008
            ? "NEXORA AI authentication rejected. Please check API credentials."
            : "NEXORA AI transcription connection closed. Click Stop & Analyse or try again."
        );
        setIsListening(false);
        isListeningRef.current = false;
        cleanupAudioPipeline();
      }
    };
  };

  // -------------------------------------------------------------------------
  // Stop handler
  // -------------------------------------------------------------------------

  const stopListening = async () => {
    setIsListening(false);
    isListeningRef.current = false;

    // Flush any remaining audio to Deepgram before closing
    if (deepgramWsRef.current && deepgramWsRef.current.readyState === WebSocket.OPEN) {
      try {
        deepgramWsRef.current.send(JSON.stringify({ type: "CloseStream" }));
      } catch {}
    }

    // Small delay to let final transcript arrive
    await new Promise((r) => setTimeout(r, 600));

    cleanupAll();
    setInterimTranscript("");
    await triggerAnalysis();
  };

  // -------------------------------------------------------------------------
  // Forensic analysis request
  // -------------------------------------------------------------------------

  const triggerAnalysis = async (explicitTranscript?: string) => {
    const textToAnalyze = (
      explicitTranscript !== undefined ? explicitTranscript : finalTranscriptRef.current
    ).trim();

    if (!textToAnalyze) {
      setStatusNotice(
        "No speech detected yet. Speak into your microphone or play a phone call first."
      );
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
      setStatusNotice(
        err?.message || "Analysis request failed. Please click Analyse Conversation to retry."
      );
    } finally {
      isAnalyzingRef.current = false;
      setIsAnalyzing(false);
    }
  };

  const clearSession = () => {
    if (isListening) stopListening();
    setFinalTranscript("");
    setInterimTranscript("");
    finalTranscriptRef.current = "";
    setAnalysis(null);
    setLastUpdated(null);
    setStatusNotice(null);
    setDeepgramError(null);
  };

  const loadScenario = (text: string) => {
    if (isListening) stopListening();
    setFinalTranscript(text);
    finalTranscriptRef.current = text;
    setInterimTranscript("");
    triggerAnalysis(text);
  };

  // -------------------------------------------------------------------------
  // Risk colour helpers
  // -------------------------------------------------------------------------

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

  // -------------------------------------------------------------------------
  // Render
  // -------------------------------------------------------------------------

  return (
    <div className="space-y-6">
      {/* 1. NOTICE HEADER */}
      <div className="rounded-2xl border border-blue-500/30 bg-blue-950/30 backdrop-blur-xl p-4 sm:p-5 flex items-start gap-3.5 shadow-lg">
        <Shield className="h-5 w-5 text-blue-400 flex-shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="text-sm font-semibold text-blue-200">
            Powered by NEXORA AI — real-time streaming speech transcription. Audio is not stored.
          </p>
          <p className="text-xs text-blue-300/70">
            Text is sent to the NEXORA AI engine for forensic risk assessment. Captures live microphone
            audio and phone loudspeaker voices.
          </p>
        </div>
      </div>

      {/* 2. PERMISSION / ERROR WARNINGS */}
      {micPermissionDenied && (
        <div className="rounded-2xl border border-red-500/40 bg-red-950/40 p-4 sm:p-5 flex items-start gap-3.5 animate-pulse">
          <AlertCircle className="h-5 w-5 text-red-400 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="text-sm font-bold text-red-200">Microphone Permission Denied</h4>
            <p className="text-xs text-red-300/80 mt-0.5">
              Click the lock icon in your browser address bar, change Microphone to{" "}
              <strong>"Allow"</strong>, and reload the page.
            </p>
          </div>
        </div>
      )}

      {deepgramError && (
        <div className="rounded-2xl border border-orange-500/40 bg-orange-950/40 p-4 sm:p-5 flex items-start gap-3.5">
          <AlertTriangle className="h-5 w-5 text-orange-400 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="text-sm font-bold text-orange-200">NEXORA AI Notice</h4>
            <p className="text-xs text-orange-300/80 mt-0.5">{deepgramError}</p>
          </div>
        </div>
      )}

      {/* 3. CONTROL PANEL */}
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
                  Live Conversation Analysis
                </h2>
                {isListening ? (
                  <span className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 animate-pulse">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    NEXORA AI Live
                  </span>
                ) : (
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-white/5 text-white/50 border border-white/10">
                    Standby
                  </span>
                )}
              </div>
              <p className="text-xs text-white/50 mt-0.5">
                NEXORA AI · real-time streaming · works across all modern browsers
              </p>
            </div>
          </div>

          {/* Controls */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Phone Voice Boost */}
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

            {/* Language */}
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              disabled={isListening}
              className="bg-[#12141c] text-white/80 border border-white/15 rounded-full text-xs px-3 py-2 focus:outline-none focus:border-white/40 disabled:opacity-50"
            >
              <option value="en">English (Global)</option>
              <option value="en-IN">English (India)</option>
              <option value="en-GB">English (UK)</option>
              <option value="hi">Hindi</option>
              <option value="es">Spanish</option>
              <option value="fr">French</option>
              <option value="de">German</option>
            </select>

            {/* Start / Stop */}
            {!isListening ? (
              <LiquidButton
                size="sm"
                onClick={startListening}
                className="px-5 py-2.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 border border-emerald-400/40 rounded-full shadow-lg transition-transform hover:scale-105"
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

            {/* Manual Analyse */}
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

            {/* Clear */}
            <button
              type="button"
              onClick={clearSession}
              disabled={!finalTranscript && !analysis}
              className="flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold text-white/70 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 rounded-full transition-colors disabled:opacity-30 disabled:pointer-events-none"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Clear</span>
            </button>
          </div>
        </div>

        {/* VU Meter */}
        {isListening && (
          <div className="mt-4 p-3 rounded-xl border border-emerald-500/30 bg-emerald-950/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-emerald-300 font-medium">
              <Volume2 className="h-4 w-4 animate-bounce" />
              <span>Microphone Level:</span>
              <span className="font-mono font-bold text-white">{micVolume}%</span>
              {micVolume > 15 ? (
                <span className="text-[11px] text-emerald-400 font-semibold">(Voice Detected)</span>
              ) : (
                <span className="text-[11px] text-white/40">(Waiting for speech or phone voice…)</span>
              )}
            </div>
            <div className="flex-1 max-w-xs h-2 bg-black/50 rounded-full overflow-hidden border border-emerald-500/20">
              <div
                className="h-full bg-gradient-to-r from-emerald-500 via-teal-400 to-blue-400 transition-all duration-75 rounded-full"
                style={{ width: `${micVolume}%` }}
              />
            </div>
          </div>
        )}

        {/* Status notice */}
        {statusNotice && (
          <div className="mt-4 p-3 rounded-xl border border-amber-500/30 bg-amber-500/10 text-xs text-amber-200 flex items-center justify-between gap-3">
            <span className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-amber-400 flex-shrink-0" />
              {statusNotice}
            </span>
          </div>
        )}

        {/* Quick Test Scenarios */}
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

        {/* 4. SPLIT LAYOUT: TRANSCRIPT (left) + RISK REPORT (right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-6">
          {/* LEFT: Running Transcript */}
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
                    <p className="font-medium text-white/50">
                      Ready to transcribe via NEXORA AI
                    </p>
                    <p className="mt-1">
                      Click <strong>"Start Listening"</strong>, speak or play a phone recording.
                      When finished, click <strong>"Stop & Analyse"</strong> to generate your
                      forensic risk rating.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="text-white/90 whitespace-pre-wrap">
                  <span className="text-white">{finalTranscript}</span>
                  {interimTranscript && (
                    <span className="text-white/45 italic ml-1">{interimTranscript}…</span>
                  )}
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-white/10 flex items-center justify-between text-[11px] text-white/40">
              <span>NEXORA AI · real-time streaming speech analysis</span>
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
                    <p className="text-xs text-white/80 leading-relaxed">{analysis.summary}</p>
                  </div>
                )}

                {/* Detected Indicators */}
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
                            <span className="text-xs font-semibold text-white">{ind.category}</span>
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

                {/* Recommended Actions */}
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
                    Press <strong>"Start Listening"</strong> to transcribe your conversation live.
                    When stopped, full forensic risk scoring and indicator detection will be
                    displayed here.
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
