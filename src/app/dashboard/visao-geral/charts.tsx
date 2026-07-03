"use client";

import { Chart } from "@/components/charts/Chart";
import { chartColors, categoryAxis, valueAxis } from "@/components/charts/chart-theme";

export function RadarChart({ dimensions }: { dimensions: { dimension: string; atual: number; meta: number }[] }) {
  return (
    <Chart
      height={250}
      caption="Linha roxa cheia: situação atual em cada dimensão. Linha ciano tracejada: meta para o dia 100 da integração."
      option={{
        radar: {
          indicator: dimensions.map((d) => ({ name: d.dimension, max: 100 })),
          radius: 84,
          splitNumber: 4,
          axisName: { color: chartColors.textMuted, fontSize: 10, fontFamily: "Sora" },
          splitLine: { lineStyle: { color: "rgba(255,255,255,.08)" } },
          splitArea: { show: false },
          axisLine: { lineStyle: { color: "rgba(255,255,255,.1)" } },
        },
        series: [
          {
            type: "radar",
            data: [
              {
                value: dimensions.map((d) => d.atual),
                name: "Atual",
                areaStyle: { color: "rgba(124,58,237,.3)" },
                lineStyle: { color: chartColors.purpleLight, width: 2 },
                itemStyle: { color: chartColors.purpleLight },
              },
              {
                value: dimensions.map((d) => d.meta),
                name: "Meta D-100",
                lineStyle: { color: chartColors.cyan, width: 1.5, type: "dashed" },
                itemStyle: { color: chartColors.cyan },
                symbolSize: 3,
              },
            ],
          },
        ],
      }}
    />
  );
}

export function ForecastChart({
  weeks,
}: {
  weeks: { weekLabel: string; realized: number | null; forecast: number | null; low: number | null; high: number | null }[];
}) {
  const labels = weeks.map((w) => w.weekLabel);
  const realized = weeks.map((w) => w.realized);
  const forecast = weeks.map((w) => w.forecast);
  const low = weeks.map((w) => w.low);
  const high = weeks.map((w) => w.high);
  const band = high.map((v, i) => (v === null || low[i] === null ? null : v - (low[i] as number)));

  return (
    <Chart
      height={250}
      caption="Faixa sombreada mostra o intervalo de confiança de 80% da projeção para as próximas semanas — quanto mais larga, maior a incerteza."
      option={{
        grid: { left: 34, right: 12, top: 16, bottom: 24 },
        xAxis: categoryAxis(labels, { boundaryGap: false }),
        yAxis: valueAxis({ min: 60, max: 100 }),
        series: [
          { type: "line", data: low, lineStyle: { opacity: 0 }, stack: "b", symbol: "none", silent: true },
          { type: "line", data: band, lineStyle: { opacity: 0 }, areaStyle: { color: "rgba(34,211,238,.14)" }, stack: "b", symbol: "none", silent: true },
          { type: "line", data: realized, lineStyle: { color: chartColors.cyan, width: 2.5 }, itemStyle: { color: chartColors.cyan }, symbolSize: 5, areaStyle: { color: "rgba(34,211,238,.07)" } },
          { type: "line", data: forecast, lineStyle: { color: chartColors.cyan, width: 2, type: "dashed" }, itemStyle: { color: chartColors.cyan }, symbolSize: 4 },
        ],
      }}
    />
  );
}

export interface RetentionSeries {
  realized: { label: string | null; points: { x: string; y: number | null }[] };
  forecast: { label: string | null; points: { x: string; y: number | null }[] };
  low: { label: string | null; points: { x: string; y: number | null }[] };
  high: { label: string | null; points: { x: string; y: number | null }[] };
  target: { label: string | null; points: { x: string; y: number | null }[] };
}

export function RetentionOverviewChart({ series }: { series: RetentionSeries }) {
  const months = series.realized.points.map((p) => p.x);
  const realized = series.realized.points.map((p) => p.y);
  const forecast = series.forecast.points.map((p) => p.y);
  const low = series.low.points.map((p) => p.y);
  const high = series.high.points.map((p) => p.y);
  const target = series.target.points.map((p) => p.y);
  const band = high.map((v, i) => (v === null || low[i] === null ? null : v - (low[i] as number)));
  return (
    <Chart
      height={230}
      legend={[
        { color: chartColors.purple, label: "Realizado / projeção" },
        { color: chartColors.amber, label: "Meta 92%" },
      ]}
      caption="Retenção realizada até junho, projeção pontilhada a partir de julho com banda de incerteza — a linha nunca deve cruzar a meta pontilhada de 92%."
      option={{
        grid: { left: 40, right: 14, top: 18, bottom: 26 },
        xAxis: categoryAxis(months, { boundaryGap: false }),
        yAxis: valueAxis({ min: 88, max: 98, axisLabel: { color: chartColors.label, fontSize: 10, fontFamily: "IBM Plex Mono", formatter: "{value}%" } }),
        series: [
          { type: "line", data: low, lineStyle: { opacity: 0 }, stack: "b", symbol: "none", silent: true },
          { type: "line", data: band, lineStyle: { opacity: 0 }, areaStyle: { color: "rgba(124,58,237,.16)" }, stack: "b", symbol: "none", silent: true },
          { type: "line", data: realized, lineStyle: { color: chartColors.purple, width: 2.5 }, itemStyle: { color: chartColors.purple }, symbolSize: 6 },
          { type: "line", data: forecast, lineStyle: { color: chartColors.purple, width: 2, type: "dashed" }, itemStyle: { color: chartColors.purple }, symbolSize: 4 },
          { type: "line", data: target, lineStyle: { color: chartColors.amber, width: 1.5, type: "dotted" }, symbol: "none", silent: true },
        ],
      }}
    />
  );
}
