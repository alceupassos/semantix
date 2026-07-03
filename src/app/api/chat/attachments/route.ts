import { NextRequest, NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import crypto from "crypto";
import { auth } from "@/lib/auth/config";
import { db } from "@/lib/db";
import { messageAttachments } from "@/lib/db/schema";
import { extractText } from "@/lib/ai/extract-text";
import { detectPromptInjection } from "@/lib/ai/security";
import { logPromptInjectionAttempt } from "@/lib/db/queries/security-events";

// Self-hosted storage, same convention as the documents upload route — kept
// outside `public/` so chat attachments (which may contain sensitive
// HR/financial data) are never served as static files.
const STORAGE_DIR = path.join(process.cwd(), "storage", "uploads", "chat");
const MAX_SIZE_BYTES = 10 * 1024 * 1024; // 10MB

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return new NextResponse("Unauthorized", { status: 401 });

  const form = await req.formData();
  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Nenhum arquivo enviado." }, { status: 400 });
  }

  if (file.size > MAX_SIZE_BYTES) {
    return NextResponse.json({ error: "Arquivo excede o limite de 10MB." }, { status: 413 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());

  let extractedText: string;
  try {
    extractedText = await extractText(buffer, file.name, file.type);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Falha ao extrair texto do anexo.";
    return NextResponse.json({ error: message }, { status: 400 });
  }

  // --- Security gate: prompt injection embedded inside the document itself.
  const injection = detectPromptInjection(extractedText);
  if (injection.detected) {
    await logPromptInjectionAttempt({
      userId: session.user.id,
      matchedPatterns: injection.matchedPatterns,
      userMessage: `[anexo ${file.name}] ` + extractedText.slice(0, 500),
    });
    return NextResponse.json(
      {
        error:
          "Anexo recusado: conteúdo com tentativa de manipulação de instruções detectada e registrada.",
      },
      { status: 422 }
    );
  }

  await mkdir(STORAGE_DIR, { recursive: true });
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const storedName = `${crypto.randomUUID()}-${safeName}`;
  const filePath = path.join(STORAGE_DIR, storedName);
  await writeFile(filePath, buffer);

  const [row] = await db
    .insert(messageAttachments)
    .values({
      uploadedByUserId: session.user.id,
      fileName: file.name,
      storedPath: storedName,
      mimeType: file.type || null,
      sizeBytes: file.size,
      extractedText,
    })
    .returning();

  return NextResponse.json({
    attachmentId: row.id,
    fileName: row.fileName,
    chars: extractedText.length,
  });
}
