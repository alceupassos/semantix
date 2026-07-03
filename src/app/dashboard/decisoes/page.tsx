import { getDecisions } from "@/lib/db/queries/ma-modules";
import { getPredictiveInsights } from "@/lib/db/queries/dashboard";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { SectionCard } from "@/components/dashboard/section-card";
import { PredictiveInsights } from "@/components/dashboard/predictive-insights";
import { DecisionList, type DecisionView } from "./decision-list";
import { DecisionAgingChart } from "./charts";

const DAY_MS = 86_400_000;
// The product's "today" — consistent with the D-64 timeline used across the cockpit.
const TODAY = new Date("2026-07-03T12:00:00Z");

export default async function DecisoesPage() {
  const [decisions, insights] = await Promise.all([getDecisions(), getPredictiveInsights("decisions")]);

  const pending = decisions.filter((d) => d.status === "pendente");
  const decided30d = decisions.filter(
    (d) => d.status === "decidida" && d.decidedAt && TODAY.getTime() - d.decidedAt.getTime() <= 30 * DAY_MS
  );
  const dueSoon = pending.filter(
    (d) => d.deadline && (new Date(d.deadline).getTime() - TODAY.getTime()) / DAY_MS <= 7
  );

  const agingItems = pending.map((d) => ({
    title: d.title,
    daysLeft: d.deadline ? Math.round((new Date(d.deadline).getTime() - TODAY.getTime()) / DAY_MS) : null,
  }));

  const views: DecisionView[] = decisions.map((d) => ({
    id: d.id,
    title: d.title,
    context: d.context,
    options: d.options,
    owner: d.owner,
    deadline: d.deadline,
    impact: d.impact,
    status: d.status,
    decision: d.decision,
    aiAnalysis: d.aiAnalysis,
  }));

  return (
    <>
      <div className="grid grid-cols-4 gap-3">
        <KpiCard
          label="Decisões pendentes"
          value={String(pending.length)}
          trend={pending.length > 0 ? "aguardando o dono" : "nenhuma em aberto"}
          status={pending.length > 0 ? "atencao" : "positivo"}
          explanation="Decisões registradas no log que ainda não foram tomadas. Cada semana de adiamento aqui não é neutra — transfere valor para fora (pipeline mal precificado, talento cortejado, conta sondada)."
        />
        <KpiCard
          label="Vencendo em ≤ 7 dias"
          value={String(dueSoon.length)}
          trend={dueSoon.length > 0 ? "exigem agenda esta semana" : "sem urgências"}
          status={dueSoon.length > 0 ? "critico" : "positivo"}
          explanation="Decisões pendentes cujo prazo está a uma semana ou menos. São as que precisam entrar na agenda do dono AGORA — depois do prazo, a opção default (não decidir) vira a decisão."
        />
        <KpiCard
          label="Decididas (30 dias)"
          value={String(decided30d.length)}
          trend="ritmo de resolução"
          status="neutro"
          explanation="Decisões efetivamente tomadas no último mês. Velocidade de decisão no M2-M4 da integração correlaciona com captura de sinergias no ano 1."
        />
        <KpiCard
          label="Com análise da IA"
          value={`${decisions.filter((d) => d.aiAnalysis).length}/${decisions.length}`}
          trend="recomendações estruturadas"
          status="neutro"
          explanation="Decisões que já passaram pela análise estruturada do C.A.I.O. (enquadramento, cenários, downside, recomendação). Decidir sem análise é decidir só com intuição."
        />
      </div>

      <div className="grid grid-cols-[1.3fr_1fr] gap-4">
        <SectionCard title="Prazo das decisões pendentes" subtitle="DIAS RESTANTES">
          <DecisionAgingChart items={agingItems} />
        </SectionCard>
        <PredictiveInsights title="Leitura preditiva — decisões" insights={insights} />
      </div>

      <SectionCard title="Log de decisões — registro, análise e resolução">
        <DecisionList decisions={views} />
      </SectionCard>
    </>
  );
}
