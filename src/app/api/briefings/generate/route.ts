import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/config";
import { getAllKpis, getMilestones, getTalentRisks, getWeakSignals, getLegacyAccounts } from "@/lib/db/queries/dashboard";
import { getDecisions, getSynergies, insertBriefing } from "@/lib/db/queries/ma-modules";
import { getAgentProfile } from "@/lib/agents/parse-persona";
import { buildSystemPrompt } from "@/lib/ai/system-prompt";
import { chatCompletion } from "@/lib/ai/complete";
import { NoProviderAvailableError } from "@/lib/ai/provider-chain";

// Closing was 30/04/2026; the integration is tracked as a 100-day plan.
const CLOSING = new Date("2026-04-30T00:00:00Z");

function weekLabelNow(): string {
  const now = new Date();
  const dayN = Math.max(0, Math.round((now.getTime() - CLOSING.getTime()) / 86_400_000));
  const weekN = Math.floor(dayN / 7) + 1;
  return `Semana ${weekN} · D-${dayN} de 100`;
}

export async function POST() {
  const session = await auth();
  if (!session?.user) return new NextResponse("Unauthorized", { status: 401 });

  const [kpis, milestones, talentRisks, signals, accounts, decisions, synergies] = await Promise.all([
    getAllKpis(),
    getMilestones(),
    getTalentRisks(),
    getWeakSignals(),
    getLegacyAccounts(),
    getDecisions(),
    getSynergies(),
  ]);

  const pendingDecisions = decisions.filter((d) => d.status === "pendente");
  const milestonesAtRisk = milestones.filter((m) => m.status === "em_risco" || m.status === "atrasado");
  const recentSignals = [...signals].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()).slice(0, 4);
  const totalTarget = synergies.reduce((acc, s) => acc + Number(s.targetValue), 0);
  const totalCaptured = synergies.reduce((acc, s) => acc + Number(s.capturedValue), 0);

  const snapshot = `
## Indicadores
${kpis.map((k) => `- ${k.label}: ${k.value}${k.trend ? ` (${k.trend})` : ""}`).join("\n")}

## Decisões pendentes (${pendingDecisions.length})
${pendingDecisions.map((d) => `- ${d.title} — dono: ${d.owner}, prazo: ${d.deadline ?? "sem prazo"}, impacto: ${d.impact ?? "n/q"}`).join("\n") || "- nenhuma"}

## Milestones em risco/atrasados
${milestonesAtRisk.map((m) => `- ${m.code} ${m.name} (${m.track}) — ${m.statusNote ?? m.status}`).join("\n") || "- nenhum"}

## Talentos-chave em risco
${talentRisks.map((t) => `- ${t.name} (${t.country}, criticidade ${t.criticality}) — ação: ${t.action}, prazo: ${t.dueDate ?? "—"}`).join("\n") || "- nenhum"}

## Contas em atenção
${accounts.map((a) => `- ${a.account} (${a.sector}, ${a.arr}) — ${a.situation}`).join("\n") || "- nenhuma"}

## Sinergias
- Alvo total: R$ ${totalTarget.toFixed(0)}M · Capturado: R$ ${totalCaptured.toFixed(1)}M
${synergies.filter((s) => s.status === "em_risco").map((s) => `- EM RISCO: ${s.name} (alvo R$ ${Number(s.targetValue).toFixed(0)}M)`).join("\n")}

## Sinais fracos recentes
${recentSignals.map((s) => `- [${s.tag}] ${s.text}`).join("\n") || "- nenhum"}
`;

  const profile = getAgentProfile("caio");
  const systemPrompt = buildSystemPrompt(profile);
  const userMessage = `Escreva o BRIEFING EXECUTIVO SEMANAL da integração Semantix × Atos South America para o CEO (Nelson Campelo), a partir do snapshot real do cockpit abaixo. Formato obrigatório:

- Markdown, no máximo ~1 página (400-500 palavras).
- Estrutura fixa: **Destaque da semana** (1 parágrafo) · **Pontos de atenção** (2-3 bullets com número e causa) · **Decisões que precisam de você** (bullets com prazo) · **Riscos a monitorar** (2 bullets) · **Próximos 7 dias** (3-4 bullets acionáveis).
- Todo número citado deve vir do snapshot — nunca invente valores.
- Tom institucional e direto, sem hype. Não use a tag de roteamento.

${snapshot}`;

  try {
    const { text, providerUsed } = await chatCompletion({
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userMessage },
      ],
      useReasoner: true,
    });

    const clean = text.replace(/\[\[ROUTE:[A-Z]+\]\]\s*$/i, "").trimEnd();
    const briefing = await insertBriefing({
      weekLabel: weekLabelNow(),
      content: clean,
      providerUsed,
      generatedByUserId: session.user.id,
    });
    // Never return providerUsed to the client — the whole app masks which LLM
    // backs it (see lib/ai/security.ts). Strip it from the response payload.
    const { providerUsed: _p, ...safe } = briefing;
    void _p;
    return NextResponse.json(safe);
  } catch (err) {
    const message = err instanceof NoProviderAvailableError ? err.message : "Falha ao gerar o briefing.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
