import type { PageSnapshot } from "@/types";

export const NOISE_CONFIDENCE_THRESHOLD = 0.72;

export const getHighConfidenceNoiseSelectors = (snapshot: PageSnapshot): string[] =>
  snapshot.detectedNoiseElements
    .filter((item) => item.confidence >= NOISE_CONFIDENCE_THRESHOLD)
    .map((item) => item.selector);

export const getFallbackDistractionSelectors = (snapshot: PageSnapshot): string[] => {
  const semanticSelectors = snapshot.semanticElements
    .filter((element) => ["aside", "banner", "navigation", "complementary"].includes(element.role))
    .map((element) => element.selector);

  return Array.from(
    new Set([
      ...semanticSelectors,
      ".sidebar",
      ".ad",
      ".ads",
      ".newsletter-modal",
      ".cookie-banner",
      "[data-testid*='sidebar']"
    ])
  );
};

