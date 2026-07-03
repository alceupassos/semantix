"use client";

import { Chart } from "@/components/charts/Chart";
import { chartColors, valueAxis } from "@/components/charts/chart-theme";
import type { GroupedSeries } from "@/lib/db/queries/dashboard";

export function SeniorityChart({ series }: { series: GroupedSeries }) {
  const points = series.retention?.points ?? [];
  return (
    <Chart
      height={220}
      caption="Barras abaixo da linha pontilhada (meta 92%) estão em âmbar — hoje só a Diretoria está abaixo da meta."
      option={{
        grid: { left: 90, right: 44, top: 10, bottom: 22 },
        xAxis: valueAxis({ min: 80, max: 100 }),
        yAxis: {
          type: "category",
          data: points.map((p) => p.x),
          axisLine: { show: false },
          axisTick: { show: false },
          axisLabel: { color: chartColors.textMuted, fontSize: 11, fontFamily: "Sora" },
        },
        series: [
          {
            type: "bar",
            data: points.map((p) => p.y),
            barWidth: 16,
            itemStyle: {
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              color: (q: any) => (q.value < 92 ? chartColors.amber : chartColors.purple),
              borderRadius: [0, 4, 4, 0],
            },
            label: { show: true, position: "right", color: chartColors.purpleLilac, fontSize: 10, fontFamily: "IBM Plex Mono", formatter: "{c}%" },
            markLine: { symbol: "none", label: { show: false }, lineStyle: { color: chartColors.amber, type: "dotted" }, data: [{ xAxis: 92 }] },
          },
        ],
      }}
    />
  );
}

const ENPS_COLORS: Record<string, string> = {
  ex_atos_br: chartColors.purple,
  ex_atos_hispanic: chartColors.amber,
  semantix_original: chartColors.cyan,
};

export function EnpsTrendChart({ series }: { series: GroupedSeries }) {
  const keys = ["ex_atos_br", "ex_atos_hispanic", "semantix_original"].filter((k) => series[k]);
  const months = series[keys[0]]?.points.map((p) => p.x) ?? [];
  return (
    <Chart
      height={220}
      legend={keys.map((k) => ({ color: ENPS_COLORS[k], label: series[k].label ?? k }))}
      caption="A queda do eNPS na Argentina/Chile/Colômbia enquanto o Brasil sobe é o motivo da média combinada (61) ser enganosa — a distribuição é bimodal."
      option={{
        grid: { left: 34, right: 14, top: 30, bottom: 24 },
        xAxis: { type: "category", data: months, boundaryGap: false, axisLine: { lineStyle: { color: chartColors.border } }, axisLabel: { color: chartColors.label, fontSize: 10, fontFamily: "IBM Plex Mono" } },
        yAxis: valueAxis({ min: 20, max: 90 }),
        series: keys.map((k) => ({
          name: series[k].label ?? k,
          type: "line" as const,
          data: series[k].points.map((p) => p.y),
          lineStyle: { color: ENPS_COLORS[k], width: k === "semantix_original" ? 2 : 2.5 },
          itemStyle: { color: ENPS_COLORS[k] },
        })),
      }}
    />
  );
}
