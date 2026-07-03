"use client";

import { Chart } from "@/components/charts/Chart";
import { chartColors, categoryAxis, valueAxis } from "@/components/charts/chart-theme";
import type { GroupedSeries } from "@/lib/db/queries/dashboard";

export function NpsTrendChart({ series }: { series: GroupedSeries }) {
  const points = series.nps?.points ?? [];
  return (
    <Chart
      height={210}
      caption="NPS subindo desde o fechamento do deal (abril) — atípico em integrações; vale checar se a taxa de resposta da pesquisa mudou."
      option={{
        grid: { left: 34, right: 14, top: 16, bottom: 24 },
        xAxis: categoryAxis(points.map((p) => p.x), { boundaryGap: false }),
        yAxis: valueAxis({ min: 75, max: 95 }),
        series: [
          {
            type: "line",
            data: points.map((p) => p.y),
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

export function ArrBySectorChart({ series }: { series: GroupedSeries }) {
  const withLock = series.with_lock?.points ?? [];
  const withoutLock = series.without_lock?.points ?? [];
  const sectors = withLock.map((p) => p.x);
  const withLockValues = withLock.map((p) => p.y ?? 0);
  return (
    <Chart
      height={210}
      legend={[
        { color: chartColors.purple, label: "ARR com trava contratual" },
        { color: chartColors.amber, label: "Vence no Q4 sem trava" },
      ]}
      caption="O segmento âmbar é o ARR exposto a churn no próximo trimestre — maior em Financeiro e Telecom, exatamente onde a Accenture está sondando a base."
      option={{
        grid: { left: 70, right: 44, top: 26, bottom: 22 },
        xAxis: valueAxis(),
        yAxis: {
          type: "category",
          data: sectors,
          axisLine: { show: false },
          axisTick: { show: false },
          axisLabel: { color: chartColors.textMuted, fontSize: 11, fontFamily: "Sora" },
        },
        series: [
          { name: "ARR com trava", type: "bar", stack: "a", data: withLockValues, barWidth: 15, itemStyle: { color: chartColors.purple } },
          {
            name: "Vence Q4 sem trava",
            type: "bar",
            stack: "a",
            data: withoutLock.map((p) => p.y),
            barWidth: 15,
            itemStyle: { color: chartColors.amber, borderRadius: [0, 4, 4, 0] },
            label: {
              show: true,
              position: "right",
              color: chartColors.amber,
              fontSize: 9.5,
              fontFamily: "IBM Plex Mono",
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              formatter: (q: any) => `R$${(q.value as number) + withLockValues[q.dataIndex as number]}M`,
            },
          },
        ],
      }}
    />
  );
}
