export const DEFAULT_HOME_URL = "oneon://new-tab";

const SENSITIVE_PATTERNS = [
  /\/checkout/i,
  /\/payment/i,
  /\/pay/i,
  /\/login/i,
  /\/signin/i,
  /\/auth/i,
  /bank/i
];

export const isSensitiveUrl = (url: string): boolean =>
  SENSITIVE_PATTERNS.some((pattern) => pattern.test(url));

export const isInternalPageUrl = (url: string): boolean => url.startsWith("oneon://");

export const isNewTabUrl = (url: string): boolean => url === DEFAULT_HOME_URL;

export const normalizeUrl = (rawInput: string): string => {
  const input = rawInput.trim();

  if (!input) {
    return DEFAULT_HOME_URL;
  }

  if (input === "oneon://new-tab" || input.toLowerCase() === "new tab") {
    return DEFAULT_HOME_URL;
  }

  if (/^[a-zA-Z]+:\/\//.test(input)) {
    return input;
  }

  const looksLikeHost = /^([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}(\/.*)?$/.test(input);
  if (looksLikeHost) {
    return `https://${input}`;
  }

  return `https://duckduckgo.com/?q=${encodeURIComponent(input)}`;
};

export const getSecurityLabel = (url: string): "secure" | "warning" | "neutral" => {
  if (isInternalPageUrl(url)) {
    return "neutral";
  }

  if (url.startsWith("https://")) {
    return "secure";
  }

  if (url.startsWith("http://")) {
    return "warning";
  }

  return "neutral";
};

export const getHostname = (url: string): string => {
  if (isNewTabUrl(url)) {
    return "New Tab";
  }

  if (isInternalPageUrl(url)) {
    return "Oneon";
  }

  try {
    return new URL(url).hostname;
  } catch {
    return "";
  }
};

export const getDisplayAddress = (url: string): string => (isNewTabUrl(url) ? "" : url);

