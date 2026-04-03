import type { BrowserTab } from "@/types";
import { ChevronLeft, ChevronRight, Home, RefreshCw, StopCircle, ShieldAlert, Loader } from "@/components/icons/Icons";

interface NavControlsProps {
  activeTab?: BrowserTab;
  onBack: () => void;
  onForward: () => void;
  onHome: () => void;
  onRefresh: () => void;
  onStop: () => void;
  sensitive: boolean;
}

const buttonClass =
  "group relative grid h-7 w-7 place-items-center rounded-lg border border-white/[0.06] bg-white/[0.03] text-slate-300 transition-all duration-200 hover:border-white/[0.12] hover:bg-white/[0.07] hover:text-white hover:shadow-[0_4px_16px_rgba(0,0,0,0.12)] active:scale-95 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-white/[0.03] disabled:hover:border-white/[0.06] disabled:hover:text-slate-300 disabled:active:scale-100";

export const NavControls = ({
  activeTab,
  onBack,
  onForward,
  onHome,
  onRefresh,
  onStop,
  sensitive
}: NavControlsProps) => (
  <div className="flex items-center gap-1">
    <button
      aria-label="Go back"
      className={buttonClass}
      disabled={!activeTab?.canGoBack}
      onClick={onBack}
      type="button"
    >
      <ChevronLeft size={13} />
    </button>
    <button
      aria-label="Go forward"
      className={buttonClass}
      disabled={!activeTab?.canGoForward}
      onClick={onForward}
      type="button"
    >
      <ChevronRight size={13} />
    </button>
    <button aria-label="Home" className={buttonClass} onClick={onHome} type="button">
      <Home size={12} />
    </button>
    <button aria-label="Refresh" className={buttonClass} onClick={onRefresh} type="button">
      {activeTab?.loading ? <Loader size={12} /> : <RefreshCw size={12} />}
    </button>
    <button
      aria-label="Stop"
      className={`${buttonClass} hover:border-rose-500/20 hover:bg-rose-500/[0.06] hover:text-rose-300`}
      onClick={onStop}
      type="button"
    >
      <StopCircle size={12} />
    </button>
    {sensitive ? (
      <div className="ml-1 flex items-center gap-1.5 rounded-lg border border-amber-400/15 bg-amber-500/[0.06] px-2 py-1 text-[9px] font-semibold uppercase tracking-[0.18em] text-amber-200/80">
        <ShieldAlert size={10} className="text-amber-300" />
        <span>Protected</span>
      </div>
    ) : null}
  </div>
);
