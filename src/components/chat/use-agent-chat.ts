"use client";

import { useCallback, useRef, useState } from "react";
import type { AgentSlug } from "@/lib/agents/types";

export interface ChatMessageView {
  id: string;
  role: "user" | "assistant";
  agentSlug?: AgentSlug;
  content: string;
  suggestedHandoff?: AgentSlug | "human" | null;
  /** Local-only display of attachment names sent alongside this user message
   * — never persisted, just so the chip shows up in the balloon that sent it. */
  attachmentNames?: string[];
}

type ChatEvent =
  | { type: "conversation"; conversationId: string }
  | { type: "text"; text: string }
  | { type: "handoff_suggestion"; specialist: AgentSlug | "human" }
  | { type: "security_alert"; presidentNotified: boolean }
  | { type: "done" }
  | { type: "error"; message: string };

export function useAgentChat(initialAgentSlug: AgentSlug) {
  const [activeAgentSlug, setActiveAgentSlug] = useState<AgentSlug>(initialAgentSlug);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessageView[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const assistantBufferRef = useRef("");

  const send = useCallback(
    async (
      text: string,
      attachments?: { id: string; fileName: string }[]
    ) => {
      if (!text.trim() || isStreaming) return;
      setError(null);
      const userMsg: ChatMessageView = {
        id: crypto.randomUUID(),
        role: "user",
        content: text,
        attachmentNames: attachments?.map((a) => a.fileName),
      };
      const assistantId = crypto.randomUUID();
      assistantBufferRef.current = "";
      setMessages((prev) => [
        ...prev,
        userMsg,
        { id: assistantId, role: "assistant", agentSlug: activeAgentSlug, content: "" },
      ]);
      setIsStreaming(true);

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          conversationId,
          agentSlug: activeAgentSlug,
          message: text,
          attachmentIds: attachments?.map((a) => a.id),
        }),
      });

      if (!res.body) {
        setError("Falha ao conectar ao Oráculo.");
        setIsStreaming(false);
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      // try/finally guarantees the input never stays stuck disabled — a network
      // drop mid-stream or a malformed SSE chunk must still clear isStreaming.
      try {
        // eslint-disable-next-line no-constant-condition
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const parts = buffer.split("\n\n");
          buffer = parts.pop() ?? "";
          for (const part of parts) {
            const line = part.trim();
            if (!line.startsWith("data:")) continue;
            try {
              const event = JSON.parse(line.slice(5).trim()) as ChatEvent;
              handleEvent(event);
            } catch {
              // Ignore a partial/garbled SSE frame and keep reading.
            }
          }
        }
      } catch {
        setError("A conexão com o Oráculo caiu durante a resposta. Tente novamente.");
      } finally {
        setIsStreaming(false);
      }

      function handleEvent(event: ChatEvent) {
        if (event.type === "conversation") {
          setConversationId(event.conversationId);
        } else if (event.type === "text") {
          assistantBufferRef.current += event.text;
          setMessages((prev) =>
            prev.map((m) => (m.id === assistantId ? { ...m, content: assistantBufferRef.current } : m))
          );
        } else if (event.type === "handoff_suggestion") {
          setMessages((prev) =>
            prev.map((m) => (m.id === assistantId ? { ...m, suggestedHandoff: event.specialist } : m))
          );
        } else if (event.type === "error") {
          setError(event.message);
        }
      }
    },
    [activeAgentSlug, conversationId, isStreaming]
  );

  const switchAgent = useCallback(
    async (slug: AgentSlug) => {
      setActiveAgentSlug(slug);
      if (conversationId) {
        await fetch(`/api/conversations/${conversationId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ activeAgentSlug: slug }),
        });
      }
    },
    [conversationId]
  );

  return { activeAgentSlug, messages, isStreaming, error, send, switchAgent, setActiveAgentSlug };
}
