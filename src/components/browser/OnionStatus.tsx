import { useEffect, useState } from "react";
import { useUserStore } from "@/store/userStore";
import { ShieldAlert, RefreshCw } from "@/components/icons/Icons";

export const OnionStatus = () => {
  const onionMode = useUserStore((state) => state.settings.onionMode);
  const [currentNode, setCurrentNode] = useState<string | null>(null);
  const [jumping, setJumping] = useState(false);

  useEffect(() => {
    if (!onionMode) {
      setCurrentNode(null);
      return;
    }

    if (window.adaptiveBrowser?.onProxyJump) {
      window.adaptiveBrowser.onProxyJump((node) => {
        setJumping(true);
        setCurrentNode(node);
        
        // Remove the jumping animation after a short delay
        setTimeout(() => setJumping(false), 1500);
      });
    }
  }, [onionMode]);

  if (!onionMode) return null;

  return (
    <div className="flex items-center gap-1.5 rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-[10px] font-semibold text-amber-500 shadow-[0_0_15px_rgba(245,158,11,0.15)] transition-all">
      {jumping ? (
        <RefreshCw size={11} className="animate-spin text-amber-400" />
      ) : (
        <ShieldAlert size={11} className="text-amber-400" />
      )}
      <span className="max-w-[140px] truncate">
        {currentNode ? `Routed via ${currentNode}` : "Onion Routing..."}
      </span>
    </div>
  );
};
