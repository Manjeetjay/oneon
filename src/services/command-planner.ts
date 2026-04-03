import type { OverlayAction, OverlayPlan, PageSnapshot } from "@/types";
import {
  getFallbackDistractionSelectors,
  getHighConfidenceNoiseSelectors
} from "@/overlay/element-detector";

const unique = (values: string[]): string[] => Array.from(new Set(values.filter(Boolean)));

const makeHideActions = (selectors: string[]): OverlayAction[] =>
  unique(selectors).map((selector) => ({
    type: "hide",
    target: selector
  }));

const findSemanticSelectors = (snapshot: PageSnapshot, roles: string[]): string[] =>
  snapshot.semanticElements
    .filter((element) => roles.includes(element.role))
    .map((element) => element.selector);

const buildFocusActions = (snapshot: PageSnapshot): OverlayAction[] => {
  const selectors = getHighConfidenceNoiseSelectors(snapshot);
  if (selectors.length > 0) {
    return makeHideActions(selectors);
  }

  return makeHideActions(getFallbackDistractionSelectors(snapshot));
};

export const buildLocalCommandPlan = (
  command: string,
  snapshot: PageSnapshot,
  baseFontSize: number
): OverlayPlan => {
  const normalized = command.trim().toLowerCase();
  const actions: OverlayAction[] = [];

  if (!normalized) {
    return {
      summary: "No command entered",
      actions: [],
      safetyCheck: "warn",
      message: "Type a customization command to change the page."
    };
  }

  if (snapshot.sensitivePage) {
    return {
      summary: "Sensitive page detected",
      actions: [],
      safetyCheck: "block",
      message: "Customization is disabled on sensitive pages like checkout, banking, and login flows."
    };
  }

  if (/(reset|undo all|clear page)/.test(normalized)) {
    return {
      summary: "Resetting page customizations",
      actions: [{ type: "reset" }],
      safetyCheck: "none",
      message: "All overrides cleared for this tab."
    };
  }

  if (/(focus mode|focus|remove distractions|declutter)/.test(normalized)) {
    actions.push(...buildFocusActions(snapshot));
  }

  if (/(reading mode|reading|reader)/.test(normalized)) {
    actions.push(...buildFocusActions(snapshot));
    actions.push({
      type: "restyle",
      target: "main, article, [role='main']",
      css: {
        "max-width": "72ch",
        margin: "0 auto",
        padding: "2rem 2rem 5rem",
        "font-size": `${Math.max(baseFontSize + 2, 18)}px`,
        "line-height": "1.75"
      }
    });
  }

  if (/(dark mode|dark theme|make.*dark)/.test(normalized)) {
    actions.push(
      {
        type: "restyle",
        target: "html, body",
        css: {
          background: "#101418",
          color: "#f7efe2"
        }
      },
      {
        type: "restyle",
        target: "main, article, section, div",
        css: {
          background: "transparent",
          color: "inherit"
        }
      },
      {
        type: "restyle",
        target: "img, video",
        css: {
          filter: "brightness(0.92) saturate(0.92)"
        }
      }
    );
  }

  if (/(hide.*sidebar|sidebar.*hide)/.test(normalized)) {
    actions.push(
      ...makeHideActions([
        ...findSemanticSelectors(snapshot, ["aside", "complementary"]),
        ".sidebar",
        "[data-testid*='sidebar']"
      ])
    );
  }

  if (/(bigger text|larger text|increase font|font bigger|make text bigger)/.test(normalized)) {
    actions.push({
      type: "restyle",
      target: "main, article, p, li, blockquote",
      css: {
        "font-size": `${baseFontSize + 4}px`,
        "line-height": "1.75"
      }
    });
  }

  if (/(summarize|summary)/.test(normalized)) {
    actions.push({
      type: "inject-overlay",
      content:
        "Phase 1 placeholder: page summarization hooks are wired, and the UI is ready for the Spring Boot + Claude pipeline."
    });
  }

  if (/(simplify|plain language|explain simply)/.test(normalized)) {
    actions.push({
      type: "inject-overlay",
      content:
        "Phase 1 placeholder: text simplification will route through the backend AI proxy once Phase 2 is connected."
    });
  }

  if (actions.length === 0) {
    return {
      summary: "Command needs AI planning",
      actions: [],
      safetyCheck: "warn",
      message:
        "That request is outside the local MVP command set. Phase 2 can route it through the AI proxy endpoint."
    };
  }

  return {
    summary: `Applying ${actions.length} reversible override${actions.length === 1 ? "" : "s"}`,
    actions,
    safetyCheck: "none",
    message: "Customization applied."
  };
};
