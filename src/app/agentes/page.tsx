import { getAllAgentProfiles } from "@/lib/agents/parse-persona";
import { AGENT_SLUGS } from "@/lib/agents/types";
import { toPublicProfile } from "@/components/agents/public-profile";
import { AgentesPageClient } from "@/components/agents/agentes-page-client";

export default function AgentesPage() {
  const profiles = getAllAgentProfiles();
  const agents = AGENT_SLUGS.map((slug) => toPublicProfile(profiles[slug]));
  return <AgentesPageClient agents={agents} />;
}
