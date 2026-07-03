/**
 * Document → structured-data extraction mappings. One entry per document type
 * in the Data Room that supports "Processar com IA". Extensible: to support a
 * new document, add its mapping here — the API route and review UI are generic.
 */

export interface IngestMapping {
  /** documents.name this mapping applies to */
  documentName: string;
  targetTable: "ai_opportunities" | "risks";
  /** Human label for the review UI */
  targetLabel: string;
  /** Columns of the proposed rows, in display order */
  columns: { key: string; label: string }[];
  /** Prompt describing the exact JSON shape the model must return */
  extractionPrompt: string;
}

export const INGEST_MAPPINGS: IngestMapping[] = [
  {
    documentName: "Pipeline comercial de IA",
    targetTable: "ai_opportunities",
    targetLabel: "Pipeline de IA (oportunidades)",
    columns: [
      { key: "client", label: "Cliente" },
      { key: "solution", label: "Solução" },
      { key: "value", label: "Valor" },
      { key: "stage", label: "Estágio" },
      { key: "estimatedClose", label: "Fech. est." },
    ],
    extractionPrompt: `Extraia do documento as oportunidades comerciais de IA como um array JSON.
Cada item DEVE ter exatamente estas chaves (todas strings):
- "client": nome do cliente/conta
- "solution": solução ou caso de uso de IA
- "value": valor formatado em reais, ex. "R$ 12M" (se o documento tiver número puro, formate)
- "stage": estágio atual e próximo passo em uma frase curta
- "estimatedClose": mês estimado de fechamento em 3 letras maiúsculas (ex. "AGO", "SET") ou "—"
Responda APENAS com o array JSON, sem markdown, sem comentários.`,
  },
  {
    documentName: "Registro de riscos do PMO",
    targetTable: "risks",
    targetLabel: "Matriz de riscos",
    columns: [
      { key: "number", label: "#" },
      { key: "name", label: "Risco" },
      { key: "owner", label: "Owner" },
      { key: "status", label: "Status" },
      { key: "mitigation", label: "Mitigação" },
      { key: "probability", label: "Prob. %" },
      { key: "impact", label: "Impacto" },
    ],
    extractionPrompt: `Extraia do documento os riscos da matriz como um array JSON.
Cada item DEVE ter exatamente estas chaves:
- "number": número sequencial do risco (inteiro, começando em 1)
- "name": nome curto do risco (string)
- "owner": responsável (string curta, ex. "CHRO", "CEO")
- "status": exatamente um de "atencao", "sob_controle", "critico"
- "mitigation": plano de mitigação em uma frase (string)
- "probability": probabilidade 0-100 (inteiro)
- "impact": impacto 0-100 (inteiro)
Responda APENAS com o array JSON, sem markdown, sem comentários.`,
  },
];

export function getMappingForDocument(documentName: string): IngestMapping | null {
  return INGEST_MAPPINGS.find((m) => m.documentName === documentName) ?? null;
}
