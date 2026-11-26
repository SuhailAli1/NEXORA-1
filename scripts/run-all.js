import { spawn } from "child_process";
import fs from "fs";
import path from "path";
import os from "os";

const userProfile = process.env.USERPROFILE || os.homedir();
const localAppData = process.env.LOCALAPPDATA || path.join(userProfile, "AppData", "Local");

const candidates = [
  path.join(localAppData, "Programs", "Python", "Python312", "python.exe"),
  path.join(localAppData, "Programs", "Python", "Python311", "python.exe"),
  path.join(localAppData, "Programs", "Python", "Python310", "python.exe"),
  path.join(userProfile, "AppData", "Local", "Programs", "Python", "Python312", "python.exe"),
  "python",
  "py"
];

let pythonExe = "python";
for (const p of candidates) {
  if (p !== "python" && p !== "py" && fs.existsSync(p)) {
    pythonExe = p;
    break;
  }
}

console.log("[Launcher] Starting Backend on http://127.0.0.1:8000 ...");
const backend = spawn(pythonExe, ["-m", "uvicorn", "backend.main:app", "--host", "127.0.0.1", "--port", "8000", "--reload"], {
  stdio: "inherit",
  shell: true,
  cwd: path.resolve(import.meta.dirname, "..")
});

console.log("[Launcher] Starting Vite Frontend on http://localhost:5173 ...");
const frontend = spawn(process.platform === "win32" ? "npx.cmd" : "npx", ["vite"], {
  stdio: "inherit",
  shell: true,
  cwd: path.resolve(import.meta.dirname, "..")
});

const cleanup = () => {
  try { backend.kill(); } catch {}
  try { frontend.kill(); } catch {}
  process.exit();
};

process.on("SIGINT", cleanup);
process.on("SIGTERM", cleanup);
