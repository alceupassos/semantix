"use client";

import { Chart } from "@/components/charts/Chart";
import { chartColors, categoryAxis, valueAxis } from "@/components/charts/chart-theme";

interface CountryRow {
  name: string;
  revenuePct: string;
  retentionPct: string;
  nps: number;
  aiPipeline: string;
}

const CODE: Record<string, string> = {
  Brasil: "BR",
  Argentina: "AR",
  Chile: "CL",
  Colômbia: "CO",
  Peru: "PE",
  Uruguai: "UY",
};

export function RevenueByCountryChart({ countries }: { countries: CountryRow[] }) {
  const codes = countries.map((c) => CODE[c.name] ?? c.name);
  return (
    <Chart
      height={220}
      caption="Brasil concentra a maior parte da receita — os demais países são pequenos hoje, mas alguns (Colômbia, Uruguai) têm melhor saúde relativa."
      option={{
        grid: { left: 34, right: 14, top: 22, bottom: 24 },
        xAxis: categoryAxis(codes),
        yAxis: valueAxis({ axisLabel: { color: chartColors.label, fontSize: 10, fontFamily: "IBM Plex Mono", formatter: "{value}%" } }),
        series: [
          {
            type: "bar",
            data: countries.map((c) => Number(c.revenuePct)),
            barWidth: 24,
            itemStyle: {
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              color: (q: any) => (q.dataIndex === 0 ? chartColors.purple : chartColors.slateDark),
              borderRadius: [4, 4, 0, 0],
            },
            label: { show: true, position: "top", color: chartColors.textMuted, fontSize: 10, fontFamily: "IBM Plex Mono", formatter: "{c}%" },
          },
        ],
      }}
    />
  );
}

export function CountryHealthChart({ countries }: { countries: CountryRow[] }) {
  const codes = countries.map((c) => CODE[c.name] ?? c.name);
  return (
    <Chart
      height={220}
      legend={[
        { color: chartColors.purple, label: "Retenção %" },
        { color: chartColors.cyan, label: "NPS" },
        { color: chartColors.amber, label: "Pipeline IA (R$M, mesma escala 0-100)" },
      ]}
      caption="Argentina é o único país abaixo da meta de retenção — os demais estão saudáveis mas pequenos em pipeline de IA."
      option={{
        grid: { left: 34, right: 14, top: 30, bottom: 24 },
        xAxis: categoryAxis(codes),
        yAxis: valueAxis({ min: 0, max: 100 }),
        series: [
          { name: "Retenção %", type: "bar", data: countries.map((c) => Number(c.retentionPct)), barWidth: 10, itemStyle: { color: chartColors.purple } },
          { name: "NPS", type: "bar", data: countries.map((c) => c.nps), barWidth: 10, itemStyle: { color: chartColors.cyan } },
          {
            name: "Pipeline IA (R$M)",
            type: "bar",
            data: countries.map((c) => Number(c.aiPipeline.replace(/[^\d.]/g, ""))),
            barWidth: 10,
            itemStyle: { color: chartColors.amber },
          },
        ],
      }}
    />
  );
}
