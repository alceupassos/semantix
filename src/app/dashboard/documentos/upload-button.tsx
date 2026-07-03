"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";

export function UploadButton({ documentId, uploaded }: { documentId: string; uploaded: boolean }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setBusy(true);
    setError(null);
    const form = new FormData();
    form.append("file", file);
    let res: Response;
    try {
      res = await fetch(`/api/documents/${documentId}/upload`, { method: "POST", body: form });
    } catch {
      setBusy(false);
      setError("Falha de rede no upload.");
      return;
    }
    setBusy(false);
    if (!res.ok) {
      const body = await res.json().catch(() => null);
      setError(body?.error ?? "Falha no upload.");
      return;
    }
    router.refresh();
  }

  return (
    <div className="flex items-center justify-end gap-2">
      {error && <span className="font-sans text-[10px] text-[#F87171]">{error}</span>}
      <input ref={inputRef} type="file" className="hidden" onChange={onFileChange} />
      <button
        onClick={() => inputRef.current?.click()}
        disabled={busy}
        className="rounded-md border border-[#3B2A66] px-3.5 py-1.5 font-sans text-[11px] font-semibold disabled:opacity-50"
        style={{
          background: uploaded ? "rgba(52,211,153,.12)" : "rgba(124,58,237,.18)",
          color: uploaded ? "#34D399" : "#C4B5FD",
        }}
      >
        {busy ? "Enviando…" : uploaded ? "✓ Recebido" : "Upload"}
      </button>
    </div>
  );
}
