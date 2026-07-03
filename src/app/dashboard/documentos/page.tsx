import { getDocuments, getPredictiveInsights } from "@/lib/db/queries/dashboard";
import { getExtractionReviews } from "@/lib/db/queries/ma-modules";
import { getMappingForDocument } from "@/lib/ingest/mappings";
import { SectionCard } from "@/components/dashboard/section-card";
import { PredictiveInsights } from "@/components/dashboard/predictive-insights";
import { UploadButton } from "./upload-button";
import { DocLoadChart, type DocLoadStats } from "./charts";
import { ExtractPanel } from "./extract-panel";
import { statusColors } from "@/components/dashboard/status-colors";

const PRIORITY_COLOR: Record<string, string> = {
  P1: statusColors.critico,
  P2: statusColors.atencao,
  P3: statusColors.neutro,
};

export default async function DocumentosPage() {
  const [documents, insights, reviews] = await Promise.all([
    getDocuments(),
    getPredictiveInsights("documents"),
    getExtractionReviews(),
  ]);
  const uploadedCount = documents.filter((d) => d.status === "carregado").length;

  const stats: DocLoadStats[] = ["P1", "P2", "P3"].map((priority) => ({
    priority,
    loaded: documents.filter((d) => d.priority === priority && d.status === "carregado").length,
    pending: documents.filter((d) => d.priority === priority && d.status === "pendente").length,
  }));

  return (
    <>
      <div className="grid grid-cols-[1fr_1.4fr] gap-4">
        <SectionCard title="Progresso de carga por prioridade" subtitle={`${uploadedCount}/${documents.length} CARREGADOS`}>
          <DocLoadChart stats={stats} />
        </SectionCard>
        <PredictiveInsights title="Leitura preditiva — documentos" insights={insights} />
      </div>

      <SectionCard
        title="Índice de documentos — carga de dados reais"
        subtitle={`${uploadedCount}/${documents.length} CARREGADOS · ${documents.length - uploadedCount} PENDENTES`}
      >
        <p className="mb-3 font-sans text-[11.5px] leading-relaxed text-[#9CA3B8]">
          Cada documento carregado substitui dados simulados pelos reais nos módulos indicados.
          Prioridade definida pelo impacto na qualidade das análises preditivas.
        </p>
        <div className="grid grid-cols-[.4fr_1.5fr_.9fr_1fr_.6fr_.6fr] gap-2 border-b border-border pb-2 font-mono text-[9.5px] tracking-wide text-muted-foreground">
          <span>PRIOR.</span>
          <span>DOCUMENTO</span>
          <span>FONTE TÍPICA</span>
          <span>ALIMENTA</span>
          <span>STATUS</span>
          <span></span>
        </div>
        {documents.map((d) => {
          const mapping = getMappingForDocument(d.name);
          const docReviews = reviews.filter((r) => r.documentId === d.id);
          const pending = docReviews.find((r) => r.status === "pendente");
          const hasApplied = docReviews.some((r) => r.status === "aplicada");
          return (
            <div key={d.id} className="grid grid-cols-[.4fr_1.5fr_.9fr_1fr_.6fr_.6fr] items-center gap-2 border-b border-[#1C1F2E] py-2.5">
              <span className="font-mono text-[11px] font-bold" style={{ color: PRIORITY_COLOR[d.priority] }}>
                {d.priority}
              </span>
              <div>
                <div className="font-sans text-xs font-semibold text-white">{d.name}</div>
                <div className="mt-px font-sans text-[10.5px] text-[#6B7089]">{d.description}</div>
              </div>
              <span className="font-sans text-[11px] text-[#9CA3B8]">{d.typicalSource}</span>
              <span className="font-sans text-[11px] text-[#C4B5FD]">{d.feedsModule}</span>
              <span
                className="font-mono text-[10.5px] font-semibold"
                style={{ color: d.status === "carregado" ? statusColors.positivo : statusColors.neutro }}
              >
                {d.status === "carregado" ? "CARREGADO" : "PENDENTE"}
              </span>
              <UploadButton documentId={d.id} uploaded={d.status === "carregado"} />
              <ExtractPanel
                documentId={d.id}
                uploaded={d.status === "carregado"}
                hasMapping={!!mapping}
                targetLabel={mapping?.targetLabel}
                columns={mapping?.columns}
                pendingReview={pending ? { id: pending.id, rows: pending.proposedRows as Record<string, unknown>[] } : null}
                hasAppliedReview={hasApplied}
              />
            </div>
          );
        })}
      </SectionCard>
    </>
  );
}
