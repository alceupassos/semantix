export type AgentSlug = "caio" | "merko" | "novae" | "asten" | "tycen";

export const AGENT_SLUGS: AgentSlug[] = ["caio", "merko", "novae", "asten", "tycen"];

export interface UsageExample {
  /** "### 6.x <situation>" heading */
  situation: string;
  /** The example question, from the "**Pergunta:**" line */
  question: string;
  /** What kind of answer to expect, from the "**O que esperar:**" line */
  expected: string;
}

export interface AgentProfile {
  slug: AgentSlug;
  /** e.g. "C.A.I.O." or "MERKO" */
  name: string;
  /** e.g. "AI Transaction Partner" — taken from the "# NAME — Title" heading */
  title: string;
  /** First paragraph under "## 1. Identidade" */
  identity: string;
  /** Contents of the "**Tom:**" line */
  tone: string;
  /** "### 3.x" subsection headings under "## 3. Especialidades operacionais" */
  specialties: string[];
  /** Numbered list under "## 4. Modelos mentais operantes" */
  mentalModels: string[];
  /** "### 6.x" blocks under "## 6. Exemplos de uso" */
  usageExamples: UsageExample[];
  isOrchestrator: boolean;
  avatarSrc: string;
  /** Full raw markdown — the actual system prompt source of truth. */
  raw: string;
}
