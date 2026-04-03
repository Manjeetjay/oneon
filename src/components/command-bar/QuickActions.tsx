import { Zap, Eye, Moon, FileText, BookOpen, RotateCcw } from "@/components/icons/Icons";

const quickActions = [
  { id: "focus", label: "Focus", command: "focus mode", icon: Zap, color: "from-yellow-500/20 to-yellow-600/10 text-yellow-200 border-yellow-400/15" },
  { id: "reading", label: "Reading", command: "reading mode", icon: BookOpen, color: "from-sky-500/20 to-sky-600/10 text-sky-200 border-sky-400/15" },
  { id: "dark", label: "Dark", command: "dark mode", icon: Moon, color: "from-violet-500/20 to-violet-600/10 text-violet-200 border-violet-400/15" },
  { id: "summarize", label: "Summarize", command: "summarize this page", icon: FileText, color: "from-emerald-500/20 to-emerald-600/10 text-emerald-200 border-emerald-400/15" },
  { id: "simplify", label: "Simplify", command: "simplify this page", icon: Eye, color: "from-teal-500/20 to-teal-600/10 text-teal-200 border-teal-400/15" },
  { id: "reset", label: "Reset", command: "reset page", icon: RotateCcw, color: "from-rose-500/20 to-rose-600/10 text-rose-200 border-rose-400/15" }
];

interface QuickActionsProps {
  disabled?: boolean;
  onSelect: (command: string) => void;
}

export const QuickActions = ({ disabled, onSelect }: QuickActionsProps) => (
  <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
    {quickActions.map((action) => {
      const Icon = action.icon;
      return (
        <button
          className={`flex shrink-0 items-center gap-1.5 rounded-xl border bg-gradient-to-b px-3 py-2 text-[11px] font-medium transition-all duration-200 hover:scale-[1.03] hover:shadow-lg active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:scale-100 ${action.color}`}
          disabled={disabled}
          key={action.id}
          onClick={() => onSelect(action.command)}
          type="button"
        >
          <Icon size={12} />
          {action.label}
        </button>
      );
    })}
  </div>
);
