import OpenAI from "openai";
import { MISSING_PROVIDER_KEY_MESSAGE } from "./security";

export type ProviderId = "grok" | "deepseek" | "openai";

interface ProviderConfig {
  id: ProviderId;
  client: OpenAI;
  model: string;
}

/**
 * Every provider-specific detail (which env var, which base URL, which model
 * name) is confined to this file. Nothing above this layer — system prompts,
 * API routes, UI — is ever allowed to know or surface which vendor answered;
 * see lib/ai/security.ts for the identity-masking rules that depend on that.
 */
function loadProviderChain(useReasoner: boolean): ProviderConfig[] {
  const chain: ProviderConfig[] = [];
  const preferredFirst = (process.env.AI_PROVIDER || "grok") as ProviderId;

  const builders: Record<ProviderId, () => ProviderConfig | null> = {
    grok: () => {
      const apiKey = process.env.XAI_API_KEY || process.env.GROK_API_KEY;
      if (!apiKey) return null;
      return {
        id: "grok",
        client: new OpenAI({ apiKey, baseURL: "https://api.x.ai/v1" }),
        model: process.env.GROKAI_MODEL || "grok-4.3-latest",
      };
    },
    deepseek: () => {
      const apiKey = process.env.DEEPSEEK_API_KEY;
      if (!apiKey) return null;
      return {
        id: "deepseek",
        client: new OpenAI({ apiKey, baseURL: "https://api.deepseek.com" }),
        model: useReasoner
          ? process.env.DEEPSEEK_MODEL_REASONER || "deepseek-reasoner"
          : process.env.DEEPSEEK_MODEL_CHAT || "deepseek-chat",
      };
    },
    openai: () => {
      const apiKey = process.env.OPENAI_API_KEY;
      if (!apiKey) return null;
      return {
        id: "openai",
        client: new OpenAI({ apiKey }),
        model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      };
    },
  };

  const order: ProviderId[] = [
    preferredFirst,
    ...(["grok", "deepseek", "openai"] as ProviderId[]).filter((id) => id !== preferredFirst),
  ];

  for (const id of order) {
    const cfg = builders[id]();
    if (cfg) chain.push(cfg);
  }
  return chain;
}

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export class NoProviderAvailableError extends Error {
  constructor() {
    super(MISSING_PROVIDER_KEY_MESSAGE);
  }
}

const ATTEMPT_TIMEOUT_MS = Number(process.env.AI_PROVIDER_TIMEOUT_MS || 20_000);

/**
 * Resolves a working provider by attempting the handshake (first token) in
 * chain order, falling back on network errors, timeouts, 429s and auth
 * failures. Once a provider starts streaming we commit to it — we never
 * re-fallback mid-stream (a half-answer swapped to a different voice reads
 * as broken, not resilient).
 */
export async function streamChatCompletion(params: {
  messages: ChatMessage[];
  useReasoner?: boolean;
}): Promise<{ stream: AsyncIterable<string>; providerUsed: ProviderId }> {
  const chain = loadProviderChain(params.useReasoner ?? false);
  if (chain.length === 0) throw new NoProviderAvailableError();

  let lastError: unknown;
  for (const provider of chain) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), ATTEMPT_TIMEOUT_MS);
      const completion = await provider.client.chat.completions.create(
        { model: provider.model, messages: params.messages, stream: true },
        { signal: controller.signal }
      );
      clearTimeout(timeout);
      return { stream: toTextChunks(completion), providerUsed: provider.id };
    } catch (err) {
      lastError = err;
      // eslint-disable-next-line no-console
      console.warn(`[ai/provider-chain] provider "${provider.id}" failed, falling back`, err);
      continue;
    }
  }
  throw lastError instanceof Error ? lastError : new NoProviderAvailableError();
}

async function* toTextChunks(
  completion: AsyncIterable<OpenAI.Chat.Completions.ChatCompletionChunk>
): AsyncIterable<string> {
  for await (const chunk of completion) {
    const delta = chunk.choices[0]?.delta?.content;
    if (delta) yield delta;
  }
}
