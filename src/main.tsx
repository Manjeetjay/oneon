import React, { type ErrorInfo, type ReactNode } from "react";
import ReactDOM from "react-dom/client";
import App from "@/App";
import "@/index.css";

class StartupErrorBoundary extends React.Component<
  { children: ReactNode },
  { error: Error | null }
> {
  state = { error: null as Error | null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Renderer startup failed", error, errorInfo);
  }

  render() {
    if (this.state.error) {
      return (
        <div className="flex h-screen items-center justify-center bg-[#111116] px-6 text-slate-100">
          <div className="w-full max-w-lg rounded-3xl border border-rose-500/20 bg-[#191922]/95 p-6 shadow-[0_30px_80px_rgba(0,0,0,0.45)]">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-rose-300/80">
              Startup Error
            </p>
            <h1 className="mt-3 text-2xl font-semibold text-white">Oneon could not finish rendering.</h1>
            <p className="mt-3 text-sm text-slate-300">
              The renderer hit an error during startup. Open DevTools to inspect the console, then reload after fixing the underlying issue.
            </p>
            <pre className="mt-4 overflow-auto rounded-2xl border border-white/[0.06] bg-black/30 p-4 text-xs text-rose-200">
              {this.state.error.message}
            </pre>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <StartupErrorBoundary>
      <App />
    </StartupErrorBoundary>
  </React.StrictMode>
);
