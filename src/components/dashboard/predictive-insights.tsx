import { statusColors, type Status } from "./status-colors";

interface Insight {
  id: string;
  probabilityLabel: string;
  status: string;
  text: string;
}

export function PredictiveInsights({
  title = "Leitura preditiva",
  insights,
}: {
  title?: string;
  insights: Insight[];
}) {
  return (
    <div className="flex flex-col gap-2 rounded-xl border border-[#3B2A66] bg-[#12141F] p-4">
      <div className="flex items-baseline justify-between">
        <div className="font-sans text-[13px] font-semibold text-[#C4B5FD]">{title}</div>
        <div className="font-mono text-[10px] text-muted-foreground">AGENTE SP · 30 DIAS</div>
      </div>
      {insights.map((p) => (
        <div key={p.id} className="flex gap-3 rounded-lg border border-[#262A3D] bg-[#0B0D14] px-3 py-2.5">
          <span
            className="flex-none pt-px font-mono text-[13px] font-bold"
            style={{ color: statusColors[p.status as Status] ?? statusColors.neutro }}
          >
            {p.probabilityLabel}
          </span>
          <span className="font-sans text-[11.5px] leading-relaxed text-[#C9CBDA]">{p.text}</span>
        </div>
      ))}
    </div>
  );
}
