"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MarkdownMessage } from "@/components/chat/markdown-message";

export interface BriefingView {
  id: string;
  weekLabel: string;
  content: string;
  createdAt: string;
}

export function BriefingClient({ briefings }: { briefings: BriefingView[] }) {
  const router = useRouter();
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(briefings[0]?.id ?? null);
  const selected = briefings.find((b) => b.id === selectedId) ?? briefings[0] ?? null;

  async function generate() {
    setGenerating(true);
    setError(null);
    const res = await fetch("/api/briefings/generate", { method: "POST" });
    setGenerating(false);
    if (!res.ok) {
      const body = await res.json().catch(() => null);
      setError(body?.error ?? "Falha ao gerar o briefing.");
      return;
    }
    router.refresh();
  }

  return (
    <div className="grid grid-cols-[280px_1fr] gap-4">
      <div className="flex flex-col gap-3">
        <button
          onClick={generate}
          disabled={generating}
          className="rounded-md bg-[#7C3AED] px-4 py-2.5 font-sans text-xs font-semibold text-white hover:bg-[#6D28D9] disabled:opacity-50"
        >
          {generating ? "Gerando — agregando os módulos…" : "Gerar briefing da semana"}
        </button>
        {error && <p className="font-sans text-[11px] text-[#F87171]">{error}</p>}

        <div className="rounded-xl border border-border bg-[#12141F] p-3">
          <div className="mb-2 font-mono text-[9.5px] tracking-[0.12em] text-[#6B7089]">HISTÓRICO</div>
          {briefings.length === 0 && (
            <p className="font-sans text-[11px] text-[#6B7089]">
              Nenhum briefing gerado ainda. O primeiro agrega o snapshot completo do cockpit num
              one-pager para decisão.
            </p>
          )}
          <div className="flex flex-col gap-1">
            {briefings.map((b) => (
              <button
                key={b.id}
                onClick={() => setSelectedId(b.id)}
                className="rounded-md px-2.5 py-2 text-left"
                style={{ background: selected?.id === b.id ? "rgba(124,58,237,.14)" : "transparent" }}
              >
                <div className="font-sans text-[11.5px] font-semibold text-white">{b.weekLabel}</div>
                <div className="font-mono text-[9.5px] text-[#6B7089]">
                  {new Date(b.createdAt).toLocaleString("pt-BR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-border bg-[#12141F] p-5">
        {selected ? (
          <>
            <div className="mb-3 flex items-baseline justify-between border-b border-[#262A3D] pb-2.5">
              <div className="font-sans text-sm font-bold text-white">{selected.weekLabel}</div>
              <div className="font-mono text-[9.5px] tracking-[0.12em] text-[#C4B5FD]">
                BRIEFING EXECUTIVO · AGENTE SP
              </div>
            </div>
            <MarkdownMessage content={selected.content} />
          </>
        ) : (
          <p className="font-sans text-xs text-[#6B7089]">
            Selecione um briefing no histórico ou gere o primeiro da semana.
          </p>
        )}
      </div>
    </div>
  );
}
