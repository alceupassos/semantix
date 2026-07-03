"use client";

import { Chart } from "@/components/charts/Chart";
import { chartColors, categoryAxis, valueAxis } from "@/components/charts/chart-theme";
import type { GroupedSeries } from "@/lib/db/queries/dashboard";

export function BurnUpChart({ series }: { series: GroupedSeries }) {
  const plan = series.plan?.points ?? [];
  const realized = series.realized?.points ?? [];
  return (
    <Chart
      height={230}
      legend={[
        { color: chartColors.slate, label: "Plano" },
        { color: chartColors.purple, label: "Realizado" },
      ]}
      caption="Realizado segue muito próximo do plano em D-64 — pequeno atraso acumulado, sem risco de derrapagem estrutural até aqui."
      option={{
        grid: { left: 34, right: 14, top: 30, bottom: 24 },
        xAxis: categoryAxis(plan.map((p) => p.x), { boundaryGap: false }),
        yAxis: valueAxis({ max: Math.max(...plan.map((p) => p.y ?? 0)) }),
        series: [
          { name: "Plano", type: "line", data: plan.map((p) => p.y), lineStyle: { color: chartColors.slate, width: 2, type: "dashed" }, itemStyle: { color: chartColors.slate }, symbolSize: 4 },
          { name: "Realizado", type: "line", data: realized.map((p) => p.y), lineStyle: { color: chartColors.purple, width: 2.5 }, itemStyle: { color: chartColors.purple }, symbolSize: 6, areaStyle: { color: "rgba(124,58,237,.08)" } },
        ],
      }}
    />
  );
}

export function TrackStatusChart({ series }: { series: GroupedSeries }) {
  const done = series.done?.points ?? [];
  const inProgress = series.in_progress?.points ?? [];
  const atRisk = series.at_risk?.points ?? [];
  return (
    <Chart
      height={230}
      legend={[
        { color: chartColors.green, label: "Concluído" },
        { color: chartColors.purple, label: "Em curso" },
        { color: chartColors.amber, label: "Em risco" },
      ]}
      caption="Jurídico/Contratos é a única trilha com item em risco — a dependência de escritório externo no Chile (M-44)."
      option={{
        grid: { left: 110, right: 40, top: 26, bottom: 22 },
        xAxis: valueAxis(),
        yAxis: {
          type: "category",
          data: done.map((p) => p.x),
          axisLine: { show: false },
          axisTick: { show: false },
          axisLabel: { color: chartColors.textMuted, fontSize: 11, fontFamily: "Sora" },
        },
        series: [
          { name: "Concluído", type: "bar", stack: "t", data: done.map((p) => p.y), barWidth: 14, itemStyle: { color: chartColors.green } },
          { name: "Em curso", type: "bar", stack: "t", data: inProgress.map((p) => p.y), barWidth: 14, itemStyle: { color: chartColors.purple } },
          { name: "Em risco", type: "bar", stack: "t", data: atRisk.map((p) => p.y), barWidth: 14, itemStyle: { color: chartColors.amber, borderRadius: [0, 4, 4, 0] } },
        ],
      }}
    />
  );
}
