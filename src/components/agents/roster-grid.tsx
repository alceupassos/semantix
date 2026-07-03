"use client";

import { useState } from "react";
import { RosterCard } from "./roster-card";
import { AgentChatPanel } from "./agent-chat-panel";
import type { PublicAgentProfile } from "./public-profile";
import type { AgentSlug } from "@/lib/agents/types";

/**
 * Client wrapper for the roster page (a server component) — owns which
 * agent's chat panel is open and the pre-filled question, since RosterCard's
 * "Perguntar isso →" buttons need interactive state.
 */
export function RosterGrid({ agents }: { agents: PublicAgentProfile[] }) {
  const [chat, setChat] = useState<{ slug: AgentSlug; question: string } | null>(null);
  const agentsBySlug = Object.fromEntries(agents.map((a) => [a.slug, a])) as Record<
    AgentSlug,
    PublicAgentProfile
  >;

  return (
    <>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {agents.map((a) => (
          <RosterCard
            key={a.slug}
            profile={a}
            onAsk={(question) => setChat({ slug: a.slug, question })}
          />
        ))}
      </div>

      {chat && (
        <AgentChatPanel
          open={!!chat}
          onOpenChange={(open) => !open && setChat(null)}
          initialAgentSlug={chat.slug}
          agentsBySlug={agentsBySlug}
          initialQuestion={chat.question}
        />
      )}
    </>
  );
}
