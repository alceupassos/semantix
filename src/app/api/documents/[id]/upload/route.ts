import { NextRequest, NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { auth } from "@/lib/auth/config";
import { db } from "@/lib/db";
import { documents } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

// Self-hosted storage on this VPS/host filesystem — no S3, per BRAINSTORM.md.
// Deliberately outside `public/` so uploaded documents (HR exports, contracts,
// financials) are never served as static files.
const STORAGE_DIR = path.join(process.cwd(), "storage", "uploads");

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MAX_SIZE_BYTES = 25 * 1024 * 1024; // 25MB — docs (HRIS/CRM/contracts) can be larger than chat clips
const ALLOWED_EXT = new Set([".csv", ".txt", ".md", ".xlsx", ".xls", ".pdf"]);

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return new NextResponse("Unauthorized", { status: 401 });

  const { id } = await params;
  // The id is used to build a filesystem path below — a non-UUID could carry
  // path separators and escape STORAGE_DIR. Reject anything that isn't a UUID.
  if (!UUID_RE.test(id)) return new NextResponse("Bad request", { status: 400 });

  const form = await req.formData();
  const file = form.get("file");
  if (!(file instanceof File)) return new NextResponse("No file provided", { status: 400 });
  if (file.size > MAX_SIZE_BYTES) {
    return NextResponse.json({ error: "Arquivo acima de 25MB." }, { status: 413 });
  }
  const ext = path.extname(file.name).toLowerCase();
  if (!ALLOWED_EXT.has(ext)) {
    return NextResponse.json(
      { error: "Formato não suportado. Aceitos: CSV, TXT, MD, XLSX, XLS, PDF." },
      { status: 422 }
    );
  }

  await mkdir(STORAGE_DIR, { recursive: true });
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const storedName = `${id}-${Date.now()}-${safeName}`;
  const filePath = path.join(STORAGE_DIR, storedName);
  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(filePath, buffer);

  const [row] = await db
    .update(documents)
    .set({
      status: "carregado",
      filePath: storedName,
      uploadedByUserId: session.user.id,
      uploadedAt: new Date(),
    })
    .where(eq(documents.id, id))
    .returning();

  return NextResponse.json(row);
}
