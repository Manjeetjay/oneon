import { useEffect, useMemo, useRef, useState } from "react";
import { AddressBar } from "@/components/browser/AddressBar";
import { BrowserViewContainer } from "@/components/browser/BrowserViewContainer";
import { NavControls } from "@/components/browser/NavControls";
import { TabBar } from "@/components/browser/TabBar";
import { CommandBar } from "@/components/command-bar/CommandBar";
import { ResponseToast } from "@/components/command-bar/ResponseToast";
import { ProfileManager } from "@/components/settings/ProfileManager";
import { SettingsPanel } from "@/components/settings/SettingsPanel";
import { AuthModal } from "@/components/auth/AuthModal";
import { OnionStatus } from "@/components/browser/OnionStatus";
import { getWebview } from "@/services/webview-registry";
import { useOverlayStore } from "@/store/overlayStore";
import { useTabStore } from "@/store/tabStore";
import { useUserStore } from "@/store/userStore";
import { DEFAULT_HOME_URL, getHostname, isSensitiveUrl, normalizeUrl } from "@/utils/navigation";
import { 
  BarChart, 
  BookOpen, 
  Briefcase, 
  Cpu, 
  Github, 
  Layers, 
  Mail, 
  OneonLogo, 
  Settings, 
  Terminal, 
  Trophy 
} from "@/components/icons/Icons";

const favorites = [
  { label: "Mail", url: "https://mail.google.com", icon: Mail },
  { label: "GitHub", url: "https://github.com", icon: Github },
  { label: "LeetCode", url: "https://leetcode.com", icon: Terminal },
  { label: "Codeforces", url: "https://codeforces.com", icon: Trophy },
  { label: "GeeksforGeeks", url: "https://www.geeksforgeeks.org", icon: BookOpen },
  { label: "LinkedIn", url: "https://www.linkedin.com", icon: Briefcase },
  { label: "ChatGPT", url: "https://chatgpt.com", icon: Cpu },
  { label: "Analytics", url: "https://analytics.google.com", icon: BarChart }
];

const App = () => {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const activeTabId = useTabStore((state) => state.activeTabId);
  const addressDraft = useTabStore((state) => state.addressDraft);
  const closeTab = useTabStore((state) => state.closeTab);
  const createTab = useTabStore((state) => state.createTab);
  const setAddressDraft = useTabStore((state) => state.setAddressDraft);
  const tabs = useTabStore((state) => state.tabs);
  const updateTab = useTabStore((state) => state.updateTab);
  const overrideCounts = useOverlayStore((state) => state.tabOverrideCounts);
  const guestMode = useUserStore((state) => state.guestMode);
  const isAuthenticated = useUserStore((state) => state.isAuthenticated);
  const onionMode = useUserStore((state) => state.settings.onionMode);
  const addressInputRef = useRef<HTMLInputElement | null>(null);

  const activeTab = useMemo(
    () => tabs.find((tab) => tab.id === activeTabId) ?? tabs[0],
    [activeTabId, tabs]
  );

  const activeHost = activeTab ? getHostname(activeTab.url) || "New Tab" : "New Tab";
  const activeOverrideCount = overrideCounts[activeTab?.id ?? ""] ?? 0;

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!event.ctrlKey) {
        return;
      }

      const activeWebview = activeTab ? getWebview(activeTab.id) : null;

      if (event.key.toLowerCase() === "t") {
        event.preventDefault();
        createTab();
      }

      if (event.key.toLowerCase() === "w" && activeTab) {
        event.preventDefault();
        closeTab(activeTab.id);
      }

      if (event.key.toLowerCase() === "l") {
        event.preventDefault();
        addressInputRef.current?.focus();
        addressInputRef.current?.select();
      }

      if (event.key.toLowerCase() === "r" && activeWebview) {
        event.preventDefault();
        activeWebview.reload();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeTab, closeTab, createTab]);

  const navigate = (input = addressDraft) => {
    if (!activeTab) {
      return;
    }

    const url = normalizeUrl(input);
    setAddressDraft(url);
    updateTab(activeTab.id, { error: undefined, loading: true, url });
  };

  const withActiveWebview = (
    callback: (webview: NonNullable<ReturnType<typeof getWebview>>) => void
  ) => {
    if (!activeTab) {
      return;
    }

    const webview = getWebview(activeTab.id);
    if (webview) {
      callback(webview);
    }
  };

  // Enforce auth
  if (!isAuthenticated && !guestMode) {
    return (
      <div className="relative h-screen overflow-hidden bg-[#111116] font-body text-slate-100">
        <AuthModal />
      </div>
    );
  }

  return (
    <div className="relative h-screen overflow-hidden bg-[#111116] font-body text-slate-100">
      {/* Ambient glow effects */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(124,108,255,0.08),_transparent_50%)]" />

      <div className="relative z-10 flex h-full flex-col overflow-hidden border border-white/[0.04] bg-[#161620]/95 shadow-[0_32px_120px_rgba(0,0,0,0.40)]">
        {/* Header chrome */}
        <header className="shrink-0 border-b border-white/[0.05] bg-gradient-to-b from-[#1e1d26] to-[#19192200]">
          {/* Tab strip row */}
          <div className="flex items-center gap-2 px-2 pt-1.5 pb-0.5">
            <div className={`hidden items-center gap-1 rounded-lg border px-2 py-1 text-[9px] font-bold uppercase tracking-[0.2em] lg:flex ${onionMode ? 'border-amber-500/20 bg-amber-500/5 text-amber-500/80 shadow-[0_0_12px_rgba(245,158,11,0.1)]' : 'border-white/[0.06] bg-white/[0.03] text-slate-500'}`}>
              <OneonLogo size={14} className={`mr-0.5 ${onionMode ? 'text-amber-500' : ''}`} />
              {onionMode ? 'Onion' : 'Oneon'}
            </div>
            <div className="min-w-0 flex-1">
              <TabBar />
            </div>
            <ProfileManager onOpenSettings={() => setSettingsOpen(true)} />
          </div>

          {/* Address / navigation row */}
          <div className="flex items-center gap-2 border-t border-white/[0.04] px-2 py-1">
            <NavControls
              activeTab={activeTab}
              onBack={() => withActiveWebview((webview) => webview.goBack())}
              onForward={() => withActiveWebview((webview) => webview.goForward())}
              onHome={() => navigate(DEFAULT_HOME_URL)}
              onRefresh={() => withActiveWebview((webview) => webview.reload())}
              onStop={() => withActiveWebview((webview) => webview.stop())}
              sensitive={isSensitiveUrl(activeTab?.url ?? "")}
            />

            <AddressBar
              inputRef={addressInputRef}
              onChange={setAddressDraft}
              onNavigate={() => navigate()}
              overrideCount={activeOverrideCount}
              value={addressDraft}
            />
            
            <OnionStatus />
          </div>

          {/* Bookmarks bar */}
          <div className="flex items-center gap-1 overflow-x-auto border-t border-white/[0.04] px-2 py-0.5 [scrollbar-width:none]">
            {favorites.map((favorite) => (
              <button
                className="flex shrink-0 items-center gap-1.5 rounded-md border border-transparent px-1.5 py-0.5 text-[10px] text-slate-400 transition-all duration-200 hover:border-white/[0.06] hover:bg-white/[0.04] hover:text-white"
                key={favorite.label}
                onClick={() => navigate(favorite.url)}
                type="button"
              >
                <favorite.icon size={10} className="text-slate-500" />
                <span>{favorite.label}</span>
              </button>
            ))}

            {/* Active page info pill */}
            <div className="ml-auto hidden items-center gap-1.5 rounded-md border border-white/[0.05] bg-white/[0.02] px-2 py-0.5 text-[9px] text-slate-500 xl:flex">
              <span className="truncate max-w-[120px]">{activeHost}</span>
              <span className="h-0.5 w-0.5 rounded-full bg-slate-600" />
              <span className="flex items-center gap-1">
                <Layers size={8} />
                {activeOverrideCount > 0 ? `${activeOverrideCount} active` : "Clean"}
              </span>
            </div>
          </div>
        </header>

        {/* Main content area */}
        <main className="relative flex-1 overflow-hidden bg-[#111116]">
          <BrowserViewContainer />

          {/* AI command bar overlay - FLUID AND FLOATING BOTTOM */}
          <div className="pointer-events-none absolute bottom-8 inset-x-0 z-30 flex justify-center px-4">
            <div className="pointer-events-auto flex w-full max-w-2xl flex-col items-center">
              <CommandBar />
              <ResponseToast />
            </div>
          </div>

          {/* Floating settings button */}
          <button
            aria-label="Open settings"
            className="absolute right-3 top-1/2 z-20 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-2xl border border-white/[0.06] bg-[#1a1a22]/90 text-slate-400 shadow-[0_12px_30px_rgba(0,0,0,0.25)] backdrop-blur-xl transition-all duration-200 hover:border-white/[0.14] hover:bg-[#222230]/90 hover:text-white hover:shadow-[0_14px_36px_rgba(0,0,0,0.30)] active:scale-90"
            onClick={() => setSettingsOpen(true)}
            type="button"
          >
            <Settings size={16} />
          </button>
        </main>
      </div>

      {/* Settings overlay */}
      {settingsOpen ? (
        <>
          <button
            aria-label="Close settings"
            className="absolute inset-0 z-30 bg-black/40 backdrop-blur-[3px] animate-fade-in"
            onClick={() => setSettingsOpen(false)}
            type="button"
          />
          <SettingsPanel onClose={() => setSettingsOpen(false)} />
        </>
      ) : null}
    </div>
  );
};

export default App;
