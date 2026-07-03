"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function WeakSignalForm() {
  const router = useRouter();
  const [draft, setDraft] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function submit() {
    if (!draft.trim() || submitting) return;
    setSubmitting(true);
    const res = await fetch("/api/weak-signals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: draft }),
    });
    setSubmitting(false);
    if (res.ok) {
      setDraft("");
      router.refresh();
    }
  }

  return (
    <div className="flex items-center gap-3 rounded-[10px] border border-border bg-[#12141F] px-4 py-3">
      <input
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && submit()}
        placeholder="Registrar sinal de campo — conversa com cliente, clima de time, movimento de concorrente…"
        className="flex-1 bg-transparent font-sans text-[13px] text-[#E8E8F0] outline-none placeholder:text-[#6B7089]"
      />
      <button
        onClick={submit}
        disabled={submitting}
        className="flex-none rounded-md bg-[#7C3AED] px-[18px] py-2 font-sans text-xs font-semibold text-white disabled:opacity-50"
      >
        Registrar
      </button>
    </div>
  );
}
