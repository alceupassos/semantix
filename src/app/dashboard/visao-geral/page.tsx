import { getChartSeries, getHealthDimensions, getHealthForecast, getKpisByModule, getPredictiveInsights } from "@/lib/db/queries/dashboard";
import type { RetentionSeries } from "./charts";
import { HealthGauge } from "@/components/dashboard/health-gauge";
import { SectionCard } from "@/components/dashboard/section-card";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { PredictiveInsights } from "@/components/dashboard/predictive-insights";
import { IntroBlock } from "@/components/dashboard/intro-block";
import { AgentsShowcase } from "@/components/dashboard/agents-showcase";
import { RadarChart, ForecastChart, RetentionOverviewChart } from "./charts";
import type { Status } from "@/components/dashboard/status-colors";
import { getAllAgentProfiles } from "@/lib/agents/parse-persona";
import { AGENT_SLUGS, type AgentSlug } from "@/lib/agents/types";
import { toPublicProfile } from "@/components/agents/public-profile";

export default async function VisaoGeralPage() {
  const [dimensions, forecast, kpis, insights, retentionSeries] = await Promise.all([
    getHealthDimensions(),
    getHealthForecast(),
    getKpisByModule("overview"),
    getPredictiveInsights("overview"),
    getChartSeries("retention_forecast"),
  ]);

  const profiles = getAllAgentProfiles();
  const agentsBySlug = Object.fromEntries(AGENT_SLUGS.map((s) => [s, toPublicProfile(profiles[s])])) as Record<
    AgentSlug,
    ReturnType<typeof toPublicProfile>
  >;

  const semaforos = kpis.filter((k) => k.key.startsWith("semaforo_"));
  const attentionCount = semaforos.filter((s) => s.status === "atencao" || s.status === "critico").length;
  const stableCount = semaforos.length - attentionCount;

  return (
    <>
      <IntroBlock />
      <AgentsShowcase agentsBySlug={agentsBySlug} />

      <div className="grid grid-cols-[300px_1fr_1fr] gap-4">
        <HealthGauge value={82} trend="▲ +2 SEM." stableCount={stableCount} attentionCount={attentionCount} />
        <SectionCard title="Dimensões do organismo" subtitle="ATUAL VS META D-100">
          <RadarChart dimensions={dimensions} />
        </SectionCard>
        <SectionCard title="Índice de saúde — projeção 4 semanas" subtitle="IC 80%">
          <ForecastChart weeks={forecast} />
        </SectionCard>
      </div>

      <div className="grid grid-cols-6 gap-3">
        {semaforos.map((s) => (
          <KpiCard key={s.key} label={s.label} value={s.value} trend={s.trend} status={s.status as Status} explanation={s.explanation} />
        ))}
      </div>

      <div className="grid grid-cols-[1.1fr_1.2fr] gap-4">
        <SectionCard title="Retenção de talentos-chave — realizado e projeção" subtitle="FORECAST 90D · IC 80%">
          <RetentionOverviewChart series={retentionSeries as unknown as RetentionSeries} />
        </SectionCard>
        <PredictiveInsights insights={insights} />
      </div>
    </>
  );
}
