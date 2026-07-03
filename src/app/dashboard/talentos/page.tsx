import { getChartSeries, getKpisByModule, getPredictiveInsights, getTalentRisks } from "@/lib/db/queries/dashboard";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { SectionCard } from "@/components/dashboard/section-card";
import { PredictiveInsights } from "@/components/dashboard/predictive-insights";
import { SimpleTable } from "@/components/dashboard/simple-table";
import { SeniorityChart, EnpsTrendChart } from "./charts";
import type { Status } from "@/components/dashboard/status-colors";
import { statusColors } from "@/components/dashboard/status-colors";

const CRITICALITY_COLOR: Record<string, string> = {
  critica: statusColors.critico,
  alta: statusColors.atencao,
  media: statusColors.neutro,
};

const CRITICALITY_LABEL: Record<string, string> = {
  critica: "Crítica",
  alta: "Alta",
  media: "Média",
};

export default async function TalentosPage() {
  const [kpis, insights, talentRisks, senioritySeries, enpsSeries] = await Promise.all([
    getKpisByModule("talent"),
    getPredictiveInsights("talent"),
    getTalentRisks(),
    getChartSeries("seniority_retention"),
    getChartSeries("enps_by_origin"),
  ]);

  return (
    <>
      <div className="grid grid-cols-4 gap-3">
        {kpis.map((k) => (
          <KpiCard key={k.key} label={k.label} value={k.value} trend={k.trend} status={k.status as Status} explanation={k.explanation} />
        ))}
      </div>

      <div className="grid grid-cols-[1.2fr_1fr] gap-4">
        <SectionCard title="Retenção por senioridade" subtitle="VS META 92%">
          <SeniorityChart series={senioritySeries} />
        </SectionCard>
        <SectionCard title="eNPS — pulso mensal por origem">
          <EnpsTrendChart series={enpsSeries} />
        </SectionCard>
      </div>

      <div className="grid grid-cols-[1.4fr_1fr] gap-4">
        <SectionCard title="Talentos-chave em risco — ação individual">
          <SimpleTable
            columns={[
              { header: "PROFISSIONAL", width: "1.1fr", render: (r) => <span className="font-sans text-xs font-semibold text-white">{r.name}</span> },
              { header: "PAÍS", width: ".5fr", render: (r) => <span className="font-mono text-[11px] text-[#9CA3B8]">{r.country}</span> },
              {
                header: "CRITICIDADE",
                width: ".7fr",
                render: (r) => (
                  <span className="font-sans text-[11px] font-semibold" style={{ color: CRITICALITY_COLOR[r.criticality] }}>
                    {CRITICALITY_LABEL[r.criticality]}
                  </span>
                ),
              },
              { header: "AÇÃO DE RETENÇÃO", width: "1.6fr", render: (r) => <span className="font-sans text-[11.5px] text-[#C9CBDA]">{r.action}</span> },
              {
                header: "PRAZO",
                width: ".6fr",
                render: (r) => (
                  <span className="font-mono text-[11px] text-[#9CA3B8]">
                    {r.dueDate ? new Date(r.dueDate).toLocaleDateString("pt-BR", { day: "2-digit", month: "short" }).toUpperCase() : "—"}
                  </span>
                ),
              },
            ]}
            rows={talentRisks}
          />
        </SectionCard>
        <PredictiveInsights title="Leitura preditiva — talentos" insights={insights} />
      </div>
    </>
  );
}
