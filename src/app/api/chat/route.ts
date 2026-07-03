import { NextRequest } from "next/server";
import { eq, inArray, and } from "drizzle-orm";
import { auth } from "@/lib/auth/config";
import { db } from "@/lib/db";
import { messageAttachments } from "@/lib/db/schema";
import { AGENT_SLUGS, type AgentSlug } from "@/lib/agents/types";
import { getAgentProfile } from "@/lib/agents/parse-persona";
import { buildSystemPrompt } from "@/lib/ai/system-prompt";
import { streamChatCompletion, NoProviderAvailableError, type ChatMessage } from "@/lib/ai/provider-chain";
import { extractHandoff } from "@/lib/ai/handoff-parser";
import {
  detectPromptInjection,
  isModelIdentityQuestion,
  MODEL_IDENTITY_REPLY,
  PROMPT_INJECTION_USER_REPLY,
} from "@/lib/ai/security";
import { logPromptInjectionAttempt } from "@/lib/db/queries/security-events";
import {
  createConversation,
  getConversation,
  getMessages,
  touchConversation,
} from "@/lib/db/queries/conversations";
import { insertAssistantMessage, insertUserMessage } from "@/lib/db/queries/messages";

interface ChatRequestBody {
  conversationId?: string;
  agentSlug: AgentSlug;
  message: string;
  attachmentIds?: string[];
}

function sseEncode(event: Record<string, unknown>): Uint8Array {
  return new TextEncoder().encode(`data: ${JSON.stringify(event)}\n\n`);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return new Response("Unauthorized", { status: 401 });

  const body = (await req.json()) as ChatRequestBody;
  if (!body.message?.trim() || !AGENT_SLUGS.includes(body.agentSlug)) {
    return new Response("Bad request", { status: 400 });
  }

  const isAdmin = session.user.role === "admin";
  let conversation = body.conversationId
    ? await getConversation(body.conversationId, session.user.id, isAdmin)
    : null;
  if (!conversation) {
    conversation = await createConversation(session.user.id, body.agentSlug);
  }
  const conversationId = conversation.id;
  const activeAgentSlug = conversation.activeAgentSlug as AgentSlug;

  // --- Attachments ("clipe"): bind any attachments uploaded for this turn to
  // this conversation, and build the enriched (LLM-only) version of the
  // user's message. Ids that don't belong to this user are silently ignored.
  let attachments: (typeof messageAttachments.$inferSelect)[] = [];
  if (body.attachmentIds?.length) {
    attachments = await db
      .select()
      .from(messageAttachments)
      .where(
        and(
          inArray(messageAttachments.id, body.attachmentIds),
          eq(messageAttachments.uploadedByUserId, session.user.id)
        )
      );
    if (attachments.length) {
      await db
        .update(messageAttachments)
        .set({ conversationId })
        .where(
          inArray(
            messageAttachments.id,
            attachments.map((a) => a.id)
          )
        );
    }
  }

  const enrichedUserMessage =
    body.message +
    attachments
      .map((a) => `\n\n--- DOCUMENTO ANEXADO: ${a.fileName} ---\n${a.extractedText}`)
      .join("");

  const userMessageRow = await insertUserMessage(conversationId, body.message);

  if (attachments.length) {
    await db
      .update(messageAttachments)
      .set({ messageId: userMessageRow.id })
      .where(
        inArray(
          messageAttachments.id,
          attachments.map((a) => a.id)
        )
      );
  }

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      controller.enqueue(sseEncode({ type: "conversation", conversationId }));

      // --- Security gate 1: prompt injection — never reaches an LLM.
      const injection = detectPromptInjection(body.message);
      if (injection.detected) {
        const { presidentNotified } = await logPromptInjectionAttempt({
          userId: session.user.id,
          conversationId,
          matchedPatterns: injection.matchedPatterns,
          userMessage: body.message,
        });
        await insertAssistantMessage({
          conversationId,
          agentSlug: activeAgentSlug,
          content: PROMPT_INJECTION_USER_REPLY,
        });
        controller.enqueue(sseEncode({ type: "text", text: PROMPT_INJECTION_USER_REPLY }));
        controller.enqueue(
          sseEncode({ type: "security_alert", presidentNotified })
        );
        controller.enqueue(sseEncode({ type: "done" }));
        controller.close();
        return;
      }

      // --- Security gate 2: model-identity questions — deterministic reply,
      // never left to an LLM's discretion.
      if (isModelIdentityQuestion(body.message)) {
        await insertAssistantMessage({
          conversationId,
          agentSlug: activeAgentSlug,
          content: MODEL_IDENTITY_REPLY,
        });
        controller.enqueue(sseEncode({ type: "text", text: MODEL_IDENTITY_REPLY }));
        controller.enqueue(sseEncode({ type: "done" }));
        controller.close();
        return;
      }

      try {
        const profile = getAgentProfile(activeAgentSlug);
        const systemPrompt = buildSystemPrompt(profile);
        const history = await getMessages(conversationId);
        const chatMessages: ChatMessage[] = [
          { role: "system", content: systemPrompt },
          ...history.slice(0, -1).map((m) => ({
            role: m.role as "user" | "assistant",
            content: m.content,
          })),
          { role: "user", content: enrichedUserMessage },
        ];

        const useReasoner = activeAgentSlug === "merko" || activeAgentSlug === "asten";
        const { stream: providerStream, providerUsed } = await streamChatCompletion({
          messages: chatMessages,
          useReasoner,
        });

        let full = "";
        for await (const delta of providerStream) {
          full += delta;
          controller.enqueue(sseEncode({ type: "text", text: delta }));
        }

        const { cleanText, suggestedHandoff } = extractHandoff(full);
        await insertAssistantMessage({
          conversationId,
          agentSlug: activeAgentSlug,
          content: cleanText,
          suggestedHandoffSlug: suggestedHandoff,
          providerUsed,
        });
        await touchConversation(conversationId);

        if (suggestedHandoff) {
          controller.enqueue(sseEncode({ type: "handoff_suggestion", specialist: suggestedHandoff }));
        }
        controller.enqueue(sseEncode({ type: "done" }));
      } catch (err) {
        const message =
          err instanceof NoProviderAvailableError ? err.message : "Falha ao consultar o Oráculo.";
        controller.enqueue(sseEncode({ type: "error", message }));
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
