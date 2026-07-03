"use client";

import { useEffect, useRef, useState } from "react";
import { Paperclip, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useChatAttachments } from "./use-chat-attachments";

export function ChatInput({
  onSend,
  disabled,
  initialDraft,
}: {
  onSend: (text: string, attachments?: { id: string; fileName: string }[]) => void;
  disabled?: boolean;
  initialDraft?: string;
}) {
  // The parent remounts this component (via key={initialQuestion}) when the
  // prefill changes, so initializing state from the prop is sufficient.
  const [value, setValue] = useState(initialDraft ?? "");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { pending, error, uploading, upload, remove, clear } = useChatAttachments();

  function submit() {
    if (!value.trim()) return;
    onSend(value, pending.length ? pending : undefined);
    setValue("");
    clear();
  }

  return (
    <div className="flex flex-col gap-2 border-t border-border p-3">
      {(pending.length > 0 || uploading || error) && (
        <div className="flex flex-wrap items-center gap-1.5">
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
          {uploading && (
            <span className="font-mono text-[10px] text-[#6B7089]">enviando…</span>
          )}
          {error && <span className="font-sans text-[11px] text-[#F87171]">{error}</span>}
        </div>
      )}
      <div className="flex items-center gap-2">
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
          disabled={disabled || uploading}
          className="flex h-9 w-9 flex-none items-center justify-center rounded-md border border-border text-[#9CA3B8] hover:text-white disabled:opacity-50"
          aria-label="Anexar arquivo"
        >
          <Paperclip className="h-4 w-4" />
        </button>
        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              submit();
            }
          }}
          placeholder="Escreva sua pergunta…"
          className="flex-1 rounded-md border border-border bg-transparent px-3 py-2 text-sm outline-none focus:border-[#7C3AED]"
          disabled={disabled}
        />
        <Button onClick={submit} disabled={disabled} className="bg-[#7C3AED] hover:bg-[#6D28D9]">
          Enviar
        </Button>
      </div>
    </div>
  );
}
