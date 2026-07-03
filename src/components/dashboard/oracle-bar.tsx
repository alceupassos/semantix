"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { Paperclip, X } from "lucide-react";
import { useAgentChat } from "@/components/chat/use-agent-chat";
import { useChatAttachments } from "@/components/chat/use-chat-attachments";
import { MarkdownMessage } from "@/components/chat/markdown-message";
import type { PublicAgentProfile } from "@/components/agents/public-profile";
import type { AgentSlug } from "@/lib/agents/types";
import { AGENT_VISUALS } from "@/lib/agents/registry";

/**
 * The single "Agente Strategy Partners" bar shown on every dashboard page —
 * visually one voice, but C.A.I.O. is routing to a specialist under the hood
 * (see /agentes for the full constellation and direct specialist chat).
 * Mounted once in the dashboard layout so conversation state survives
 * client-side tab navigation between the 10 pages.
 */
export function OracleBar({ agentsBySlug }: { agentsBySlug: Record<AgentSlug, PublicAgentProfile> }) {
  const { messages, isStreaming, error, send } = useAgentChat("caio");
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const { pending, uploading, error: attachError, upload, remove, clear } = useChatAttachments();
  const lastAnswer = [...messages].reverse().find((m) => m.role === "assistant");
  const specialistAnswered = lastAnswer?.agentSlug && lastAnswer.agentSlug !== "caio" ? agentsBySlug[lastAnswer.agentSlug] : null;
  const inputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function ask() {
    const q = draft.trim();
    if (!q) return;
    setOpen(true);
    setDraft("");
    send(q, pending.length ? pending : undefined);
    clear();
  }

  return (
    <div className="sticky bottom-0 flex-none px-[30px] pb-[18px] pt-3.5" style={{ background: "linear-gradient(180deg, rgba(11,13,20,0), #0B0D14 35%)" }}>
      {open && (
        <div className="max-h-[340px] overflow-y-auto rounded-t-[10px] border border-b-0 border-[#3B2A66] bg-[#12141F] p-4">
          <div className="flex items-baseline justify-between">
            <div className="font-mono text-[10px] font-medium tracking-[0.12em] text-[#C4B5FD]">
              AGENTE STRATEGY PARTNERS · SÍNTESE
            </div>
            <button onClick={() => setOpen(false)} className="font-sans text-[11px] font-semibold text-[#6B7089]">
              Fechar ✕
            </button>
          </div>
          <div className="mt-2.5">
            {isStreaming && !lastAnswer?.content ? (
              <p className="font-sans text-[12.5px] leading-relaxed text-[#D5D2E2]">
                Analisando dados internos e fontes externas…
              </p>
            ) : (
              <MarkdownMessage content={lastAnswer?.content ?? ""} />
            )}
          </div>
          {specialistAnswered && (
            <div className="mt-2.5 font-mono text-[10px] text-[#6B7089]">
              RESPONDIDO POR:{" "}
              <span style={{ color: AGENT_VISUALS[specialistAnswered.slug].color }}>{specialistAnswered.name}</span> · {specialistAnswered.title}
            </div>
          )}
          {error && <div className="mt-2 font-sans text-[11px] text-[#F87171]">{error}</div>}
          <Link href="/agentes/roster" className="mt-3 inline-block font-sans text-[10.5px] text-[#7C3AED] hover:underline">
            Conheça os 5 agentes por trás do Oráculo →
          </Link>
        </div>
      )}
      {(pending.length > 0 || uploading || attachError) && (
        <div className="flex flex-wrap items-center gap-1.5 border-x border-[#3B2A66] bg-[#12141F] px-4 py-2">
          {pending.map((a) => (
            <span
              key={a.id}
              className="flex items-center gap-1 rounded-full border border-[#262A3D] bg-[#1C1F2E] px-2 py-0.5 font-mono text-[10px] text-[#C9CBDA]"
            >
              📎 {a.fileName}
              <button onClick={() => remove(a.id)} aria-label="Remover anexo">
                <X className="h-3 w-3 text-[#6B7089] hover:text-white" />
              </button>
            </span>
          ))}
          {uploading && <span className="font-mono text-[10px] text-[#6B7089]">enviando…</span>}
          {attachError && <span className="font-sans text-[11px] text-[#F87171]">{attachError}</span>}
        </div>
      )}
      <div
        className="flex items-center gap-3 rounded-[10px] border border-[#3B2A66] px-4 py-2.5"
        style={{ background: "linear-gradient(90deg, #171226, #12141F)", boxShadow: "0 -8px 30px rgba(0,0,0,.4)" }}
      >
        <div className="flex h-[34px] w-[34px] flex-none items-center justify-center rounded-lg bg-[#7C3AED] font-mono text-[13px] font-bold text-white">
          SP
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv,.txt,.md,.xlsx,.xls,.pdf"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) upload(file);
            e.target.value = "";
          }}
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={isStreaming || uploading}
          className="flex h-8 w-8 flex-none items-center justify-center rounded-md border border-[#3B2A66] text-[#9CA3B8] hover:text-white disabled:opacity-50"
          aria-label="Anexar arquivo à consulta"
        >
          <Paperclip className="h-4 w-4" />
        </button>
        <input
          ref={inputRef}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && ask()}
          placeholder="Consultar o Agente de IA Strategy Partners — dados internos, projeções e fontes externas"
          className="flex-1 bg-transparent font-sans text-[13px] text-[#E8E8F0] outline-none placeholder:text-[#6B7089]"
        />
        <div className="flex-none font-mono text-[10px] text-[#6B7089]">
          DEEP SEARCH {isStreaming ? "CONSULTANDO…" : "ATIVA"}
        </div>
        <button
          onClick={ask}
          disabled={isStreaming}
          className="flex-none rounded-md bg-[#7C3AED] px-[18px] py-2 font-sans text-xs font-semibold text-white disabled:opacity-50"
        >
          Consultar
        </button>
      </div>
    </div>
  );
}
