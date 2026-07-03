"use client";

import { Chart } from "@/components/charts/Chart";
import { chartColors, valueAxis } from "@/components/charts/chart-theme";

export interface SynergyWaterfallItem {
  name: string;
  captured: number;
  gap: number;
}

/**
 * Waterfall of synergy capture: for each synergy, a stacked bar shows the
 * captured slice (green) and the remaining gap to target (translucent).
 */
export function SynergyWaterfallChart({ items }: { items: SynergyWaterfallItem[] }) {
  return (
    <Chart
      height={240}
      legend={[
        { color: chartColors.green, label: "Capturado (R$ M)" },
        { color: "rgba(124,58,237,.35)", label: "Gap até o alvo" },
      ]}
      caption="Cada barra é uma sinergia do plano: a parte verde já virou resultado auditável; a parte translúcida é o que falta capturar até o prazo do marco."
      option={{
        grid: { left: 40, right: 16, top: 24, bottom: 70 },
        xAxis: {
          type: "category",
          data: items.map((i) => i.name),
          axisLine: { lineStyle: { color: chartColors.border } },
          axisLabel: {
            color: chartColors.label,
            fontSize: 9,
            fontFamily: "Sora",
            interval: 0,
            rotate: 24,
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            formatter: (v: any) => (String(v).length > 22 ? String(v).slice(0, 22) + "…" : v),
          },
        },
        yAxis: valueAxis({ name: "R$ M", nameTextStyle: { color: chartColors.label, fontSize: 10, fontFamily: "Sora" } }),
        series: [
          {
            name: "Capturado",
            type: "bar",
            stack: "s",
            data: items.map((i) => i.captured),
            barWidth: 26,
            itemStyle: { color: chartColors.green },
          },
          {
            name: "Gap até o alvo",
            type: "bar",
            stack: "s",
            data: items.map((i) => i.gap),
            barWidth: 26,
            itemStyle: { color: "rgba(124,58,237,.35)", borderRadius: [4, 4, 0, 0] },
            label: {
              show: true,
              position: "top",
              color: chartColors.textMuted,
              fontSize: 9.5,
              fontFamily: "IBM Plex Mono",
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              formatter: (q: any) => `R$${(items[q.dataIndex].captured + items[q.dataIndex].gap).toFixed(0)}M`,
            },
          },
        ],
      }}
    />
  );
}
