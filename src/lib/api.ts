/**
 * NullPoint Call Security - Client API Layer
 * Connects frontend dashboard with backend Nexora audio recording analysis and SQLite database.
 */

export interface FraudIndicator {
  category: string;
  severity: "Low" | "Medium" | "High" | "Critical";
  detail: string;
  evidence_quote: string;
  timestamp: string;
}

export interface SuspiciousStatement {
  speaker: string;
  text: string;
  reason: string;
  timestamp: string;
  risk_weight: number;
}

export interface TranscriptTurn {
  speaker: string;
  text: string;
  timestamp: string;
  is_suspicious: boolean;
  flags: string[];
}

export interface AnalysisReport {
  risk_score: number;
  risk_level: "Safe" | "Low Risk" | "Medium Risk" | "High Risk" | "Critical Risk";
  confidence: number;
  summary: string;
  detected_language: string;
  fraud_indicators: FraudIndicator[];
  suspicious_statements: SuspiciousStatement[];
  manipulation_tactics: string[];
  transcript: TranscriptTurn[];
  recommended_actions: string[];
}

export interface RecordingMetadata {
  id: string;
  filename: string;
  original_name: string;
  file_size: number;
  duration_seconds: number;
  mime_type: string;
  status: "uploaded" | "processing" | "analyzed" | "error";
  progress_stage?: string;
  risk_score?: number;
  risk_level?: string;
  summary?: string;
  created_at: string;
  has_report?: boolean;
  audio_url?: string;
}

export interface RecordingReportResponse {
  recording: RecordingMetadata;
  report: AnalysisReport;
}

export interface SecurityStats {
  total_analyzed: number;
  safe_recordings: number;
  low_risk_recordings: number;
  medium_risk_recordings: number;
  high_risk_recordings: number;
  critical_risk_recordings: number;
  suspicious_recordings: number;
  high_risk_recordings_total: number;
  average_risk_score: number;
}

export function getBackendUrl(): string {
  try {
    const saved = localStorage.getItem("nexora_backend_url");
    if (saved && saved.trim()) {
      return saved.trim().replace(/\/+$/, "");
    }
  } catch { }

  const envUrl = (import.meta.env.VITE_API_URL || import.meta.env.VITE_BACKEND_URL || "") as string;
  if (envUrl && envUrl.trim()) {
    return envUrl.trim().replace(/\/+$/, "");
  }

  return "";
}

export function setBackendUrl(url: string): void {
  try {
    if (!url || !url.trim()) {
      localStorage.removeItem("nexora_backend_url");
    } else {
      localStorage.setItem("nexora_backend_url", url.trim().replace(/\/+$/, ""));
    }
  } catch { }
}

export function getWebSocketUrl(): string {
  const backend = getBackendUrl();
  if (backend) {
    try {
      const parsed = new URL(backend);
      const protocol = parsed.protocol === "https:" ? "wss:" : "ws:";
      return `${protocol}//${parsed.host}/ws/live`;
    } catch {
      // Fallback if not absolute URL
    }
  }

  const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
  return `${protocol}//${window.location.host}/ws/live`;
}

export function getTranscribeWebSocketUrl(language = "en"): string {
  const lang = encodeURIComponent(language.split("-")[0] || "en");
  const backend = getBackendUrl();
  if (backend) {
    try {
      const parsed = new URL(backend);
      const protocol = parsed.protocol === "https:" ? "wss:" : "ws:";
      return `${protocol}//${parsed.host}/ws/transcribe?language=${lang}`;
    } catch {
      // Fallback if not absolute URL
    }
  }

  const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
  return `${protocol}//${window.location.host}/ws/transcribe?language=${lang}`;
}

export const api = {
  getBackendUrl,
  setBackendUrl,

  resolveAudioUrl(pathOrUrl: string): string {
    if (!pathOrUrl) return "";
    if (pathOrUrl.startsWith("http://") || pathOrUrl.startsWith("https://") || pathOrUrl.startsWith("blob:")) {
      return pathOrUrl;
    }
    const base = getBackendUrl();
    const cleanPath = pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`;
    return base ? `${base}${cleanPath}` : cleanPath;
  },

  async getHealth() {
    try {
      const base = getBackendUrl();
      const res = await fetch(`${base}/api/health`);
      return await res.json();
    } catch {
      return { status: "offline", nexora_configured: false };
    }
  },

  async getStats(): Promise<SecurityStats> {
    const base = getBackendUrl();
    const res = await fetch(`${base}/api/stats`);
    if (!res.ok) throw new Error("Failed to load statistics");
    return await res.json();
  },

  async getHistory(): Promise<RecordingMetadata[]> {
    const base = getBackendUrl();
    const res = await fetch(`${base}/api/history`);
    if (!res.ok) throw new Error("Failed to load recording history");
    const data: RecordingMetadata[] = await res.json();
    return data.map((item) => ({
      ...item,
      audio_url: item.audio_url ? api.resolveAudioUrl(item.audio_url) : undefined,
    }));
  },

  async uploadRecording(
    file: File,
    onProgress?: (percent: number) => void
  ): Promise<{ status: string; recording: RecordingMetadata; audio_url: string }> {
    return new Promise((resolve, reject) => {
      const base = getBackendUrl();
      const xhr = new XMLHttpRequest();
      xhr.open("POST", `${base}/api/recordings/upload`);

      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable && onProgress) {
          const percent = Math.round((event.loaded / event.total) * 100);
          onProgress(percent);
        }
      };

      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          try {
            const data = JSON.parse(xhr.responseText);
            if (data.audio_url) {
              data.audio_url = api.resolveAudioUrl(data.audio_url);
            }
            if (data.recording?.audio_url) {
              data.recording.audio_url = api.resolveAudioUrl(data.recording.audio_url);
            }
            resolve(data);
          } catch (e) {
            reject(new Error("Invalid response from server"));
          }
        } else if (xhr.status === 503) {
          reject(new Error("Backend API server is not reachable. Connect your Render URL in Settings."));
        } else {
          try {
            const err = JSON.parse(xhr.responseText);
            reject(new Error(err.detail || err.error || "Upload failed"));
          } catch {
            reject(new Error(`Upload failed with status ${xhr.status}`));
          }
        }
      };

      xhr.onerror = () => reject(new Error("Network connection error during upload"));

      const fd = new FormData();
      fd.append("file", file);
      xhr.send(fd);
    });
  },

  async analyzeRecording(recId: string): Promise<{ status: string; recording_id: string; report: AnalysisReport }> {
    const base = getBackendUrl();
    const res = await fetch(`${base}/api/recordings/${recId}/analyze`, {
      method: "POST",
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || "Analysis failed");
    }
    return await res.json();
  },

  async getRecordingReport(recId: string): Promise<RecordingReportResponse> {
    const base = getBackendUrl();
    const res = await fetch(`${base}/api/recordings/${recId}/report`);
    if (!res.ok) throw new Error("Failed to load report");
    const data: RecordingReportResponse = await res.json();
    if (data.recording?.audio_url) {
      data.recording.audio_url = api.resolveAudioUrl(data.recording.audio_url);
    }
    return data;
  },

  async getRecordingStatus(recId: string) {
    const base = getBackendUrl();
    const res = await fetch(`${base}/api/recordings/${recId}/status`);
    if (!res.ok) throw new Error("Failed to fetch recording status");
    return await res.json();
  },

  async deleteRecording(recId: string) {
    const base = getBackendUrl();
    const res = await fetch(`${base}/api/recordings/${recId}`, {
      method: "DELETE",
    });
    if (!res.ok) throw new Error("Failed to delete recording");
    return await res.json();
  },

  async analyzeLiveTranscript(transcript: string): Promise<AnalysisReport> {
    const base = getBackendUrl();
    let res: Response;
    try {
      res = await fetch(`${base}/api/analyze-live`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ transcript }),
      });
    } catch (networkErr: any) {
      throw new Error("Cannot reach backend server. Please run 'start-backend.bat' or 'npm run backend' to start the local API on port 8000.");
    }

    if (!res.ok) {
      if (res.status === 429) {
        throw new Error("RATE_LIMIT: Live analysis is limited to 15 requests per minute. Please wait a few seconds.");
      }
      if (res.status === 503) {
        throw new Error("Backend server is offline (port 8000 not reachable). Start it with 'start-backend.bat' or 'npm run backend'.");
      }
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || err.error || `Live analysis failed with status ${res.status}`);
    }

    return await res.json();
  },
};

export function connectLiveWebSocket(
  onMessage: (data: any) => void,
  onOpen?: () => void,
  onClose?: () => void
) {
  let ws: WebSocket | null = null;
  let retryTimer: number | null = null;

  function connect() {
    try {
      const wsUrl = getWebSocketUrl();
      ws = new WebSocket(wsUrl);
      ws.onopen = () => onOpen?.();
      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          onMessage(data);
        } catch { }
      };
      ws.onclose = () => {
        onClose?.();
        retryTimer = window.setTimeout(connect, 3000);
      };
      ws.onerror = () => ws?.close();
    } catch {
      retryTimer = window.setTimeout(connect, 4000);
    }
  }

  connect();

  return {
    disconnect() {
      if (retryTimer) clearTimeout(retryTimer);
      if (ws) {
        ws.onclose = null;
        ws.close();
      }
    },
  };
}
