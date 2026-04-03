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

const defaultSettings: UserSettings = {
  defaultMode: "normal",
  colorScheme: "system",
  fontSize: 16,
  commandBarHotkey: "Ctrl+/",
  syncEnabled: false,
  onionMode: false
};

const getPersistedState = () => {
  try {
    const saved = localStorage.getItem("userStore");
    if (saved) {
      return JSON.parse(saved);
    }
  } catch (e) {
    // ignore
  }
  return {
    email: null,
    token: null,
    isAuthenticated: false,
    guestMode: false,
    settings: defaultSettings
  };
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

const updatePersistedState = (patch: any) => {
  try {
    const saved = localStorage.getItem("userStore");
    const parsed = saved ? JSON.parse(saved) : {};
    localStorage.setItem("userStore", JSON.stringify({ ...parsed, ...patch }));
  } catch (e) {
    // ignore
  }
};

