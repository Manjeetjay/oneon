import { create } from "zustand";
import type { BrowserTab } from "@/types";
import { createId } from "@/utils/ids";
import { DEFAULT_HOME_URL, isInternalPageUrl, normalizeUrl } from "@/utils/navigation";

interface TabStore {
  activeTabId: string;
  addressDraft: string;
  tabs: BrowserTab[];
  closeTab: (tabId: string) => void;
  createTab: (url?: string) => string;
  duplicateTab: (tabId: string) => void;
  reorderTabs: (fromIndex: number, toIndex: number) => void;
  setActiveTab: (tabId: string) => void;
  setAddressDraft: (value: string) => void;
  updateTab: (tabId: string, patch: Partial<BrowserTab>) => void;
}

const createTabRecord = (url = DEFAULT_HOME_URL): BrowserTab => {
  const normalizedUrl = normalizeUrl(url);

  return {
    canGoBack: false,
    canGoForward: false,
    id: createId("tab"),
    loading: !isInternalPageUrl(normalizedUrl),
    title: "New Tab",
    url: normalizedUrl
  };
};

const initialTab = createTabRecord();

export const useTabStore = create<TabStore>((set, get) => ({
  activeTabId: initialTab.id,
  addressDraft: initialTab.url,
  tabs: [initialTab],
  closeTab: (tabId) =>
    set((state) => {
      const nextTabs = state.tabs.filter((tab) => tab.id !== tabId);

      if (nextTabs.length === 0) {
        const freshTab = createTabRecord();
        return {
          activeTabId: freshTab.id,
          addressDraft: freshTab.url,
          tabs: [freshTab]
        };
      }

      const activeTabId =
        state.activeTabId === tabId
          ? nextTabs[Math.max(0, nextTabs.length - 1)].id
          : state.activeTabId;

      const activeTab = nextTabs.find((tab) => tab.id === activeTabId) ?? nextTabs[0];

      return {
        activeTabId: activeTab.id,
        addressDraft: activeTab.url,
        tabs: nextTabs
      };
    }),
  createTab: (url) => {
    const nextTab = createTabRecord(url);
    set((state) => ({
      activeTabId: nextTab.id,
      addressDraft: nextTab.url,
      tabs: [...state.tabs, nextTab]
    }));
    return nextTab.id;
  },
  duplicateTab: (tabId) => {
    const current = get().tabs.find((tab) => tab.id === tabId);
    if (!current) {
      return;
    }

    const duplicate = createTabRecord(current.url);
    duplicate.title = `${current.title} Copy`;

    set((state) => {
      const currentIndex = state.tabs.findIndex((tab) => tab.id === tabId);
      const tabs = [...state.tabs];
      tabs.splice(currentIndex + 1, 0, duplicate);
      return {
        activeTabId: duplicate.id,
        addressDraft: duplicate.url,
        tabs
      };
    });
  },
  reorderTabs: (fromIndex, toIndex) =>
    set((state) => {
      const tabs = [...state.tabs];
      const [moved] = tabs.splice(fromIndex, 1);
      tabs.splice(toIndex, 0, moved);
      return { tabs };
    }),
  setActiveTab: (tabId) =>
    set((state) => {
      const activeTab = state.tabs.find((tab) => tab.id === tabId);
      if (!activeTab) {
        return state;
      }

      return {
        activeTabId: tabId,
        addressDraft: activeTab.url
      };
    }),
  setAddressDraft: (value) => set({ addressDraft: value }),
  updateTab: (tabId, patch) =>
    set((state) => {
      const tabs = state.tabs.map((tab) => (tab.id === tabId ? { ...tab, ...patch } : tab));
      const activeTab = tabs.find((tab) => tab.id === state.activeTabId);
      return {
        tabs,
        addressDraft: activeTab?.url ?? state.addressDraft
      };
    })
}));
