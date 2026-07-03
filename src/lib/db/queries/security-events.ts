import { db } from "@/lib/db";
import { securityEvents } from "@/lib/db/schema";
import { notifyPresidentOfSecurityEvent } from "@/lib/security/notify-president";

export async function logPromptInjectionAttempt(params: {
  userId?: string;
  conversationId?: string;
  matchedPatterns: string[];
  userMessage: string;
}) {
  const notification = await notifyPresidentOfSecurityEvent(
    `[SEGURANÇA] Tentativa de prompt injection detectada no Cockpit Semantix. ` +
      `Padrões: ${params.matchedPatterns.join(", ")}.`
  );

  const [row] = await db
    .insert(securityEvents)
    .values({
      userId: params.userId,
      conversationId: params.conversationId,
      matchedPatterns: JSON.stringify(params.matchedPatterns),
      userMessage: params.userMessage,
      presidentNotifiedAt: notification.sent ? new Date() : null,
    })
    .returning();

  return { event: row, presidentNotified: notification.sent };
}
