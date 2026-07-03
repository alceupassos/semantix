"use client";

import { useCallback, useState } from "react";

export interface PendingAttachment {
  id: string;
  fileName: string;
}

/**
 * Client-side state for the paperclip flow: upload a file to
 * POST /api/chat/attachments, keep the returned {attachmentId, fileName} as a
 * pending chip until the next message is sent (the caller passes the pending
 * list to send() and then calls clear()).
 */
export function useChatAttachments() {
  const [pending, setPending] = useState<PendingAttachment[]>([]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const upload = useCallback(async (file: File) => {
    setError(null);
    if (file.size > 10 * 1024 * 1024) {
      setError("Arquivo acima de 10MB.");
      return;
    }
    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/chat/attachments", { method: "POST", body: form });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        setError(body?.error ?? "Falha ao enviar o anexo.");
        return;
      }
      const data = (await res.json()) as { attachmentId: string; fileName: string };
      setPending((prev) => [...prev, { id: data.attachmentId, fileName: data.fileName }]);
    } catch {
      setError("Falha ao enviar o anexo.");
    } finally {
      setUploading(false);
    }
  }, []);

  const remove = useCallback((id: string) => {
    setPending((prev) => prev.filter((a) => a.id !== id));
  }, []);

  const clear = useCallback(() => {
    setPending([]);
    setError(null);
  }, []);

  return { pending, uploading, error, upload, remove, clear };
}
