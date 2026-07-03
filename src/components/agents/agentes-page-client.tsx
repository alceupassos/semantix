"use client";

import { useState } from "react";
import Link from "next/link";
import { signOut } from "next-auth/react";
import { ConstellationGraph } from "./constellation-graph";
import { AgentChatPanel } from "./agent-chat-panel";
import type { PublicAgentProfile } from "./public-profile";
import type { AgentSlug } from "@/lib/agents/types";
import { Button } from "@/components/ui/button";

export function AgentesPageClient({ agents }: { agents: PublicAgentProfile[] }) {
  const [selected, setSelected] = useState<AgentSlug | null>(null);
  const agentsBySlug = Object.fromEntries(agents.map((a) => [a.slug, a])) as Record<
    AgentSlug,
    PublicAgentProfile
  >;

  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col px-6 py-10">
      <Link
        href="/dashboard/visao-geral"
        className="mb-5 inline-block w-fit rounded-md bg-[#7C3AED] px-4 py-2 font-sans text-sm font-semibold text-white hover:bg-[#6D28D9]"
      >
        ← Voltar ao Dashboard
      </Link>

      <header className="mb-4 flex items-center justify-between">
        <div>
          <div className="font-sans text-lg font-extrabold tracking-tight text-white">
            CONSTELAÇÃO DE AGENTES
          </div>
          <div className="mt-1 font-mono text-[10px] font-medium tracking-[0.14em] text-[#7C3AED]">
            STRATEGY PARTNERS
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/agentes/roster" className="font-sans text-xs text-muted-foreground hover:text-white">
            Conheça os agentes →
          </Link>
          <Button variant="outline" size="sm" className="text-xs" onClick={() => signOut({ callbackUrl: "/login" })}>
            Sair
          </Button>
        </div>
      </header>

      <p className="mb-4 max-w-xl font-sans text-xs text-muted-foreground">
        C.A.I.O. escuta primeiro e roteia para o especialista certo. Clique em qualquer agente para
        conversar diretamente.
      </p>

      <ConstellationGraph agents={agents} onSelect={setSelected} />

      {selected && (
        <AgentChatPanel
          open={!!selected}
          onOpenChange={(open) => !open && setSelected(null)}
          initialAgentSlug={selected}
          agentsBySlug={agentsBySlug}
        />
      )}
    </main>
  );
}
