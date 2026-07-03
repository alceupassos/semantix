"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { AgentChatPanel } from "@/components/agents/agent-chat-panel";
import type { PublicAgentProfile } from "@/components/agents/public-profile";
import type { AgentSlug } from "@/lib/agents/types";
import { AGENT_SLUGS } from "@/lib/agents/types";
import { AGENT_VISUALS } from "@/lib/agents/registry";

/**
 * Prominent strip mounted in the dashboard layout, above the page content —
 * always-visible entry point into the 5 Strategy Partners agents, distinct
 * from the OracleBar (which is the single unified "ask anything" bar).
 */
export function AgentLauncher({ agentsBySlug }: { agentsBySlug: Record<AgentSlug, PublicAgentProfile> }) {
  const [selected, setSelected] = useState<AgentSlug | null>(null);

  return (
    <div
      className="mx-[30px] mt-3 flex items-center gap-4 rounded-xl border border-[#3B2A66] px-5 py-3.5"
      style={{ background: "linear-gradient(90deg, #171226, #12141F)" }}
    >
      <div className="flex flex-none flex-col gap-0.5 pr-2">
        <div className="font-mono text-[10px] font-medium tracking-[0.14em] text-[#C4B5FD]">
          STRATEGY PARTNERS
        </div>
        <div className="font-mono text-[10px] font-medium tracking-[0.14em] text-[#6B7089]">
          ADVISORS DE IA
        </div>
      </div>

      <div className="h-9 w-px flex-none bg-[#262A3D]" />

      <div className="flex flex-1 items-center justify-around gap-2">
        {AGENT_SLUGS.map((slug) => {
          const agent = agentsBySlug[slug];
          const color = AGENT_VISUALS[slug].color;
          return (
            <button
              key={slug}
              onClick={() => setSelected(slug)}
              className="group flex flex-col items-center gap-1.5 rounded-lg px-2.5 py-1.5 transition-transform duration-150 hover:scale-105"
            >
              <div
                className="h-11 w-11 overflow-hidden rounded-full border-2 transition-shadow duration-150 group-hover:shadow-[0_0_16px_var(--agent-glow)] sm:h-12 sm:w-12"
                style={{ borderColor: color, ["--agent-glow" as string]: color }}
              >
                <Image
                  src={agent.avatarSrc}
                  alt={agent.name}
                  width={48}
                  height={48}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="flex flex-col items-center">
                <span className="font-sans text-[11.5px] font-bold text-white">{agent.name}</span>
                <span className="font-sans text-[9.5px] text-[#9CA3B8]">{agent.title}</span>
              </div>
            </button>
          );
        })}
      </div>

      <div className="h-9 w-px flex-none bg-[#262A3D]" />

      <Link
        href="/agentes/roster"
        className="flex-none font-sans text-[11.5px] font-semibold text-[#7C3AED] hover:text-[#9F7AEA] hover:underline"
      >
        Conheça os agentes →
      </Link>

      {selected && (
        <AgentChatPanel
          open={!!selected}
          onOpenChange={(open) => !open && setSelected(null)}
          initialAgentSlug={selected}
          agentsBySlug={agentsBySlug}
        />
      )}
    </div>
  );
}
