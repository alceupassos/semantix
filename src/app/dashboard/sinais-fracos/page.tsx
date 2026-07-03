import { getPredictiveInsights, getWeakSignals } from "@/lib/db/queries/dashboard";
import { SectionCard } from "@/components/dashboard/section-card";
import { PredictiveInsights } from "@/components/dashboard/predictive-insights";
import { WeakSignalForm } from "./weak-signal-form";
import { SignalsByTagChart, SignalsByWeekChart } from "./charts";
import { statusColors } from "@/components/dashboard/status-colors";

const TAG_COLOR: Record<string, string> = {
  cliente: statusColors.atencao,
  time: statusColors.critico,
  concorrente: "#22D3EE",
  regulatorio: "#C4B5FD",
  novo: "#22D3EE",
};

const TAG_LABEL: Record<string, string> = {
  cliente: "CLIENTE",
  time: "TIME",
  concorrente: "CONCORRENTE",
  regulatorio: "REGULATÓRIO",
  novo: "NOVO",
};

function isoWeekLabel(date: Date): string {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const week = Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `S${week}`;
}

export default async function SinaisFracosPage() {
  const [signals, insights] = await Promise.all([
    getWeakSignals(),
    getPredictiveInsights("weak_signals"),
  ]);
  const sorted = [...signals].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

  const tagCounts: Record<string, number> = {};
  for (const s of signals) tagCounts[s.tag] = (tagCounts[s.tag] ?? 0) + 1;

  const weekCounts = new Map<string, number>();
  for (const s of [...signals].sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())) {
    const label = isoWeekLabel(s.createdAt);
    weekCounts.set(label, (weekCounts.get(label) ?? 0) + 1);
  }
  const weeks = [...weekCounts.entries()].map(([label, count]) => ({ label, count }));

  return (
    <>
      <WeakSignalForm />

      <div className="grid grid-cols-2 gap-4">
        <SectionCard title="Sinais por categoria" subtitle="DESDE O CLOSING">
          <SignalsByTagChart counts={tagCounts} />
        </SectionCard>
        <SectionCard title="Ritmo de registro" subtitle="SINAIS POR SEMANA">
          <SignalsByWeekChart weeks={weeks} />
        </SectionCard>
      </div>

      <SectionCard title="Sinais registrados — classificados pelo Agente SP">
        <div className="flex flex-col">
          {sorted.map((s) => (
            <div key={s.id} className="flex gap-3.5 border-b border-[#1C1F2E] py-2.5 last:border-b-0">
              <span className="w-[52px] flex-none pt-0.5 font-mono text-[10px] text-[#6B7089]">
                {s.createdAt.toLocaleDateString("pt-BR", { day: "2-digit", month: "short" }).toUpperCase()}
              </span>
              <span className="w-[88px] flex-none pt-0.5 font-mono text-[10px] font-semibold" style={{ color: TAG_COLOR[s.tag] }}>
                {TAG_LABEL[s.tag]}
              </span>
              <div className="min-w-0">
                <div className="font-sans text-[12.5px] leading-relaxed text-[#E8E8F0]">{s.text}</div>
                {s.analysis && (
                  <div className="mt-0.5 font-sans text-[11px] leading-relaxed text-[#8B7BB8]">{s.analysis}</div>
                )}
              </div>
            </div>
          ))}
        </div>
      </SectionCard>

      <PredictiveInsights title="Leitura preditiva — sinais fracos" insights={insights} />
    </>
  );
}
