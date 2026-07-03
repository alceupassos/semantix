import Image from "next/image";
import type { PublicAgentProfile } from "./public-profile";
import { AGENT_VISUALS } from "@/lib/agents/registry";
import { Badge } from "@/components/ui/badge";

export function RosterCard({
  profile,
  onAsk,
}: {
  profile: PublicAgentProfile;
  onAsk?: (question: string) => void;
}) {
  const color = AGENT_VISUALS[profile.slug].color;
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5">
      <div className="flex items-center gap-3">
        <div className="h-12 w-12 overflow-hidden rounded-full border-2" style={{ borderColor: color }}>
          <Image src={profile.avatarSrc} alt={profile.name} width={48} height={48} className="h-full w-full object-cover" />
        </div>
        <div>
          <div className="font-sans text-base font-bold text-white">{profile.name}</div>
          <div className="font-mono text-[10.5px] tracking-wide" style={{ color }}>
            {profile.title}
          </div>
        </div>
        {profile.isOrchestrator && (
          <Badge className="ml-auto" variant="outline" style={{ borderColor: color, color }}>
            Orquestrador
          </Badge>
        )}
      </div>

      <p className="whitespace-pre-line font-sans text-[12.5px] leading-relaxed text-[#C9CBDA]">
        {profile.identity}
      </p>

      <div>
        <div className="mb-1 font-mono text-[9.5px] tracking-[0.1em] text-muted-foreground">TOM</div>
        <p className="font-sans text-[11.5px] leading-relaxed text-[#9CA3B8]">{profile.tone}</p>
      </div>

      <div>
        <div className="mb-1.5 font-mono text-[9.5px] tracking-[0.1em] text-muted-foreground">
          ESPECIALIDADES
        </div>
        <ul className="flex flex-col gap-1">
          {profile.specialties.map((s) => (
            <li key={s} className="flex gap-2 font-sans text-[11.5px] text-[#C9CBDA]">
              <span style={{ color }}>•</span>
              {s}
            </li>
          ))}
        </ul>
      </div>

      {profile.usageExamples.length > 0 && (
        <div>
          <div className="mb-1.5 font-mono text-[9.5px] tracking-[0.1em] text-muted-foreground">
            QUANDO USAR
          </div>
          <div className="flex flex-col gap-2.5">
            {profile.usageExamples.map((ex) => (
              <div key={ex.question} className="rounded-lg border border-[#262A3D] p-2.5">
                <div className="font-sans text-[11px] font-bold text-white">{ex.situation}</div>
                <p className="mt-1 font-sans text-[11.5px] italic leading-relaxed text-[#C9CBDA]">
                  &ldquo;{ex.question}&rdquo;
                </p>
                <p className="mt-1 font-sans text-[10.5px] leading-relaxed text-[#6B7089]">{ex.expected}</p>
                {onAsk && (
                  <button
                    onClick={() => onAsk(ex.question)}
                    className="mt-2 rounded-md border px-2.5 py-1 font-sans text-[10.5px] font-semibold transition-colors hover:bg-[color:var(--ask-color)]/10"
                    style={{ borderColor: color, color, ["--ask-color" as string]: color }}
                  >
                    Perguntar isso →
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
