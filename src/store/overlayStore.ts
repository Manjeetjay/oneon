import { create } from "zustand";
import type { CommandToast, OverlayPlan, PageSnapshot } from "@/types";
import { createId } from "@/utils/ids";

interface OverlayStore {
  commandHistory: string[];
  lastPlans: Record<string, OverlayPlan | undefined>;
  pending: boolean;
  snapshots: Record<string, PageSnapshot | undefined>;
  tabOverrideCounts: Record<string, number>;
  toast?: CommandToast;
  clearToast: () => void;
  pushCommandHistory: (command: string) => void;
  setLastPlan: (tabId: string, plan: OverlayPlan | undefined) => void;
  setPending: (value: boolean) => void;
  setSnapshot: (tabId: string, snapshot: PageSnapshot) => void;
  setTabOverrideCount: (tabId: string, count: number) => void;
  showToast: (toast: Omit<CommandToast, "id">) => void;
}

export const useOverlayStore = create<OverlayStore>((set) => ({
  commandHistory: [],
  lastPlans: {},
  pending: false,
  snapshots: {},
  tabOverrideCounts: {},
  clearToast: () => set({ toast: undefined }),
  pushCommandHistory: (command) =>
    set((state) => ({
      commandHistory: [command, ...state.commandHistory.filter((item) => item !== command)].slice(
        0,
        20
      )
    })),
  setLastPlan: (tabId, plan) =>
    set((state) => ({
      lastPlans: {
        ...state.lastPlans,
        [tabId]: plan
      }
    })),
  setPending: (value) => set({ pending: value }),
  setSnapshot: (tabId, snapshot) =>
    set((state) => ({
      snapshots: {
        ...state.snapshots,
        [tabId]: snapshot
      }
    })),
  setTabOverrideCount: (tabId, count) =>
    set((state) => ({
      tabOverrideCounts: {
        ...state.tabOverrideCounts,
        [tabId]: count
      }
    })),
  showToast: (toast) =>
    set({
      toast: {
        id: createId("toast"),
        ...toast
      }
    })
}));

