import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/config";
import { getDecision, markDecisionDecided } from "@/lib/db/queries/ma-modules";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return new NextResponse("Unauthorized", { status: 401 });

  const { id } = await params;
  const existing = await getDecision(id);
  if (!existing) return new NextResponse("Not found", { status: 404 });

  const { decision } = (await req.json()) as { decision: string };
  if (!decision?.trim()) return new NextResponse("Bad request", { status: 400 });

  await markDecisionDecided(id, decision.trim());
  return NextResponse.json({ ok: true });
}
