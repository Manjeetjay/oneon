import type { OverlayAction, PageSnapshot } from "@/types";
import { isSensitiveUrl } from "@/utils/navigation";

export const sanitizeSnapshot = (
  snapshot: Partial<PageSnapshot> | undefined,
  url: string,
  activeOverrides: OverlayAction[] = []
): PageSnapshot => ({
  url: snapshot?.url ?? url,
  title: snapshot?.title ?? "Untitled Page",
  semanticElements: snapshot?.semanticElements ?? [],
  detectedNoiseElements: snapshot?.detectedNoiseElements ?? [],
  activeOverrides: snapshot?.activeOverrides ?? activeOverrides,
  sensitivePage: snapshot?.sensitivePage ?? isSensitiveUrl(url)
});

