import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/config";
import { AGENT_SLUGS, type AgentSlug } from "@/lib/agents/types";
import { getConversation, getMessages, setActiveAgent } from "@/lib/db/queries/conversations";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return new NextResponse("Unauthorized", { status: 401 });
  const { id } = await params;
  const isAdmin = session.user.role === "admin";
  const conversation = await getConversation(id, session.user.id, isAdmin);
  if (!conversation) return new NextResponse("Not found", { status: 404 });
  const messages = await getMessages(id);
  // Strip providerUsed — the app never reveals which LLM backs it (security.ts).
  const safeMessages = messages.map(({ providerUsed: _p, ...m }) => m);
  return NextResponse.json({ conversation, messages: safeMessages });
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return new NextResponse("Unauthorized", { status: 401 });
  const { id } = await params;
  const isAdmin = session.user.role === "admin";
  const conversation = await getConversation(id, session.user.id, isAdmin);
  if (!conversation) return new NextResponse("Not found", { status: 404 });

  const { activeAgentSlug } = (await req.json()) as { activeAgentSlug: AgentSlug };
  if (!AGENT_SLUGS.includes(activeAgentSlug)) return new NextResponse("Bad request", { status: 400 });
  await setActiveAgent(id, activeAgentSlug);
  return NextResponse.json({ ok: true });
}
