import { create } from "zustand";
import type { UserSettings } from "@/types";

interface UserStore {
  guestMode: boolean;
  settings: UserSettings;
  isAuthenticated: boolean;
  email: string | null;
  token: string | null;

  setGuestMode: (value: boolean) => void;
  updateSettings: (patch: Partial<UserSettings>) => void;
  login: (email: string, token: string) => void;
  logout: () => void;
}

interface PersistedUserState {
  email: string | null;
  token: string | null;
  isAuthenticated: boolean;
  guestMode: boolean;
  settings: UserSettings;
}

const defaultSettings: UserSettings = {
  defaultMode: "normal",
  colorScheme: "system",
  fontSize: 16,
  commandBarHotkey: "Ctrl+/",
  syncEnabled: false,
  onionMode: false
};

const baseState: PersistedUserState = {
  email: null,
  token: null,
  isAuthenticated: false,
  guestMode: false,
  settings: defaultSettings
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const sanitizeSettings = (value: unknown): UserSettings => {
  if (!isRecord(value)) {
    return defaultSettings;
  }

  return {
    defaultMode:
      value.defaultMode === "focus" || value.defaultMode === "reading"
        ? value.defaultMode
        : "normal",
    colorScheme:
      value.colorScheme === "light" || value.colorScheme === "dark"
        ? value.colorScheme
        : "system",
    fontSize: typeof value.fontSize === "number" ? value.fontSize : defaultSettings.fontSize,
    commandBarHotkey:
      typeof value.commandBarHotkey === "string"
        ? value.commandBarHotkey
        : defaultSettings.commandBarHotkey,
    syncEnabled: typeof value.syncEnabled === "boolean" ? value.syncEnabled : false,
    onionMode: typeof value.onionMode === "boolean" ? value.onionMode : false
  };
};

const getPersistedState = (): PersistedUserState => {
  try {
    const saved = localStorage.getItem("userStore");
    if (saved) {
      const parsed = JSON.parse(saved);
      if (isRecord(parsed)) {
        return {
          email: typeof parsed.email === "string" ? parsed.email : null,
          token: typeof parsed.token === "string" ? parsed.token : null,
          isAuthenticated: parsed.isAuthenticated === true,
          guestMode: parsed.guestMode === true,
          settings: sanitizeSettings(parsed.settings)
        };
      }
    }
  } catch {
    // ignore
  }

  return baseState;
};

export const useUserStore = create<UserStore>((set) => ({
  ...getPersistedState(),
  setGuestMode: (value) => {
    set({ guestMode: value });
    updatePersistedState({ guestMode: value });
  },
  updateSettings: (patch) =>
    set((state) => {
      const newSettings = { ...state.settings, ...patch };
      updatePersistedState({ settings: newSettings });

      if (patch.onionMode !== undefined) {
        try {
          if (window.adaptiveBrowser?.toggleOnionMode) {
            window.adaptiveBrowser.toggleOnionMode(patch.onionMode).catch(() => {});
          }
        } catch (e) {
          console.error("Failed to toggle onion mode via IPC", e);
        }
      }

      return { settings: newSettings };
    }),
  login: (email, token) => {
    set({ email, token, isAuthenticated: true, guestMode: false });
    updatePersistedState({ email, token, isAuthenticated: true, guestMode: false });
  },
  logout: () => {
    set({ email: null, token: null, isAuthenticated: false, guestMode: true });
    updatePersistedState({ email: null, token: null, isAuthenticated: false, guestMode: true });
  }
}));

const updatePersistedState = (patch: Partial<PersistedUserState>) => {
  try {
    const parsed = getPersistedState();
    localStorage.setItem("userStore", JSON.stringify({ ...parsed, ...patch }));
  } catch {
    // ignore
  }
};
