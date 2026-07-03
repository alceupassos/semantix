import {
  pgSchema,
  text,
  timestamp,
  uuid,
  boolean,
  integer,
  numeric,
  date,
  jsonb,
} from "drizzle-orm/pg-core";

/**
 * Dedicated Postgres schema so the cockpit never shares tables with anything
 * else running on the same VPS instance (confirmed with the user — the deal
 * data for the Atos->Semantix integration must stay isolated).
 */
export const semantix = pgSchema("semantix");

// ---------------------------------------------------------------------------
// Auth / RBAC
// ---------------------------------------------------------------------------

export const userRole = semantix.enum("user_role", ["admin", "area_lead", "board"]);

export const users = semantix.table("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  name: text("name").notNull(),
  role: userRole("role").notNull().default("area_lead"),
  // Reserved for the future 2FA rollout (Admin/Access module) — not implemented
  // in this slice, but present so we never need a destructive migration later.
  twoFactorEnabled: boolean("two_factor_enabled").notNull().default(false),
  twoFactorSecret: text("two_factor_secret"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

// ---------------------------------------------------------------------------
// Agent constellation (C.A.I.O. orchestrator + 4 specialists) — powers both
// the /agentes roster/chat and the single transversal "Oracle" bar shown on
// every dashboard page (Oracle = C.A.I.O. routing internally).
// ---------------------------------------------------------------------------

export const messageRole = semantix.enum("message_role", ["user", "assistant", "system"]);

export const agents = semantix.table("agents", {
  slug: text("slug").primaryKey(), // 'caio' | 'merko' | 'novae' | 'asten' | 'tycen'
  displayName: text("display_name").notNull(),
  isOrchestrator: boolean("is_orchestrator").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const conversations = semantix.table("conversations", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  title: text("title"),
  activeAgentSlug: text("active_agent_slug")
    .notNull()
    .references(() => agents.slug),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const messages = semantix.table("messages", {
  id: uuid("id").primaryKey().defaultRandom(),
  conversationId: uuid("conversation_id")
    .notNull()
    .references(() => conversations.id, { onDelete: "cascade" }),
  role: messageRole("role").notNull(),
  // Which agent authored this specific message — not the conversation's
  // *current* agent, since a mid-conversation handoff can change that.
  agentSlug: text("agent_slug").references(() => agents.slug),
  content: text("content").notNull(),
  suggestedHandoffSlug: text("suggested_handoff_slug").references(() => agents.slug),
  providerUsed: text("provider_used"), // 'grok' | 'deepseek' | 'openai' — observability
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

// ---------------------------------------------------------------------------
// PMI (post-merger integration) domain data — one table per data shape in
// the approved design (Cockpit Semantix.dc.html). Seeded initially from the
// design's own mock data; each row can later be superseded by a real upload
// (see `documents` below, which tracks which module currently runs on mock
// vs. real data).
// ---------------------------------------------------------------------------

export const kpiStatus = semantix.enum("kpi_status", ["positivo", "atencao", "critico", "neutro"]);
export const criticality = semantix.enum("criticality", ["critica", "alta", "media"]);
export const milestoneStatus = semantix.enum("milestone_status", ["no_prazo", "em_risco", "atrasado", "concluido"]);
export const riskStatus = semantix.enum("risk_status", ["atencao", "sob_controle", "critico"]);
export const signalTag = semantix.enum("signal_tag", ["cliente", "time", "concorrente", "regulatorio", "novo"]);
export const docPriority = semantix.enum("doc_priority", ["P1", "P2", "P3"]);
export const docStatus = semantix.enum("doc_status", ["pendente", "carregado"]);
export const insightModule = semantix.enum("insight_module", [
  "overview",
  "talent",
  "clients",
  "ai_pipeline",
  "risks",
  "p100",
  "geo",
  "narrative",
  "weak_signals",
  "documents",
  "decisions",
  "synergies",
]);

// Generic KPI values driving the ticker, the header summary and the 4-card
// rows at the top of each tab (retenção-chave, NPS legado, pipeline IA, etc).
export const kpiSnapshots = semantix.table("kpi_snapshots", {
  id: uuid("id").primaryKey().defaultRandom(),
  key: text("key").notNull(), // e.g. 'retencao_chave', 'nps_legado', 'pipeline_ia_total'
  label: text("label").notNull(),
  value: text("value").notNull(), // pre-formatted display value, e.g. '94,2%'
  trend: text("trend"), // e.g. '+2,2 p.p. vs meta 92%'
  status: kpiStatus("status").notNull().default("neutro"),
  module: text("module").notNull(), // which tab this belongs to
  // Shown in the hover card: what this metric means, how it's computed and
  // the predictive angle to watch — for first-time readers of the cockpit.
  explanation: text("explanation"),
  recordedAt: timestamp("recorded_at", { withTimezone: true }).notNull().defaultNow(),
});

// Radar chart on Visão Geral: current vs. target per dimension.
export const healthDimensions = semantix.table("health_dimensions", {
  id: uuid("id").primaryKey().defaultRandom(),
  dimension: text("dimension").notNull(), // Talentos | Clientes | Pipeline IA | Cultura | Prazo | Riscos
  atual: integer("atual").notNull(),
  meta: integer("meta").notNull(),
  recordedAt: timestamp("recorded_at", { withTimezone: true }).notNull().defaultNow(),
});

// Weekly integration health index, realized + forecast band (IC 80%).
export const healthForecast = semantix.table("health_forecast", {
  id: uuid("id").primaryKey().defaultRandom(),
  weekLabel: text("week_label").notNull(), // 'S1'..'S12'
  realized: integer("realized"),
  forecast: integer("forecast"),
  low: integer("low"),
  high: integer("high"),
  recordedAt: timestamp("recorded_at", { withTimezone: true }).notNull().defaultNow(),
});

export const countries = semantix.table("countries", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(), // Brasil, Argentina, Chile, Colômbia, Peru, Uruguai
  revenuePct: numeric("revenue_pct", { precision: 5, scale: 2 }).notNull(),
  retentionPct: numeric("retention_pct", { precision: 5, scale: 2 }).notNull(),
  nps: integer("nps").notNull(),
  aiPipeline: text("ai_pipeline").notNull(), // pre-formatted, e.g. 'R$ 98M'
  reading: text("reading").notNull(), // one-line analyst note
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const talentRisks = semantix.table("talent_risks", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(), // role-based, not necessarily a real name (HR-sensitive)
  country: text("country").notNull(),
  criticality: criticality("criticality").notNull(),
  action: text("action").notNull(),
  dueDate: date("due_date"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const legacyAccounts = semantix.table("legacy_accounts", {
  id: uuid("id").primaryKey().defaultRandom(),
  account: text("account").notNull(),
  sector: text("sector").notNull(),
  arr: text("arr").notNull(), // pre-formatted, e.g. 'R$ 31M'
  situation: text("situation").notNull(),
  owner: text("owner").notNull(), // exec responsible, e.g. 'CEO', 'VP Com.'
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const aiOpportunities = semantix.table("ai_opportunities", {
  id: uuid("id").primaryKey().defaultRandom(),
  client: text("client").notNull(),
  solution: text("solution").notNull(),
  value: text("value").notNull(), // e.g. 'R$ 18M'
  stage: text("stage").notNull(),
  estimatedClose: text("estimated_close").notNull(), // e.g. 'AGO'
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const milestones = semantix.table("milestones", {
  id: uuid("id").primaryKey().defaultRandom(),
  code: text("code").notNull().unique(), // 'M-41'
  name: text("name").notNull(),
  track: text("track").notNull(), // Pessoas | Comercial | Governança IA | Jurídico | Tech
  dueDate: date("due_date"),
  status: milestoneStatus("status").notNull().default("no_prazo"),
  statusNote: text("status_note"), // e.g. 'Em risco — decisão de rate card pendente'
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const risks = semantix.table("risks", {
  id: uuid("id").primaryKey().defaultRandom(),
  number: integer("number").notNull(),
  name: text("name").notNull(),
  owner: text("owner").notNull(),
  status: riskStatus("status").notNull().default("atencao"),
  mitigation: text("mitigation").notNull(),
  probability: integer("probability"), // 0-100, for the probability x impact matrix
  impact: integer("impact"), // 0-100
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const weakSignals = semantix.table("weak_signals", {
  id: uuid("id").primaryKey().defaultRandom(),
  tag: signalTag("tag").notNull(),
  text: text("text").notNull(),
  analysis: text("analysis"), // filled in by the Oracle/C.A.I.O. after classification
  reportedByUserId: uuid("reported_by_user_id").references(() => users.id),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const documents = semantix.table("documents", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(), // 'Export HRIS — headcount e saídas'
  description: text("description").notNull(),
  typicalSource: text("typical_source").notNull(), // 'Workday / ADP'
  feedsModule: text("feeds_module").notNull(), // 'Talentos · Visão Geral'
  priority: docPriority("priority").notNull(),
  status: docStatus("status").notNull().default("pendente"),
  filePath: text("file_path"), // self-hosted storage path, set once uploaded
  uploadedByUserId: uuid("uploaded_by_user_id").references(() => users.id),
  uploadedAt: timestamp("uploaded_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

// "Leitura preditiva" boxes — 2-3 per module, each with a probability and a
// dense causal explanation + recommendation (never a generic summary).
export const predictiveInsights = semantix.table("predictive_insights", {
  id: uuid("id").primaryKey().defaultRandom(),
  module: insightModule("module").notNull(),
  probabilityLabel: text("probability_label").notNull(), // '72%' or '—'
  status: kpiStatus("status").notNull().default("neutro"), // drives the color
  text: text("text").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const agendaItems = semantix.table("agenda_items", {
  id: uuid("id").primaryKey().defaultRandom(),
  eventDate: date("event_date").notNull(),
  title: text("title").notNull(),
  detail: text("detail").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

// ---------------------------------------------------------------------------
// Security — prompt injection attempts detected on inbound Oracle/agent
// messages. `presidentNotifiedAt` stays NULL until a real WhatsGate delivery
// is wired (needs the president's WhatsApp number + a WhatsGate API key/
// session, neither of which exist in this slice yet) — never set to a
// timestamp for a notification that didn't actually go out.
// ---------------------------------------------------------------------------

export const securityEventType = semantix.enum("security_event_type", [
  "prompt_injection",
]);

export const securityEvents = semantix.table("security_events", {
  id: uuid("id").primaryKey().defaultRandom(),
  type: securityEventType("type").notNull().default("prompt_injection"),
  userId: uuid("user_id").references(() => users.id),
  conversationId: uuid("conversation_id").references(() => conversations.id),
  matchedPatterns: text("matched_patterns").notNull(), // JSON-encoded string[]
  userMessage: text("user_message").notNull(),
  presidentNotifiedAt: timestamp("president_notified_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

// ---------------------------------------------------------------------------
// v2 — chat attachments ("clipe"). Extracted text lives here so the chat
// route can inject it into the prompt without re-reading/re-parsing the file.
// ---------------------------------------------------------------------------

export const messageAttachments = semantix.table("message_attachments", {
  id: uuid("id").primaryKey().defaultRandom(),
  conversationId: uuid("conversation_id").references(() => conversations.id, { onDelete: "cascade" }),
  messageId: uuid("message_id").references(() => messages.id, { onDelete: "set null" }),
  uploadedByUserId: uuid("uploaded_by_user_id").references(() => users.id),
  fileName: text("file_name").notNull(),
  storedPath: text("stored_path").notNull(),
  mimeType: text("mime_type"),
  sizeBytes: integer("size_bytes").notNull(),
  extractedText: text("extracted_text").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

// ---------------------------------------------------------------------------
// v2 — generic chart series. Every dashboard chart whose series used to be
// hardcoded in a component reads from here instead, so the document-ingestion
// pipeline can swap mock series for real ones without code changes.
// x is text (month label, sector name, day label...); y is numeric; charts
// that need a second numeric dimension (scatter) use y2/y3.
// ---------------------------------------------------------------------------

export const chartSeries = semantix.table("chart_series", {
  id: uuid("id").primaryKey().defaultRandom(),
  chartKey: text("chart_key").notNull(), // e.g. 'retention_forecast', 'enps_by_origin'
  seriesKey: text("series_key").notNull(), // e.g. 'realized', 'forecast', 'ex_atos_br'
  label: text("label"), // display label for the series (legend)
  x: text("x").notNull(),
  y: numeric("y"), // nullable — line charts use null gaps between realized/forecast
  y2: numeric("y2"), // scatter: second dimension
  y3: numeric("y3"), // scatter: bubble size
  sortOrder: integer("sort_order").notNull().default(0),
});

// ---------------------------------------------------------------------------
// v2 — M&A modules: decision log, synergy tracker, executive briefings,
// document→data extraction reviews.
// ---------------------------------------------------------------------------

export const decisionStatus = semantix.enum("decision_status", ["pendente", "decidida", "adiada"]);

export const decisions = semantix.table("decisions", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: text("title").notNull(),
  context: text("context").notNull(),
  options: text("options"), // free text listing the options on the table
  owner: text("owner").notNull(),
  deadline: date("deadline"),
  impact: text("impact"), // e.g. 'R$ 89M de ARR em risco'
  status: decisionStatus("status").notNull().default("pendente"),
  decision: text("decision"), // what was decided, when status becomes 'decidida'
  aiAnalysis: text("ai_analysis"), // C.A.I.O.'s recommendation, generated on demand
  decidedAt: timestamp("decided_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const synergyType = semantix.enum("synergy_type", ["receita", "custo"]);
export const synergyStatus = semantix.enum("synergy_status", ["no_plano", "em_risco", "capturada"]);

export const synergies = semantix.table("synergies", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  type: synergyType("type").notNull(),
  owner: text("owner").notNull(),
  targetValue: numeric("target_value", { precision: 14, scale: 2 }).notNull(), // R$ M
  capturedValue: numeric("captured_value", { precision: 14, scale: 2 }).notNull().default("0"),
  deadline: date("deadline"),
  milestone: text("milestone").notNull(), // marco verificável (doutrina MERKO)
  status: synergyStatus("status").notNull().default("no_plano"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const briefings = semantix.table("briefings", {
  id: uuid("id").primaryKey().defaultRandom(),
  weekLabel: text("week_label").notNull(), // e.g. 'Semana 10 · D-64'
  content: text("content").notNull(), // markdown one-pager
  providerUsed: text("provider_used"),
  generatedByUserId: uuid("generated_by_user_id").references(() => users.id),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const extractionStatus = semantix.enum("extraction_status", ["pendente", "aplicada", "rejeitada"]);

export const extractionReviews = semantix.table("extraction_reviews", {
  id: uuid("id").primaryKey().defaultRandom(),
  documentId: uuid("document_id")
    .notNull()
    .references(() => documents.id, { onDelete: "cascade" }),
  targetTable: text("target_table").notNull(), // 'ai_opportunities' | 'risks'
  proposedRows: jsonb("proposed_rows").notNull(), // rows the LLM extracted, awaiting human review
  status: extractionStatus("status").notNull().default("pendente"),
  appliedAt: timestamp("applied_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});
