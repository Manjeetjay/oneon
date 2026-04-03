import type { RefObject } from "react";
import { getDisplayAddress, getSecurityLabel } from "@/utils/navigation";
import { Globe, Lock, ShieldAlert, Search, Sparkles, Layers } from "@/components/icons/Icons";

interface AddressBarProps {
  inputRef: RefObject<HTMLInputElement>;
  onChange: (value: string) => void;
  onNavigate: () => void;
  overrideCount: number;
  value: string;
}

const securityConfig = {
  neutral: {
    icon: Globe,
    wrapperClass: "text-slate-400",
    iconClass: "text-slate-400"
  },
  secure: {
    icon: Lock,
    wrapperClass: "text-emerald-300",
    iconClass: "text-emerald-400"
  },
  warning: {
    icon: ShieldAlert,
    wrapperClass: "text-amber-300",
    iconClass: "text-amber-400"
  }
} as const;

export const AddressBar = ({
  inputRef,
  onChange,
  onNavigate,
  overrideCount,
  value
}: AddressBarProps) => {
  const securityLabel = getSecurityLabel(value);
  const displayValue = getDisplayAddress(value);
  const security = securityConfig[securityLabel];
  const SecurityIcon = security.icon;

  return (
    <form
      className="group/bar flex flex-1 items-center gap-2 rounded-xl border border-white/[0.07] bg-[#1a1a22]/80 px-2 py-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.03)] transition-all duration-200 focus-within:border-[#7c6cff]/30 focus-within:bg-[#1a1a22] focus-within:shadow-[0_0_0_3px_rgba(124,108,255,0.08),inset_0_1px_0_rgba(255,255,255,0.03)]"
      onSubmit={(event) => {
        event.preventDefault();
        onNavigate();
      }}
    >
      <div className={`grid h-6 w-6 shrink-0 place-items-center rounded-md transition-colors ${security.wrapperClass}`}>
        <SecurityIcon size={12} className={security.iconClass} />
      </div>

      <input
        className="min-w-0 flex-1 bg-transparent text-[12px] text-slate-100 outline-none placeholder:text-slate-500/80"
        onChange={(event) => onChange(event.target.value)}
        placeholder="Search the web or enter an address"
        ref={inputRef}
        value={displayValue}
      />

      <div className="flex items-center gap-1">
        {overrideCount > 0 ? (
          <span className="flex items-center gap-1 rounded-md border border-[#7c6cff]/20 bg-[#7c6cff]/[0.08] px-1.5 py-0.5 text-[9px] font-semibold text-[#a99aff]">
            <Layers size={9} />
            {overrideCount}
          </span>
        ) : null}

        <button
          type="submit"
          className="hidden items-center gap-1 rounded-md border border-white/[0.06] bg-white/[0.03] px-1.5 py-0.5 text-[9px] font-medium text-slate-400 transition hover:bg-white/[0.06] hover:text-white lg:flex"
        >
          <Search size={9} />
          <span>Go</span>
        </button>

        <span className="hidden items-center gap-1 rounded-md border border-[#ff7b4d]/20 bg-[#ff7b4d]/[0.06] px-1.5 py-0.5 text-[9px] font-bold text-[#ff9b73] lg:flex">
          <Sparkles size={9} />
          AI
        </span>
      </div>
    </form>
  );
};
