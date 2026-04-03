/// <reference types="vite/client" />

import type React from "react";

declare global {
  interface RuntimeInfo {
    platform: string;
    versions: {
      chrome: string;
      electron: string;
      node: string;
    };
  }

  interface Window {
    adaptiveBrowser: {
      getRuntimeInfo: () => Promise<RuntimeInfo>;
      toggleOnionMode: (enabled: boolean) => Promise<void>;
      onProxyJump: (callback: (proxyNode: string) => void) => void;
    };
  }

  namespace JSX {
    interface IntrinsicElements {
      webview: React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement>,
        HTMLElement
      > & {
        allowpopups?: string | boolean;
        partition?: string;
        src?: string;
        useragent?: string;
        webpreferences?: string;
      };
    }
  }
}

export {};

