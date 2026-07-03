import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card";
import { statusColors, type Status } from "./status-colors";

export function KpiCard({
  label,
  value,
  trend,
  status = "neutro",
  explanation,
  onClick,
}: {
  label: string;
  value: string;
  trend?: string | null;
  status?: Status;
  /** Hover card body: what this metric means + the predictive angle to watch. */
  explanation?: string | null;
  onClick?: () => void;
}) {
  const isAttention = status === "atencao" || status === "critico";
  const card = (
    <div
      onClick={onClick}
      className="rounded-[10px] border bg-[#12141F] px-4 py-3.5"
      style={{
        borderColor: isAttention ? `${statusColors[status]}55` : "#262A3D",
        cursor: onClick ? "pointer" : explanation ? "help" : undefined,
      }}
    >
      <div className="font-sans text-[10.5px] text-[#9CA3B8]">{label}</div>
      <div className="mt-1 font-sans text-2xl font-bold text-white">{value}</div>
      {trend && (
        <div className="font-sans text-[10.5px] font-medium" style={{ color: statusColors[status] }}>
          {trend}
        </div>
      )}
    </div>
  );

  if (!explanation) return card;

  return (
    <HoverCard>
      <HoverCardTrigger delay={200} render={card} />
      <HoverCardContent className="w-80 border-[#3B2A66] bg-[#12141F] p-4" side="bottom" align="start">
        <div className="font-sans text-xs font-semibold text-white">{label}</div>
        <p className="mt-1.5 font-sans text-[11.5px] leading-relaxed text-[#C9CBDA]">{explanation}</p>
        <div className="mt-2.5 font-mono text-[9px] tracking-[0.1em] text-[#C4B5FD]">
          AGENTE SP · LEITURA DO INDICADOR
        </div>
      </HoverCardContent>
    </HoverCard>
  );
}
