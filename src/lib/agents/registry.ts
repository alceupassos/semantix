import type { AgentSlug } from "./types";

export const AGENT_VISUALS: Record<
  AgentSlug,
  { color: string; avatarSrc: string; angleDeg: number | null }
> = {
  // C.A.I.O. sits fixed at the center of the constellation graph — no orbit angle.
  // Avatar file is named orbyx.png (inherited from the prior project — C.A.I.O.
  // is the same orchestrator character, rebranded).
  caio: { color: "#C4B5FD", avatarSrc: "/agents/orbyx.png", angleDeg: null },
  merko: { color: "#7C3AED", avatarSrc: "/agents/merko.png", angleDeg: 0 },
  novae: { color: "#34D399", avatarSrc: "/agents/novae.png", angleDeg: 90 },
  asten: { color: "#F59E0B", avatarSrc: "/agents/asten.png", angleDeg: 180 },
  tycen: { color: "#22D3EE", avatarSrc: "/agents/tycen.png", angleDeg: 270 },
};
