import { getChartSeries, getMilestones, getPredictiveInsights } from "@/lib/db/queries/dashboard";
import { SectionCard } from "@/components/dashboard/section-card";
import { SimpleTable } from "@/components/dashboard/simple-table";
import { PredictiveInsights } from "@/components/dashboard/predictive-insights";
import { BurnUpChart, TrackStatusChart } from "./charts";
import { statusColors } from "@/components/dashboard/status-colors";

const STATUS_COLOR: Record<string, string> = {
  no_prazo: statusColors.positivo,
  em_risco: statusColors.atencao,
  atrasado: statusColors.critico,
  concluido: statusColors.positivo,
};

const STATUS_LABEL: Record<string, string> = {
  no_prazo: "No prazo",
  em_risco: "Em risco",
  atrasado: "Atrasado",
  concluido: "Concluído",
};

export default async function Plano100DiasPage() {
  const [milestones, insights, burnUpSeries, trackSeries] = await Promise.all([
    getMilestones(),
    getPredictiveInsights("p100"),
    getChartSeries("burn_up"),
    getChartSeries("track_status"),
  ]);

  return (
    <>
      <div className="grid grid-cols-2 gap-4">
        <SectionCard title="Burn-up de milestones — plano vs realizado">
          <BurnUpChart series={burnUpSeries} />
        </SectionCard>
        <SectionCard title="Status por trilha de integração">
          <TrackStatusChart series={trackSeries} />
        </SectionCard>
      </div>

      <SectionCard title="Milestones críticos — próximos 30 dias">
        <SimpleTable
          columns={[
            { header: "ID", width: ".5fr", render: (r) => <span className="font-mono text-[11px] font-semibold text-[#C4B5FD]">{r.code}</span> },
            { header: "MILESTONE", width: "1.6fr", render: (r) => <span className="font-sans text-xs font-semibold text-white">{r.name}</span> },
            { header: "TRILHA", width: ".8fr", render: (r) => <span className="font-sans text-[11px] text-[#9CA3B8]">{r.track}</span> },
            {
              header: "PRAZO",
              width: ".6fr",
              render: (r) => (
                <span className="font-mono text-[11px] text-[#9CA3B8]">
                  {r.dueDate ? new Date(r.dueDate).toLocaleDateString("pt-BR", { day: "2-digit", month: "short" }).toUpperCase() : "—"}
                </span>
              ),
            },
            {
              header: "STATUS / DEPENDÊNCIA",
              width: "1.2fr",
              render: (r) => (
                <span className="font-sans text-[11.5px] font-medium" style={{ color: STATUS_COLOR[r.status] }}>
                  {r.statusNote ?? STATUS_LABEL[r.status]}
                </span>
              ),
            },
          ]}
          rows={milestones}
        />
      </SectionCard>

      <PredictiveInsights title="Leitura preditiva — 100 dias" insights={insights} />
    </>
  );
}
