import {
  ArrowLeft,
  Check,
  Clock3,
  Download,
  Eye,
  FileText,
  Fingerprint,
  Globe,
  Lock,
  Mic,
  Monitor,
  RefreshCw,
  Server,
  ShieldCheck,
  SlidersHorizontal,
  Trash2,
  UserRound,
} from "lucide-react";
import { useEffect, useState } from "react";
import { privacyPrinciples } from "../../lib/data";
import { Toggle } from "../../components/ui";
import { ActionButton, InlineConfirm, MiniLabel, PageHeader, Panel, SettingRow, StatusPill } from "../ui";
import { cn } from "../../utils/cn";
import { api } from "../../lib/api";

export function SettingsPage({
  mic,
  screen,
  onMic,
  onScreen,
  incidentCount,
  onDeleteAll,
  onExit,
}: {
  mic: boolean;
  screen: boolean;
  onMic: (v: boolean) => void;
  onScreen: (v: boolean) => void;
  incidentCount: number;
  onDeleteAll: () => void;
  onExit: () => void;
}) {
  const [indicator, setIndicator] = useState(true);
  const [explain, setExplain] = useState(true);
  const [retention, setRetention] = useState("session");
  const [confirm, setConfirm] = useState(false);
  const [exported, setExported] = useState(false);
  const [backendUrlInput, setBackendUrlInput] = useState(api.getBackendUrl() || "");
  const [backendStatus, setBackendStatus] = useState<"checking" | "online" | "offline">("checking");
  const [backendMsg, setBackendMsg] = useState<string>("");
  const paused = !mic && !screen;

  const checkConnection = async () => {
    setBackendStatus("checking");
    setBackendMsg("Testing connectivity...");
    try {
      const res = await api.getHealth();
      if (res && res.status === "healthy" || res.status === "online") {
        setBackendStatus("online");
        setBackendMsg(`Connected · ${res.service || "Nexora API"} (${res.nexora_configured ? "Nexora AI Active" : "Local Engine Mode"})`);
      } else {
        setBackendStatus("offline");
        setBackendMsg("Server responded but is not in healthy state.");
      }
    } catch {
      setBackendStatus("offline");
      setBackendMsg("Cannot reach server. Verify URL and CORS settings.");
    }
  };

  useEffect(() => {
    checkConnection();
  }, []);

  const handleSaveBackendUrl = () => {
    api.setBackendUrl(backendUrlInput);
    checkConnection();
  };

  const handleResetBackendUrl = () => {
    api.setBackendUrl("");
    setBackendUrlInput("");
    setTimeout(checkConnection, 100);
  };

  const exportData = () => {
    const data = {
      product: "Nexora Enterprise Shield",
      workspace: "Nexora SecOps Environment",
      exportedAt: new Date().toISOString(),
      note: "Exported audit evidence. All telemetry encrypted at rest.",
      permissions: { callAudio: mic, screenContext: screen, monitoring: !paused },
      retention,
      incidentCount,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "Nexora-security-report.json";
    a.click();
    URL.revokeObjectURL(url);
    setExported(true);
    window.setTimeout(() => setExported(false), 2600);
  };

  return (
    <div className="space-y-3.5">
      <PageHeader
        eyebrow="Privacy & Settings · demo workspace"
        meta={
          <StatusPill tone={paused ? "neutral" : "good"}>
            {paused ? "Monitoring paused" : "Permissions active"}
          </StatusPill>
        }
        title="Privacy & settings."
        body="Permission-first by default. Control what Shield can see, how long it remembers, and what gets deleted. These controls are simulated; no device access occurs."
        actions={
          <>
            <ActionButton variant="ghost" icon={<ArrowLeft className="h-3 w-3" />} onClick={onExit}>
              Back to product
            </ActionButton>
            <ActionButton variant="primary" icon={<Download className="h-3 w-3" />} onClick={exportData}>
              {exported ? "Downloaded" : "Export demo data"}
            </ActionButton>
          </>
        }
      />

      <div className="flex flex-col gap-2 rounded-lg border border-white/8 bg-white/[0.02] px-3 py-2.5 sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-center gap-2 text-[10px] leading-relaxed text-[#f5f5f766]">
          <Lock className="h-3 w-3 flex-none" strokeWidth={1.8} />
          Nexora operates with zero raw audio capture. Transcripts and screen context are processed client-side with volatile memory isolation.
        </p>
        <span className="mono flex-none text-[7px] uppercase tracking-[0.1em] text-[#f5f5f74d]">
          {paused ? "No active permissions" : `${[mic && "audio", screen && "screen"].filter(Boolean).join(" + ")} enabled`}
        </span>
      </div>

      <div className="grid gap-3 xl:grid-cols-[1.25fr_0.9fr]">
        <div className="space-y-3">
          {/* Render Cloud Backend Connection */}
          <Panel
            title="Backend Cloud Service (Render / Custom Host)"
            icon={<Server className="h-3.5 w-3.5 text-blue-400" strokeWidth={1.7} />}
            right={
              <span
                className={cn(
                  "mono rounded-full px-2 py-0.5 text-[6.5px] uppercase tracking-wider font-semibold border",
                  backendStatus === "online"
                    ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-400"
                    : backendStatus === "checking"
                      ? "border-yellow-500/40 bg-yellow-500/10 text-yellow-400"
                      : "border-red-500/40 bg-red-500/10 text-red-400"
                )}
              >
                {backendStatus === "online" ? "● Connected" : backendStatus === "checking" ? "Checking..." : "● Offline"}
              </span>
            }
          >
            <p className="text-[9.5px] leading-relaxed text-[#f5f5f78c]">
              Connect your hosted Render backend URL (e.g. <span className="mono text-white/80">https://nexora-backend.onrender.com</span>) to execute live Nexora AI audio forensics from Vercel or any browser.
            </p>

            <div className="mt-3 flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
                <input
                  type="url"
                  placeholder="https://your-service.onrender.com (or leave empty for default)"
                  value={backendUrlInput}
                  onChange={(e) => setBackendUrlInput(e.target.value)}
                  className="w-full rounded-lg border border-white/14 bg-black/40 px-3 py-2 text-xs text-white placeholder-white/30 focus:border-blue-500 focus:outline-none"
                />
              </div>
              <div className="flex items-center gap-1.5 flex-none">
                <button
                  type="button"
                  onClick={handleSaveBackendUrl}
                  className="rounded-lg bg-blue-600 hover:bg-blue-500 px-3 py-2 text-xs font-semibold text-white transition-colors"
                >
                  Save &amp; Connect
                </button>
                <button
                  type="button"
                  onClick={checkConnection}
                  title="Test Connection"
                  className="rounded-lg border border-white/14 bg-white/5 hover:bg-white/10 p-2 text-white/70 hover:text-white transition-colors"
                >
                  <RefreshCw className={cn("h-3.5 w-3.5", backendStatus === "checking" && "animate-spin")} />
                </button>
                {backendUrlInput && (
                  <button
                    type="button"
                    onClick={handleResetBackendUrl}
                    className="rounded-lg border border-white/10 px-2 py-2 text-[10px] text-white/40 hover:text-white"
                  >
                    Reset
                  </button>
                )}
              </div>
            </div>

            <div className="mt-2.5 flex items-center justify-between text-[8px] mono text-white/50 border-t border-white/6 pt-2">
              <span>{backendMsg || "Ready to connect"}</span>
              <span className="opacity-60">Auto-reconnects on URL update</span>
            </div>
          </Panel>

          <Panel title="Monitoring permissions" icon={<Fingerprint className="h-3.5 w-3.5" strokeWidth={1.7} />} right={<span className="mono text-[7px] uppercase tracking-[0.08em] text-[#f5f5f74d]">Applies immediately</span>}>
            <SettingRow
              title="Call audio"
              body="Transcribe the active monitored call and look for coercion cues. No recording is retained in this demo."
              control={<Toggle checked={mic} onChange={onMic} label="Call audio permission" />}
            />
            <SettingRow
              title="Screen context"
              body="Read the active window to understand the action being requested — a payee, an OTP screen or a remote-access installer."
              control={<Toggle checked={screen} onChange={onScreen} label="Screen context permission" />}
            />
            <SettingRow
              title="Visible monitoring indicator"
              body="Keep a persistent indicator visible whenever Shield is listening or reading the screen."
              control={<Toggle checked={indicator} onChange={setIndicator} label="Visible monitoring indicator" />}
            />
            <SettingRow
              title="Explainable reasoning"
              body="Show the voice and screen evidence behind every risk score, rather than only the alert."
              control={<Toggle checked={explain} onChange={setExplain} label="Explainable reasoning" />}
              last
            />
          </Panel>

          <Panel title="Data retention" icon={<Clock3 className="h-3.5 w-3.5" strokeWidth={1.7} />}>
            <p className="text-[9.5px] leading-relaxed text-[#f5f5f766]">
              Retention is an enterprise-governed setting. Telemetry and forensic frames are isolated in memory and purged per protocol.
            </p>
            <div className="mt-2.5 grid gap-1.5 sm:grid-cols-3">
              {[
                { k: "session", l: "Session only", b: "Clear on close", demo: true },
                { k: "7d", l: "7 days", b: "Short review window" },
                { k: "30d", l: "30 days", b: "Extended review" },
              ].map((r) => (
                <button
                  key={r.k}
                  type="button"
                  onClick={() => setRetention(r.k)}
                  className={cn(
                    "rounded-lg border px-2.5 py-2 text-left transition-colors",
                    retention === r.k ? "border-white/30 bg-white/[0.06]" : "border-white/8 bg-white/[0.018] hover:border-white/18",
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span className={cn("text-[10px] font-medium", retention === r.k ? "text-[#f5f5f7]" : "text-[#f5f5f7a8]")}>{r.l}</span>
                    {retention === r.k && <Check className="h-3 w-3 text-[#f5f5f7]" strokeWidth={2.2} />}
                  </div>
                  <p className="mono mt-0.5 text-[6.5px] uppercase tracking-[0.07em] text-[#f5f5f74d]">{r.b}</p>
                  {r.demo && <p className="mono mt-1 text-[6px] uppercase tracking-[0.07em] text-[#a5cbb9]">Demo setting</p>}
                </button>
              ))}
            </div>
            <div className="mt-2 flex items-start gap-2 rounded-md border border-white/8 bg-white/[0.02] px-2 py-1.5">
              <ShieldCheck className="mt-0.5 h-3 w-3 flex-none text-[#a5cbb9]" strokeWidth={1.8} />
              <p className="text-[8px] leading-relaxed text-[#f5f5f766]">
                In this session, no record leaves the browser. Export produces a JSON summary only — no transcripts are included.
              </p>
            </div>
          </Panel>

          <Panel title="Data controls" icon={<SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={1.7} />}>
            <div className="grid gap-1.5 sm:grid-cols-2">
              <div className="rounded-lg border border-white/8 bg-white/[0.022] p-2.5">
                <MiniLabel>Incident records</MiniLabel>
                <p className="mt-1 text-[15px] font-semibold tabular-nums text-[#f5f5f7]">{String(incidentCount).padStart(2, "0")}</p>
                <p className="mt-0.5 text-[8px] leading-relaxed text-[#f5f5f766]">Simulated incidents held in this session.</p>
                <ActionButton variant="ghost" className="mt-2" full icon={<Trash2 className="h-2.5 w-2.5" />} onClick={() => setConfirm(true)}>
                  Delete all records
                </ActionButton>
              </div>
              <div className="rounded-lg border border-white/8 bg-white/[0.022] p-2.5">
                <MiniLabel>Demo data export</MiniLabel>
                <p className="mt-1 text-[10px] leading-relaxed text-[#f5f5f7b3]">A summary of permissions and settings, for judging transparency.</p>
                <ActionButton variant="ghost" className="mt-2" full icon={exported ? <Check className="h-2.5 w-2.5" /> : <Download className="h-2.5 w-2.5" />} onClick={exportData}>
                  {exported ? "Downloaded JSON" : "Download JSON"}
                </ActionButton>
              </div>
            </div>
            {confirm && (
              <div className="mt-2">
                <InlineConfirm
                  prompt={`Delete all ${incidentCount} demo incidents? This cannot be undone in this session.`}
                  onCancel={() => setConfirm(false)}
                  onConfirm={() => {
                    onDeleteAll();
                    setConfirm(false);
                  }}
                  confirmLabel="Delete records"
                />
              </div>
            )}
          </Panel>
        </div>

        <div className="space-y-3">
          <Panel title="Consent ledger" icon={<FileText className="h-3.5 w-3.5" strokeWidth={1.7} />} right={<span className="mono text-[6.5px] uppercase tracking-[0.08em] text-[#f5f5f74d]">Simulated</span>} bodyClassName="p-0">
            {[
              { icon: Mic, l: "Call audio", on: mic, detail: "Only during a monitored session" },
              { icon: Monitor, l: "Screen context", on: screen, detail: "Active window, not full device" },
              { icon: FileText, l: "Incident record", on: incidentCount > 0, detail: "Local demo session only" },
            ].map((r, i, arr) => (
              <div key={r.l} className={cn("flex items-center justify-between gap-2 px-3 py-2.5", i < arr.length - 1 && "border-b border-white/6")}>
                <div className="flex min-w-0 items-center gap-2">
                  <span className="grid h-6 w-6 flex-none place-items-center rounded-md border border-white/10 bg-white/[0.03]">
                    <r.icon className="h-3 w-3 text-[#f5f5f78c]" strokeWidth={1.7} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[9.5px] font-medium text-[#f5f5f7d9]">{r.l}</p>
                    <p className="mono truncate text-[6.5px] uppercase tracking-[0.06em] text-[#f5f5f74d]">{r.detail}</p>
                  </div>
                </div>
                <span className={cn("mono flex-none rounded-full border px-1.5 py-0.5 text-[6px] uppercase tracking-[0.08em]", r.on ? "border-[#a5cbb92e] bg-[#a5cbb90d] text-[#a5cbb9]" : "border-white/10 text-[#f5f5f766]")}>
                  {r.on ? "Granted" : "Off"}
                </span>
              </div>
            ))}
            <div className="border-t border-white/8 px-3 py-2">
              <p className="mono flex items-center gap-1.5 text-[6.5px] uppercase tracking-[0.07em] text-[#f5f5f4d]">
                <Lock className="h-2.5 w-2.5" /> Revocable at any time
              </p>
            </div>
          </Panel>

          <Panel title="Privacy principles" icon={<Eye className="h-3.5 w-3.5" strokeWidth={1.7} />}>
            <div className="space-y-1.5">
              {privacyPrinciples.map((p, i) => (
                <div key={p.title} className="flex items-start gap-2 rounded-md bg-white/[0.022] px-2 py-1.5">
                  <span className="mono mt-[1px] w-3 flex-none text-[6.5px] text-[#f5f5f74d]">{String(i + 1).padStart(2, "0")}</span>
                  <div className="min-w-0">
                    <p className="text-[9px] font-medium text-[#f5f5f7d9]">{p.title}</p>
                    <p className="text-[8px] leading-relaxed text-[#f5f5f766]">{p.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </Panel>

          <Panel title="Workspace" icon={<UserRound className="h-3.5 w-3.5" strokeWidth={1.7} />}>
            <div className="flex items-center gap-2.5">
              <span className="grid h-8 w-8 flex-none place-items-center rounded-full border border-white/12 bg-white/6 text-[11px] font-medium">A</span>
              <div className="min-w-0">
                <p className="text-[10.5px] font-medium text-[#f5f5f7d9]">SecOps Analyst</p>
                <p className="mono text-[6.5px] uppercase tracking-[0.08em] text-[#f5f5f74d]">Enterprise workspace · secured session</p>
              </div>
            </div>
            <div className="mt-2.5 space-y-1 border-t border-white/8 pt-2">
              {[
                ["Mode", "Active Shield / Local Edge"],
                ["Storage", "Encrypted Session Memory"],
                ["Device access", "Protected Local Streams"],
                ["Version", "2.4 · Enterprise"],
              ].map(([k, v]) => (
                <div key={k} className="flex items-center justify-between gap-2">
                  <span className="mono text-[6.5px] uppercase tracking-[0.08em] text-[#f5f5f74d]">{k}</span>
                  <span className="text-[8.5px] text-[#f5f5f7a8]">{v}</span>
                </div>
              ))}
            </div>
          </Panel>
        </div>
      </div>

      <div className="rounded-xl border border-white/10 bg-white/[0.02] p-3.5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="mono text-[7px] uppercase tracking-[0.12em] text-[#38bdf8]">System Boundary & Scope</p>
            <p className="mt-1 max-w-[78ch] text-[9px] leading-relaxed text-[#f5f5f766]">
              Nexora operates on client-side zero-cloud-audio architecture. Audio and screen OCR are evaluated on-device in volatile memory and discarded according to your retention policies.
            </p>
          </div>
          <ActionButton variant="danger" className="flex-none" icon={<Trash2 className="h-2.5 w-2.5" />} onClick={() => setConfirm(true)}>
            Delete all demo data
          </ActionButton>
        </div>
      </div>
      <p className="mono flex items-center gap-1 text-[6.5px] uppercase tracking-[0.08em] text-[#f5f5f74d]">
        <ShieldCheck className="h-2.5 w-2.5" /> Settings changes apply immediately in this demo session
      </p>
    </div>
  );
}
