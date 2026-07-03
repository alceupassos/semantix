import { db } from "@/lib/db";
import { conversations, messages } from "@/lib/db/schema";
import { and, asc, desc, eq } from "drizzle-orm";
import type { AgentSlug } from "@/lib/agents/types";

export async function createConversation(userId: string, agentSlug: AgentSlug) {
  const [row] = await db
    .insert(conversations)
    .values({ userId, activeAgentSlug: agentSlug })
    .returning();
  return row;
}

export async function getConversation(conversationId: string, userId: string, isAdmin: boolean) {
  const rows = await db
    .select()
    .from(conversations)
    .where(
      isAdmin
        ? eq(conversations.id, conversationId)
        : and(eq(conversations.id, conversationId), eq(conversations.userId, userId))
    )
    .limit(1);
  return rows[0] ?? null;
}

export async function listConversations(userId: string, isAdmin: boolean) {
  return db
    .select()
    .from(conversations)
    .where(isAdmin ? undefined : eq(conversations.userId, userId))
    .orderBy(desc(conversations.updatedAt));
}

export async function getMessages(conversationId: string) {
  return db
    .select()
    .from(messages)
    .where(eq(messages.conversationId, conversationId))
    .orderBy(asc(messages.createdAt));
}

export async function setActiveAgent(conversationId: string, agentSlug: AgentSlug) {
  await db
    .update(conversations)
    .set({ activeAgentSlug: agentSlug, updatedAt: new Date() })
    .where(eq(conversations.id, conversationId));
}

export async function touchConversation(conversationId: string) {
  await db.update(conversations).set({ updatedAt: new Date() }).where(eq(conversations.id, conversationId));
}
