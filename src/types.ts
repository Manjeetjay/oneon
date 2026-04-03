export interface PageSnapshot {
  activeOverrides: string[];
  detectedNoiseElements: string[];
  semanticElements: string[];
  sensitivePage: boolean;
  title?: string;
  url: string;
}

export interface UserSettings {
  colorScheme: "dark" | "light" | "system";
  commandBarHotkey: string;
  defaultMode: "focus" | "normal" | "reading";
  fontSize: number;
  syncEnabled: boolean;
}

export interface BrowserTab {
  canGoBack: boolean;
  canGoForward: boolean;
  error?: string;
  favicon?: string;
  id: string;
  loading: boolean;
  title: string;
  url: string;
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
