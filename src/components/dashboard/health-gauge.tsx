export function HealthGauge({ value, trend, stableCount, attentionCount }: {
  value: number;
  trend: string;
  stableCount: number;
  attentionCount: number;
}) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-border bg-[#12141F] p-5">
      <div className="self-start font-mono text-[9.5px] tracking-[0.14em] text-[#6B7089]">
        SAÚDE DA INTEGRAÇÃO
      </div>
      <div
        className="mt-0.5 flex h-[158px] w-[158px] flex-col items-center justify-center rounded-full"
        style={{
          background: "radial-gradient(circle at 38% 32%, #8B5CF6, #4C1D95 70%)",
          animation: "pulse-health 3s ease-out infinite",
        }}
      >
        <div className="font-sans text-[42px] font-extrabold tracking-tight text-white">{value}</div>
        <div className="font-mono text-[9.5px] tracking-[0.1em] text-[#DDD6FE]">/ 100 · {trend}</div>
      </div>
      <div className="flex gap-3.5">
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[#34D399]" />
          <span className="font-sans text-[10.5px] text-[#9CA3B8]">{stableCount} estáveis</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[#F59E0B]" />
          <span className="font-sans text-[10.5px] text-[#9CA3B8]">{attentionCount} em atenção</span>
        </div>
      </div>
      <div className="w-full border-t border-[#262A3D] pt-2.5 font-sans text-[11px] leading-relaxed text-[#9CA3B8]">
        Índice composto: talentos, clientes, pipeline de IA, cultura, prazo e riscos. Recalculado a
        cada ciclo de dados.
      </div>
    </div>
  );
}
