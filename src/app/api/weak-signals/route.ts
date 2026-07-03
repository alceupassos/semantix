import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/config";
import { db } from "@/lib/db";
import { weakSignals } from "@/lib/db/schema";
import { detectPromptInjection } from "@/lib/ai/security";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return new NextResponse("Unauthorized", { status: 401 });

  const { text } = (await req.json()) as { text: string };
  if (!text?.trim()) return new NextResponse("Bad request", { status: 400 });

  // Free-text field visible to the Oracle downstream — same injection gate as chat.
  if (detectPromptInjection(text).detected) {
    return new NextResponse("Rejected", { status: 422 });
  }

  const [row] = await db
    .insert(weakSignals)
    .values({ tag: "novo", text, reportedByUserId: session.user.id })
    .returning();
  return NextResponse.json(row);
}
