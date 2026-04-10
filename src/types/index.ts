export type SafetyCheck = "none" | "warn" | "block";
export type OverlayActionType =
  | "hide"
  | "show"
  | "restyle"
  | "inject-overlay"
  | "focus-mode"
  | "reset";

export interface OverlayAction {
  type: OverlayActionType;
  target?: string;
  css?: Record<string, string>;
  content?: string;
  label?: string;
}

export interface OverlayPlan {
  summary: string;
  actions: OverlayAction[];
  safetyCheck: SafetyCheck;
  message: string;
}

export interface SemanticElement {
  role: string;
  selector: string;
  visible: boolean;
}

export interface NoiseElement {
  type: "ad" | "popup" | "sidebar" | "banner" | "cookie" | "video" | "chat";
  selector: string;
  confidence: number;
}

export interface PageSnapshot {
  url: string;
  title: string;
  semanticElements: SemanticElement[];
  detectedNoiseElements: NoiseElement[];
  activeOverrides: OverlayAction[];
  sensitivePage: boolean;
}

export interface OverlayApplyResult {
  activeRuleCount: number;
  appliedActionCount: number;
  message: string;
}

export interface BrowserTab {
  id: string;
  url: string;
  title: string;
  favicon?: string;
  loading: boolean;
  canGoBack: boolean;
  canGoForward: boolean;
  error?: string;
}

export interface CommandToast {
  id: string;
  tone: "success" | "error" | "info" | "warning";
  title: string;
  description: string;
}

export interface UserSettings {
  defaultMode: "normal" | "focus" | "reading";
  colorScheme: "system" | "light" | "dark";
  fontSize: number;
  commandBarHotkey: string;
  syncEnabled: boolean;
  onionMode: boolean;
}

export interface BrowserWebviewElement extends HTMLElement {
  canGoBack: () => boolean;
  canGoForward: () => boolean;
  executeJavaScript: <T = unknown>(
    code: string,
    userGesture?: boolean
  ) => Promise<T>;
  getTitle: () => string;
  getURL: () => string;
  goBack: () => void;
  goForward: () => void;
  isLoading: () => boolean;
  loadURL: (url: string) => Promise<void>;
  reload: () => void;
  stop: () => void;
}

export interface AuthRequest {
  email: string;
  password?: string;
}

export interface AuthResponse {
  email: string;
  settings?: UserSettings;
  token: string;
  userId: string;
}


