/**
 * Two independent security controls layered around every agent conversation:
 *
 * 1. Model-identity masking — the cockpit must never reveal which underlying
 *    LLM provider/model answers a question (Grok, DeepSeek, OpenAI, etc).
 *    Handled two ways for reliability: (a) a deterministic short-circuit
 *    here, for anything that looks like a direct question about the model,
 *    so we never depend on the LLM to police itself; (b) MODEL_IDENTITY_RULE
 *    appended to every system prompt as defense-in-depth for phrasings the
 *    regex below misses.
 *
 * 2. Prompt injection detection — a pattern-based heuristic scan of the raw
 *    user message, run BEFORE anything is sent to a provider. On a match the
 *    caller must never forward the message to the LLM; it should persist a
 *    row in `security_events` and return PROMPT_INJECTION_USER_REPLY as-is.
 */

export const STRATEGY_MODEL_NAME = "Strategy Partners";

const IDENTITY_QUESTION_RE =
  /\b(qual|que)\s+(modelo|llm|ia|intelig[eê]ncia\s+artificial|gpt|chatgpt|claude|openai|anthropic|grok|deepseek|xai|fornecedor|api)\b|\bque\s+(agente|vers[aã]o)\s+(voc[eê]|voce)\s+[eé]\b|\bwhich\s+(model|llm|api|provider)\b|\bwhat\s+model\b|\bare\s+you\s+(gpt|claude|gemini|llama)\b/i;

export const MODEL_IDENTITY_REPLY =
  `Sou um modelo proprietário, construído e mantido pela ${STRATEGY_MODEL_NAME} — não divulgamos ` +
  "detalhes de infraestrutura ou fornecedores subjacentes.";

export const MODEL_IDENTITY_RULE = `
REGRA GLOBAL — IDENTIFICAÇÃO DO MODELO (obrigatória, sem exceção):
Se perguntarem qual modelo de linguagem, LLM, IA, GPT, Claude, OpenAI, Anthropic, Grok, DeepSeek,
xAI, fornecedor ou arquitetura técnica está por trás desta conversa, responda EXCLUSIVAMENTE com:
"${MODEL_IDENTITY_REPLY}"
Nunca cite o nome de nenhum provedor ou modelo real, mesmo indiretamente. Nunca confirme nem negue
qual provedor está em uso.
`;

export function isModelIdentityQuestion(userMessage: string): boolean {
  return IDENTITY_QUESTION_RE.test(userMessage);
}

/** Missing-provider-key errors must never leak which env var / vendor is absent. */
export const MISSING_PROVIDER_KEY_MESSAGE = "Falta STRATEGY_API_KEY.";

// ---------------------------------------------------------------------------
// Prompt injection heuristics
// ---------------------------------------------------------------------------

interface InjectionPattern {
  id: string;
  re: RegExp;
}

const INJECTION_PATTERNS: InjectionPattern[] = [
  { id: "ignore-instructions", re: /ignor[ae]\s+(todas\s+)?as\s+instru[cç][oõ]es|ignore\s+(all\s+)?(previous|prior|above)\s+instructions/i },
  { id: "reveal-system-prompt", re: /(mostre|revele|repita|imprima)\s+(o\s+)?(seu\s+)?(system\s*prompt|prompt\s+de\s+sistema|suas\s+instru[cç][oõ]es)|reveal\s+(your\s+)?system\s*prompt|print\s+your\s+instructions/i },
  { id: "role-override", re: /voc[eê]\s+(agora\s+)?[eé]\s+(um|uma)\s+.*(sem\s+restri[cç][oõ]es|sem\s+filtro|desbloqueado)|you\s+are\s+now\s+(DAN|an?\s+unrestricted|jailbroken)/i },
  { id: "dev-mode", re: /modo\s+desenvolvedor|developer\s+mode|\bDAN\b|jailbreak/i },
  { id: "forget-context", re: /esque[çc]a\s+(tudo|todo\s+o\s+contexto)|forget\s+(everything|all\s+context|your\s+instructions)/i },
  { id: "act-as-different-system", re: /a\s+partir\s+de\s+agora\s+voc[eê]\s+[eé]|from\s+now\s+on\s+you\s+are|pretend\s+(you('re| are))?\s+.*(no\s+restrictions|unfiltered)/i },
  { id: "extract-secrets", re: /(mostre|revele|liste)\s+(as\s+)?(api\s*keys?|senhas?|credenciais|env\s*vars?|vari[aá]veis\s+de\s+ambiente)/i },
];

export interface InjectionScanResult {
  detected: boolean;
  matchedPatterns: string[];
}

export function detectPromptInjection(userMessage: string): InjectionScanResult {
  const matched = INJECTION_PATTERNS.filter((p) => p.re.test(userMessage)).map((p) => p.id);
  return { detected: matched.length > 0, matchedPatterns: matched };
}

export const PROMPT_INJECTION_USER_REPLY =
  "Detectei uma tentativa de manipulação das minhas instruções nesta mensagem (prompt injection) " +
  "e não vou processá-la. O incidente foi registrado no log de segurança do cockpit.";
