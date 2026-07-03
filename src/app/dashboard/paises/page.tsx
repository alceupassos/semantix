import { getCountries, getPredictiveInsights } from "@/lib/db/queries/dashboard";
import { SectionCard } from "@/components/dashboard/section-card";
import { SimpleTable } from "@/components/dashboard/simple-table";
import { PredictiveInsights } from "@/components/dashboard/predictive-insights";
import { RevenueByCountryChart, CountryHealthChart } from "./charts";
import { statusColors } from "@/components/dashboard/status-colors";

export default async function PaisesPage() {
  const [countries, insights] = await Promise.all([getCountries(), getPredictiveInsights("geo")]);

  return (
    <>
      <div className="grid grid-cols-2 gap-4">
        <SectionCard title="Receita por país" subtitle="% OPERAÇÃO COMBINADA">
          <RevenueByCountryChart countries={countries} />
        </SectionCard>
        <SectionCard title="Saúde por país — retenção × NPS × pipeline">
          <CountryHealthChart countries={countries} />
        </SectionCard>
      </div>

      <SectionCard title="Painel por país">
        <SimpleTable
          columns={[
            { header: "PAÍS", width: ".8fr", render: (r) => <span className="font-sans text-xs font-semibold text-white">{r.name}</span> },
            { header: "RECEITA", width: ".7fr", render: (r) => <span className="font-mono text-[11px] text-[#9CA3B8]">{r.revenuePct}%</span> },
            {
              header: "RETENÇÃO",
              width: ".7fr",
              render: (r) => (
                <span className="font-mono text-[11px]" style={{ color: Number(r.retentionPct) < 92 ? statusColors.critico : statusColors.positivo }}>
                  {r.retentionPct}%
                </span>
              ),
            },
            { header: "NPS", width: ".6fr", render: (r) => <span className="font-mono text-[11px] text-[#9CA3B8]">{r.nps}</span> },
            { header: "PIPELINE IA", width: ".8fr", render: (r) => <span className="font-mono text-[11px] text-[#C4B5FD]">{r.aiPipeline}</span> },
            { header: "LEITURA", width: "1.6fr", render: (r) => <span className="font-sans text-[11.5px] text-[#C9CBDA]">{r.reading}</span> },
          ]}
          rows={countries}
        />
      </SectionCard>

      <PredictiveInsights title="Leitura preditiva — países" insights={insights} />
    </>
  );
}
