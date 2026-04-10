import { spawn, spawnSync, ChildProcess } from "node:child_process";
import { existsSync } from "node:fs";
import { app } from "electron";
import net from "node:net";
import { join } from "node:path";

let torProcess: ChildProcess | null = null;
const TOR_PORT = 9050;

const getTorBinaryName = (): string => (process.platform === "win32" ? "tor.exe" : "tor");

const resolveTorCommand = (): string | null => {
  const binaryName = getTorBinaryName();
  const candidatePaths = [
    join(process.resourcesPath, binaryName),
    join(process.resourcesPath, "tor", binaryName),
    join(app.getAppPath(), "resources", binaryName),
    join(app.getAppPath(), "resources", "tor", binaryName)
  ];

  for (const candidate of candidatePaths) {
    if (existsSync(candidate)) {
      return candidate;
    }
  }

  const lookupCommand = process.platform === "win32" ? "where.exe" : "which";
  const lookupResult = spawnSync(lookupCommand, [binaryName], {
    encoding: "utf8",
    shell: false
  });

  if (lookupResult.status === 0) {
    const resolvedPath = lookupResult.stdout
      .split(/\r?\n/)
      .map((line) => line.trim())
      .find(Boolean);

    if (resolvedPath) {
      return resolvedPath;
    }
  }

  return null;
};

export async function isTorRunning(): Promise<boolean> {
  return new Promise((resolve) => {
    const server = net.createServer();
    server.once("error", (err: NodeJS.ErrnoException) => {
      if (err.code === "EADDRINUSE") {
        resolve(true);
      } else {
        resolve(false);
      }
    });
    server.once("listening", () => {
      server.close();
      resolve(false);
    });
    server.listen(TOR_PORT, "127.0.0.1");
  });
}

export async function startTor(): Promise<void> {
  if (torProcess) return;

  if (await isTorRunning()) {
    console.log(`[Tor] Port ${TOR_PORT} is active, assuming Tor is already running.`);
    return;
  }

  const command = resolveTorCommand();
  if (!command) {
    console.warn("[Tor] Tor executable was not found. Continuing without Onion routing until Tor is installed or bundled.");
    return;
  }

  console.log(`[Tor] Starting network layer process using ${command}...`);

  try {
    torProcess = spawn(command, [], {
      stdio: "pipe",
      shell: false
    });

    torProcess.once("error", (error) => {
      console.warn(`[Tor] Unable to start Tor: ${error.message}`);
      torProcess = null;
    });

    torProcess.stdout?.on("data", (data) => {
      const msg = data.toString().trim();
      if (msg.includes("Bootstrapped 100%")) {
        console.log("[Tor] Network layer fully established.");
      }
    });

    torProcess.stderr?.on("data", (data) => {
      console.error(`[Tor ERR] ${data.toString().trim()}`);
    });

    torProcess.on("exit", (code) => {
      console.log(`[Tor] Network layer process exited with code ${code}`);
      torProcess = null;
    });
  } catch (error) {
    console.error("[Tor] Failed to spawn network layer:", error);
  }
}

export function stopTor(): void {
  if (torProcess) {
    console.log("[Tor] Killing network layer process...");
    torProcess.kill();
    torProcess = null;
  }
}
