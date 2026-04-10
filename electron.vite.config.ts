import { resolve } from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig, externalizeDepsPlugin } from "electron-vite";

// electron-vite v5 accepts Vite lib-entry config here at runtime, but its TS types are narrower.
const mainBuild = {
  lib: {
    entry: {
      index: resolve(__dirname, "electron/main.ts")
    }
  }
} as any;

const preloadBuild = {
  lib: {
    entry: {
      index: resolve(__dirname, "electron/preload.ts")
    }
  }
} as any;

export default defineConfig({
  main: {
    plugins: [externalizeDepsPlugin()],
    build: mainBuild
  },
  preload: {
    plugins: [externalizeDepsPlugin()],
    build: preloadBuild
  },
  renderer: {
    plugins: [react()],
    resolve: {
      alias: {
        "@": resolve(__dirname, "src")
      }
    }
  }
});
