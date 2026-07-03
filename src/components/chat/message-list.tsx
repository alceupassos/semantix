"use client";

import { useEffect, useRef } from "react";
import type { ChatMessageView } from "./use-agent-chat";
import type { PublicAgentProfile } from "@/components/agents/public-profile";
import { AGENT_VISUALS } from "@/lib/agents/registry";
import Image from "next/image";
import { HandoffBanner } from "./handoff-banner";
import { MarkdownMessage } from "./markdown-message";
import type { AgentSlug } from "@/lib/agents/types";

interface MessageListProps {
  messages: ChatMessageView[];
  agentsBySlug: Record<AgentSlug, PublicAgentProfile>;
  onAcceptHandoff: (slug: AgentSlug) => void;
}

export function MessageList({ messages, agentsBySlug, onAcceptHandoff }: MessageListProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  // Keep the newest message in view — fires on every content update during
  // streaming too, since each token creates a new messages array.
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: "end" });
  }, [messages]);

  return (
    <div className="min-h-0 flex-1 overflow-y-auto px-4">
      <div className="flex flex-col gap-4 py-4">
        {messages.map((m) => {
          if (m.role === "user") {
            return (
              <div key={m.id} className="ml-auto flex max-w-[85%] flex-col items-end gap-1.5">
                {m.attachmentNames && m.attachmentNames.length > 0 && (
                  <div className="flex flex-wrap justify-end gap-1.5">
                    {m.attachmentNames.map((name) => (
                      <span
                        key={name}
                        className="rounded-full border border-[#262A3D] bg-[#12141F] px-2 py-0.5 font-mono text-[10px] text-[#9CA3B8]"
                      >
                        📎 {name}
                      </span>
                    ))}
                  </div>
                )}
                <div className="rounded-lg bg-[#1C1F2E] px-3 py-2 text-sm text-[#E8E8F0]">
                  {m.content}
                </div>
              </div>
            );
          }
          const agent = m.agentSlug ? agentsBySlug[m.agentSlug] : undefined;
          const color = m.agentSlug ? AGENT_VISUALS[m.agentSlug].color : "#7C3AED";
          return (
            <div key={m.id} className="flex max-w-[90%] flex-col gap-1.5">
              <div className="flex items-center gap-2">
                {agent && (
                  <div
                    className="h-6 w-6 overflow-hidden rounded-full border"
                    style={{ borderColor: color }}
                  >
                    <Image src={agent.avatarSrc} alt={agent.name} width={24} height={24} className="h-full w-full object-cover" />
                  </div>
                )}
                <span className="font-mono text-[10px] tracking-wide text-muted-foreground">
                  {agent?.name ?? "…"}
                </span>
              </div>
              <div className="rounded-lg bg-[#12141F] px-3 py-2 text-sm leading-relaxed text-[#E8E8F0]">
                {m.content ? <MarkdownMessage content={m.content} /> : "…"}
              </div>
              {m.suggestedHandoff && (
                <HandoffBanner
                  agent={m.suggestedHandoff === "human" ? "human" : agentsBySlug[m.suggestedHandoff]}
                  onAccept={() => {
                    if (m.suggestedHandoff !== "human") onAcceptHandoff(m.suggestedHandoff!);
                  }}
                />
              )}
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}
