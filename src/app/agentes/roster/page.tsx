import Link from "next/link";
import { getAllAgentProfiles } from "@/lib/agents/parse-persona";
import { AGENT_SLUGS } from "@/lib/agents/types";
import { toPublicProfile } from "@/components/agents/public-profile";
import { RosterGrid } from "@/components/agents/roster-grid";

export default function RosterPage() {
  const profiles = getAllAgentProfiles();
  const agents = AGENT_SLUGS.map((slug) => toPublicProfile(profiles[slug]));

  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col px-6 py-10">
      <header className="mb-6">
        <Link
          href="/dashboard/visao-geral"
          className="mb-4 inline-block rounded-md bg-[#7C3AED] px-4 py-2 font-sans text-sm font-semibold text-white hover:bg-[#6D28D9]"
        >
          ← Voltar ao Dashboard
        </Link>
        <div>
          <Link href="/agentes" className="mb-3 inline-block font-sans text-xs text-muted-foreground hover:text-white">
            ← Voltar à constelação
          </Link>
        </div>
        <div className="font-sans text-lg font-extrabold tracking-tight text-white">
          CONHEÇA OS AGENTES
        </div>
        <div className="mt-1 font-mono text-[10px] font-medium tracking-[0.14em] text-[#7C3AED]">
          STRATEGY PARTNERS
        </div>
      </header>

      <RosterGrid agents={agents} />
    </main>
  );
}
