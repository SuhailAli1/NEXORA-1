/**
 * Dual Audio Recording Service for NEXORA
 * 
 * Captures and synchronizes two audio sources:
 * 1. User device microphone via navigator.mediaDevices.getUserMedia()
 * 2. Internal / tab / screen audio via navigator.mediaDevices.getDisplayMedia()
 * 
 * Synchronizes and mixes both sources using the Web Audio API (AudioContext, GainNode, MediaStreamDestination).
 * Records mixed audio using MediaRecorder API with preferred audio/webm;codecs=opus.
 * Fully platform-aware (Desktop Chrome vs Android Chrome limitations).
 */

export interface AudioSourceStatus {
  connected: boolean;
  permissionState: "prompt" | "granted" | "denied" | "unavailable";
  label?: string;
  hasAudioTrack: boolean;
  gain: number; // 0 to 1.5
  level: number; // 0 to 100 VU level
}

export interface DualRecordingState {
  isRecording: boolean;
  isPaused: boolean;
  durationSeconds: number;
  micStatus: AudioSourceStatus;
  internalStatus: AudioSourceStatus;
  masterLevel: number;
  recordedBlob: Blob | null;
  recordedUrl: string | null;
  selectedMimeType: string;
  error: string | null;
  isAndroid: boolean;
  displayMediaSupported: boolean;
}

export type RecordingStateListener = (state: DualRecordingState) => void;

export class DualAudioCaptureService {
  private audioCtx: AudioContext | null = null;
  private micStream: MediaStream | null = null;
  private internalStream: MediaStream | null = null;
  private destinationNode: MediaStreamAudioDestinationNode | null = null;

  private micSourceNode: MediaStreamAudioSourceNode | null = null;
  private internalSourceNode: MediaStreamAudioSourceNode | null = null;

  private micGainNode: GainNode | null = null;
  private internalGainNode: GainNode | null = null;

  private micAnalyser: AnalyserNode | null = null;
  private internalAnalyser: AnalyserNode | null = null;
  private masterAnalyser: AnalyserNode | null = null;

  private mediaRecorder: MediaRecorder | null = null;
  private recordedChunks: Blob[] = [];

  private timerInterval: number | null = null;
  private vuAnimFrame: number | null = null;

  private state: DualRecordingState = {
    isRecording: false,
    isPaused: false,
    durationSeconds: 0,
    micStatus: {
      connected: false,
      permissionState: "prompt",
      hasAudioTrack: false,
      gain: 1.0,
      level: 0,
    },
    internalStatus: {
      connected: false,
      permissionState: "prompt",
      hasAudioTrack: false,
      gain: 1.0,
      level: 0,
    },
    masterLevel: 0,
    recordedBlob: null,
    recordedUrl: null,
    selectedMimeType: "",
    error: null,
    isAndroid: false,
    displayMediaSupported: false,
  };

  private listeners: Set<RecordingStateListener> = new Set();

  constructor() {
    this.checkPlatformCapabilities();
  }

  public subscribe(listener: RecordingStateListener): () => void {
    this.listeners.add(listener);
    listener(this.getState());
    return () => this.listeners.delete(listener);
  }

  public getState(): DualRecordingState {
    return { ...this.state };
  }

  private notify() {
    const currentState = this.getState();
    for (const listener of this.listeners) {
      listener(currentState);
    }
  }

  private checkPlatformCapabilities() {
    const isAndroid = typeof navigator !== "undefined" && /Android/i.test(navigator.userAgent);
    const displayMediaSupported =
      typeof navigator !== "undefined" &&
      !!navigator.mediaDevices &&
      typeof navigator.mediaDevices.getDisplayMedia === "function";

    this.state.isAndroid = isAndroid;
    this.state.displayMediaSupported = displayMediaSupported;
    if (!displayMediaSupported) {
      this.state.internalStatus.permissionState = "unavailable";
    }
  }

  private getSupportedMimeType(): string {
    if (typeof MediaRecorder === "undefined") return "";

    const candidates = [
      "audio/webm;codecs=opus",
      "audio/webm",
      "audio/ogg;codecs=opus",
      "audio/mp4",
      "audio/aac",
    ];

    for (const mime of candidates) {
      if (MediaRecorder.isTypeSupported(mime)) {
        return mime;
      }
    }
    return "";
  }

  private initAudioContext(): AudioContext {
    if (!this.audioCtx || this.audioCtx.state === "closed") {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      this.audioCtx = new AudioContextClass();
    }
    if (this.audioCtx.state === "suspended") {
      this.audioCtx.resume();
    }
    return this.audioCtx;
  }

  /**
   * Request and connect device microphone
   */
  public async connectMicrophone(): Promise<boolean> {
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error("getUserMedia is not supported on this browser.");
      }

      this.state.error = null;
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: true,
        },
        video: false,
      });

      this.micStream = stream;
      const ctx = this.initAudioContext();

      // Setup Web Audio graph for Microphone
      this.micSourceNode = ctx.createMediaStreamSource(stream);
      this.micGainNode = ctx.createGain();
      this.micGainNode.gain.value = this.state.micStatus.gain;

      this.micAnalyser = ctx.createAnalyser();
      this.micAnalyser.fftSize = 128;
      this.micAnalyser.smoothingTimeConstant = 0.6;

      this.micSourceNode.connect(this.micGainNode);
      this.micGainNode.connect(this.micAnalyser);

      if (this.destinationNode) {
        this.micGainNode.connect(this.destinationNode);
      }
      if (this.masterAnalyser) {
        this.micGainNode.connect(this.masterAnalyser);
      }

      const micTrack = stream.getAudioTracks()[0];
      this.state.micStatus = {
        connected: true,
        permissionState: "granted",
        label: micTrack?.label || "Device Microphone",
        hasAudioTrack: !!micTrack,
        gain: this.state.micStatus.gain,
        level: 0,
      };

      // Handle mic track ending unexpectedly
      micTrack.onended = () => {
        this.state.micStatus.connected = false;
        this.state.micStatus.hasAudioTrack = false;
        this.notify();
      };

      this.startVUMeter();
      this.notify();
      return true;
    } catch (err: any) {
      console.error("[DualAudio] Microphone connection error:", err);
      const isDenied = err.name === "NotAllowedError" || err.name === "PermissionDeniedError";
      this.state.micStatus.permissionState = isDenied ? "denied" : "prompt";
      this.state.micStatus.connected = false;
      this.state.error = isDenied
        ? "Microphone access was denied. Please allow microphone permissions in browser settings."
        : `Microphone connection error: ${err.message || "Could not access microphone."}`;
      this.notify();
      return false;
    }
  }

  /**
   * Request and connect internal audio (browser tab or system audio via getDisplayMedia)
   */
  public async connectInternalAudio(): Promise<boolean> {
    if (this.state.isAndroid) {
      this.state.error =
        "Internal audio capture from other apps is restricted by Android Chrome security policies. Only microphone capture is supported on Android.";
      this.state.internalStatus.permissionState = "unavailable";
      this.notify();
      return false;
    }

    if (!this.state.displayMediaSupported) {
      this.state.error = "Display and internal audio capture is not supported on this browser.";
      this.state.internalStatus.permissionState = "unavailable";
      this.notify();
      return false;
    }

    try {
      this.state.error = null;
      // Note: Chrome requires video: true for getDisplayMedia, but we only keep audio.
      const displayStream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });

      const audioTracks = displayStream.getAudioTracks();

      // Check if user actually checked "Share audio" in the browser prompt
      if (audioTracks.length === 0) {
        // User forgot to check 'Share audio' or selected a window without audio
        displayStream.getTracks().forEach((track) => track.stop());
        this.state.internalStatus.connected = false;
        this.state.internalStatus.hasAudioTrack = false;
        this.state.internalStatus.permissionState = "prompt";
        this.state.error =
          "No audio track was selected. When selecting a browser tab or screen, ensure the 'Also share tab audio' / 'Share audio' checkbox is enabled.";
        this.notify();
        return false;
      }

      // Stop unused video tracks immediately to conserve CPU and memory
      displayStream.getVideoTracks().forEach((videoTrack) => videoTrack.stop());

      this.internalStream = displayStream;
      const ctx = this.initAudioContext();

      // Setup Web Audio graph for Internal Audio
      this.internalSourceNode = ctx.createMediaStreamSource(displayStream);
      this.internalGainNode = ctx.createGain();
      this.internalGainNode.gain.value = this.state.internalStatus.gain;

      this.internalAnalyser = ctx.createAnalyser();
      this.internalAnalyser.fftSize = 128;
      this.internalAnalyser.smoothingTimeConstant = 0.6;

      this.internalSourceNode.connect(this.internalGainNode);
      this.internalGainNode.connect(this.internalAnalyser);

      if (this.destinationNode) {
        this.internalGainNode.connect(this.destinationNode);
      }
      if (this.masterAnalyser) {
        this.internalGainNode.connect(this.masterAnalyser);
      }

      const audioTrack = audioTracks[0];
      this.state.internalStatus = {
        connected: true,
        permissionState: "granted",
        label: audioTrack.label || "System / Tab Audio",
        hasAudioTrack: true,
        gain: this.state.internalStatus.gain,
        level: 0,
      };

      // Handle user stopping screen share from the browser banner
      audioTrack.onended = () => {
        this.disconnectInternalAudio();
        // If recording is running, don't crash! Just continue recording microphone.
        this.state.error =
          "Internal audio sharing was stopped. Recording will continue capturing your microphone only.";
        this.notify();
      };

      this.startVUMeter();
      this.notify();
      return true;
    } catch (err: any) {
      console.warn("[DualAudio] Internal audio connection cancelled or failed:", err);
      const isDenied = err.name === "NotAllowedError" || err.name === "PermissionDeniedError";
      this.state.internalStatus.permissionState = isDenied ? "prompt" : "prompt";
      this.state.internalStatus.connected = false;
      if (isDenied) {
        // User simply closed the picker dialog
        this.state.error = "Screen / Tab audio selection was cancelled.";
      } else {
        this.state.error = `Could not capture internal audio: ${err.message || "Unknown error"}`;
      }
      this.notify();
      return false;
    }
  }

  public disconnectInternalAudio() {
    if (this.internalStream) {
      this.internalStream.getTracks().forEach((t) => t.stop());
      this.internalStream = null;
    }
    if (this.internalSourceNode) {
      this.internalSourceNode.disconnect();
      this.internalSourceNode = null;
    }
    if (this.internalGainNode) {
      this.internalGainNode.disconnect();
      this.internalGainNode = null;
    }
    if (this.internalAnalyser) {
      this.internalAnalyser.disconnect();
      this.internalAnalyser = null;
    }
    this.state.internalStatus.connected = false;
    this.state.internalStatus.hasAudioTrack = false;
    this.state.internalStatus.level = 0;
    this.notify();
  }

  public disconnectMicrophone() {
    if (this.micStream) {
      this.micStream.getTracks().forEach((t) => t.stop());
      this.micStream = null;
    }
    if (this.micSourceNode) {
      this.micSourceNode.disconnect();
      this.micSourceNode = null;
    }
    if (this.micGainNode) {
      this.micGainNode.disconnect();
      this.micGainNode = null;
    }
    if (this.micAnalyser) {
      this.micAnalyser.disconnect();
      this.micAnalyser = null;
    }
    this.state.micStatus.connected = false;
    this.state.micStatus.hasAudioTrack = false;
    this.state.micStatus.level = 0;
    this.notify();
  }

  public setMicGain(gainValue: number) {
    const clamped = Math.max(0, Math.min(2.0, gainValue));
    this.state.micStatus.gain = clamped;
    if (this.micGainNode) {
      this.micGainNode.gain.value = clamped;
    }
    this.notify();
  }

  public setInternalGain(gainValue: number) {
    const clamped = Math.max(0, Math.min(2.0, gainValue));
    this.state.internalStatus.gain = clamped;
    if (this.internalGainNode) {
      this.internalGainNode.gain.value = clamped;
    }
    this.notify();
  }

  public getAudioContext(): AudioContext | null {
    return this.audioCtx;
  }

  public getMixedStream(): MediaStream | null {
    if (!this.destinationNode) {
      this.setupMixingPipeline();
    }
    return this.destinationNode ? this.destinationNode.stream : null;
  }

  public getMicStream(): MediaStream | null {
    return this.micStream;
  }

  public getInternalStream(): MediaStream | null {
    return this.internalStream;
  }

  /**
   * Set up Web Audio mixing graph and destination
   */
  public setupMixingPipeline() {
    const ctx = this.initAudioContext();

    if (!this.destinationNode) {
      this.destinationNode = ctx.createMediaStreamDestination();
    }

    if (!this.masterAnalyser) {
      this.masterAnalyser = ctx.createAnalyser();
      this.masterAnalyser.fftSize = 256;
      this.masterAnalyser.smoothingTimeConstant = 0.7;
    }

    // Connect mic to destination & master analyser
    if (this.micGainNode) {
      try {
        this.micGainNode.connect(this.destinationNode);
        this.micGainNode.connect(this.masterAnalyser);
      } catch { }
    }

    // Connect internal audio to destination & master analyser
    if (this.internalGainNode) {
      try {
        this.internalGainNode.connect(this.destinationNode);
        this.internalGainNode.connect(this.masterAnalyser);
      } catch { }
    }
  }

  /**
   * Start dual audio recording
   */
  public async startRecording(): Promise<boolean> {
    this.state.error = null;

    // Connect mic if not connected yet
    if (!this.state.micStatus.connected) {
      const micConnected = await this.connectMicrophone();
      if (!micConnected) {
        return false;
      }
    }

    // Ensure audio context is running
    const ctx = this.initAudioContext();
    if (ctx.state === "suspended") {
      await ctx.resume();
    }

    this.setupMixingPipeline();

    if (!this.destinationNode) {
      this.state.error = "Failed to initialize Web Audio destination node.";
      this.notify();
      return false;
    }

    // Check supported MIME type
    const mimeType = this.getSupportedMimeType();
    this.state.selectedMimeType = mimeType;

    try {
      this.recordedChunks = [];
      const options: MediaRecorderOptions = mimeType ? { mimeType } : {};

      const mixedStream = this.destinationNode.stream;
      if (mixedStream.getAudioTracks().length === 0) {
        throw new Error("No audio tracks available in mixed output stream.");
      }

      this.mediaRecorder = new MediaRecorder(mixedStream, options);

      this.mediaRecorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          this.recordedChunks.push(event.data);
        }
      };

      this.mediaRecorder.onstop = () => {
        const finalType = this.mediaRecorder?.mimeType || mimeType || "audio/webm";
        const blob = new Blob(this.recordedChunks, { type: finalType });
        if (this.state.recordedUrl) {
          URL.revokeObjectURL(this.state.recordedUrl);
        }
        const previewUrl = URL.createObjectURL(blob);

        this.state.recordedBlob = blob;
        this.state.recordedUrl = previewUrl;
        this.state.isRecording = false;
        this.state.isPaused = false;
        this.stopTimer();
        this.notify();
      };

      this.mediaRecorder.onerror = (event: any) => {
        console.error("[DualAudio] MediaRecorder error:", event);
        this.state.error = "An error occurred during audio recording.";
        this.state.isRecording = false;
        this.state.isPaused = false;
        this.stopTimer();
        this.notify();
      };

      // Request data slice every 1000ms for continuous streaming buffer
      this.mediaRecorder.start(1000);

      this.state.isRecording = true;
      this.state.isPaused = false;
      this.state.durationSeconds = 0;
      this.state.recordedBlob = null;
      if (this.state.recordedUrl) {
        URL.revokeObjectURL(this.state.recordedUrl);
        this.state.recordedUrl = null;
      }

      this.startTimer();
      this.notify();
      return true;
    } catch (err: any) {
      console.error("[DualAudio] Start recording failure:", err);
      this.state.error = `Failed to start recording: ${err.message || "Unknown error"}`;
      this.state.isRecording = false;
      this.notify();
      return false;
    }
  }

  public pauseRecording() {
    if (this.mediaRecorder && this.state.isRecording && !this.state.isPaused) {
      try {
        this.mediaRecorder.pause();
        this.state.isPaused = true;
        this.stopTimer();
        this.notify();
      } catch (err) {
        console.warn("[DualAudio] Pause error:", err);
      }
    }
  }

  public resumeRecording() {
    if (this.mediaRecorder && this.state.isRecording && this.state.isPaused) {
      try {
        this.mediaRecorder.resume();
        this.state.isPaused = false;
        this.startTimer();
        this.notify();
      } catch (err) {
        console.warn("[DualAudio] Resume error:", err);
      }
    }
  }

  public stopRecording() {
    if (this.mediaRecorder && (this.state.isRecording || this.state.isPaused)) {
      try {
        this.mediaRecorder.stop();
      } catch (err) {
        console.warn("[DualAudio] Stop error:", err);
      }
    }
    this.stopTimer();
  }

  public resetRecording() {
    this.stopRecording();
    if (this.state.recordedUrl) {
      URL.revokeObjectURL(this.state.recordedUrl);
    }
    this.state.recordedBlob = null;
    this.state.recordedUrl = null;
    this.state.durationSeconds = 0;
    this.state.isRecording = false;
    this.state.isPaused = false;
    this.state.error = null;
    this.notify();
  }

  private startTimer() {
    this.stopTimer();
    this.timerInterval = window.setInterval(() => {
      this.state.durationSeconds += 1;
      this.notify();
    }, 1000);
  }

  private stopTimer() {
    if (this.timerInterval !== null) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
  }

  private startVUMeter() {
    if (this.vuAnimFrame !== null) return;

    const micBuf = new Uint8Array(64);
    const intBuf = new Uint8Array(64);
    const masterBuf = new Uint8Array(128);

    const updateVU = () => {
      let micLevel = 0;
      let intLevel = 0;
      let masterLevel = 0;

      if (this.micAnalyser && this.state.micStatus.connected) {
        this.micAnalyser.getByteFrequencyData(micBuf);
        let sum = 0;
        for (let i = 0; i < micBuf.length; i++) sum += micBuf[i];
        micLevel = Math.min(100, Math.round((sum / micBuf.length / 128) * 100));
      }

      if (this.internalAnalyser && this.state.internalStatus.connected) {
        this.internalAnalyser.getByteFrequencyData(intBuf);
        let sum = 0;
        for (let i = 0; i < intBuf.length; i++) sum += intBuf[i];
        intLevel = Math.min(100, Math.round((sum / intBuf.length / 128) * 100));
      }

      if (this.masterAnalyser) {
        this.masterAnalyser.getByteFrequencyData(masterBuf);
        let sum = 0;
        for (let i = 0; i < masterBuf.length; i++) sum += masterBuf[i];
        masterLevel = Math.min(100, Math.round((sum / masterBuf.length / 128) * 100));
      }

      if (
        micLevel !== this.state.micStatus.level ||
        intLevel !== this.state.internalStatus.level ||
        masterLevel !== this.state.masterLevel
      ) {
        this.state.micStatus.level = micLevel;
        this.state.internalStatus.level = intLevel;
        this.state.masterLevel = masterLevel;
        this.notify();
      }

      this.vuAnimFrame = requestAnimationFrame(updateVU);
    };

    this.vuAnimFrame = requestAnimationFrame(updateVU);
  }

  public getWaveformData(outputArray: Uint8Array): void {
    if (this.masterAnalyser) {
      this.masterAnalyser.getByteTimeDomainData(outputArray);
    } else if (this.micAnalyser) {
      this.micAnalyser.getByteTimeDomainData(outputArray);
    } else {
      outputArray.fill(128);
    }
  }

  public getFrequencyData(outputArray: Uint8Array): void {
    if (this.masterAnalyser) {
      this.masterAnalyser.getByteFrequencyData(outputArray);
    } else if (this.micAnalyser) {
      this.micAnalyser.getByteFrequencyData(outputArray);
    } else {
      outputArray.fill(0);
    }
  }

  /**
   * Release all tracks, AudioContext, and cleanup resources
   */
  public cleanup() {
    this.stopRecording();
    this.stopTimer();

    if (this.vuAnimFrame !== null) {
      cancelAnimationFrame(this.vuAnimFrame);
      this.vuAnimFrame = null;
    }

    this.disconnectMicrophone();
    this.disconnectInternalAudio();

    if (this.destinationNode) {
      this.destinationNode.disconnect();
      this.destinationNode = null;
    }

    if (this.masterAnalyser) {
      this.masterAnalyser.disconnect();
      this.masterAnalyser = null;
    }

    if (this.audioCtx && this.audioCtx.state !== "closed") {
      this.audioCtx.close().catch(() => { });
      this.audioCtx = null;
    }

    if (this.state.recordedUrl) {
      URL.revokeObjectURL(this.state.recordedUrl);
      this.state.recordedUrl = null;
    }

    this.listeners.clear();
  }
}
