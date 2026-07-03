"use client";

import { useState } from "react";
import Image from "next/image";
import { AgentChatPanel } from "@/components/agents/agent-chat-panel";
import type { PublicAgentProfile } from "@/components/agents/public-profile";
import type { AgentSlug } from "@/lib/agents/types";
import { AGENT_SLUGS } from "@/lib/agents/types";
import { AGENT_VISUALS } from "@/lib/agents/registry";

function truncate(text: string, max: number): string {
  if (text.length <= max) return text;
  return `${text.slice(0, max).trimEnd()}…`;
}

/**
 * Wide card on Visão Geral introducing the 5 Strategy Partners agents with
 * a couple of clickable example questions each — a softer, more explanatory
 * complement to the always-visible AgentLauncher strip in the layout header.
 */
export function AgentsShowcase({ agentsBySlug }: { agentsBySlug: Record<AgentSlug, PublicAgentProfile> }) {
  const [chat, setChat] = useState<{ slug: AgentSlug; question: string } | null>(null);

  return (
    <div className="rounded-xl border border-border bg-[#12141F] p-4">
      <div className="flex items-baseline justify-between gap-2">
        <div className="font-sans text-[13px] font-semibold text-white">
          Strategy Partners — seus advisors de IA
        </div>
        <div className="font-mono text-[10px] text-muted-foreground">5 AGENTES ESPECIALISTAS</div>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {AGENT_SLUGS.map((slug) => {
          const agent = agentsBySlug[slug];
          const color = AGENT_VISUALS[slug].color;
          const chips = agent.usageExamples.slice(0, 2);
          return (
            <div key={slug} className="flex flex-col gap-2.5 rounded-lg border border-[#262A3D] p-3">
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 flex-none overflow-hidden rounded-full border-2" style={{ borderColor: color }}>
                  <Image src={agent.avatarSrc} alt={agent.name} width={36} height={36} className="h-full w-full object-cover" />
                </div>
                <div className="flex min-w-0 flex-col">
                  <span className="truncate font-sans text-[12px] font-bold text-white">{agent.name}</span>
                  <span className="truncate font-sans text-[10px] text-[#9CA3B8]">{agent.title}</span>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                {chips.map((ex) => (
                  <button
                    key={ex.question}
                    onClick={() => setChat({ slug, question: ex.question })}
                    className="rounded-md border border-[#262A3D] px-2 py-1.5 text-left font-sans text-[10.5px] leading-snug text-[#C9CBDA] transition-colors hover:border-[color:var(--chip-color)] hover:text-white"
                    style={{ ["--chip-color" as string]: color }}
                  >
                    {truncate(ex.question, 70)}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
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
    </div>
  );
}
