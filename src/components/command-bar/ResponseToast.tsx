import { useEffect, useState } from "react";
import clsx from "clsx";
import { useOverlayStore } from "@/store/overlayStore";
import { CheckCircle, XCircle, Info, AlertTriangle, X } from "@/components/icons/Icons";

const toneConfig = {
  error: {
    wrapper: "border-rose-500/20 bg-gradient-to-r from-rose-500/[0.12] to-rose-600/[0.06] text-rose-50",
    icon: XCircle,
    iconClass: "text-rose-400"
  },
  info: {
    wrapper: "border-sky-500/20 bg-gradient-to-r from-sky-500/[0.12] to-sky-600/[0.06] text-sky-50",
    icon: Info,
    iconClass: "text-sky-400"
  },
  success: {
    wrapper: "border-emerald-500/20 bg-gradient-to-r from-emerald-500/[0.12] to-emerald-600/[0.06] text-emerald-50",
    icon: CheckCircle,
    iconClass: "text-emerald-400"
  },
  warning: {
    wrapper: "border-amber-500/20 bg-gradient-to-r from-amber-500/[0.12] to-amber-600/[0.06] text-amber-50",
    icon: AlertTriangle,
    iconClass: "text-amber-400"
  }
} as const;

export const ResponseToast = () => {
  const clearToast = useOverlayStore((state) => state.clearToast);
  const toast = useOverlayStore((state) => state.toast);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    if (!toast || hovered) {
      return;
    }

    const timer = window.setTimeout(() => clearToast(), 4000);
    return () => window.clearTimeout(timer);
  }, [clearToast, hovered, toast]);

  if (!toast) {
    return null;
  }

  const config = toneConfig[toast.tone];
  const Icon = config.icon;

  return (
    <div
      className={clsx(
        "mb-3 w-full max-w-md rounded-2xl border px-4 py-3 shadow-[0_16px_40px_rgba(0,0,0,0.30)] backdrop-blur-xl animate-slide-down",
        config.wrapper
      )}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      role="status"
    >
      <div className="flex items-start gap-3">
        <Icon size={16} className={clsx("mt-0.5 shrink-0", config.iconClass)} />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold">{toast.title}</p>
          <p className="mt-0.5 text-[13px] opacity-80">{toast.description}</p>
        </div>
        <button
          className="grid h-6 w-6 shrink-0 place-items-center rounded-full transition-colors hover:bg-white/[0.10]"
          onClick={() => clearToast()}
          type="button"
          aria-label="Dismiss"
        >
          <X size={12} className="opacity-60" />
        </button>
      </div>
    </div>
  );
};
