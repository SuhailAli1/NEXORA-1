import { spawn, spawnSync } from "child_process";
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
  path.join(localAppData, "Python", "bin", "python.exe"),
  "python",
  "py"
];

let pythonExe = null;
for (const p of candidates) {
  if (p === "python" || p === "py") {
    try {
      const test = spawnSync(p, ["-c", "import sys; print(sys.executable)"], { encoding: "utf8", shell: false });
      if (test.status === 0 && !test.stdout.includes("WindowsApps")) {
        pythonExe = p;
        break;
      }
    } catch {}
  } else if (fs.existsSync(p)) {
    try {
      const test = spawnSync(p, ["--version"], { encoding: "utf8", shell: false });
      if (test.status === 0) {
        pythonExe = p;
        break;
      }
    } catch {}
  }
}

if (!pythonExe) {
  pythonExe = path.join(localAppData, "Programs", "Python", "Python312", "python.exe");
}

const rootDir = path.resolve(import.meta.dirname, "..");

console.log("[Launcher] Starting Backend on http://127.0.0.1:8000 ...");
const backend = spawn(pythonExe, ["-m", "uvicorn", "backend.main:app", "--host", "0.0.0.0", "--port", "8000", "--reload"], {
  stdio: "inherit",
  shell: false,
  cwd: rootDir
});

console.log("[Launcher] Starting Vite Frontend on http://localhost:5173 ...");
const npxCmd = process.platform === "win32" ? "npx.cmd" : "npx";
const frontend = spawn(npxCmd, ["vite", "--host", "0.0.0.0"], {
  stdio: "inherit",
  shell: false,
  cwd: rootDir
});

const cleanup = () => {
  try { backend.kill(); } catch {}
  try { frontend.kill(); } catch {}
  process.exit();
};

process.on("SIGINT", cleanup);
process.on("SIGTERM", cleanup);
