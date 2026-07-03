import { getBriefings } from "@/lib/db/queries/ma-modules";
import { BriefingClient, type BriefingView } from "./briefing-client";

export default async function BriefingPage() {
  const briefings = await getBriefings();
  const views: BriefingView[] = briefings.map((b) => ({
    id: b.id,
    weekLabel: b.weekLabel,
    content: b.content,
    createdAt: b.createdAt.toISOString(),
  }));

  return (
    <>
      <p className="font-sans text-[11.5px] leading-relaxed text-[#9CA3B8]">
        O briefing agrega em uma página os dados reais de todos os módulos do cockpit — indicadores,
        decisões pendentes, milestones em risco, talentos críticos, sinergias e sinais fracos — no
        formato de 5 blocos que o CEO consegue ler em 3 minutos antes da reunião semanal.
      </p>
      <BriefingClient briefings={views} />
    </>
  );
}
