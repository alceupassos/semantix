import type { AgentSlug } from "@/lib/agents/types";

const ROUTE_TAG_RE = /\[\[ROUTE:(MERKO|NOVAE|ASTEN|TYCEN|HUMAN)\]\]\s*$/i;

export interface HandoffResult {
  cleanText: string;
  suggestedHandoff: AgentSlug | "human" | null;
}

/**
 * Extracts the trailing [[ROUTE:X]] tag the system prompt instructs agents
 * to emit when a question belongs to another specialist. Run this ONLY on
 * the fully-accumulated response text (after the stream completes) — never
 * mid-stream, since a partial "[[ROU" fragment would otherwise flash on
 * screen before we know whether it's really the tag.
 */
export function extractHandoff(rawText: string): HandoffResult {
  const match = rawText.match(ROUTE_TAG_RE);
  if (!match) return { cleanText: rawText, suggestedHandoff: null };
  const slug = match[1].toLowerCase();
  return {
    cleanText: rawText.replace(ROUTE_TAG_RE, "").trimEnd(),
    suggestedHandoff: slug === "human" ? "human" : (slug as AgentSlug),
  };
}
