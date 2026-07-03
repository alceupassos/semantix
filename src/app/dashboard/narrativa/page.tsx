import { getAgendaItems, getChartSeries, getKpisByModule, getPredictiveInsights } from "@/lib/db/queries/dashboard";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { SectionCard } from "@/components/dashboard/section-card";
import { PredictiveInsights } from "@/components/dashboard/predictive-insights";
import { ShareOfVoiceChart } from "./charts";
import type { Status } from "@/components/dashboard/status-colors";

export default async function NarrativaPage() {
  const [kpis, agenda, insights, sovSeries] = await Promise.all([
    getKpisByModule("narrative"),
    getAgendaItems(),
    getPredictiveInsights("narrative"),
    getChartSeries("share_of_voice"),
  ]);

  return (
    <>
      <div className="grid grid-cols-4 gap-3">
        {kpis.map((k) => (
          <KpiCard key={k.key} label={k.label} value={k.value} trend={k.trend} status={k.status as Status} explanation={k.explanation} />
        ))}
      </div>

      <div className="grid grid-cols-[1.2fr_1fr] gap-4">
        <SectionCard title="Share of voice — Semantix vs concorrentes" subtitle="IA ENTERPRISE LATAM">
          <ShareOfVoiceChart series={sovSeries} />
        </SectionCard>
        <SectionCard title="Agenda pública e movimentos de mercado">
          <div className="flex flex-col">
            {agenda.map((a) => (
              <div key={a.id} className="flex gap-3 border-b border-[#1C1F2E] py-2.5 last:border-b-0">
                <span className="w-[52px] flex-none pt-0.5 font-mono text-[10px] font-medium text-[#C4B5FD]">
                  {new Date(a.eventDate).toLocaleDateString("pt-BR", { day: "2-digit", month: "short" }).toUpperCase()}
                </span>
                <div>
                  <div className="font-sans text-xs font-semibold text-white">{a.title}</div>
                  <div className="mt-px font-sans text-[11px] text-[#9CA3B8]">{a.detail}</div>
                </div>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>

      <PredictiveInsights title="Leitura preditiva — narrativa" insights={insights} />
    </>
  );
}
