"use client";

import type { EChartsOption } from "echarts";
import { Chart } from "@/components/charts/Chart";
import { chartColors } from "@/components/charts/chart-theme";

interface ChartJsonSeries {
  name: string;
  y: number[];
}

interface ChartJsonSpec {
  type: "line" | "bar" | "scatter" | "pie";
  title?: string;
  xLabel?: string;
  yLabel?: string;
  x?: (string | number)[];
  series: ChartJsonSeries[];
  caption?: string;
}

const PALETTE = ["#7C3AED", "#22D3EE", "#34D399", "#F59E0B", "#F87171"];

function isChartJsonSpec(value: unknown): value is ChartJsonSpec {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  if (v.type !== "line" && v.type !== "bar" && v.type !== "scatter" && v.type !== "pie") return false;
  if (!Array.isArray(v.series)) return false;
  return v.series.every(
    (s) => s && typeof s === "object" && typeof (s as Record<string, unknown>).name === "string" && Array.isArray((s as Record<string, unknown>).y)
  );
}

function buildOption(spec: ChartJsonSpec): EChartsOption {
  const categories = spec.x ?? [];

  if (spec.type === "pie") {
    const series = spec.series[0];
    const data = (series?.y ?? []).map((value, i) => ({
      name: String(categories[i] ?? series?.name ?? `#${i + 1}`),
      value,
    }));
    return {
      backgroundColor: "transparent",
      tooltip: { trigger: "item" },
      legend: {
        bottom: 0,
        textStyle: { color: chartColors.textMuted, fontSize: 10, fontFamily: "Sora" },
      },
      color: PALETTE,
      series: [
        {
          type: "pie",
          radius: ["40%", "70%"],
          data,
          label: { color: chartColors.textMuted, fontSize: 10, fontFamily: "IBM Plex Mono" },
        },
      ],
    };
  }

  if (spec.type === "scatter") {
    return {
      backgroundColor: "transparent",
      tooltip: { trigger: "item" },
      color: PALETTE,
      grid: { left: 48, right: 16, top: 24, bottom: 40 },
      xAxis: {
        type: "value",
        name: spec.xLabel,
        nameTextStyle: { color: chartColors.label, fontSize: 10, fontFamily: "Sora" },
        axisLine: { lineStyle: { color: chartColors.border } },
        axisLabel: { color: chartColors.label, fontSize: 10, fontFamily: "IBM Plex Mono" },
        splitLine: { lineStyle: { color: chartColors.split } },
      },
      yAxis: {
        type: "value",
        name: spec.yLabel,
        nameTextStyle: { color: chartColors.label, fontSize: 10, fontFamily: "Sora" },
        axisLabel: { color: chartColors.label, fontSize: 10, fontFamily: "IBM Plex Mono" },
        splitLine: { lineStyle: { color: chartColors.split } },
      },
      series: spec.series.map((s) => ({
        type: "scatter",
        name: s.name,
        data: s.y.map((value, i) => [categories[i] ?? i, value]),
      })),
    };
  }

  // line | bar
  return {
    backgroundColor: "transparent",
    tooltip: { trigger: "axis" },
    color: PALETTE,
    legend: {
      bottom: 0,
      textStyle: { color: chartColors.textMuted, fontSize: 10, fontFamily: "Sora" },
    },
    grid: { left: 48, right: 16, top: 24, bottom: 40 },
    xAxis: {
      type: "category",
      data: categories,
      name: spec.xLabel,
      nameTextStyle: { color: chartColors.label, fontSize: 10, fontFamily: "Sora" },
      axisLine: { lineStyle: { color: chartColors.border } },
      axisLabel: { color: chartColors.label, fontSize: 10, fontFamily: "IBM Plex Mono" },
    },
    yAxis: {
      type: "value",
      name: spec.yLabel,
      nameTextStyle: { color: chartColors.label, fontSize: 10, fontFamily: "Sora" },
      axisLabel: { color: chartColors.label, fontSize: 10, fontFamily: "IBM Plex Mono" },
      splitLine: { lineStyle: { color: chartColors.split } },
    },
    series: spec.series.map((s) => ({
      type: spec.type,
      name: s.name,
      data: s.y,
      smooth: spec.type === "line",
    })),
  };
}

function parseSpec(raw: string): { spec: ChartJsonSpec; option: EChartsOption } | null {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isChartJsonSpec(parsed)) return null;
    return { spec: parsed, option: buildOption(parsed) };
  } catch {
    // Block still streaming in, or the model emitted malformed JSON — either
    // way this must degrade to a placeholder, never crash the message render.
    return null;
  }
}

export function InlineChart({ raw }: { raw: string }) {
  const result = parseSpec(raw);
  if (!result) {
    return <div className="my-2 font-mono text-[10px] text-[#6B7089]">⏳ gerando gráfico…</div>;
  }
  return (
    <div className="my-2 rounded-lg border border-[#262A3D] bg-[#0B0D14] p-3">
      {result.spec.title && (
        <div className="mb-1.5 font-sans text-xs font-semibold text-white">{result.spec.title}</div>
      )}
      <Chart option={result.option} height={240} caption={result.spec.caption} />
    </div>
  );
}
