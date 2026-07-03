"use client";

import ReactECharts from "echarts-for-react";
import type { EChartsOption } from "echarts";
import { chartColors } from "./chart-theme";

interface ChartProps {
  option: EChartsOption;
  height?: number;
  /**
   * Plain-language caption rendered under the chart. Use for anything dense
   * enough (multi-series forecasts, scatter matrices, stacked burn-ups) that
   * a reader benefits from a one-line explanation of what they're looking at
   * — separate from the chart's own axis/series legend.
   */
  caption?: string;
  /** Inline color/label legend rendered under the chart, for charts whose
   * built-in ECharts legend is too cramped (e.g. dense combo charts). */
  legend?: { color: string; label: string }[];
  className?: string;
}

export function Chart({ option, height = 220, caption, legend, className }: ChartProps) {
  return (
    <div className={className}>
      <ReactECharts
        option={option}
        style={{ width: "100%", height }}
        opts={{ renderer: "svg" }}
        notMerge
        lazyUpdate
      />
      {(caption || legend) && (
        <div className="mt-2 flex flex-col gap-1.5 border-t border-[#1C1F2E] pt-2">
          {legend && (
            <div className="flex flex-wrap gap-x-4 gap-y-1">
              {legend.map((item) => (
                <div key={item.label} className="flex items-center gap-1.5">
                  <span
                    className="inline-block h-2 w-2 rounded-full"
                    style={{ background: item.color }}
                  />
                  <span className="font-sora text-[10.5px]" style={{ color: chartColors.textMuted }}>
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          )}
          {caption && (
            <p className="font-sora text-[11px] leading-relaxed" style={{ color: chartColors.label }}>
              {caption}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
