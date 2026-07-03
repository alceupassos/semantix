import { streamChatCompletion, type ChatMessage, type ProviderId } from "./provider-chain";

/**
 * Non-streaming convenience over the same provider chain: accumulates the
 * stream server-side. Used by features whose output is persisted rather than
 * rendered live (decision analysis, executive briefings).
 */
export async function chatCompletion(params: {
  messages: ChatMessage[];
  useReasoner?: boolean;
}): Promise<{ text: string; providerUsed: ProviderId }> {
  const { stream, providerUsed } = await streamChatCompletion(params);
  let text = "";
  for await (const delta of stream) text += delta;
  return { text, providerUsed };
}
