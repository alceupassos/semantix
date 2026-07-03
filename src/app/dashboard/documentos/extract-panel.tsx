"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface ColumnDef {
  key: string;
  label: string;
}

export interface PendingReview {
  id: string;
  rows: Record<string, unknown>[];
}

export function ExtractPanel({
  documentId,
  uploaded,
  hasMapping,
  targetLabel,
  columns,
  pendingReview,
  hasAppliedReview,
}: {
  documentId: string;
  uploaded: boolean;
  hasMapping: boolean;
  targetLabel?: string;
  columns?: ColumnDef[];
  pendingReview: PendingReview | null;
  hasAppliedReview: boolean;
}) {
  const router = useRouter();
  const [extracting, setExtracting] = useState(false);
  const [resolving, setResolving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showReview, setShowReview] = useState(false);

  if (!hasMapping) {
    return hasAppliedReview ? <RealDataBadge /> : null;
  }

  async function extract() {
    setExtracting(true);
    setError(null);
    const res = await fetch(`/api/documents/${documentId}/extract`, { method: "POST" });
    setExtracting(false);
    if (!res.ok) {
      const body = await res.json().catch(() => null);
      setError(body?.error ?? "Falha na extração.");
      return;
    }
    setShowReview(true);
    router.refresh();
  }

  async function resolve(action: "aplicar" | "rejeitar") {
    if (!pendingReview) return;
    setResolving(true);
    setError(null);
    const res = await fetch(`/api/extractions/${pendingReview.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    setResolving(false);
    if (!res.ok) {
      const body = await res.json().catch(() => null);
      setError(body?.error ?? "Falha ao resolver a extração.");
      return;
    }
    setShowReview(false);
    router.refresh();
  }

  return (
    <div className="col-span-full">
      <div className="flex items-center gap-2">
        {hasAppliedReview && <RealDataBadge />}
        {uploaded && !pendingReview && (
          <button
            onClick={extract}
            disabled={extracting}
            className="rounded-md border border-[#3B2A66] bg-[rgba(124,58,237,.18)] px-3 py-1.5 font-sans text-[10.5px] font-semibold text-[#C4B5FD] disabled:opacity-50"
          >
            {extracting ? "Extraindo com IA…" : hasAppliedReview ? "Reprocessar com IA" : "Processar com IA"}
          </button>
        )}
        {pendingReview && (
          <button
            onClick={() => setShowReview((v) => !v)}
            className="rounded-md border border-[#F59E0B55] bg-[#F59E0B14] px-3 py-1.5 font-sans text-[10.5px] font-semibold text-[#F59E0B]"
          >
            {showReview ? "Ocultar revisão" : `Revisar ${pendingReview.rows.length} linhas extraídas`}
          </button>
        )}
        {error && <span className="font-sans text-[10.5px] text-[#F87171]">{error}</span>}
      </div>

      {pendingReview && showReview && columns && (
        <div className="mt-2.5 rounded-lg border border-[#3B2A66] bg-[#0B0D14] p-3">
          <div className="mb-2 flex items-baseline justify-between">
            <span className="font-mono text-[9.5px] tracking-[0.12em] text-[#C4B5FD]">
              REVISÃO — LINHAS PROPOSTAS PARA {targetLabel?.toUpperCase()}
            </span>
            <span className="font-sans text-[10px] text-[#6B7089]">
              Aplicar substitui os dados atuais do módulo
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-xs">
              <thead>
                <tr>
                  {columns.map((c) => (
                    <th key={c.key} className="border-b border-[#262A3D] px-2 py-1.5 text-left font-mono text-[9.5px] text-[#9CA3B8]">
                      {c.label.toUpperCase()}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {pendingReview.rows.map((row, i) => (
                  <tr key={i}>
                    {columns.map((c) => (
                      <td key={c.key} className="border-b border-[#1C1F2E] px-2 py-1.5 font-sans text-[11px] text-[#C9CBDA]">
                        {String(row[c.key] ?? "—")}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-3 flex gap-2">
            <button
              onClick={() => resolve("aplicar")}
              disabled={resolving}
              className="rounded-md bg-[#34D399] px-4 py-1.5 font-sans text-[11px] font-semibold text-[#0B0D14] disabled:opacity-50"
            >
              {resolving ? "Aplicando…" : "Aplicar — substituir dados do módulo"}
            </button>
            <button
              onClick={() => resolve("rejeitar")}
              disabled={resolving}
              className="rounded-md border border-[#F87171] px-4 py-1.5 font-sans text-[11px] font-semibold text-[#F87171] disabled:opacity-50"
            >
              Rejeitar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function RealDataBadge() {
  return (
    <span className="rounded-full border border-[#34D39955] bg-[#34D39914] px-2.5 py-0.5 font-mono text-[9px] font-bold tracking-[0.08em] text-[#34D399]">
      DADOS REAIS
    </span>
  );
}
