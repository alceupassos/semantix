export function PageHeader({
  title,
  titleEn,
  dateLabel,
  health,
  attentionCount,
  pendingDecisions,
}: {
  title: string;
  titleEn: string;
  dateLabel: string;
  health: string;
  attentionCount: string;
  pendingDecisions: string;
}) {
  return (
    <div className="flex flex-none items-end justify-between px-[30px] pb-3.5 pt-5">
      <div>
        <div className="font-mono text-[10.5px] tracking-[0.08em] text-[#6B7089]">{dateLabel}</div>
        <div className="mt-[3px] font-sans text-2xl font-bold tracking-tight text-white">
          {title} <span className="font-sans text-[12.5px] font-normal text-[#6B7089]">{titleEn}</span>
        </div>
      </div>
      <div className="flex gap-6 text-right">
        <div>
          <div className="font-sans text-[10px] text-[#6B7089]">Saúde da integração</div>
          <div className="font-sans text-lg font-bold text-[#34D399]">{health}</div>
        </div>
        <div>
          <div className="font-sans text-[10px] text-[#6B7089]">Pontos em atenção</div>
          <div className="font-sans text-lg font-bold text-[#F59E0B]">{attentionCount}</div>
        </div>
        <div>
          <div className="font-sans text-[10px] text-[#6B7089]">Decisões pendentes</div>
          <div className="font-sans text-lg font-bold text-white">{pendingDecisions}</div>
        </div>
      </div>
    </div>
  );
}
