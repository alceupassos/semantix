import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/config";
import { db } from "@/lib/db";
import { aiOpportunities, extractionReviews, risks } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

interface OpportunityRow {
  client: string;
  solution: string;
  value: string;
  stage: string;
  estimatedClose: string;
}

interface RiskRow {
  number: number;
  name: string;
  owner: string;
  status: "atencao" | "sob_controle" | "critico";
  mitigation: string;
  probability: number;
  impact: number;
}

/** PATCH { action: "aplicar" | "rejeitar" } — applying REPLACES the target table's rows. */
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return new NextResponse("Unauthorized", { status: 401 });

  const { id } = await params;
  const [review] = await db.select().from(extractionReviews).where(eq(extractionReviews.id, id)).limit(1);
  if (!review) return new NextResponse("Not found", { status: 404 });
  if (review.status !== "pendente") {
    return NextResponse.json({ error: "Esta extração já foi resolvida." }, { status: 409 });
  }

  const { action } = (await req.json()) as { action: "aplicar" | "rejeitar" };

  if (action === "rejeitar") {
    await db.update(extractionReviews).set({ status: "rejeitada" }).where(eq(extractionReviews.id, id));
    return NextResponse.json({ ok: true });
  }

  if (action !== "aplicar") return new NextResponse("Bad request", { status: 400 });

  // "aplicar" is a full-table replace of a shared module's data — restrict to
  // admins so a non-admin can't wipe the whole risks/pipeline table for everyone.
  if (session.user.role !== "admin") {
    return NextResponse.json(
      { error: "Apenas administradores podem aplicar dados extraídos (substitui os dados do módulo)." },
      { status: 403 }
    );
  }

  const rows = review.proposedRows as unknown[];

  if (review.targetTable === "ai_opportunities") {
    const valid = rows.filter(
      (r): r is OpportunityRow =>
        !!r && typeof r === "object" &&
        typeof (r as OpportunityRow).client === "string" &&
        typeof (r as OpportunityRow).solution === "string"
    );
    if (valid.length === 0) return NextResponse.json({ error: "Nenhuma linha válida para aplicar." }, { status: 422 });
    await db.delete(aiOpportunities);
    await db.insert(aiOpportunities).values(
      valid.map((r) => ({
        client: r.client,
        solution: r.solution,
        value: r.value ?? "—",
        stage: r.stage ?? "—",
        estimatedClose: r.estimatedClose ?? "—",
      }))
    );
  } else if (review.targetTable === "risks") {
    const valid = rows.filter(
      (r): r is RiskRow =>
        !!r && typeof r === "object" &&
        typeof (r as RiskRow).name === "string" &&
        ["atencao", "sob_controle", "critico"].includes((r as RiskRow).status)
    );
    if (valid.length === 0) return NextResponse.json({ error: "Nenhuma linha válida para aplicar." }, { status: 422 });
    await db.delete(risks);
    await db.insert(risks).values(
      valid.map((r, i) => ({
        number: Number.isFinite(r.number) ? r.number : i + 1,
        name: r.name,
        owner: r.owner ?? "—",
        status: r.status,
        mitigation: r.mitigation ?? "—",
        probability: Number.isFinite(r.probability) ? Math.max(0, Math.min(100, r.probability)) : null,
        impact: Number.isFinite(r.impact) ? Math.max(0, Math.min(100, r.impact)) : null,
      }))
    );
  } else {
    return NextResponse.json({ error: "Tabela-alvo desconhecida." }, { status: 422 });
  }

  await db
    .update(extractionReviews)
    .set({ status: "aplicada", appliedAt: new Date() })
    .where(eq(extractionReviews.id, id));

  return NextResponse.json({ ok: true, applied: rows.length });
}
