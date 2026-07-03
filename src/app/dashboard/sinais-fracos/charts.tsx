"use client";

import { Chart } from "@/components/charts/Chart";
import { chartColors, categoryAxis, valueAxis } from "@/components/charts/chart-theme";

const TAG_COLORS: Record<string, string> = {
  cliente: chartColors.amber,
  time: chartColors.red,
  concorrente: chartColors.cyan,
  regulatorio: chartColors.purpleLilac,
  novo: chartColors.cyan,
};

const TAG_LABELS: Record<string, string> = {
  cliente: "Cliente",
  time: "Time",
  concorrente: "Concorrente",
  regulatorio: "Regulatório",
  novo: "Novo",
};

export function SignalsByTagChart({ counts }: { counts: Record<string, number> }) {
  const tags = Object.keys(counts);
  return (
    <Chart
      height={200}
      caption="Concentração de sinais numa mesma categoria costuma indicar um risco composto se formando — não eventos isolados."
      option={{
        grid: { left: 34, right: 14, top: 16, bottom: 24 },
        xAxis: categoryAxis(tags.map((t) => TAG_LABELS[t] ?? t)),
        yAxis: valueAxis({ minInterval: 1 }),
        series: [
          {
            type: "bar",
            data: tags.map((t) => ({ value: counts[t], itemStyle: { color: TAG_COLORS[t] ?? chartColors.purple } })),
            barWidth: 26,
            itemStyle: { borderRadius: [4, 4, 0, 0] },
            label: { show: true, position: "top", color: chartColors.textMuted, fontSize: 10, fontFamily: "IBM Plex Mono" },
          },
        ],
      }}
    />
  );
}

export function SignalsByWeekChart({ weeks }: { weeks: { label: string; count: number }[] }) {
  return (
    <Chart
      height={200}
      caption="Volume de sinais registrados por semana — aceleração no ritmo de registro geralmente precede a materialização de um risco no radar formal."
      option={{
        grid: { left: 34, right: 14, top: 16, bottom: 24 },
        xAxis: categoryAxis(weeks.map((w) => w.label), { boundaryGap: false }),
        yAxis: valueAxis({ minInterval: 1 }),
        series: [
          {
            type: "line",
            data: weeks.map((w) => w.count),
            lineStyle: { color: chartColors.purple, width: 2.5 },
            itemStyle: { color: chartColors.purple },
            symbolSize: 6,
            areaStyle: { color: "rgba(124,58,237,.1)" },
          },
        ],
      }}
    />
  );
}
