"use client";

import { Chart } from "@/components/charts/Chart";
import { chartColors, valueAxis } from "@/components/charts/chart-theme";

export function DecisionAgingChart({ items }: { items: { title: string; daysLeft: number | null }[] }) {
  const withDeadline = items.filter((i) => i.daysLeft !== null);
  return (
    <Chart
      height={200}
      caption="Dias restantes até o prazo de cada decisão pendente — barras âmbar têm menos de 7 dias; vermelhas estão vencidas."
      option={{
        grid: { left: 180, right: 40, top: 10, bottom: 22 },
        xAxis: valueAxis({ name: "dias até o prazo", nameLocation: "middle", nameGap: 22, nameTextStyle: { color: chartColors.label, fontSize: 10, fontFamily: "Sora" } }),
        yAxis: {
          type: "category",
          data: withDeadline.map((i) => (i.title.length > 32 ? i.title.slice(0, 32) + "…" : i.title)),
          axisLine: { show: false },
          axisTick: { show: false },
          axisLabel: { color: chartColors.textMuted, fontSize: 10, fontFamily: "Sora" },
        },
        series: [
          {
            type: "bar",
            data: withDeadline.map((i) => ({
              value: i.daysLeft,
              itemStyle: {
                color:
                  (i.daysLeft as number) < 0
                    ? chartColors.red
                    : (i.daysLeft as number) <= 7
                      ? chartColors.amber
                      : chartColors.purple,
                borderRadius: [0, 4, 4, 0],
              },
            })),
            barWidth: 16,
            label: { show: true, position: "right", color: chartColors.textMuted, fontSize: 10, fontFamily: "IBM Plex Mono", formatter: "{c}d" },
          },
        ],
      }}
    />
  );
}
