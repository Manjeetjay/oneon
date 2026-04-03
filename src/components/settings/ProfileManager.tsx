import { User, Settings, LogIn } from "@/components/icons/Icons";
import { useUserStore } from "@/store/userStore";

interface ProfileManagerProps {
  onOpenSettings: () => void;
}

export const ProfileManager = ({ onOpenSettings }: ProfileManagerProps) => {
  const guestMode = useUserStore((state) => state.guestMode);
  const isAuthenticated = useUserStore((state) => state.isAuthenticated);
  const email = useUserStore((state) => state.email);
  const logout = useUserStore((state) => state.logout);

  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center gap-1.5 rounded-xl border border-white/[0.06] bg-white/[0.03] px-3 py-1.5 text-[11px] font-medium text-slate-400">
        <User size={12} />
        <span className="max-w-[120px] truncate">
          {isAuthenticated ? email : "Guest"}
        </span>
      </div>
      
      {!isAuthenticated ? (
        <button
          className="flex h-8 items-center gap-1.5 rounded-xl border border-[#7c6cff]/20 bg-[#7c6cff]/10 px-3 text-[11px] font-medium text-[#c0b5ff] transition-all hover:bg-[#7c6cff]/20 active:scale-95"
          onClick={logout} // Since logout resets state to guestMode=false, it will trigger the AuthModal to show up
          type="button"
        >
          <LogIn size={12} />
          Sign In
        </button>
      ) : null}

      <button
        className="grid h-8 w-8 place-items-center rounded-xl border border-white/[0.06] bg-white/[0.03] text-slate-400 transition-all duration-200 hover:border-white/[0.14] hover:bg-white/[0.07] hover:text-white active:scale-90"
        onClick={onOpenSettings}
        type="button"
        aria-label="Open settings"
      >
        <Settings size={14} />
      </button>
    </div>
  );
};
