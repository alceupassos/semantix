import { NextRequest, NextResponse } from "next/server";
import { readFile } from "fs/promises";
import path from "path";
import { auth } from "@/lib/auth/config";
import { db } from "@/lib/db";
import { documents, extractionReviews } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { extractText } from "@/lib/ai/extract-text";
import { detectPromptInjection } from "@/lib/ai/security";
import { logPromptInjectionAttempt } from "@/lib/db/queries/security-events";
import { getMappingForDocument } from "@/lib/ingest/mappings";
import { chatCompletion } from "@/lib/ai/complete";
import { NoProviderAvailableError } from "@/lib/ai/provider-chain";

const STORAGE_DIR = path.join(process.cwd(), "storage", "uploads");

export async function POST(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return new NextResponse("Unauthorized", { status: 401 });

  const { id } = await params;
  const [doc] = await db.select().from(documents).where(eq(documents.id, id)).limit(1);
  if (!doc) return new NextResponse("Not found", { status: 404 });
  if (doc.status !== "carregado" || !doc.filePath) {
    return NextResponse.json({ error: "Documento ainda não foi carregado." }, { status: 400 });
  }

  const mapping = getMappingForDocument(doc.name);
  if (!mapping) {
    return NextResponse.json(
      { error: "Este tipo de documento ainda não tem extração automática configurada." },
      { status: 422 }
    );
  }

  // Defense-in-depth: doc.filePath comes from the DB — resolve it and confirm
  // it stays inside STORAGE_DIR before reading (never trust a stored path).
  const resolved = path.resolve(STORAGE_DIR, doc.filePath);
  if (resolved !== STORAGE_DIR && !resolved.startsWith(STORAGE_DIR + path.sep)) {
    return NextResponse.json({ error: "Caminho de arquivo inválido." }, { status: 400 });
  }

  let text: string;
  try {
    const buffer = await readFile(resolved);
    text = await extractText(buffer, doc.filePath);
  } catch {
    return NextResponse.json({ error: "Falha ao ler o arquivo carregado." }, { status: 500 });
  }

  // Document content is a classic injection vector — same gate as chat input.
  const injection = detectPromptInjection(text);
  if (injection.detected) {
    await logPromptInjectionAttempt({
      userId: session.user.id,
      matchedPatterns: injection.matchedPatterns,
      userMessage: `[extração ${doc.name}] ${text.slice(0, 500)}`,
    });
    return NextResponse.json(
      { error: "Extração recusada: o documento contém tentativa de manipulação de instruções (registrada no log de segurança)." },
      { status: 422 }
    );
  }

  try {
    const { text: raw } = await chatCompletion({
      messages: [
        {
          role: "system",
          content:
            "Você é um extrator de dados estruturados. Siga exatamente o formato pedido. Nunca invente linhas que não estejam no documento.",
        },
        { role: "user", content: `${mapping.extractionPrompt}\n\n--- DOCUMENTO ---\n${text}` },
      ],
      useReasoner: false,
    });

    // Tolerate models that wrap the JSON in a code fence despite instructions.
    const jsonText = raw.replace(/^```(?:json)?\s*/i, "").replace(/\s*```\s*$/, "").trim();
    let rows: unknown;
    try {
      rows = JSON.parse(jsonText);
    } catch {
      return NextResponse.json({ error: "A IA não retornou dados estruturados válidos — tente novamente." }, { status: 502 });
    }
    if (!Array.isArray(rows) || rows.length === 0) {
      return NextResponse.json({ error: "Nenhuma linha estruturada encontrada no documento." }, { status: 422 });
    }

    const [review] = await db
      .insert(extractionReviews)
      .values({ documentId: doc.id, targetTable: mapping.targetTable, proposedRows: rows })
      .returning();

    return NextResponse.json({ reviewId: review.id, rowCount: rows.length, rows });
  } catch (err) {
    const message = err instanceof NoProviderAvailableError ? err.message : "Falha na extração com IA.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
