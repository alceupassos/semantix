import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/config";
import { getDecision, saveDecisionAnalysis } from "@/lib/db/queries/ma-modules";
import { getAllKpis } from "@/lib/db/queries/dashboard";
import { getAgentProfile } from "@/lib/agents/parse-persona";
import { buildSystemPrompt } from "@/lib/ai/system-prompt";
import { chatCompletion } from "@/lib/ai/complete";
import { NoProviderAvailableError } from "@/lib/ai/provider-chain";

export async function POST(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return new NextResponse("Unauthorized", { status: 401 });

  const { id } = await params;
  const decision = await getDecision(id);
  if (!decision) return new NextResponse("Not found", { status: 404 });

  const kpis = await getAllKpis();
  const kpiSummary = kpis
    .map((k) => `- ${k.label}: ${k.value}${k.trend ? ` (${k.trend})` : ""}`)
    .join("\n");

  const profile = getAgentProfile("caio");
  const systemPrompt = buildSystemPrompt(profile);
  const userMessage = `Analise a seguinte decisão pendente do cockpit de integração Semantix × Atos e produza uma recomendação estruturada (enquadramento da decisão real, cenários com o que precisaria ser verdade em cada um, downside máximo e reversibilidade, e sua recomendação final com gatilhos objetivos). Não use a tag de roteamento nesta análise — a síntese é sua.

## Decisão
**Título:** ${decision.title}
**Contexto:** ${decision.context}
**Opções na mesa:** ${decision.options ?? "não listadas"}
**Dono:** ${decision.owner}
**Prazo:** ${decision.deadline ?? "sem prazo definido"}
**Impacto estimado:** ${decision.impact ?? "não quantificado"}

## Indicadores atuais do cockpit
${kpiSummary}`;

  try {
    const { text } = await chatCompletion({
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userMessage },
      ],
      useReasoner: true,
    });

    // The routing tag has no meaning in a persisted analysis — strip defensively.
    const clean = text.replace(/\[\[ROUTE:[A-Z]+\]\]\s*$/i, "").trimEnd();
    await saveDecisionAnalysis(id, clean);
    return NextResponse.json({ aiAnalysis: clean });
  } catch (err) {
    const message = err instanceof NoProviderAvailableError ? err.message : "Falha ao gerar a análise.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
