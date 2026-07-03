"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import type { AgentSlug } from "@/lib/agents/types";
import type { PublicAgentProfile } from "./public-profile";
import { AGENT_VISUALS } from "@/lib/agents/registry";

const ORBIT_RADIUS = 170;
const VIEWBOX = 440;
const CENTER = VIEWBOX / 2;

function polarToCartesian(angleDeg: number, radius: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: CENTER + radius * Math.cos(rad), y: CENTER + radius * Math.sin(rad) };
}

interface ConstellationGraphProps {
  agents: PublicAgentProfile[];
  onSelect: (slug: AgentSlug) => void;
}

export function ConstellationGraph({ agents, onSelect }: ConstellationGraphProps) {
  const orchestrator = agents.find((a) => a.isOrchestrator);
  const specialists = agents.filter((a) => !a.isOrchestrator);

  return (
    <div className="flex w-full justify-center py-8">
      <svg width={VIEWBOX} height={VIEWBOX} viewBox={`0 0 ${VIEWBOX} ${VIEWBOX}`}>
        {specialists.map((agent, i) => {
          const angle = AGENT_VISUALS[agent.slug].angleDeg ?? i * 90;
          const pos = polarToCartesian(angle, ORBIT_RADIUS);
          return (
            <motion.line
              key={`line-${agent.slug}`}
              x1={CENTER}
              y1={CENTER}
              x2={pos.x}
              y2={pos.y}
              stroke={AGENT_VISUALS[agent.slug].color}
              strokeOpacity={0.25}
              strokeWidth={1.5}
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.8, delay: 0.1 * i }}
            />
          );
        })}

        {orchestrator && (
          <Node
            profile={orchestrator}
            x={CENTER}
            y={CENTER}
            radius={44}
            onSelect={onSelect}
            delay={0}
          />
        )}

        {specialists.map((agent, i) => {
          const angle = AGENT_VISUALS[agent.slug].angleDeg ?? i * 90;
          const pos = polarToCartesian(angle, ORBIT_RADIUS);
          return (
            <Node
              key={agent.slug}
              profile={agent}
              x={pos.x}
              y={pos.y}
              radius={34}
              onSelect={onSelect}
              delay={0.15 + i * 0.08}
            />
          );
        })}
      </svg>
    </div>
  );
}

function Node({
  profile,
  x,
  y,
  radius,
  onSelect,
  delay,
}: {
  profile: PublicAgentProfile;
  x: number;
  y: number;
  radius: number;
  onSelect: (slug: AgentSlug) => void;
  delay: number;
}) {
  const color = AGENT_VISUALS[profile.slug].color;
  return (
    <motion.g
      initial={{ opacity: 0, scale: 0.7 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4, delay }}
      style={{ cursor: "pointer" }}
      onClick={() => onSelect(profile.slug)}
    >
      <circle cx={x} cy={y} r={radius + 6} fill={color} fillOpacity={0.08} />
      <circle cx={x} cy={y} r={radius} fill="#12141F" stroke={color} strokeWidth={1.5} />
      <foreignObject x={x - radius} y={y - radius} width={radius * 2} height={radius * 2}>
        <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-full">
          <Image
            src={profile.avatarSrc}
            alt={profile.name}
            width={radius * 2}
            height={radius * 2}
            className="h-full w-full object-cover"
          />
        </div>
      </foreignObject>
      <text
        x={x}
        y={y + radius + 18}
        textAnchor="middle"
        fill="#E8E8F0"
        fontFamily="Sora"
        fontWeight={600}
        fontSize={12}
      >
        {profile.name}
      </text>
      <text
        x={x}
        y={y + radius + 32}
        textAnchor="middle"
        fill="#6B7089"
        fontFamily="Sora"
        fontSize={9.5}
      >
        {profile.title}
      </text>
    </motion.g>
  );
}
