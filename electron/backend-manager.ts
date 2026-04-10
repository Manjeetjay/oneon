import { spawn, ChildProcess } from "node:child_process";
import { join } from "node:path";
import { app } from "electron";
import http from "node:http";

let backendProcess: ChildProcess | null = null;
const BACKEND_PORT = 8080;

/**
 * Resolves the path to the backend JAR.
 */
function getJarPath(): string {
  if (app.isPackaged) {
    return join(process.resourcesPath, "backend.jar");
  }
  return join(app.getAppPath(), "backend", "target", "adaptive-browser-backend-0.1.0.jar");
}

/**
 * Checks if the backend is already running on the target port.
 */
export async function isBackendHealthy(): Promise<boolean> {
  return new Promise((resolve) => {
    const req = http.get(`http://127.0.0.1:${BACKEND_PORT}/api/users/me`, { timeout: 1500 }, (res) => {
      // 200 (auth success) or 401 (unauthorized but process is up)
      resolve(res.statusCode === 200 || res.statusCode === 401);
    });
    req.on("error", () => resolve(false));
    req.on("timeout", () => {
      req.destroy();
      resolve(false);
    });
    req.end();
  });
}

/**
 * Spawns the Spring Boot backend process and monitors its lifecycle.
 */
export async function startBackend(): Promise<void> {
  if (backendProcess) {
    console.log("[Backend] Backend process already managed, skipping.");
    return;
  }

  if (await isBackendHealthy()) {
    console.log("[Backend] Backend already running externally (e.g. dev-backend.cjs), skipping spawn.");
    return;
  }

  const jarPath = getJarPath();
  console.log(`[Backend] Attempting to start layer from: ${jarPath}`);

  try {
    // Wrap path in quotes for safety, especially on Windows
    const command = "java";
    const args = ["-jar", `"${jarPath}"`];
    
    backendProcess = spawn(command, args, {
      stdio: "pipe",
      shell: true,
      cwd: app.getAppPath()
    });

    backendProcess.stdout?.on("data", (data) => {
      const msg = data.toString().trim();
      if (msg) console.log(`[Backend LOG] ${msg}`);
    });

    backendProcess.stderr?.on("data", (data) => {
      const msg = data.toString().trim();
      if (msg) console.error(`[Backend ERR] ${msg}`);
    });

    backendProcess.on("error", (err) => {
      console.error("[Backend] Failed to start process:", err);
      backendProcess = null;
    });

    backendProcess.on("exit", (code, signal) => {
      console.log(`[Backend] Layer exited (code: ${code}, signal: ${signal})`);
      backendProcess = null;
    });

  } catch (error) {
    console.error("[Backend] Unexpected error during layer spawn:", error);
    backendProcess = null;
  }
}

/**
 * Gracefully shuts down the backend process.
 */
export function stopBackend(): void {
  if (backendProcess) {
    console.log("[Backend] Stopping layer process...");
    backendProcess.kill();
    backendProcess = null;
  }
}
