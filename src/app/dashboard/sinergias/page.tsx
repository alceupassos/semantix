import { getSynergies } from "@/lib/db/queries/ma-modules";
import { getPredictiveInsights } from "@/lib/db/queries/dashboard";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { SectionCard } from "@/components/dashboard/section-card";
import { PredictiveInsights } from "@/components/dashboard/predictive-insights";
import { SimpleTable } from "@/components/dashboard/simple-table";
import { SynergyWaterfallChart } from "./charts";
import { statusColors } from "@/components/dashboard/status-colors";

const STATUS_STYLE: Record<string, { label: string; color: string }> = {
  no_plano: { label: "No plano", color: statusColors.positivo },
  em_risco: { label: "Em risco", color: statusColors.atencao },
  capturada: { label: "Capturada", color: statusColors.positivo },
};

const TYPE_LABEL: Record<string, string> = { receita: "RECEITA", custo: "CUSTO" };

export default async function SinergiasPage() {
  const [synergies, insights] = await Promise.all([getSynergies(), getPredictiveInsights("synergies")]);

  const totalTarget = synergies.reduce((acc, s) => acc + Number(s.targetValue), 0);
  const totalCaptured = synergies.reduce((acc, s) => acc + Number(s.capturedValue), 0);
  const capturePct = totalTarget > 0 ? Math.round((totalCaptured / totalTarget) * 100) : 0;
  const atRisk = synergies.filter((s) => s.status === "em_risco");

  const waterfallItems = synergies.map((s) => ({
    name: s.name,
    captured: Number(s.capturedValue),
    gap: Math.max(0, Number(s.targetValue) - Number(s.capturedValue)),
  }));

  return (
    <>
      <div className="grid grid-cols-4 gap-3">
        <KpiCard
          label="Alvo total de sinergias"
          value={`R$ ${totalTarget.toFixed(0)}M`}
          trend="compromisso com o conselho"
          status="neutro"
          explanation="Somatório dos alvos de todas as sinergias do plano (receita + custo). É o número que sustenta a tese da aquisição perante o conselho e o mercado — benchmark de captura real: 18-24 meses."
        />
        <KpiCard
          label="Capturado até hoje"
          value={`R$ ${totalCaptured.toFixed(1)}M`}
          trend={`${capturePct}% do alvo`}
          status={capturePct >= 20 ? "positivo" : "atencao"}
          explanation="Valor de sinergia já convertido em resultado auditável (contrato assinado ou custo efetivamente reduzido — não pipeline, não intenção). A régua MERKO: sinergia sem dono, número e prazo é hipótese."
        />
        <KpiCard
          label="Sinergias em risco"
          value={String(atRisk.length)}
          trend={atRisk.map((s) => s.name.split(" ")[0]).join(" · ") || "nenhuma"}
          status={atRisk.length > 0 ? "atencao" : "positivo"}
          explanation="Sinergias cujo marco verificável está ameaçado. Concentração do alvo em poucas alavancas em risco é o padrão nº 1 de destruição de valor pós-M&A."
        />
        <KpiCard
          label="Mix receita × custo"
          value={`${synergies.filter((s) => s.type === "receita").length}R · ${synergies.filter((s) => s.type === "custo").length}C`}
          trend="receita captura 40-60%; custo 80-90%"
          status="neutro"
          explanation="Benchmark de 40+ integrações: sinergias de custo entregam 80-90% do prometido; de receita, 40-60% e mais lento. O mix atual pesa em receita — comunicar cenário-base com haircut é mais crível."
        />
      </div>

      <div className="grid grid-cols-[1.4fr_1fr] gap-4">
        <SectionCard title="Captura por sinergia — realizado vs alvo" subtitle="WATERFALL · R$ M">
          <SynergyWaterfallChart items={waterfallItems} />
        </SectionCard>
        <PredictiveInsights title="Leitura preditiva — sinergias" insights={insights} />
      </div>

      <SectionCard title="Tracker de sinergias — dono, valor, prazo e marco verificável">
        <SimpleTable
          columns={[
            { header: "SINERGIA", width: "1.4fr", render: (r) => <span className="font-sans text-xs font-semibold text-white">{r.name}</span> },
            { header: "TIPO", width: ".5fr", render: (r) => <span className="font-mono text-[10px] text-[#9CA3B8]">{TYPE_LABEL[r.type]}</span> },
            { header: "DONO", width: ".5fr", render: (r) => <span className="font-mono text-[11px] text-[#9CA3B8]">{r.owner}</span> },
            {
              header: "CAPTURA",
              width: "1fr",
              render: (r) => {
                const target = Number(r.targetValue);
                const captured = Number(r.capturedValue);
                const pct = target > 0 ? Math.min(100, (captured / target) * 100) : 0;
                return (
                  <div className="flex items-center gap-2">
                    <div className="h-1.5 w-20 overflow-hidden rounded-full bg-[#1C1F2E]">
                      <div className="h-full rounded-full bg-[#34D399]" style={{ width: `${pct}%` }} />
                    </div>
                    <span className="font-mono text-[10px] text-[#C4B5FD]">
                      R${captured.toFixed(1)}M / R${target.toFixed(0)}M
                    </span>
                  </div>
                );
              },
            },
            {
              header: "PRAZO",
              width: ".6fr",
              render: (r) => (
                <span className="font-mono text-[11px] text-[#9CA3B8]">
                  {r.deadline ? new Date(r.deadline).toLocaleDateString("pt-BR", { month: "short", year: "2-digit" }).toUpperCase() : "—"}
                </span>
              ),
            },
            { header: "MARCO VERIFICÁVEL", width: "1.6fr", render: (r) => <span className="font-sans text-[11px] text-[#C9CBDA]">{r.milestone}</span> },
            {
              header: "STATUS",
              width: ".6fr",
              render: (r) => (
                <span className="font-sans text-[11px] font-semibold" style={{ color: STATUS_STYLE[r.status].color }}>
                  {STATUS_STYLE[r.status].label}
                </span>
              ),
            },
          ]}
          rows={synergies}
        />
      </SectionCard>
    </>
  );
}
