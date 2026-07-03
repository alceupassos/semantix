import { db } from "@/lib/db";
import { briefings, decisions, extractionReviews, synergies } from "@/lib/db/schema";
import { asc, desc, eq, sql } from "drizzle-orm";

// --------------------------------------------------------------------------
// Decisions
// --------------------------------------------------------------------------

export async function getDecisions() {
  return db.select().from(decisions).orderBy(asc(decisions.deadline));
}

export async function getDecision(id: string) {
  const rows = await db.select().from(decisions).where(eq(decisions.id, id)).limit(1);
  return rows[0] ?? null;
}

export async function countPendingDecisions(): Promise<number> {
  const [row] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(decisions)
    .where(eq(decisions.status, "pendente"));
  return row?.count ?? 0;
}

export async function saveDecisionAnalysis(id: string, aiAnalysis: string) {
  await db.update(decisions).set({ aiAnalysis, updatedAt: new Date() }).where(eq(decisions.id, id));
}

export async function markDecisionDecided(id: string, decision: string) {
  await db
    .update(decisions)
    .set({ status: "decidida", decision, decidedAt: new Date(), updatedAt: new Date() })
    .where(eq(decisions.id, id));
}

// --------------------------------------------------------------------------
// Synergies
// --------------------------------------------------------------------------

export async function getSynergies() {
  return db.select().from(synergies).orderBy(desc(synergies.targetValue));
}

// --------------------------------------------------------------------------
// Briefings
// --------------------------------------------------------------------------

export async function getBriefings() {
  return db.select().from(briefings).orderBy(desc(briefings.createdAt));
}

export async function insertBriefing(params: {
  weekLabel: string;
  content: string;
  providerUsed?: string | null;
  generatedByUserId: string;
}) {
  const [row] = await db.insert(briefings).values(params).returning();
  return row;
}

// --------------------------------------------------------------------------
// Extraction reviews (document → real data ingestion)
// --------------------------------------------------------------------------

export async function getExtractionReviews() {
  return db.select().from(extractionReviews).orderBy(desc(extractionReviews.createdAt));
}

