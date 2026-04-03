import { join } from "node:path";
import type { BrowserWindowConstructorOptions } from "electron";

export const browserWindowOptions: BrowserWindowConstructorOptions = {
  width: 1480,
  height: 960,
  minWidth: 1120,
  minHeight: 760,
  backgroundColor: "#130f0b",
  title: "Oneon",
  icon: join(__dirname, "../../resources/icon.png"),
  autoHideMenuBar: true,
  show: true
};

export const isExternalNavigation = (url: string): boolean => {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "mailto:" || parsed.protocol === "tel:";
  } catch {
    return false;
  }
};
