import clsx from "clsx";
import { useTabStore } from "@/store/tabStore";
import { Plus, X, Loader } from "@/components/icons/Icons";

export const TabBar = () => {
  const activeTabId = useTabStore((state) => state.activeTabId);
  const closeTab = useTabStore((state) => state.closeTab);
  const createTab = useTabStore((state) => state.createTab);
  const duplicateTab = useTabStore((state) => state.duplicateTab);
  const setActiveTab = useTabStore((state) => state.setActiveTab);
  const tabs = useTabStore((state) => state.tabs);

  return (
    <div className="flex items-center gap-1 overflow-x-auto [scrollbar-width:none]">
      {tabs.map((tab) => {
        const active = tab.id === activeTabId;

        return (
          <div
            key={tab.id}
            className={clsx(
              "group relative flex min-w-[140px] max-w-[200px] items-center gap-1.5 rounded-t-xl border border-b-0 px-1.5 py-1 transition-all duration-200",
              active
                ? "border-white/[0.10] bg-[#2a2932] text-white shadow-[0_-2px_12px_rgba(124,108,255,0.06)]"
                : "border-transparent bg-[#1e1d24] text-slate-400 hover:bg-[#24232b] hover:text-slate-200"
            )}
          >
            {/* Loading indicator */}
            {tab.loading ? (
              <div className="tab-loading-bar" />
            ) : null}

            <button
              className="flex min-w-0 flex-1 items-center gap-2 rounded-lg px-1 py-0.5 text-left transition-colors"
              onClick={() => setActiveTab(tab.id)}
              onDoubleClick={() => duplicateTab(tab.id)}
              type="button"
            >
              <span className="grid h-4 w-4 shrink-0 place-items-center rounded-md bg-white/[0.06]">
                {tab.loading ? (
                  <Loader size={8} className="text-[#7c6cff]" />
                ) : tab.favicon ? (
                  <img alt="" className="h-3 w-3 rounded-sm" src={tab.favicon} />
                ) : (
                  <span className="text-[8px] font-bold text-white/60">
                    {tab.title.slice(0, 1).toUpperCase()}
                  </span>
                )}
              </span>
              <span className="min-w-0 flex-1 truncate text-[10px] font-medium">
                {tab.title || "New Tab"}
              </span>
            </button>

            <button
              aria-label={`Close ${tab.title}`}
              className="grid h-4 w-4 shrink-0 place-items-center rounded-md text-slate-500 opacity-0 transition-all duration-150 hover:bg-white/[0.08] hover:text-white group-hover:opacity-100"
              onClick={() => closeTab(tab.id)}
              type="button"
            >
              <X size={8} />
            </button>

            {/* Active tab indicator line */}
            {active ? (
              <div className="absolute -bottom-px left-3 right-3 h-[2px] rounded-full bg-gradient-to-r from-[#7c6cff] to-[#9f8fff] shadow-[0_0_8px_rgba(124,108,255,0.4)]" />
            ) : null}
          </div>
        );
      })}

      <button
        className="ml-1 grid h-6 w-6 shrink-0 place-items-center rounded-lg border border-white/[0.06] bg-white/[0.03] text-slate-400 transition-all duration-200 hover:border-white/[0.12] hover:bg-white/[0.07] hover:text-white active:scale-90"
        onClick={() => createTab()}
        type="button"
        aria-label="New tab"
      >
        <Plus size={11} />
      </button>
    </div>
  );
};
