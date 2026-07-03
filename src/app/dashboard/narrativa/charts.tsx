"use client";

import { Chart } from "@/components/charts/Chart";
import { chartColors, categoryAxis, valueAxis } from "@/components/charts/chart-theme";
import type { GroupedSeries } from "@/lib/db/queries/dashboard";

const SOV_STYLE: Record<string, { color: string; width: number; area?: boolean }> = {
  semantix: { color: chartColors.purple, width: 2.5, area: true },
  accenture: { color: chartColors.slate, width: 2 },
  ibm: { color: chartColors.slateDark, width: 2 },
  globant: { color: chartColors.cyan, width: 2 },
};

export function ShareOfVoiceChart({ series }: { series: GroupedSeries }) {
  const keys = ["semantix", "accenture", "ibm", "globant"].filter((k) => series[k]);
  const months = series[keys[0]]?.points.map((p) => p.x) ?? [];
  return (
    <Chart
      height={220}
      legend={keys.map((k) => ({ color: SOV_STYLE[k].color, label: series[k].label ?? k }))}
      caption="Semantix dobrou o share of voice desde o anúncio do deal (abril), mas ainda está bem atrás de Accenture e IBM em volume total de menções."
      option={{
        grid: { left: 34, right: 14, top: 30, bottom: 24 },
        xAxis: categoryAxis(months, { boundaryGap: false }),
        yAxis: valueAxis({ axisLabel: { color: chartColors.label, fontSize: 10, fontFamily: "IBM Plex Mono", formatter: "{value}%" } }),
        series: keys.map((k) => ({
          name: series[k].label ?? k,
          type: "line" as const,
          data: series[k].points.map((p) => p.y),
          lineStyle: { color: SOV_STYLE[k].color, width: SOV_STYLE[k].width },
          itemStyle: { color: SOV_STYLE[k].color },
          ...(SOV_STYLE[k].area ? { areaStyle: { color: "rgba(124,58,237,.1)" } } : {}),
        })),
      }}
    />
  );
}
