import { getChartSeries, getKpisByModule, getLegacyAccounts, getPredictiveInsights } from "@/lib/db/queries/dashboard";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { SectionCard } from "@/components/dashboard/section-card";
import { PredictiveInsights } from "@/components/dashboard/predictive-insights";
import { SimpleTable } from "@/components/dashboard/simple-table";
import { NpsTrendChart, ArrBySectorChart } from "./charts";
import type { Status } from "@/components/dashboard/status-colors";

export default async function ClientesPage() {
  const [kpis, insights, accounts, npsSeries, arrSeries] = await Promise.all([
    getKpisByModule("clients"),
    getPredictiveInsights("clients"),
    getLegacyAccounts(),
    getChartSeries("nps_monthly"),
    getChartSeries("arr_by_sector"),
  ]);

  return (
    <>
      <div className="grid grid-cols-4 gap-3">
        {kpis.map((k) => (
          <KpiCard key={k.key} label={k.label} value={k.value} trend={k.trend} status={k.status as Status} explanation={k.explanation} />
        ))}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <SectionCard title="NPS legado — mensal desde o closing">
          <NpsTrendChart series={npsSeries} />
        </SectionCard>
        <SectionCard title="ARR legado por setor" subtitle="R$ M · % COM VENCIMENTO Q4 SEM TRAVA">
          <ArrBySectorChart series={arrSeries} />
        </SectionCard>
      </div>

      <div className="grid grid-cols-[1.4fr_1fr] gap-4">
        <SectionCard title="Contas em atenção — plano de blindagem">
          <SimpleTable
            columns={[
              { header: "CONTA", width: "1fr", render: (r) => <span className="font-sans text-xs font-semibold text-white">{r.account}</span> },
              { header: "SETOR", width: ".6fr", render: (r) => <span className="font-mono text-[11px] text-[#9CA3B8]">{r.sector}</span> },
              { header: "ARR", width: ".6fr", render: (r) => <span className="font-mono text-[11px] text-[#9CA3B8]">{r.arr}</span> },
              { header: "SITUAÇÃO", width: "1.7fr", render: (r) => <span className="font-sans text-[11.5px] text-[#C9CBDA]">{r.situation}</span> },
              { header: "EXEC. RESP.", width: ".6fr", render: (r) => <span className="font-mono text-[11px] text-[#9CA3B8]">{r.owner}</span> },
            ]}
            rows={accounts}
          />
        </SectionCard>
        <PredictiveInsights title="Leitura preditiva — clientes" insights={insights} />
      </div>
    </>
  );
}
