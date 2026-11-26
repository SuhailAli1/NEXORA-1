import { spawn } from "child_process";
import fs from "fs";
import path from "path";
import os from "os";

// Candidate python paths in order of preference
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
    console.log(`[Backend Runner] Found Python at: ${pythonExe}`);
    break;
  }
}

console.log(`[Backend Runner] Starting NullPoint Uvicorn server on http://127.0.0.1:8000 ...`);

const args = ["-m", "uvicorn", "backend.main:app", "--host", "127.0.0.1", "--port", "8000", "--reload"];
const child = spawn(pythonExe, args, {
  stdio: "inherit",
  shell: true,
  cwd: path.resolve(import.meta.dirname, "..")
});

child.on("error", (err) => {
  console.error("[Backend Runner] Failed to start backend server:", err);
});

child.on("exit", (code) => {
  console.log(`[Backend Runner] Server exited with code ${code}`);
});
