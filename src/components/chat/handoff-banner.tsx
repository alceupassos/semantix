"use client";

import type { PublicAgentProfile } from "@/components/agents/public-profile";
import { Button } from "@/components/ui/button";
import { AGENT_VISUALS } from "@/lib/agents/registry";

export function HandoffBanner({
  agent,
  onAccept,
}: {
  agent: PublicAgentProfile | "human";
  onAccept: () => void;
}) {
  if (agent === "human") {
    return (
      <div className="flex items-center justify-between gap-3 rounded-lg border border-[#F59E0B] bg-[#F59E0B14] px-3 py-2 text-xs">
        <span className="text-[#C9CBDA]">
          C.A.I.O. sinalizou que esta questão exige um <strong className="text-[#F59E0B]">partner humano</strong>.
        </span>
      </div>
    );
  }

  const color = AGENT_VISUALS[agent.slug].color;
  return (
    <div
      className="flex items-center justify-between gap-3 rounded-lg border px-3 py-2 text-xs"
      style={{ borderColor: color, background: `${color}14` }}
    >
      <span className="text-[#C9CBDA]">
        C.A.I.O. sugere continuar com <strong style={{ color }}>{agent.name}</strong> ({agent.title})
      </span>
      <Button size="sm" variant="outline" className="h-7 text-xs" style={{ borderColor: color, color }} onClick={onAccept}>
        Trocar para {agent.name}
      </Button>
    </div>
  );
}
