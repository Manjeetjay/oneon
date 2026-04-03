import { Clock } from "@/components/icons/Icons";

interface CommandHistoryProps {
  history: string[];
  onSelect: (command: string) => void;
}

export const CommandHistory = ({ history, onSelect }: CommandHistoryProps) => {
  if (history.length === 0) {
    return (
      <div className="flex items-center gap-1.5 text-xs text-slate-500/80">
        <Clock size={12} />
        <span>Recent prompts will appear here</span>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <Clock size={12} className="text-slate-500" />
      {history.slice(0, 4).map((command) => (
        <button
          className="rounded-lg border border-white/[0.06] bg-white/[0.03] px-2.5 py-1 text-[11px] text-slate-400 transition-all duration-200 hover:border-white/[0.12] hover:bg-white/[0.07] hover:text-white"
          key={command}
          onClick={() => onSelect(command)}
          type="button"
        >
          {command}
        </button>
      ))}
    </div>
  );
};
