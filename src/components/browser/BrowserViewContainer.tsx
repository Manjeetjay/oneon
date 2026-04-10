import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { ensureOverlayRuntime, getPageSnapshot } from "@/overlay/overlay-engine";
import {
  getWebview,
  isBrowserWebviewElement,
  registerWebview,
  unregisterWebview
} from "@/services/webview-registry";
import { useOverlayStore } from "@/store/overlayStore";
import { useTabStore } from "@/store/tabStore";
import type { BrowserTab, PageSnapshot } from "@/types";
import { isInternalPageUrl, isNewTabUrl } from "@/utils/navigation";
import { OneonLogo, Sparkles } from "@/components/icons/Icons";

interface BrowserPaneProps {
  active: boolean;
  tab: BrowserTab;
}

const createInternalSnapshot = (tab: BrowserTab): PageSnapshot => ({
  activeOverrides: [],
  detectedNoiseElements: [],
  semanticElements: [],
  sensitivePage: false,
  title: isNewTabUrl(tab.url) ? "New Tab" : "Oneon",
  url: tab.url
});

const formatClock = (now: Date) =>
  now.toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit"
  });

const formatDate = (now: Date) =>
  now.toLocaleDateString([], {
    month: "long",
    day: "numeric",
    weekday: "long"
  });

const NewTabSurface = ({ active, tab }: BrowserPaneProps) => {
  const [now, setNow] = useState(() => new Date());
  const setAddressDraft = useTabStore((state) => state.setAddressDraft);
  const updateTab = useTabStore((state) => state.updateTab);
  const setSnapshot = useOverlayStore((state) => state.setSnapshot);
  const setTabOverrideCount = useOverlayStore((state) => state.setTabOverrideCount);

  useEffect(() => {
    unregisterWebview(tab.id);

    updateTab(tab.id, {
      canGoBack: false,
      canGoForward: false,
      error: undefined,
      loading: false,
      title: isNewTabUrl(tab.url) ? "New Tab" : "Oneon",
      url: tab.url
    });
    setSnapshot(tab.id, createInternalSnapshot(tab));
    setTabOverrideCount(tab.id, 0);

    if (active) {
      setAddressDraft(tab.url);
    }
  }, [active, setAddressDraft, setSnapshot, setTabOverrideCount, tab.id, tab.url, updateTab]);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const visibilityStyle = useMemo<CSSProperties>(
    () => ({
      opacity: active ? 1 : 0,
      pointerEvents: active ? "auto" : "none",
      transition: "opacity 200ms ease",
      visibility: active ? "visible" : "hidden"
    }),
    [active]
  );

  return (
    <div className="absolute inset-0 overflow-hidden" style={visibilityStyle}>
      <div className="absolute inset-0 bg-[#0e0f14]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_rgba(124,108,255,0.10),_transparent_50%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,_rgba(255,123,77,0.06),_transparent_50%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(124,108,255,0.03),_transparent_40%)]" />

      <div className="absolute inset-0 opacity-30 [background-image:linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.015)_1px,transparent_1px)] [background-size:80px_80px]" />

      <div className="absolute -left-20 -top-20 h-64 w-64 rounded-full bg-gradient-to-br from-[#7c6cff]/10 to-transparent blur-3xl" />
      <div className="absolute -bottom-10 -right-10 h-48 w-48 rounded-full bg-gradient-to-tl from-[#ff7b4d]/8 to-transparent blur-3xl" />
      <div className="absolute left-1/3 top-1/2 h-32 w-32 rounded-full bg-[#7c6cff]/5 blur-2xl" />

      <div className="relative z-10 flex h-full flex-col items-center justify-center px-8">
        <div className="animate-fade-in rounded-3xl border border-white/[0.06] bg-white/[0.02] px-10 py-8 shadow-[0_24px_80px_rgba(0,0,0,0.25)] backdrop-blur-sm">
          <p className="text-center text-7xl font-light tracking-[-0.04em] text-white">
            {formatClock(now)}
          </p>
          <p className="mt-3 text-center text-sm font-medium uppercase tracking-[0.25em] text-white/30">
            {formatDate(now)}
          </p>
        </div>

        <p className="mt-8 text-center text-lg font-light text-white/40">
          Good {now.getHours() < 12 ? "morning" : now.getHours() < 17 ? "afternoon" : "evening"}
        </p>

        <div className="mt-4 flex items-center gap-2 rounded-xl border border-white/[0.05] bg-white/[0.02] px-4 py-2 text-[11px] text-white/25">
          <Sparkles size={12} className="text-[#7c6cff]/50" />
          <span>Press <kbd className="mx-0.5 rounded-md border border-white/[0.08] bg-white/[0.04] px-1.5 py-0.5 text-[10px] font-mono text-white/40">Ctrl+/</kbd> to open the AI command bar</span>
        </div>
      </div>

      <div className="absolute bottom-4 left-1/2 z-10 -translate-x-1/2 flex items-center gap-1.5 rounded-full border border-white/[0.04] bg-white/[0.02] px-3 py-1 text-[10px] font-medium text-white/20">
        <OneonLogo size={12} className="mr-0.5 opacity-50" />
        Oneon
      </div>
    </div>
  );
};

const WebPagePane = ({ active, tab }: BrowserPaneProps) => {
  const ref = useRef<HTMLElement | null>(null);
  const activeRef = useRef(active);
  const initialSrcRef = useRef(tab.url);
  const lastKnownUrlRef = useRef(tab.url);
  const latestTabRef = useRef(tab);
  const setAddressDraft = useTabStore((state) => state.setAddressDraft);
  const updateTab = useTabStore((state) => state.updateTab);
  const setSnapshot = useOverlayStore((state) => state.setSnapshot);
  const setTabOverrideCount = useOverlayStore((state) => state.setTabOverrideCount);

  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  useEffect(() => {
    latestTabRef.current = tab;
  }, [tab]);

  useEffect(() => {
    const webview = ref.current;
    if (!webview) {
      return;
    }

    webview.setAttribute("allowpopups", "true");
    registerWebview(tab.id, webview);

    const syncState = async () => {
      const readyWebview = getWebview(tab.id);
      if (!readyWebview) {
        return;
      }

      const currentTab = latestTabRef.current;
      const url = readyWebview.getURL() || currentTab.url;
      lastKnownUrlRef.current = url;
      updateTab(tab.id, {
        canGoBack: readyWebview.canGoBack(),
        canGoForward: readyWebview.canGoForward(),
        error: undefined,
        loading: readyWebview.isLoading(),
        title: readyWebview.getTitle() || currentTab.title,
        url
      });

      if (activeRef.current) {
        setAddressDraft(url);
      }

      try {
        const snapshot = await getPageSnapshot(readyWebview, url);
        setSnapshot(tab.id, snapshot);
        setTabOverrideCount(tab.id, snapshot.activeOverrides.length);
      } catch {
        setTabOverrideCount(tab.id, 0);
      }
    };

    const onDidStartLoading = () => updateTab(tab.id, { loading: true });
    const onDidStopLoading = () => {
      void syncState();
    };
    const onTitleUpdated = (event: Event) => {
      const readyWebview = getWebview(tab.id);
      const currentTab = latestTabRef.current;
      const title =
        (event as Event & { title?: string }).title ?? readyWebview?.getTitle() ?? currentTab.title;
      updateTab(tab.id, { title });
    };
    const onPageFaviconUpdated = (event: Event) => {
      const favicons = (event as Event & { favicons?: string[] }).favicons ?? [];
      updateTab(tab.id, { favicon: favicons[0] });
    };
    const onDidNavigate = (event: Event) => {
      const readyWebview = getWebview(tab.id);
      const currentTab = latestTabRef.current;
      const url = (event as Event & { url?: string }).url ?? readyWebview?.getURL() ?? currentTab.url;
      lastKnownUrlRef.current = url;
      updateTab(tab.id, { url });
      if (activeRef.current) {
        setAddressDraft(url);
      }
    };
    const onDidFailLoad = (event: Event) => {
      const error = event as Event & { errorCode?: number; errorDescription?: string };
      if (error.errorCode === -3) {
        return;
      }
      updateTab(tab.id, {
        error: error.errorDescription ?? "Unable to load page",
        loading: false
      });
    };
    const onDomReady = () => {
      const readyWebview = getWebview(tab.id);
      if (!readyWebview) {
        return;
      }

      void ensureOverlayRuntime(readyWebview)
        .then(syncState)
        .catch(() => {
          void syncState();
        });
    };

    webview.addEventListener("did-start-loading", onDidStartLoading);
    webview.addEventListener("did-stop-loading", onDidStopLoading);
    webview.addEventListener("page-title-updated", onTitleUpdated);
    webview.addEventListener("page-favicon-updated", onPageFaviconUpdated);
    webview.addEventListener("did-navigate", onDidNavigate);
    webview.addEventListener("did-navigate-in-page", onDidNavigate);
    webview.addEventListener("did-fail-load", onDidFailLoad);
    webview.addEventListener("dom-ready", onDomReady);

    if (isBrowserWebviewElement(webview)) {
      void syncState();
    }

    return () => {
      webview.removeEventListener("did-start-loading", onDidStartLoading);
      webview.removeEventListener("did-stop-loading", onDidStopLoading);
      webview.removeEventListener("page-title-updated", onTitleUpdated);
      webview.removeEventListener("page-favicon-updated", onPageFaviconUpdated);
      webview.removeEventListener("did-navigate", onDidNavigate);
      webview.removeEventListener("did-navigate-in-page", onDidNavigate);
      webview.removeEventListener("did-fail-load", onDidFailLoad);
      webview.removeEventListener("dom-ready", onDomReady);
      unregisterWebview(tab.id);
    };
  }, [setAddressDraft, setSnapshot, setTabOverrideCount, tab.id, updateTab]);

  useEffect(() => {
    const readyWebview = getWebview(tab.id);
    if (!readyWebview) {
      return;
    }

    const currentUrl = readyWebview.getURL();
    if (!tab.url || tab.url === lastKnownUrlRef.current || tab.url === currentUrl) {
      return;
    }

    lastKnownUrlRef.current = tab.url;
    updateTab(tab.id, {
      error: undefined,
      loading: true
    });

    void readyWebview.loadURL(tab.url).catch((error: unknown) => {
      if (
        error &&
        typeof error === "object" &&
        "code" in error &&
        (error as { code?: string }).code === "ERR_ABORTED"
      ) {
        return;
      }

      updateTab(tab.id, {
        error: error instanceof Error ? error.message : "Unable to load page",
        loading: false
      });
    });
  }, [tab.id, tab.url, updateTab]);

  return (
    <webview
      className="absolute inset-0 h-full w-full overflow-hidden"
      ref={(node) => {
        ref.current = node as HTMLElement | null;
      }}
      src={initialSrcRef.current}
      style={{
        opacity: active ? 1 : 0,
        pointerEvents: active ? "auto" : "none",
        transition: "opacity 200ms ease",
        visibility: active ? "visible" : "hidden"
      }}
    />
  );
};

const BrowserPane = ({ active, tab }: BrowserPaneProps) =>
  isInternalPageUrl(tab.url) ? (
    <NewTabSurface active={active} tab={tab} />
  ) : (
    <WebPagePane active={active} tab={tab} />
  );

export const BrowserViewContainer = () => {
  const activeTabId = useTabStore((state) => state.activeTabId);
  const tabs = useTabStore((state) => state.tabs);

  return (
    <div className="relative h-full overflow-hidden bg-[#0e0f14]">
      {tabs.map((tab) => (
        <BrowserPane active={tab.id === activeTabId} key={tab.id} tab={tab} />
      ))}
    </div>
  );
};
