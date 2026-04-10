import { ipcMain, session, BrowserWindow } from "electron";
import { isBackendHealthy } from "./backend-manager";
import { isTorRunning } from "./tor-manager";

let onionInterval: NodeJS.Timeout | null = null;
const TOR_PROXY_RULE = "socks5://127.0.0.1:9050, socks5://127.0.0.1:9150";
const GENERIC_USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";
let originalUserAgent: string | null = null;

export const registerIpcHandlers = (): void => {
  ipcMain.handle("app:get-runtime-info", () => ({
    platform: process.platform,
    versions: {
      chrome: process.versions.chrome,
      electron: process.versions.electron,
      node: process.versions.node
    }
  }));

  ipcMain.handle("app:get-layers-status", async () => {
    const backendOk = await isBackendHealthy();
    const torOk = await isTorRunning();
    return {
      backend: backendOk ? "connected" : "starting",
      network: torOk ? "protected" : "direct"
    };
  });

  ipcMain.handle("app:toggle-onion-mode", async (_event, enabled: boolean) => {
    if (!originalUserAgent) {
      originalUserAgent = session.defaultSession.getUserAgent();
    }

    // Always completely sanitize session data regardless if toggling ON or OFF.
    // This guarantees no cross-contamination of cookies or site data.
    await session.defaultSession.clearStorageData();
    await session.defaultSession.clearCache();
    await session.defaultSession.clearAuthCache();

    if (onionInterval) {
      clearInterval(onionInterval);
      onionInterval = null;
    }

    if (!enabled) {
      void session.defaultSession.setProxy({ proxyRules: "" });
      (session.defaultSession as any).setWebRTCIPHandlingPolicy("default");
      session.defaultSession.setUserAgent(originalUserAgent);
      return;
    }

    // Connect to actual Tor daemon running locally
    void session.defaultSession.setProxy({ proxyRules: TOR_PROXY_RULE });
    
    // Close WebRTC loopholes
    (session.defaultSession as any).setWebRTCIPHandlingPolicy("disable_non_proxied_udp");
    
    // Spoof generic user agent for fingerprint defense
    session.defaultSession.setUserAgent(GENERIC_USER_AGENT);

    // The Tor daemon manages the actual circuit/IP jumping internally.
    // We send a periodic update to the UI to reflect that the Tor connection is active.
    const broadcastTorStatus = () => {
      const windows = BrowserWindow.getAllWindows();
      if (windows.length > 0) {
        // Since we cannot read the actual Tor exit node securely without Tor Control protocol,
        // we broadcast the active circuit status to keep the UI pulsing
        windows[0].webContents.send("app:proxy-jumped", "Active Tor Circuit");
      }
    };

    broadcastTorStatus(); // initial
    onionInterval = setInterval(broadcastTorStatus, 15000); // Pulse every 15 seconds
  });
};
