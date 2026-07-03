import { getPredictiveInsights, getRisks } from "@/lib/db/queries/dashboard";
import { SectionCard } from "@/components/dashboard/section-card";
import { SimpleTable } from "@/components/dashboard/simple-table";
import { PredictiveInsights } from "@/components/dashboard/predictive-insights";
import { RiskMatrixChart } from "./charts";
import { statusColors } from "@/components/dashboard/status-colors";

const STATUS_COLOR: Record<string, string> = {
  atencao: statusColors.atencao,
  sob_controle: statusColors.positivo,
  critico: statusColors.critico,
};

const STATUS_LABEL: Record<string, string> = {
  atencao: "Atenção",
  sob_controle: "Sob controle",
  critico: "Crítico",
};

export default async function RiscosPage() {
  const [risks, insights] = await Promise.all([getRisks(), getPredictiveInsights("risks")]);

  return (
    <>
      <div className="grid grid-cols-[1fr_1.5fr] gap-4">
        <SectionCard title="Matriz probabilidade × impacto">
          <RiskMatrixChart risks={risks} />
        </SectionCard>
        <SectionCard title="Top 5 riscos de integração — owner e mitigação">
          <SimpleTable
            columns={[
              { header: "#", width: ".4fr", render: (r) => <span className="font-mono text-xs font-bold" style={{ color: STATUS_COLOR[r.status] }}>R{r.number}</span> },
              { header: "RISCO", width: "1.5fr", render: (r) => <span className="font-sans text-xs font-semibold text-white">{r.name}</span> },
              { header: "OWNER", width: ".6fr", render: (r) => <span className="font-mono text-[11px] text-[#9CA3B8]">{r.owner}</span> },
              { header: "STATUS", width: ".6fr", render: (r) => <span className="font-sans text-[11px] font-semibold" style={{ color: STATUS_COLOR[r.status] }}>{STATUS_LABEL[r.status]}</span> },
              { header: "MITIGAÇÃO EM CURSO", width: "1.6fr", render: (r) => <span className="font-sans text-[11.5px] text-[#C9CBDA]">{r.mitigation}</span> },
            ]}
            rows={risks}
          />
        </SectionCard>
      </div>

      <PredictiveInsights title="Leitura preditiva — riscos de segunda ordem (o que ainda não está na matriz)" insights={insights} />
    </>
  );
}
