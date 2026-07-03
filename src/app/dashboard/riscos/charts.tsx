"use client";

import { Chart } from "@/components/charts/Chart";
import { chartColors, valueAxis } from "@/components/charts/chart-theme";

interface RiskPoint {
  number: number;
  probability: number | null;
  impact: number | null;
}

export function RiskMatrixChart({ risks }: { risks: RiskPoint[] }) {
  const data = risks.map((r) => [r.probability ?? 0, r.impact ?? 0, `R${r.number}`]);
  return (
    <Chart
      height={260}
      caption="Riscos no quadrante superior-direito (alta probabilidade e alto impacto) em âmbar exigem atenção imediata do owner."
      option={{
        grid: { left: 44, right: 20, top: 20, bottom: 34 },
        xAxis: valueAxis({ name: "Probabilidade (%)", nameLocation: "middle", nameGap: 24, nameTextStyle: { color: chartColors.label, fontSize: 10, fontFamily: "Sora" }, min: 0, max: 100 }),
        yAxis: valueAxis({ name: "Impacto", nameTextStyle: { color: chartColors.label, fontSize: 10, fontFamily: "Sora" }, min: 0, max: 100 }),
        series: [
          {
            type: "scatter",
            symbolSize: 22,
            data,
            itemStyle: {
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              color: (q: any) => (q.data[0] > 55 ? "rgba(245,158,11,.85)" : "rgba(124,58,237,.8)"),
            },
            label: {
              show: true,
              position: "inside",
              color: "#fff",
              fontSize: 10,
              fontFamily: "IBM Plex Mono",
              fontWeight: 700,
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              formatter: (q: any) => q.data[2],
            },
          },
        ],
      }}
    />
  );
}
