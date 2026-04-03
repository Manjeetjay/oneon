import type { BrowserWebviewElement } from "@/types";

type RegisteredWebview = HTMLElement & Partial<BrowserWebviewElement>;

const registry = new Map<string, RegisteredWebview>();

export const isBrowserWebviewElement = (value: unknown): value is BrowserWebviewElement => {
  if (!(value instanceof HTMLElement)) {
    return false;
  }

  const candidate = value as Partial<BrowserWebviewElement>;

  return (
    typeof candidate.executeJavaScript === "function" &&
    typeof candidate.getTitle === "function" &&
    typeof candidate.getURL === "function" &&
    typeof candidate.canGoBack === "function" &&
    typeof candidate.canGoForward === "function" &&
    typeof candidate.reload === "function"
  );
};

export const registerWebview = (tabId: string, webview: HTMLElement): void => {
  registry.set(tabId, webview as RegisteredWebview);
};

export const unregisterWebview = (tabId: string): void => {
  registry.delete(tabId);
};

export const getWebview = (tabId: string): BrowserWebviewElement | null => {
  const webview = registry.get(tabId);
  return webview && isBrowserWebviewElement(webview) ? webview : null;
};
