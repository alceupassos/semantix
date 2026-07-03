import { getAiOpportunities, getChartSeries, getKpisByModule, getPredictiveInsights } from "@/lib/db/queries/dashboard";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { SectionCard } from "@/components/dashboard/section-card";
import { PredictiveInsights } from "@/components/dashboard/predictive-insights";
import { SimpleTable } from "@/components/dashboard/simple-table";
import { FunnelChart, SectorScatterChart } from "./charts";
import type { Status } from "@/components/dashboard/status-colors";

export default async function PipelineIaPage() {
  const [kpis, insights, opportunities, funnelSeries, scatterSeries] = await Promise.all([
    getKpisByModule("ai_pipeline"),
    getPredictiveInsights("ai_pipeline"),
    getAiOpportunities(),
    getChartSeries("ai_funnel"),
    getChartSeries("sector_scatter"),
  ]);

  return (
    <>
      <div className="grid grid-cols-4 gap-3">
        {kpis.map((k) => (
          <KpiCard key={k.key} label={k.label} value={k.value} trend={k.trend} status={k.status as Status} explanation={k.explanation} />
        ))}
      </div>

      <div className="grid grid-cols-[1fr_1.2fr] gap-4">
        <SectionCard title="Funil de IA por estágio" subtitle="R$ M">
          <FunnelChart series={funnelSeries} />
        </SectionCard>
        <SectionCard title="Pipeline por setor — propensão × maturidade de dados">
          <SectorScatterChart series={scatterSeries} />
        </SectionCard>
      </div>

      <div className="grid grid-cols-[1.4fr_1fr] gap-4">
        <SectionCard title="Top oportunidades — quick wins de referência">
          <SimpleTable
            columns={[
              { header: "CLIENTE", width: "1fr", render: (r) => <span className="font-sans text-xs font-semibold text-white">{r.client}</span> },
              { header: "SOLUÇÃO", width: ".7fr", render: (r) => <span className="font-sans text-[11px] text-[#9CA3B8]">{r.solution}</span> },
              { header: "VALOR", width: ".5fr", render: (r) => <span className="font-mono text-[11px] text-[#C4B5FD]">{r.value}</span> },
              { header: "ESTÁGIO / PRÓXIMO PASSO", width: "1.5fr", render: (r) => <span className="font-sans text-[11.5px] text-[#C9CBDA]">{r.stage}</span> },
              { header: "FECH. EST.", width: ".5fr", render: (r) => <span className="font-mono text-[11px] text-[#9CA3B8]">{r.estimatedClose}</span> },
            ]}
            rows={opportunities}
          />
        </SectionCard>
        <PredictiveInsights title="Leitura preditiva — pipeline" insights={insights} />
      </div>
    </>
  );
}
