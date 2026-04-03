import { useState } from "react";
import { loginRequest, registerRequest } from "@/api/auth";
import { useUserStore } from "@/store/userStore";
import { Globe, User, Shield, Loader, Key } from "@/components/icons/Icons";

export const AuthModal = () => {
  const login = useUserStore((state) => state.login);
  const setGuestMode = useUserStore((state) => state.setGuestMode);
  
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Please fill in all fields.");
      return;
    }
    setError("");
    setLoading(true);
    
    try {
      const resp = isLogin 
        ? await loginRequest({ email, password })
        : await registerRequest({ email, password });
      
      login(resp.email, resp.token);
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || "An error occurred.");
    } finally {
      setLoading(false);
    }
  };

  const inputClass = "w-full appearance-none rounded-xl border border-white/[0.07] bg-white/[0.02] px-4 py-3 pl-10 text-sm text-white outline-none transition-all duration-200 focus:border-[#7c6cff]/30 focus:bg-white/[0.04] focus:shadow-[0_0_0_3px_rgba(124,108,255,0.08)] placeholder:text-slate-500";

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-[#0e0f14]/80 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-sm rounded-[24px] border border-white/[0.08] bg-[#161622]/95 p-8 shadow-[0_32px_120px_rgba(0,0,0,0.50)]">
        
        <div className="mx-auto mb-6 grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-[#7c6cff]/20 to-[#7c6cff]/5 border border-white/[0.05] text-[#a99aff]">
          <Globe size={24} />
        </div>

        <h2 className="text-center text-xl font-semibold text-white">
          {isLogin ? "Welcome back" : "Create an account"}
        </h2>
        <p className="mt-1.5 text-center text-[13px] text-slate-400">
          Sign in to sync your Oneon settings
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-4">
          <div className="relative">
            <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="email"
              placeholder="Email address"
              className={inputClass}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
            />
          </div>
          <div className="relative">
            <Key size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="password"
              placeholder="Password"
              className={inputClass}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
            />
          </div>

          {error ? (
            <p className="text-center text-[12px] text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-lg p-2">
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#7c6cff]/25 bg-gradient-to-b from-[#7c6cff]/80 to-[#5b4cc4]/80 px-4 py-3 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(124,108,255,0.20)] transition-all duration-200 hover:from-[#7c6cff] hover:to-[#5b4cc4] hover:shadow-[0_10px_28px_rgba(124,108,255,0.28)] active:scale-[0.98] disabled:opacity-50"
          >
            {loading ? <Loader size={16} className="text-white" /> : null}
            {isLogin ? "Sign In" : "Sign Up"}
          </button>
        </form>

        <div className="mt-6 text-center text-[13px] text-slate-400">
          {isLogin ? "Don't have an account?" : "Already have an account?"}{" "}
          <button
            type="button"
            onClick={() => setIsLogin(!isLogin)}
            className="font-medium text-[#c0b5ff] hover:text-white transition-colors"
          >
            {isLogin ? "Sign Up" : "Sign In"}
          </button>
        </div>

        <div className="my-6 flex items-center justify-center gap-3 opacity-50">
          <div className="h-px flex-1 bg-gradient-to-r from-transparent to-white/20" />
          <span className="text-[11px] font-medium uppercase tracking-widest text-slate-500">OR</span>
          <div className="h-px flex-1 bg-gradient-to-l from-transparent to-white/20" />
        </div>

        <button
          onClick={() => setGuestMode(true)}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] px-4 py-3 text-sm font-medium text-slate-300 transition-all hover:bg-white/[0.06] hover:text-white"
        >
          <Shield size={16} className="text-slate-400" />
          Continue as Guest
        </button>
      </div>
    </div>
  );
};
