import type { AgentProfile } from "@/lib/agents/types";

/** Client-safe projection of AgentProfile — drops `raw` (the full system
 * prompt source) which the browser has no reason to receive. */
export type PublicAgentProfile = Omit<AgentProfile, "raw">;

export function toPublicProfile(profile: AgentProfile): PublicAgentProfile {
  const { raw: _raw, ...rest } = profile;
  return rest;
}
