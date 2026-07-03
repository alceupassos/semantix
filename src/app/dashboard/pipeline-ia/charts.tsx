"use client";

import { Chart } from "@/components/charts/Chart";
import { chartColors, valueAxis } from "@/components/charts/chart-theme";
import type { GroupedSeries } from "@/lib/db/queries/dashboard";

export function FunnelChart({ series }: { series: GroupedSeries }) {
  const points = series.value?.points ?? [];
  const proposalIndex = points.findIndex((p) => p.x === "Proposta");
  return (
    <Chart
      height={220}
      caption="Barra âmbar (Proposta) é o gargalo do funil — mais volume ali do que a taxa de conversão para Piloto consegue absorver."
      option={{
        grid: { left: 82, right: 48, top: 10, bottom: 22 },
        xAxis: valueAxis(),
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
            barWidth: 18,
            itemStyle: {
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              color: (q: any) => (q.dataIndex === proposalIndex ? chartColors.amber : chartColors.purple),
              borderRadius: [0, 4, 4, 0],
            },
            label: { show: true, position: "right", color: chartColors.purpleLilac, fontSize: 10, fontFamily: "IBM Plex Mono", formatter: "R${c}M" },
          },
        ],
      }}
    />
  );
}

export function SectorScatterChart({ series }: { series: GroupedSeries }) {
  // x=sector name, y=data maturity, y2=AI propensity, y3=pipeline R$M
  const points = series.sectors?.points ?? [];
  const data = points.map((p) => [p.y ?? 0, p.y2 ?? 0, p.y3 ?? 0, p.x]);
  return (
    <Chart
      height={220}
      caption="Tamanho da bolha = pipeline atual (R$M). Agro fica no canto certo (alta propensão) mas com a menor bolha — oportunidade descoberta pela base legada."
      option={{
        grid: { left: 44, right: 20, top: 30, bottom: 30 },
        xAxis: valueAxis({ name: "Maturidade de dados", nameLocation: "middle", nameGap: 22, nameTextStyle: { color: chartColors.label, fontSize: 10, fontFamily: "Sora" }, min: 0, max: 100 }),
        yAxis: valueAxis({ name: "Propensão a IA", nameTextStyle: { color: chartColors.label, fontSize: 10, fontFamily: "Sora" }, min: 0, max: 100 }),
        series: [
          {
            type: "scatter",
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            symbolSize: (d: any) => Math.sqrt(d[2]) * 3.4,
            data,
            itemStyle: { color: "rgba(124,58,237,.75)", borderColor: chartColors.purpleLight },
            label: {
              show: true,
              position: "top",
              color: chartColors.textMuted,
              fontSize: 10,
              fontFamily: "Sora",
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              formatter: (q: any) => q.data[3],
            },
          },
        ],
      }}
    />
  );
}
