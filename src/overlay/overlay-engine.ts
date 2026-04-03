import type {
  BrowserWebviewElement,
  OverlayApplyResult,
  OverlayPlan,
  PageSnapshot
} from "@/types";
import { buildOverlayRuntimeScript } from "@/overlay/overlay-runtime";
import { sanitizeSnapshot } from "@/overlay/page-snapshot";

const runtimeScript = buildOverlayRuntimeScript();

const execute = async <T>(
  webview: BrowserWebviewElement,
  code: string
): Promise<T> => webview.executeJavaScript<T>(code, true);

export const ensureOverlayRuntime = async (webview: BrowserWebviewElement): Promise<void> => {
  await execute<boolean>(webview, runtimeScript);
};

export const getPageSnapshot = async (
  webview: BrowserWebviewElement,
  url: string
): Promise<PageSnapshot> => {
  await ensureOverlayRuntime(webview);
  const snapshot = await execute<PageSnapshot>(webview, "window.__AB_OVERLAY__.getSnapshot()");
  return sanitizeSnapshot(snapshot, url);
};

export const applyOverlayPlan = async (
  webview: BrowserWebviewElement,
  plan: OverlayPlan
): Promise<OverlayApplyResult> => {
  await ensureOverlayRuntime(webview);
  const payload = JSON.stringify(plan);
  return execute<OverlayApplyResult>(webview, `window.__AB_OVERLAY__.applyPlan(${payload})`);
};

export const resetOverlayPlan = async (
  webview: BrowserWebviewElement
): Promise<OverlayApplyResult> => {
  await ensureOverlayRuntime(webview);
  return execute<OverlayApplyResult>(webview, "window.__AB_OVERLAY__.resetAll()");
};

export const undoOverlayPlan = async (
  webview: BrowserWebviewElement
): Promise<OverlayApplyResult> => {
  await ensureOverlayRuntime(webview);
  return execute<OverlayApplyResult>(webview, "window.__AB_OVERLAY__.undo()");
};
