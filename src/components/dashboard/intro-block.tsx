const MILESTONES = [
  { label: "ASSINATURA", date: "26 DEZ 25", state: "past" as const },
  { label: "CLOSING", date: "30 ABR 26", state: "past" as const },
  { label: "HOJE · D-64", date: "03 JUL 26", state: "now" as const },
  { label: "FIM DOS 100 DIAS", date: "08 AGO 26", state: "future" as const },
  { label: "META SINERGIAS", date: "ABR 27", state: "future" as const },
];

/**
 * Landing block at the top of Visão Geral — orients a first-time visitor
 * (e.g. a board member dropping in) on what this cockpit tracks and where
 * the deal stands today. Server component: static copy, no interactivity.
 */
export function IntroBlock() {
  return (
    <div className="rounded-xl border border-border bg-[#12141F] p-5">
      <div className="font-sans text-[15px] font-bold text-white">
        Cockpit de Integração — Semantix × Atos South America
      </div>
      <p className="mt-2 max-w-4xl font-sans text-[12.5px] leading-relaxed text-[#9CA3B8]">
        Este cockpit acompanha em tempo real a integração pós-fusão da aquisição das operações da
        Atos na América do Sul pela Semantix (closing em 30/04/2026, ~2.800 profissionais, 6
        países), hoje no dia 64 do plano de 100 dias. Cobre talentos, clientes legados, pipeline
        de IA, riscos, sinergias e decisões — com leitura preditiva do Agente Strategy Partners
        em cada módulo.
      </p>

      <div className="mt-5 flex items-center">
        {MILESTONES.map((m, i) => (
          <div key={m.label} className="flex flex-1 items-center last:flex-none">
            <div className="flex flex-col items-center gap-1.5">
              <div
                className="h-3 w-3 rounded-full border-2"
                style={{
                  borderColor: m.state === "future" ? "#3A3F52" : "#7C3AED",
                  backgroundColor: m.state === "future" ? "transparent" : "#7C3AED",
                  animation: m.state === "now" ? "pulse-health 2s ease-out infinite" : undefined,
                }}
              />
              <div
                className="whitespace-nowrap font-mono text-[9.5px] font-medium tracking-[0.08em]"
                style={{ color: m.state === "future" ? "#6B7089" : m.state === "now" ? "#C4B5FD" : "#9CA3B8" }}
              >
                {m.label}
              </div>
              <div className="whitespace-nowrap font-mono text-[9px] text-[#6B7089]">{m.date}</div>
            </div>
            {i < MILESTONES.length - 1 && (
              <div
                className="mx-1.5 h-px flex-1"
                style={{
                  backgroundColor: m.state === "future" ? "#262A3D" : "#7C3AED",
                  opacity: m.state === "future" ? 1 : 0.5,
                }}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
