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
    // Only use if it actually executes and is not the WindowsApps dummy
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
        console.log(`[Backend Runner] Found valid Python at: ${pythonExe}`);
        break;
      }
    } catch {}
  }
}

if (!pythonExe) {
  pythonExe = path.join(localAppData, "Programs", "Python", "Python312", "python.exe");
}

console.log(`[Backend Runner] Starting NullPoint Uvicorn server on http://127.0.0.1:8000 ...`);

const rootDir = path.resolve(import.meta.dirname, "..");
const args = ["-m", "uvicorn", "backend.main:app", "--host", "0.0.0.0", "--port", "8000", "--reload"];
const child = spawn(pythonExe, args, {
  stdio: "inherit",
  shell: false,
  cwd: rootDir
});

child.on("error", (err) => {
  console.error("[Backend Runner] Failed to start backend server:", err);
});

child.on("exit", (code) => {
  console.log(`[Backend Runner] Server exited with code ${code}`);
});
