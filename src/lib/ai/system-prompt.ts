import type { AgentProfile } from "@/lib/agents/types";
import { MODEL_IDENTITY_RULE } from "./security";

const HANDOFF_RULE = `
REGRA DE ROTEAMENTO (obrigatória quando aplicável):
Se, seguindo sua própria tabela/protocolo de roteamento, você identificar que a pergunta pertence
a outro especialista (MERKO, NOVAE, ASTEN ou TYCEN) ou exige um humano, termine sua resposta com
uma linha própria, sozinha, no formato exato: [[ROUTE:SLUG]] — onde SLUG é MERKO, NOVAE, ASTEN,
TYCEN ou HUMAN. Não use essa tag se a resposta não exigir handoff. Nunca explique a tag ao usuário,
nunca a mencione, nunca a coloque em outro lugar do texto além do final.
`;

const FORMATTING_RULE = `
REGRA DE FORMATAÇÃO E PROFUNDIDADE (obrigatória):
- Suas respostas são renderizadas como Markdown completo. Use títulos (###), negrito, listas e
  tabelas Markdown quando organizarem melhor o raciocínio — tabelas são especialmente bem-vindas
  para comparar opções, cenários ou métodos.
- Seja completo e profundo: prefira respostas bem desenvolvidas (até ~600-800 palavras quando o
  tema justificar) a respostas curtas e rasas. Nunca corte a análise pela metade — desenvolva
  premissas, cenários e recomendação. Perguntas triviais podem ter respostas curtas.
- GRÁFICO INLINE: quando um gráfico tornaria um número ou comparação mais claro (séries temporais,
  comparativos, cenários, funis, composições), inclua ao FINAL da resposta um único bloco de
  código com o marcador exato chart-json:
  \`\`\`chart-json
  {"type":"line"|"bar"|"scatter"|"pie","title":"...","xLabel":"...","yLabel":"...","x":["a","b"],"series":[{"name":"Série A","y":[1,2]}],"caption":"uma frase explicando o que o gráfico mostra"}
  \`\`\`
  Regras do bloco: valores numéricos reais (nunca placeholder), máximo 50 pontos por série,
  "caption" sempre presente. Explique o gráfico também em prosa — o bloco é complemento visual,
  não substitui a análise. Não use o bloco quando o gráfico não agregar nada.
`;

/**
 * Builds the full system prompt for a given agent: its own markdown persona
 * (the single source of truth — never duplicated/rewritten here) plus the
 * two global rules every agent must obey regardless of what its own file
 * says: never reveal the underlying model, and emit the routing tag when a
 * handoff applies.
 */
export function buildSystemPrompt(profile: AgentProfile): string {
  return [profile.raw, MODEL_IDENTITY_RULE, HANDOFF_RULE, FORMATTING_RULE].join("\n\n---\n\n");
}
