// Shared ECharts styling constants, lifted 1:1 from the approved design
// (design-import/Cockpit Semantix.dc.html) so every chart in the cockpit
// matches it exactly instead of drifting into ad-hoc colors per page.

export const chartColors = {
  bg: "#0B0D14",
  card: "#12141F",
  border: "#262A3D",
  split: "#1C1F2E",
  label: "#6B7089",
  text: "#E8E8F0",
  textMuted: "#9CA3B8",
  purple: "#7C3AED",
  purpleLight: "#8B5CF6",
  purpleLilac: "#C4B5FD",
  cyan: "#22D3EE",
  green: "#34D399",
  amber: "#F59E0B",
  red: "#F87171",
  slate: "#6B7089",
  slateDark: "#4B5563",
};

export const axisLineStyle = { lineStyle: { color: chartColors.border } };
export const splitLineStyle = { lineStyle: { color: chartColors.split } };
export const axisLabelStyle = {
  color: chartColors.label,
  fontSize: 10,
  fontFamily: "IBM Plex Mono",
};
export const nameTextStyle = {
  color: chartColors.label,
  fontSize: 10,
  fontFamily: "Sora",
};
export const legendTextStyle = {
  color: chartColors.textMuted,
  fontSize: 10,
  fontFamily: "Sora",
};

export function categoryAxis(data: (string | number)[], extra?: Record<string, unknown>) {
  return {
    type: "category" as const,
    data,
    axisLine: axisLineStyle,
    axisLabel: axisLabelStyle,
    ...extra,
  };
}

export function valueAxis(extra?: Record<string, unknown>) {
  return {
    type: "value" as const,
    splitLine: splitLineStyle,
    axisLabel: axisLabelStyle,
    ...extra,
  };
}
