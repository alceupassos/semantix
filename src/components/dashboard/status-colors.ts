export const statusColors = {
  positivo: "#34D399",
  atencao: "#F59E0B",
  critico: "#F87171",
  neutro: "#9CA3B8",
} as const;

export type Status = keyof typeof statusColors;
