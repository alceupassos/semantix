"use client";

import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useAgentChat } from "@/components/chat/use-agent-chat";
import { MessageList } from "@/components/chat/message-list";
import { ChatInput } from "@/components/chat/chat-input";
import type { AgentSlug } from "@/lib/agents/types";
import type { PublicAgentProfile } from "./public-profile";
import { AGENT_VISUALS } from "@/lib/agents/registry";
import Image from "next/image";

interface AgentChatPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialAgentSlug: AgentSlug;
  agentsBySlug: Record<AgentSlug, PublicAgentProfile>;
  initialQuestion?: string;
}

export function AgentChatPanel({ open, onOpenChange, initialAgentSlug, agentsBySlug, initialQuestion }: AgentChatPanelProps) {
  const { activeAgentSlug, messages, isStreaming, error, send, switchAgent } =
    useAgentChat(initialAgentSlug);
  const activeAgent = agentsBySlug[activeAgentSlug];
  const color = AGENT_VISUALS[activeAgentSlug].color;

  function onAcceptHandoff(slug: AgentSlug) {
    switchAgent(slug);
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="flex w-full flex-col gap-0 border-l border-border bg-[#0B0D14] p-0 sm:max-w-md">
        <SheetHeader className="border-b border-border px-4 py-3">
          <SheetTitle className="flex items-center gap-2">
            <div className="h-8 w-8 overflow-hidden rounded-full border" style={{ borderColor: color }}>
              <Image src={activeAgent.avatarSrc} alt={activeAgent.name} width={32} height={32} className="h-full w-full object-cover" />
            </div>
            <div className="flex flex-col">
              <span className="font-sans text-sm font-semibold text-white">{activeAgent.name}</span>
              <span className="font-mono text-[10px] text-muted-foreground">{activeAgent.title}</span>
            </div>
          </SheetTitle>
        </SheetHeader>

        <MessageList messages={messages} agentsBySlug={agentsBySlug} onAcceptHandoff={onAcceptHandoff} />

        {error && <p className="px-4 text-xs text-[#F87171]">{error}</p>}

        <ChatInput key={initialQuestion} onSend={send} disabled={isStreaming} initialDraft={initialQuestion} />
      </SheetContent>
    </Sheet>
  );
}
