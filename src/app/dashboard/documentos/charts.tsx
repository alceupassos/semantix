"use client";

import { Chart } from "@/components/charts/Chart";
import { chartColors } from "@/components/charts/chart-theme";

export interface DocLoadStats {
  priority: string;
  loaded: number;
  pending: number;
}

export function DocLoadChart({ stats }: { stats: DocLoadStats[] }) {
  const data = stats.flatMap((s) => [
    { name: `${s.priority} carregados`, value: s.loaded, itemStyle: { color: chartColors.green } },
    {
      name: `${s.priority} pendentes`,
      value: s.pending,
      itemStyle: {
        color: s.priority === "P1" ? chartColors.red : s.priority === "P2" ? chartColors.amber : chartColors.slate,
      },
    },
  ]).filter((d) => d.value > 0);

  return (
    <Chart
      height={220}
      caption="Verde = documento carregado. P1 pendente (vermelho) é o que mais degrada a qualidade das leituras preditivas — os módulos afetados seguem operando com dados simulados."
      option={{
        series: [
          {
            type: "pie",
            radius: ["45%", "72%"],
            avoidLabelOverlap: true,
            itemStyle: { borderColor: "#12141F", borderWidth: 2 },
            label: { color: chartColors.textMuted, fontSize: 10, fontFamily: "Sora", formatter: "{b}: {c}" },
            labelLine: { lineStyle: { color: chartColors.border } },
            data,
          },
        ],
      }}
    />
  );
}
