import { db } from "@/lib/db";
import {
  chartSeries,
  kpiSnapshots,
  healthDimensions,
  healthForecast,
  countries,
  talentRisks,
  legacyAccounts,
  aiOpportunities,
  milestones,
  risks,
  weakSignals,
  documents,
  predictiveInsights,
  agendaItems,
} from "@/lib/db/schema";
import { asc, eq } from "drizzle-orm";

export async function getAllKpis() {
  return db.select().from(kpiSnapshots);
}

export async function getKpisByModule(module: string) {
  return db.select().from(kpiSnapshots).where(eq(kpiSnapshots.module, module)).orderBy(asc(kpiSnapshots.recordedAt));
}

export async function getHealthDimensions() {
  return db.select().from(healthDimensions);
}

export async function getHealthForecast() {
  return db.select().from(healthForecast).orderBy(asc(healthForecast.recordedAt));
}

export async function getCountries() {
  return db.select().from(countries);
}

export async function getTalentRisks() {
  return db.select().from(talentRisks).orderBy(asc(talentRisks.dueDate));
}

export async function getLegacyAccounts() {
  return db.select().from(legacyAccounts);
}

export async function getAiOpportunities() {
  return db.select().from(aiOpportunities);
}

export async function getMilestones() {
  return db.select().from(milestones).orderBy(asc(milestones.dueDate));
}

export async function getRisks() {
  return db.select().from(risks).orderBy(asc(risks.number));
}

export async function getWeakSignals() {
  return db.select().from(weakSignals).orderBy(asc(weakSignals.createdAt));
}

export async function getDocuments() {
  return db.select().from(documents);
}

export type InsightModule =
  | "overview"
  | "talent"
  | "clients"
  | "ai_pipeline"
  | "risks"
  | "p100"
  | "geo"
  | "narrative"
  | "weak_signals"
  | "documents"
  | "decisions"
  | "synergies";

export async function getPredictiveInsights(module: InsightModule) {
  return db.select().from(predictiveInsights).where(eq(predictiveInsights.module, module));
}

export async function getAgendaItems() {
  return db.select().from(agendaItems).orderBy(asc(agendaItems.eventDate));
}

// ---------------------------------------------------------------------------
// Chart series — every dashboard chart reads its data points from the
// chart_series table so the document-ingestion pipeline can replace mock
// series with real ones without touching component code.
// ---------------------------------------------------------------------------

export interface SeriesPoint {
  x: string;
  y: number | null;
  y2: number | null;
  y3: number | null;
}

export type GroupedSeries = Record<string, { label: string | null; points: SeriesPoint[] }>;

export async function getChartSeries(chartKey: string): Promise<GroupedSeries> {
  const rows = await db
    .select()
    .from(chartSeries)
    .where(eq(chartSeries.chartKey, chartKey))
    .orderBy(asc(chartSeries.seriesKey), asc(chartSeries.sortOrder));

  const grouped: GroupedSeries = {};
  for (const row of rows) {
    if (!grouped[row.seriesKey]) grouped[row.seriesKey] = { label: row.label, points: [] };
    grouped[row.seriesKey].points.push({
      x: row.x,
      y: row.y === null ? null : Number(row.y),
      y2: row.y2 === null ? null : Number(row.y2),
      y3: row.y3 === null ? null : Number(row.y3),
    });
  }
  return grouped;
}
