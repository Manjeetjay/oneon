import { app, BrowserWindow, shell, session } from "electron";
import { join } from "node:path";
import { browserWindowOptions, isExternalNavigation } from "./browser-manager";
import { registerIpcHandlers } from "./ipc-handlers";
import { startBackend, stopBackend } from "./backend-manager";
import { startTor, stopTor } from "./tor-manager";

let mainWindow: BrowserWindow | null = null;

const revealWindow = (): void => {
  if (!mainWindow) {
    return;
  }

  if (mainWindow.isMinimized()) {
    mainWindow.restore();
  }

  mainWindow.show();
  mainWindow.focus();
};

const createWindow = async (): Promise<void> => {
  mainWindow = new BrowserWindow({
    ...browserWindowOptions,
    webPreferences: {
      preload: join(__dirname, "../preload/index.js"),
      contextIsolation: true,
      sandbox: false,
      webviewTag: true
    }
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (isExternalNavigation(url)) {
      void shell.openExternal(url);
      return { action: "deny" };
    }

    return { action: "allow" };
  });

  mainWindow.webContents.on("will-navigate", (event, url) => {
    if (isExternalNavigation(url)) {
      event.preventDefault();
      void shell.openExternal(url);
    }
  });

  mainWindow.once("ready-to-show", revealWindow);
  mainWindow.webContents.once("did-finish-load", revealWindow);

  if (process.env.ELECTRON_RENDERER_URL) {
    await mainWindow.loadURL(process.env.ELECTRON_RENDERER_URL);
  } else {
    await mainWindow.loadFile(join(__dirname, "../renderer/index.html"));
  }

  revealWindow();
};

const hasSingleInstanceLock = app.requestSingleInstanceLock();

if (!hasSingleInstanceLock) {
  app.quit();
} else {
  app.on("second-instance", () => {
    revealWindow();
  });

  app.whenReady().then(async () => {
    registerIpcHandlers();
    
    session.defaultSession.webRequest.onBeforeRequest((details, callback) => {
      if (details.url.startsWith("http://") && !details.url.includes("localhost")) {
        // Secure traffic everywhere: Upgrade insecure requests to HTTPS automatically
        callback({ redirectURL: details.url.replace(/^http:/, "https:") });
      } else {
        callback({});
      }
    });

    void startBackend();
    void startTor();

    await createWindow();

    app.on("activate", () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        void createWindow();
        return;
      }

      revealWindow();
    });
  });
}

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

app.on("will-quit", () => {
  stopBackend();
  stopTor();
});
