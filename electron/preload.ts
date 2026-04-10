import { contextBridge, ipcRenderer } from "electron";

contextBridge.exposeInMainWorld("adaptiveBrowser", {
  getRuntimeInfo: () => ipcRenderer.invoke("app:get-runtime-info"),
  getLayersStatus: () => ipcRenderer.invoke("app:get-layers-status"),
  toggleOnionMode: (enabled: boolean) => ipcRenderer.invoke("app:toggle-onion-mode", enabled),
  onProxyJump: (callback: (proxyNode: string) => void) => {
    ipcRenderer.removeAllListeners("app:proxy-jumped");
    ipcRenderer.on("app:proxy-jumped", (_event, proxyNode) => callback(proxyNode));
  }
});
