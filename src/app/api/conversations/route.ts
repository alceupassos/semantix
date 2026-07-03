import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/config";
import { AGENT_SLUGS, type AgentSlug } from "@/lib/agents/types";
import { createConversation, listConversations } from "@/lib/db/queries/conversations";

export async function GET() {
  const session = await auth();
  if (!session?.user) return new NextResponse("Unauthorized", { status: 401 });
  const rows = await listConversations(session.user.id, session.user.role === "admin");
  return NextResponse.json(rows);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return new NextResponse("Unauthorized", { status: 401 });
  const { agentSlug } = (await req.json()) as { agentSlug: AgentSlug };
  if (!AGENT_SLUGS.includes(agentSlug)) return new NextResponse("Bad request", { status: 400 });
  const row = await createConversation(session.user.id, agentSlug);
  return NextResponse.json(row);
}
