import { useEffect, useRef, useState } from "react";
import { applyOverlayPlan, getPageSnapshot, resetOverlayPlan, undoOverlayPlan } from "@/overlay/overlay-engine";
import { buildLocalCommandPlan } from "@/services/command-planner";
import { getWebview } from "@/services/webview-registry";
import { useOverlayStore } from "@/store/overlayStore";
import { useTabStore } from "@/store/tabStore";
import { isInternalPageUrl, normalizeUrl } from "@/utils/navigation";
import { Sparkles, Globe, Loader, ArrowRight, Undo2 } from "@/components/icons/Icons";

const customizationKeywords = [
  "hide", "show", "focus", "reading", "dark", "simplify", "summarize",
  "sidebar", "font", "layout", "overlay", "highlight", "reset", "bigger", "smaller"
];

const looksLikeCustomizationCommand = (command: string) => {
  const lowered = command.toLowerCase();
  return customizationKeywords.some((keyword) => lowered.includes(keyword));
};

export const CommandBar = () => {
  const activeTabId = useTabStore((state) => state.activeTabId);
  const tabs = useTabStore((state) => state.tabs);
  const setAddressDraft = useTabStore((state) => state.setAddressDraft);
  const updateTab = useTabStore((state) => state.updateTab);
  const activeTab = tabs.find((tab) => tab.id === activeTabId);
  
  const pending = useOverlayStore((state) => state.pending);
  const pushCommandHistory = useOverlayStore((state) => state.pushCommandHistory);
  const setLastPlan = useOverlayStore((state) => state.setLastPlan);
  const setPending = useOverlayStore((state) => state.setPending);
  const setSnapshot = useOverlayStore((state) => state.setSnapshot);
  const setTabOverrideCount = useOverlayStore((state) => state.setTabOverrideCount);
  const showToast = useOverlayStore((state) => state.showToast);

  const [expanded, setExpanded] = useState(false);
  const [value, setValue] = useState("");
  const inputRef = useRef<HTMLInputElement | null>(null);

  const internalPage = isInternalPageUrl(activeTab?.url ?? "");

  const executeCommand = async (command: string) => {
    if (!activeTab || !command.trim()) return;

    const trimmed = command.trim();
    const webview = getWebview(activeTab.id);

    if (!webview) {
      if (internalPage) {
        if (looksLikeCustomizationCommand(trimmed)) {
          showToast({ tone: "info", title: "Open a page first", description: "Search or open a destination first." });
          return;
        }
        const url = normalizeUrl(trimmed);
        setAddressDraft(url);
        updateTab(activeTab.id, { error: undefined, loading: true, url });
        pushCommandHistory(url);
        setExpanded(false);
        setValue("");
        return;
      }
      showToast({ tone: "error", title: "Page not ready", description: "Wait for the page to finish loading." });
      return;
    }

    setPending(true);
    try {
      const snapshot = await getPageSnapshot(webview, activeTab.url);
      setSnapshot(activeTab.id, snapshot);

      const plan = buildLocalCommandPlan(trimmed, snapshot, 16);
      setLastPlan(activeTab.id, plan);

      if (plan.safetyCheck === "block" || plan.actions.length === 0) {
        showToast({ tone: "warning", title: plan.summary, description: plan.message });
        return;
      }

      const result = plan.actions[0]?.type === "reset"
        ? await resetOverlayPlan(webview)
        : await applyOverlayPlan(webview, plan);

      const nextSnapshot = await getPageSnapshot(webview, activeTab.url);
      setSnapshot(activeTab.id, nextSnapshot);
      setTabOverrideCount(activeTab.id, nextSnapshot.activeOverrides.length);
      pushCommandHistory(trimmed);
      showToast({ tone: "success", title: plan.summary, description: result.message });
      setValue("");
      setExpanded(false);
    } catch (error) {
      showToast({ tone: "error", title: "Command failed", description: error instanceof Error ? error.message : "Unable to apply." });
    } finally {
      setPending(false);
    }
  };

  const undoLastCommand = async () => {
    if (!activeTab) return;
    const webview = getWebview(activeTab.id);
    if (!webview) return;

    setPending(true);
    try {
      const result = await undoOverlayPlan(webview);
      const snapshot = await getPageSnapshot(webview, activeTab.url);
      setSnapshot(activeTab.id, snapshot);
      setTabOverrideCount(activeTab.id, snapshot.activeOverrides.length);
      showToast({ tone: "info", title: "Undo", description: result.message });
    } finally {
      setPending(false);
    }
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey && event.key === "/") {
        event.preventDefault();
        setExpanded((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (expanded) {
      window.setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [expanded]);

  return (
    <div className={`relative transition-all duration-500 ease-out flex shadow-glass backdrop-blur-2xl bg-black/60 border border-white/10 rounded-full items-center p-1.5 ${expanded ? "w-[500px]" : "w-10 hover:bg-black/80 hover:scale-105 cursor-pointer"}`}>
      
      {!expanded ? (
        <button 
          onClick={() => setExpanded(true)}
          className="w-full h-full flex justify-center items-center py-1.5 text-[#a99aff] hover:text-[#c0b5ff] transition-colors"
        >
          {internalPage ? <Globe size={18} /> : <Sparkles size={18} />}
        </button>
      ) : (
        <div className="flex w-full items-center pl-3 pr-1 gap-2 animate-fade-in opacity-0" style={{ animationFillMode: "forwards" }}>
          {pending ? (
            <Loader size={16} className="text-[#a99aff] shrink-0" />
          ) : (
            internalPage ? <Globe size={16} className="text-slate-400 shrink-0" /> : <Sparkles size={16} className="text-[#a99aff] shrink-0" />
          )}
          
          <input
            ref={inputRef}
            className="flex-1 bg-transparent border-none text-sm text-white placeholder-slate-400 outline-none"
            placeholder={internalPage ? "Search URL..." : "Customize page layout..."}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") executeCommand(value);
              if (e.key === "Escape") setExpanded(false);
            }}
          />

          {!internalPage && (
            <button
              onClick={undoLastCommand}
              className="p-1.5 text-slate-400 hover:text-white transition-colors rounded-full hover:bg-white/10"
              title="Undo last customize"
            >
              <Undo2 size={14} />
            </button>
          )}

          {value.trim() && (
            <button 
              onClick={() => executeCommand(value)}
              className="p-1.5 bg-[#7c6cff]/20 text-[#a99aff] rounded-full hover:bg-[#7c6cff]/40 transition-colors"
            >
              <ArrowRight size={14} />
            </button>
          )}
        </div>
      )}
    </div>
  );
};
