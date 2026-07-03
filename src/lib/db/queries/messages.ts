import { db } from "@/lib/db";
import { messages } from "@/lib/db/schema";
import type { AgentSlug } from "@/lib/agents/types";

export async function insertUserMessage(conversationId: string, content: string) {
  const [row] = await db
    .insert(messages)
    .values({ conversationId, role: "user", content })
    .returning();
  return row;
}

export async function insertAssistantMessage(params: {
  conversationId: string;
  agentSlug: AgentSlug;
  content: string;
  suggestedHandoffSlug?: AgentSlug | "human" | null;
  providerUsed?: string | null;
}) {
  const [row] = await db
    .insert(messages)
    .values({
      conversationId: params.conversationId,
      role: "assistant",
      agentSlug: params.agentSlug,
      content: params.content,
      suggestedHandoffSlug:
        params.suggestedHandoffSlug && params.suggestedHandoffSlug !== "human"
          ? params.suggestedHandoffSlug
          : null,
      providerUsed: params.providerUsed ?? null,
    })
    .returning();
  return row;
}
