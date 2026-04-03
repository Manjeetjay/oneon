const http = require("node:http");
const { spawn } = require("node:child_process");

const PORT = 8080;
const HEALTH_PATH = "/api/users/me";
const REQUEST_TIMEOUT_MS = 1500;

function requestBackend() {
  return new Promise((resolve) => {
    const request = http.get(
      {
        host: "127.0.0.1",
        port: PORT,
        path: HEALTH_PATH,
        timeout: REQUEST_TIMEOUT_MS
      },
      (response) => {
        const chunks = [];
        response.on("data", (chunk) => chunks.push(chunk));
        response.on("end", () => {
          resolve({
            body: Buffer.concat(chunks).toString("utf8"),
            statusCode: response.statusCode ?? 0
          });
        });
      }
    );

    request.on("timeout", () => {
      request.destroy(new Error("timeout"));
    });

    request.on("error", (error) => {
      resolve({
        error
      });
    });
  });
}

function startSpringBoot() {
  const mvnCommand = process.platform === "win32" ? "mvn.cmd" : "mvn";
  const child = spawn(mvnCommand, ["-f", "backend/pom.xml", "spring-boot:run"], {
    cwd: process.cwd(),
    stdio: "inherit",
    shell: true
  });

  const forwardSignal = (signal) => {
    if (!child.killed) {
      child.kill(signal);
    }
  };

  process.on("SIGINT", forwardSignal);
  process.on("SIGTERM", forwardSignal);

  child.on("exit", (code, signal) => {
    if (signal) {
      process.kill(process.pid, signal);
      return;
    }

    process.exit(code ?? 0);
  });
}

async function main() {
  const result = await requestBackend();

  if (!result.error && result.statusCode === 200) {
    try {
      const payload = JSON.parse(result.body);
      if (payload && typeof payload === "object" && "settings" in payload) {
        console.log(`[backend] Reusing existing Adaptive Browser backend on http://localhost:${PORT}`);
        return;
      }
    } catch {
      // Fall through to the occupied-port warning below.
    }
  }

  if (!result.error && result.statusCode > 0) {
    console.error(
      `[backend] Port ${PORT} is already serving another app. Stop that process or change the backend port before running dev.`
    );
    process.exit(1);
    return;
  }

  startSpringBoot();
}

main().catch((error) => {
  console.error("[backend] Failed to prepare backend dev process.", error);
  process.exit(1);
});
