import { SidebarNav } from "@/components/dashboard/sidebar-nav";
import { Ticker } from "@/components/dashboard/ticker";
import { DashboardHeaderClient } from "@/components/dashboard/dashboard-header-client";
import { OracleBar } from "@/components/dashboard/oracle-bar";
import { AgentLauncher } from "@/components/dashboard/agent-launcher";
import { getAllKpis } from "@/lib/db/queries/dashboard";
import { countPendingDecisions } from "@/lib/db/queries/ma-modules";
import { getAllAgentProfiles } from "@/lib/agents/parse-persona";
import { AGENT_SLUGS } from "@/lib/agents/types";
import { toPublicProfile } from "@/components/agents/public-profile";

// This cockpit reads live PMI data (KPIs, weak signals, documents) on every
// request — never prerender it statically, or edits made through the UI
// (weak-signal form, document upload) would appear to silently not persist.
export const dynamic = "force-dynamic";

function kpi(all: Awaited<ReturnType<typeof getAllKpis>>, key: string) {
  return all.find((k) => k.key === key);
}

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [allKpis, pendingDecisionsCount, profiles] = await Promise.all([
    getAllKpis(),
    countPendingDecisions(),
    Promise.resolve(getAllAgentProfiles()),
  ]);
  const agentsBySlug = Object.fromEntries(AGENT_SLUGS.map((s) => [s, toPublicProfile(profiles[s])])) as Record<
    (typeof AGENT_SLUGS)[number],
    ReturnType<typeof toPublicProfile>
  >;

  const retencao = kpi(allKpis, "retencao_chave");
  const nps = kpi(allKpis, "nps_base_legada");
  const pipeline = kpi(allKpis, "pipeline_total_ia");
  const stix = kpi(allKpis, "stix_30d");
  const enps = kpi(allKpis, "semaforo_cultura");
  const health = kpi(allKpis, "saude_integracao");
  const attention = kpi(allKpis, "pontos_atencao");

  const tickerItems = [
    { text: `RETENÇÃO-CHAVE ${retencao?.value ?? "—"}` },
    { text: `NPS LEGADO ${nps?.value ?? "—"}` },
    { text: `PIPELINE IA ${pipeline?.value ?? "—"}` },
    { text: `STIX.F ${stix?.value ?? "—"}`, color: "#34D399" },
    { text: "ATENÇÃO: RETENÇÃO ARGENTINA", color: "#F59E0B" },
    { text: "ACCENTURE ANUNCIA HUB DE IA EM SP", color: "#F87171" },
    { text: `eNPS COMBINADO ${enps?.value ?? "—"}` },
  ];

  return (
    <div className="flex min-h-screen">
      <SidebarNav />
      <div className="flex min-w-0 flex-1 flex-col">
        <Ticker items={tickerItems} />
        <DashboardHeaderClient
          dateLabel="QUI 03 JUL 2026 · DIA 64 DE 100 · OPERAÇÃO COMBINADA"
          health={health?.value ?? "—"}
          attentionCount={attention?.value ?? "—"}
          pendingDecisions={String(pendingDecisionsCount)}
        />
        <AgentLauncher agentsBySlug={agentsBySlug} />
        <div className="flex flex-1 flex-col gap-4 px-[30px] pb-5 pt-2">{children}</div>
        <OracleBar agentsBySlug={agentsBySlug} />
      </div>
    </div>
  );
}
