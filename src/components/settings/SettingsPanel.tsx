import { useUserStore } from "@/store/userStore";
import { X, Settings, Moon, Sun, Monitor, Type, Cloud, User } from "@/components/icons/Icons";

interface SettingsPanelProps {
  onClose: () => void;
}

const fieldClass =
  "mt-2 w-full appearance-none rounded-xl border border-white/[0.07] bg-black/30 px-4 py-2.5 text-sm text-white outline-none transition-all duration-200 focus:border-[#7c6cff]/30 focus:bg-black/40 focus:shadow-[0_0_0_3px_rgba(124,108,255,0.08)]";

const modeIcons = {
  normal: Monitor,
  focus: Sun,
  reading: Moon,
};

export const SettingsPanel = ({ onClose }: SettingsPanelProps) => {
  const guestMode = useUserStore((state) => state.guestMode);
  const setGuestMode = useUserStore((state) => state.setGuestMode);
  const settings = useUserStore((state) => state.settings);
  const updateSettings = useUserStore((state) => state.updateSettings);

  return (
    <aside className="absolute right-4 top-[88px] z-40 w-[360px] animate-scale-in rounded-[24px] border border-white/[0.08] bg-[#1a1a22]/97 p-5 shadow-[0_30px_80px_rgba(0,0,0,0.50)] backdrop-blur-2xl">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br from-[#7c6cff]/20 to-[#7c6cff]/5 text-[#a99aff]">
            <Settings size={18} />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-white">Settings</h2>
            <p className="text-[11px] text-slate-500">
              Customize your browsing experience
            </p>
          </div>
        </div>
        <button
          className="grid h-8 w-8 place-items-center rounded-xl border border-white/[0.06] bg-white/[0.03] text-slate-400 transition-all duration-200 hover:border-white/[0.14] hover:bg-white/[0.07] hover:text-white active:scale-90"
          onClick={onClose}
          type="button"
          aria-label="Close settings"
        >
          <X size={14} />
        </button>
      </div>

      <div className="mt-5 space-y-3">
        {/* Mode selector */}
        <label className="block">
          <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
            <Monitor size={11} />
            Mode
          </div>
          <select
            className={fieldClass}
            onChange={(event) =>
              updateSettings({
                defaultMode: event.target.value as "normal" | "focus" | "reading"
              })
            }
            value={settings.defaultMode}
          >
            <option value="normal">Normal</option>
            <option value="focus">Focus</option>
            <option value="reading">Reading</option>
          </select>
        </label>

        {/* Color scheme */}
        <label className="block">
          <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
            <Moon size={11} />
            Color scheme
          </div>
          <select
            className={fieldClass}
            onChange={(event) =>
              updateSettings({
                colorScheme: event.target.value as "system" | "light" | "dark"
              })
            }
            value={settings.colorScheme}
          >
            <option value="system">System</option>
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </select>
        </label>

        {/* Font size slider */}
        <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] px-4 py-3.5">
          <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
            <Type size={11} />
            Base font size
          </div>
          <div className="mt-2 flex items-center justify-between text-sm">
            <span className="font-semibold text-white">{settings.fontSize}px</span>
            <span className="text-[10px] text-slate-500 uppercase tracking-wider">Reader comfort</span>
          </div>
          <input
            className="mt-2.5 w-full accent-[#7c6cff]"
            max={24}
            min={14}
            onChange={(event) => updateSettings({ fontSize: Number(event.target.value) })}
            type="range"
            value={settings.fontSize}
          />
          <div className="mt-1 flex justify-between text-[9px] text-slate-600">
            <span>14px</span>
            <span>24px</span>
          </div>
        </div>

        {/* Toggle: Guest mode */}
        <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-white/[0.06] bg-white/[0.02] px-4 py-3 transition-colors hover:bg-white/[0.03]">
          <div className="flex items-center gap-2.5">
            <User size={14} className="text-slate-400" />
            <div>
              <p className="text-sm font-medium text-white">Guest mode</p>
              <p className="text-[11px] text-slate-500">Keep preferences local.</p>
            </div>
          </div>
          <div className="relative">
            <input
              checked={guestMode}
              className="peer sr-only"
              onChange={(event) => setGuestMode(event.target.checked)}
              type="checkbox"
            />
            <div className="h-5 w-9 rounded-full bg-white/[0.08] transition-colors peer-checked:bg-[#7c6cff]/40" />
            <div className="absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-slate-400 shadow-sm transition-all peer-checked:left-[18px] peer-checked:bg-white" />
          </div>
        </label>

        {/* Toggle: Sync */}
        <label className="flex cursor-pointer items-center justify-between rounded-xl border border-white/[0.04] bg-white/[0.02] p-3 transition-colors hover:bg-white/[0.04]">
          <div className="flex flex-col gap-0.5">
            <span className="text-sm font-medium text-white">iCloud Sync</span>
            <span className="text-[11px] text-slate-500">Sync history & settings</span>
          </div>
          <div className="relative">
            <input
              checked={settings.syncEnabled}
              className="peer sr-only"
              onChange={(event) => updateSettings({ syncEnabled: event.target.checked })}
              type="checkbox"
            />
            <div className="h-5 w-9 rounded-full bg-white/[0.08] transition-colors peer-checked:bg-[#7c6cff]/40" />
            <div className="absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-slate-400 shadow-sm transition-all peer-checked:left-[18px] peer-checked:bg-white" />
          </div>
        </label>
        
        {/* Security Settings */}
        <div className="mt-4 border-t border-white/[0.04] pt-4" />
        <h3 className="mb-3 text-[11px] font-bold uppercase tracking-widest text-[#a99aff]">Security & Privacy</h3>
        
        <label className="flex cursor-pointer items-center justify-between rounded-xl border border-amber-500/20 bg-amber-500/10 p-3 transition-colors hover:bg-amber-500/20">
          <div className="flex flex-col gap-0.5">
            <span className="text-sm font-medium text-amber-500">Onion Mode</span>
            <span className="text-[11px] text-amber-500/70">Continuously bounce IP</span>
          </div>
          <div className="relative">
            <input
              checked={settings.onionMode}
              className="peer sr-only"
              onChange={(event) => updateSettings({ onionMode: event.target.checked })}
              type="checkbox"
            />
            <div className="h-5 w-9 rounded-full bg-white/[0.08] transition-colors peer-checked:bg-amber-500/40" />
            <div className="absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-amber-500/80 shadow-sm transition-all peer-checked:left-[18px] peer-checked:bg-amber-400" />
          </div>
        </label>
        
        {/* Account Action */}
        <div className="pt-2">
          <button
            onClick={() => {
              useUserStore.getState().logout();
              onClose();
            }}
            className="w-full rounded-xl border border-rose-500/20 bg-rose-500/10 px-4 py-2.5 text-sm font-medium text-rose-400 transition-all hover:bg-rose-500/20 active:scale-[0.98]"
          >
            {useUserStore.getState().isAuthenticated ? "Sign Out" : "Exit Guest Mode / Sign In"}
          </button>
        </div>
      </div>
    </aside>
  );
};
