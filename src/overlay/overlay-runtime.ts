import { MUTATION_REAPPLY_DEBOUNCE_MS } from "@/overlay/mutation-watcher";

export const buildOverlayRuntimeScript = (): string => `
(() => {
  if (window.__AB_OVERLAY__) {
    return true;
  }

  const STYLE_ID = "__ab-styles__";
  const ROOT_ID = "__ab-overlay-root__";
  const RULE_PREFIX = "__ab-rule-";
  const MARKER_CLASS = "__ab-override__";
  const SAFE_DEBOUNCE = ${MUTATION_REAPPLY_DEBOUNCE_MS};
  const BLOCKED_SELECTOR = "form, input, button, select, textarea, script, [onclick], [href]";

  const state = {
    activeRules: [],
    mutationTimer: null,
    observer: null,
    planHistory: []
  };

  const escapeCss = (value) => {
    if (window.CSS && typeof window.CSS.escape === "function") {
      return window.CSS.escape(value);
    }

    return String(value).replace(/([^a-zA-Z0-9_-])/g, "\\\\$1");
  };

  const ensureStyleTag = () => {
    let styleTag = document.getElementById(STYLE_ID);
    if (!styleTag) {
      styleTag = document.createElement("style");
      styleTag.id = STYLE_ID;
      document.head.appendChild(styleTag);
    }

    return styleTag;
  };

  const ensureOverlayRoot = () => {
    let root = document.getElementById(ROOT_ID);
    if (!root) {
      root = document.createElement("div");
      root.id = ROOT_ID;
      root.style.position = "fixed";
      root.style.inset = "0";
      root.style.pointerEvents = "none";
      root.style.zIndex = "2147483646";
      document.body.appendChild(root);
    }

    return root;
  };

  const isVisible = (element) => {
    const rect = element.getBoundingClientRect();
    const style = window.getComputedStyle(element);
    return rect.width > 0 && rect.height > 0 && style.display !== "none" && style.visibility !== "hidden";
  };

  const isBlockedTarget = (element) => {
    if (!(element instanceof HTMLElement)) {
      return true;
    }

    if (element.matches(BLOCKED_SELECTOR)) {
      return true;
    }

    return Boolean(element.closest(BLOCKED_SELECTOR));
  };

  const buildSelector = (element) => {
    if (!(element instanceof HTMLElement)) {
      return "";
    }

    if (element.id) {
      return "#" + escapeCss(element.id);
    }

    const classes = Array.from(element.classList).filter(Boolean).slice(0, 3);
    if (classes.length > 0) {
      return element.tagName.toLowerCase() + "." + classes.map(escapeCss).join(".");
    }

    if (element.getAttribute("role")) {
      return element.tagName.toLowerCase() + "[role='" + escapeCss(element.getAttribute("role")) + "']";
    }

    return element.tagName.toLowerCase();
  };

  const semanticCandidates = [
    ["main", "main, [role='main']"],
    ["aside", "aside, [role='complementary']"],
    ["navigation", "nav, [role='navigation']"],
    ["banner", "header, [role='banner']"],
    ["contentinfo", "footer, [role='contentinfo']"],
    ["article", "article"],
    ["complementary", "[role='complementary']"]
  ];

  const noisePatterns = [
    { type: "ad", match: /(ad-|ads|advert|sponsor|promo|banner)/i, confidence: 0.9 },
    { type: "popup", match: /(modal|popup|dialog|interstitial|lightbox)/i, confidence: 0.86 },
    { type: "cookie", match: /(cookie|consent|privacy)/i, confidence: 0.89 },
    { type: "chat", match: /(chat|intercom|drift|support)/i, confidence: 0.84 },
    { type: "video", match: /(autoplay|player|video)/i, confidence: 0.77 },
    { type: "sidebar", match: /(sidebar|rail|recommend|related)/i, confidence: 0.8 }
  ];

  const compileCssText = (className, action) => {
    const selector = "." + className;

    if (action.type === "hide" || action.type === "focus-mode") {
      return selector + "{display:none !important; visibility:hidden !important; opacity:0 !important;}";
    }

    if (action.type === "show") {
      return selector + "{display:revert !important; visibility:visible !important; opacity:1 !important;}";
    }

    if (action.type === "restyle") {
      const declarations = Object.entries(action.css || {})
        .map(([property, value]) => property + ":" + value + " !important;")
        .join("");
      return selector + "{" + declarations + "}";
    }

    return "";
  };

  const syncStyles = () => {
    const styleTag = ensureStyleTag();
    styleTag.textContent = state.activeRules.map((rule) => rule.cssText).join("\\n");
  };

  const clearRuleClasses = () => {
    document.querySelectorAll("." + MARKER_CLASS).forEach((node) => {
      if (!(node instanceof HTMLElement)) {
        return;
      }

      node.classList.forEach((className) => {
        if (className.startsWith(RULE_PREFIX)) {
          node.classList.remove(className);
        }
      });
      node.classList.remove(MARKER_CLASS);
    });
  };

  const clearOverlayPanels = () => {
    const root = document.getElementById(ROOT_ID);
    if (root) {
      root.innerHTML = "";
    }
  };

  const applyRuleToDom = (rule) => {
    if (!rule.target) {
      return 0;
    }

    const nodes = Array.from(document.querySelectorAll(rule.target)).filter(
      (node) => !isBlockedTarget(node)
    );

    nodes.forEach((node) => {
      node.classList.add(rule.className, MARKER_CLASS);
    });

    return nodes.length;
  };

  const installObserver = () => {
    if (state.observer || !document.body) {
      return;
    }

    state.observer = new MutationObserver(() => {
      clearTimeout(state.mutationTimer);
      state.mutationTimer = window.setTimeout(() => {
        state.activeRules.forEach((rule) => {
          applyRuleToDom(rule);
        });
      }, SAFE_DEBOUNCE);
    });

    state.observer.observe(document.body, {
      childList: true,
      subtree: true
    });
  };

  const createFloatingPanel = (content) => {
    const root = ensureOverlayRoot();
    clearOverlayPanels();

    const panel = document.createElement("div");
    panel.style.position = "absolute";
    panel.style.top = "24px";
    panel.style.right = "24px";
    panel.style.maxWidth = "min(420px, 32vw)";
    panel.style.padding = "16px 18px";
    panel.style.borderRadius = "18px";
    panel.style.backdropFilter = "blur(22px)";
    panel.style.background = "rgba(15, 23, 42, 0.88)";
    panel.style.border = "1px solid rgba(255,255,255,0.08)";
    panel.style.color = "#f8fafc";
    panel.style.boxShadow = "0 18px 55px rgba(15,23,42,0.35)";
    panel.style.pointerEvents = "auto";
    panel.textContent = content;

    root.appendChild(panel);
  };

  const wipeAll = () => {
    clearRuleClasses();
    clearOverlayPanels();
    const styleTag = document.getElementById(STYLE_ID);
    if (styleTag) {
      styleTag.textContent = "";
    }
    state.activeRules = [];
  };

  const rehydrate = () => {
    clearRuleClasses();
    clearOverlayPanels();
    const history = state.planHistory.slice();
    state.activeRules = [];

    history.forEach((plan) => {
      (plan.actions || []).forEach((action, index) => {
        if (action.type === "inject-overlay" && action.content) {
          createFloatingPanel(action.content);
          return;
        }

        if (action.type === "reset") {
          wipeAll();
          return;
        }

        if (!action.target) {
          return;
        }

        const className = RULE_PREFIX + state.activeRules.length + "-" + index;
        const rule = {
          action,
          className,
          cssText: compileCssText(className, action),
          target: action.target
        };
        state.activeRules.push(rule);
        applyRuleToDom(rule);
      });
    });

    syncStyles();
    installObserver();
  };

  const applyPlan = (plan, options) => {
    const runtimeOptions = options || {};

    if (!plan || plan.safetyCheck === "block") {
      return {
        activeRuleCount: state.activeRules.length,
        appliedActionCount: 0,
        message: plan && plan.message ? plan.message : "Plan blocked."
      };
    }

    if (window.__AB_OVERLAY__.getSnapshot().sensitivePage) {
      return {
        activeRuleCount: state.activeRules.length,
        appliedActionCount: 0,
        message: "Customization is disabled on sensitive pages."
      };
    }

    if (runtimeOptions.recordHistory !== false) {
      state.planHistory.push(plan);
      if (state.planHistory.length > 50) {
        state.planHistory.shift();
      }
    }

    let appliedActionCount = 0;

    (plan.actions || []).forEach((action, index) => {
      if (action.type === "reset") {
        state.planHistory = runtimeOptions.recordHistory === false ? state.planHistory : [];
        wipeAll();
        return;
      }

      if (action.type === "inject-overlay" && action.content) {
        createFloatingPanel(action.content);
        appliedActionCount += 1;
        return;
      }

      if (!action.target) {
        return;
      }

      const className = RULE_PREFIX + state.activeRules.length + "-" + index + "-" + Date.now();
      const rule = {
        action,
        className,
        cssText: compileCssText(className, action),
        target: action.target
      };

      state.activeRules.push(rule);
      appliedActionCount += applyRuleToDom(rule);
    });

    syncStyles();
    installObserver();

    return {
      activeRuleCount: state.activeRules.length,
      appliedActionCount,
      message: plan.message || "Customization applied."
    };
  };

  const collectSemanticElements = () =>
    semanticCandidates
      .map(([role, selector]) => {
        const node = document.querySelector(selector);
        if (!node || !isVisible(node)) {
          return null;
        }

        return {
          role,
          selector: buildSelector(node),
          visible: true
        };
      })
      .filter(Boolean);

  const detectNoiseElements = () => {
    const elements = Array.from(document.querySelectorAll("body *")).slice(0, 500);
    const found = [];
    const seen = new Set();

    elements.forEach((node) => {
      if (!(node instanceof HTMLElement) || !isVisible(node) || isBlockedTarget(node)) {
        return;
      }

      const signature = [node.id, node.className, node.getAttribute("role"), node.tagName]
        .filter(Boolean)
        .join(" ");

      if (!signature) {
        return;
      }

      noisePatterns.forEach((pattern) => {
        if (!pattern.match.test(signature)) {
          return;
        }

        const selector = buildSelector(node);
        if (!selector || seen.has(selector)) {
          return;
        }

        seen.add(selector);
        found.push({
          type: pattern.type,
          selector,
          confidence: pattern.confidence
        });
      });

      const style = window.getComputedStyle(node);
      if (
        (style.position === "fixed" || style.position === "sticky") &&
        node.getBoundingClientRect().height > 160
      ) {
        const selector = buildSelector(node);
        if (selector && !seen.has(selector)) {
          seen.add(selector);
          found.push({
            type: "popup",
            selector,
            confidence: 0.74
          });
        }
      }
    });

    return found.slice(0, 12);
  };

  const getSnapshot = () => ({
    url: window.location.href,
    title: document.title,
    semanticElements: collectSemanticElements(),
    detectedNoiseElements: detectNoiseElements(),
    activeOverrides: state.activeRules.map((rule) => rule.action),
    sensitivePage: /\\/(checkout|payment|pay|login|signin|auth)/i.test(window.location.pathname) || /bank/i.test(window.location.hostname)
  });

  const resetAll = () => {
    state.planHistory = [];
    wipeAll();
    return {
      activeRuleCount: 0,
      appliedActionCount: 0,
      message: "Overrides removed."
    };
  };

  const undo = () => {
    if (state.planHistory.length === 0) {
      return {
        activeRuleCount: state.activeRules.length,
        appliedActionCount: 0,
        message: "Nothing to undo."
      };
    }

    state.planHistory.pop();
    rehydrate();
    return {
      activeRuleCount: state.activeRules.length,
      appliedActionCount: 0,
      message: "Last customization undone."
    };
  };

  window.__AB_OVERLAY__ = {
    applyPlan,
    getSnapshot,
    resetAll,
    undo
  };

  return true;
})();
`;

