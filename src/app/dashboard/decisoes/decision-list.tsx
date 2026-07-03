"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MarkdownMessage } from "@/components/chat/markdown-message";
import { statusColors } from "@/components/dashboard/status-colors";

export interface DecisionView {
  id: string;
  title: string;
  context: string;
  options: string | null;
  owner: string;
  deadline: string | null;
  impact: string | null;
  status: "pendente" | "decidida" | "adiada";
  decision: string | null;
  aiAnalysis: string | null;
}

const STATUS_STYLE: Record<string, { label: string; color: string }> = {
  pendente: { label: "PENDENTE", color: statusColors.atencao },
  decidida: { label: "DECIDIDA", color: statusColors.positivo },
  adiada: { label: "ADIADA", color: statusColors.neutro },
};

export function DecisionList({ decisions }: { decisions: DecisionView[] }) {
  const router = useRouter();
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [analyzingId, setAnalyzingId] = useState<string | null>(null);
  const [decidingId, setDecidingId] = useState<string | null>(null);
  const [decisionDraft, setDecisionDraft] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function analyze(id: string) {
    setAnalyzingId(id);
    setError(null);
    const res = await fetch(`/api/decisions/${id}/analyze`, { method: "POST" });
    setAnalyzingId(null);
    if (!res.ok) {
      const body = await res.json().catch(() => null);
      setError(body?.error ?? "Falha ao gerar a análise.");
      return;
    }
    setExpandedId(id);
    router.refresh();
  }

  async function decide(id: string) {
    if (!decisionDraft.trim()) return;
    setError(null);
    let res: Response;
    try {
      res = await fetch(`/api/decisions/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ decision: decisionDraft }),
      });
    } catch {
      setError("Falha de rede ao registrar a decisão.");
      return;
    }
    if (!res.ok) {
      const body = await res.json().catch(() => null);
      setError(body?.error ?? "Falha ao registrar a decisão.");
      return;
    }
    setDecidingId(null);
    setDecisionDraft("");
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-3">
      {error && <p className="font-sans text-[11px] text-[#F87171]">{error}</p>}
      {decisions.map((d) => {
        const style = STATUS_STYLE[d.status];
        const isExpanded = expandedId === d.id;
        return (
          <div key={d.id} className="rounded-xl border border-border bg-[#12141F] p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-[9.5px] font-bold tracking-wide" style={{ color: style.color }}>
                    {style.label}
                  </span>
                  {d.deadline && (
                    <span className="font-mono text-[9.5px] text-[#6B7089]">
                      PRAZO {new Date(d.deadline).toLocaleDateString("pt-BR", { day: "2-digit", month: "short" }).toUpperCase()}
                    </span>
                  )}
                  <span className="font-mono text-[9.5px] text-[#6B7089]">DONO: {d.owner}</span>
                </div>
                <div className="mt-1 font-sans text-[13.5px] font-semibold text-white">{d.title}</div>
                <p className="mt-1 font-sans text-[11.5px] leading-relaxed text-[#C9CBDA]">{d.context}</p>
                {d.options && (
                  <p className="mt-1.5 font-sans text-[11px] leading-relaxed text-[#9CA3B8]">
                    <span className="font-semibold text-[#C4B5FD]">Opções: </span>
                    {d.options}
                  </p>
                )}
                {d.impact && (
                  <p className="mt-1 font-mono text-[10px] text-[#F59E0B]">IMPACTO: {d.impact}</p>
                )}
                {d.decision && (
                  <p className="mt-2 rounded-lg border border-[#34D39955] bg-[#34D39910] px-3 py-2 font-sans text-[11.5px] text-[#C9CBDA]">
                    <span className="font-semibold text-[#34D399]">Decisão tomada: </span>
                    {d.decision}
                  </p>
                )}
              </div>
              <div className="flex flex-none flex-col gap-2">
                <button
                  onClick={() => (d.aiAnalysis && !isExpanded ? setExpandedId(d.id) : analyze(d.id))}
                  disabled={analyzingId === d.id}
                  className="rounded-md border border-[#3B2A66] bg-[rgba(124,58,237,.18)] px-3.5 py-1.5 font-sans text-[11px] font-semibold text-[#C4B5FD] disabled:opacity-50"
                >
                  {analyzingId === d.id ? "Analisando…" : d.aiAnalysis ? (isExpanded ? "Reanalisar com IA" : "Ver análise da IA") : "Analisar com IA"}
                </button>
                {d.status === "pendente" && (
                  <button
                    onClick={() => setDecidingId(decidingId === d.id ? null : d.id)}
                    className="rounded-md border border-[#34D39955] px-3.5 py-1.5 font-sans text-[11px] font-semibold text-[#34D399]"
                  >
                    Marcar decidida
                  </button>
                )}
              </div>
            </div>

            {isExpanded && d.aiAnalysis && (
              <div className="mt-3 rounded-lg border border-[#3B2A66] bg-[#0B0D14] p-4">
                <div className="mb-2 flex items-baseline justify-between">
                  <span className="font-mono text-[9.5px] tracking-[0.12em] text-[#C4B5FD]">
                    ANÁLISE C.A.I.O. · RECOMENDAÇÃO ESTRUTURADA
                  </span>
                  <button onClick={() => setExpandedId(null)} className="font-sans text-[10.5px] text-[#6B7089]">
                    Recolher ✕
                  </button>
                </div>
                <MarkdownMessage content={d.aiAnalysis} />
              </div>
            )}

            {decidingId === d.id && (
              <div className="mt-3 flex items-center gap-2">
                <input
                  value={decisionDraft}
                  onChange={(e) => setDecisionDraft(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && decide(d.id)}
                  placeholder="O que foi decidido?"
                  className="flex-1 rounded-md border border-border bg-transparent px-3 py-2 font-sans text-sm text-[#E8E8F0] outline-none focus:border-[#34D399]"
                />
                <button
                  onClick={() => decide(d.id)}
                  className="rounded-md bg-[#34D399] px-4 py-2 font-sans text-xs font-semibold text-[#0B0D14]"
                >
                  Confirmar
                </button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
