/**
 * Seed v2 — additive upgrade content. Idempotent by natural keys (deletes and
 * reinserts its own rows only), safe to run on the production database where
 * seed v1 already ran. NEVER re-run seed.ts (v1) in prod.
 *
 * Run with: npm run db:seed:v2
 */
import { eq, inArray, sql } from "drizzle-orm";
import { db } from "../src/lib/db";
import {
  chartSeries,
  decisions,
  kpiSnapshots,
  predictiveInsights,
  synergies,
} from "../src/lib/db/schema";

// ---------------------------------------------------------------------------
// 1. Chart series — every series previously hardcoded in a chart component.
// ---------------------------------------------------------------------------

type Row = {
  chartKey: string;
  seriesKey: string;
  label?: string;
  x: string;
  y?: number | null;
  y2?: number | null;
  y3?: number | null;
  sortOrder: number;
};

function series(chartKey: string, seriesKey: string, label: string | undefined, points: (number | null)[], xs: string[]): Row[] {
  return points.map((y, i) => ({ chartKey, seriesKey, label, x: xs[i], y, sortOrder: i }));
}

const MONTHS_RET = ["Mai", "Jun", "Jul", "Ago", "Set", "Out"];
const MONTHS_ENPS = ["Mai", "Jun", "Jul"];
const MONTHS_NPS = ["Abr (base)", "Mai", "Jun", "Jul"];
const MONTHS_SOV = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun"];
const DAYS_BURN = ["D10", "D20", "D30", "D40", "D50", "D64", "D80", "D100"];
const SECTORS_ARR = ["Governo", "Indústria", "Utilities", "Telecom", "Financeiro"];
const STAGES = ["Contrato", "Piloto", "Proposta", "Prospecção"];
const SENIORITY = ["Especialistas", "Gerência", "Diretoria", "C-Level -1"];
const TRACKS = ["Governança IA", "Comercial", "Pessoas/Cultura", "Tech/Plataforma", "Jurídico/Contratos"];

const chartRows: Row[] = [
  ...series("retention_forecast", "realized", "Realizado", [96.8, 95.1, 94.2, null, null, null], MONTHS_RET),
  ...series("retention_forecast", "forecast", "Projeção", [null, null, 94.2, 93.6, 93.1, 92.8], MONTHS_RET),
  ...series("retention_forecast", "low", "IC 80% piso", [null, null, 94.2, 92.4, 91.3, 90.6], MONTHS_RET),
  ...series("retention_forecast", "high", "IC 80% teto", [null, null, 94.2, 94.8, 94.9, 95.0], MONTHS_RET),
  ...series("retention_forecast", "target", "Meta 92%", [92, 92, 92, 92, 92, 92], MONTHS_RET),

  ...series("seniority_retention", "retention", "Retenção %", [95.1, 93.8, 91.2, 96.4], SENIORITY),

  ...series("enps_by_origin", "ex_atos_br", "Ex-Atos BR", [58, 66, 71], MONTHS_ENPS),
  ...series("enps_by_origin", "ex_atos_hispanic", "Ex-Atos AR/CL/CO", [51, 44, 38], MONTHS_ENPS),
  ...series("enps_by_origin", "semantix_original", "Semantix original", [72, 70, 73], MONTHS_ENPS),

  ...series("nps_monthly", "nps", "NPS base legada", [84, 85, 86, 87], MONTHS_NPS),

  ...series("arr_by_sector", "with_lock", "ARR com trava", [48, 62, 84, 96, 148], SECTORS_ARR),
  ...series("arr_by_sector", "without_lock", "Vence Q4 sem trava", [9, 11, 18, 31, 20], SECTORS_ARR),

  ...series("ai_funnel", "value", "R$ M", [11, 21, 42, 68], STAGES),

  // scatter: x = sector, y = data maturity, y2 = AI propensity, y3 = pipeline R$M
  { chartKey: "sector_scatter", seriesKey: "sectors", label: "Setores", x: "Financeiro", y: 82, y2: 88, y3: 52, sortOrder: 0 },
  { chartKey: "sector_scatter", seriesKey: "sectors", label: "Setores", x: "Telecom", y: 58, y2: 76, y3: 24, sortOrder: 1 },
  { chartKey: "sector_scatter", seriesKey: "sectors", label: "Setores", x: "Utilities", y: 64, y2: 62, y3: 19, sortOrder: 2 },
  { chartKey: "sector_scatter", seriesKey: "sectors", label: "Setores", x: "Saúde", y: 46, y2: 71, y3: 14, sortOrder: 3 },
  { chartKey: "sector_scatter", seriesKey: "sectors", label: "Setores", x: "Indústria", y: 38, y2: 58, y3: 12, sortOrder: 4 },
  { chartKey: "sector_scatter", seriesKey: "sectors", label: "Setores", x: "Governo", y: 30, y2: 66, y3: 11, sortOrder: 5 },
  { chartKey: "sector_scatter", seriesKey: "sectors", label: "Setores", x: "Agro", y: 52, y2: 82, y3: 10, sortOrder: 6 },

  ...series("burn_up", "plan", "Plano", [4, 9, 15, 22, 30, 40, 44, 47], DAYS_BURN),
  ...series("burn_up", "realized", "Realizado", [4, 8, 14, 21, 29, 38, null, null], DAYS_BURN),

  ...series("track_status", "done", "Concluído", [6, 8, 9, 8, 7], TRACKS),
  ...series("track_status", "in_progress", "Em curso", [2, 1, 2, 2, 1], TRACKS),
  ...series("track_status", "at_risk", "Em risco", [0, 1, 0, 0, 1], TRACKS),

  ...series("share_of_voice", "semantix", "Semantix", [7, 8, 9, 13, 14, 14], MONTHS_SOV),
  ...series("share_of_voice", "accenture", "Accenture", [22, 22, 21, 20, 21, 22], MONTHS_SOV),
  ...series("share_of_voice", "ibm", "IBM", [15, 14, 14, 13, 13, 12], MONTHS_SOV),
  ...series("share_of_voice", "globant", "Globant", [9, 10, 10, 9, 9, 10], MONTHS_SOV),
];

async function seedChartSeries() {
  const keys = [...new Set(chartRows.map((r) => r.chartKey))];
  await db.delete(chartSeries).where(inArray(chartSeries.chartKey, keys));
  await db.insert(chartSeries).values(
    chartRows.map((r) => ({
      chartKey: r.chartKey,
      seriesKey: r.seriesKey,
      label: r.label ?? null,
      x: r.x,
      y: r.y === null || r.y === undefined ? null : String(r.y),
      y2: r.y2 === null || r.y2 === undefined ? null : String(r.y2),
      y3: r.y3 === null || r.y3 === undefined ? null : String(r.y3),
      sortOrder: r.sortOrder,
    }))
  );
  console.log(`seeded chart_series (${chartRows.length} rows, ${keys.length} charts)`);
}

// ---------------------------------------------------------------------------
// 2. Predictive insights for the modules that lacked them + new modules.
// ---------------------------------------------------------------------------

const NEW_INSIGHTS: { module: "p100" | "geo" | "narrative" | "weak_signals" | "documents" | "decisions" | "synergies"; probabilityLabel: string; status: "positivo" | "atencao" | "critico" | "neutro"; text: string }[] = [
  { module: "p100", probabilityLabel: "61%", status: "atencao", text: "O plano concentra 9 milestones entre D-80 e D-100 — a densidade dobra exatamente quando a energia da equipe historicamente cai (pós-férias de julho + earnings call). Antecipar 2-3 entregas de baixo acoplamento para D-70 reduz o risco de pile-up final sem custo político." },
  { module: "p100", probabilityLabel: "—", status: "neutro", text: "M-42 (deal desk) e M-44 (contratos Chile) são os únicos em risco, mas M-42 bloqueia a correção da conversão do funil de IA — o custo real do atraso não é o milestone, é cada semana de propostas precificadas com a rate card antiga (~R$ 3-4M de pipeline em risco/semana)." },
  { module: "p100", probabilityLabel: "84%", status: "positivo", text: "Com 38/47 milestones e burn-up colado no plano em D-64, a probabilidade de fechar os 100 dias acima de 90% de conclusão é alta — desde que os 2 em risco tenham plano B com gatilho de data até 15/jul. É o número a comunicar no earnings call, com a curva como evidência." },

  { module: "geo", probabilityLabel: "72%", status: "atencao", text: "Argentina combina os três piores indicadores (retenção 89,1%, NPS 79, eNPS 38) e o menor custo de intervenção: os 5 talentos em risco e as 2 contas telecom compartilham a mesma raiz — ausência de liderança sênior local desde o closing. Uma única ação (presença executiva em BA em julho) ataca os três números." },
  { module: "geo", probabilityLabel: "58%", status: "positivo", text: "Colômbia converte IA melhor que o Brasil em termos relativos (R$ 13M de pipeline sobre 8% da receita) com dados de maturidade média — padrão de mercado menos assediado pela concorrência. Elevar CO a segundo case regional antes de dez/26 cria a prova de replicabilidade que os analistas do STIX.F pedem." },
  { module: "geo", probabilityLabel: "—", status: "neutro", text: "A concentração de 61% da receita no Brasil não é o risco que parece: 3 contas = 28% do ARR é o número que importa. A diversificação relevante nos próximos 12 meses não é geográfica — é de contas dentro do Brasil." },

  { module: "narrative", probabilityLabel: "67%", status: "atencao", text: "O earnings call de 17/jul acontece 13 dias antes do cliff de retenção de 30/jul. Se analistas perguntarem sobre retenção e a resposta citar os 94,2% sem contexto do cliff, qualquer saída em agosto vira 'surpresa negativa' evitável. Ancorar a faixa esperada pós-cliff AGORA custa nada e blinda o Q3." },
  { module: "narrative", probabilityLabel: "—", status: "neutro", text: "O share of voice dobrou (7%→14%) mas o tom das menções é 90% sobre o anúncio, não sobre entregas. A janela para converter atenção em percepção de execução fecha em ~60 dias — o case público do Banco Top-5 (piloto em validação) é o único ativo capaz disso no horizonte." },
  { module: "narrative", probabilityLabel: "54%", status: "atencao", text: "Accenture respondeu ao deal com hub de IA em SP + 'auditorias gratuitas' na base — padrão de pressão dupla (talento + cliente) que historicamente escala no trimestre seguinte. Monitorar vagas abertas da Accenture-SP citando 'governança de IA' antecipa o próximo movimento em 4-6 semanas." },

  { module: "weak_signals", probabilityLabel: "—", status: "atencao", text: "3 dos 4 sinais registrados em junho convergem para a mesma vulnerabilidade: percepção externa de fragilidade DURANTE a integração (posicionamento 'nem boutique nem IBM', sondagem da Accenture, gerentes em reunião paralela). Sinais fracos raramente convergem por acaso — tratar como um único risco composto, não três eventos." },
  { module: "weak_signals", probabilityLabel: "62%", status: "positivo", text: "A consulta do BCB sobre explicabilidade (sinal de 19/jun) tem janela regulatória típica de 12-18 meses até virar exigência. Quem empacotar offering de explicabilidade nos próximos 6 meses captura o ciclo de orçamento 2027 dos bancos inteiro — e o selo ABRIA é o único diferencial defensável da região." },

  { module: "documents", probabilityLabel: "—", status: "critico", text: "Os 4 documentos P1 pendentes alimentam exatamente os módulos com decisões abertas (talentos → cliff de 30/jul; contratos → renovações Q4). Cada semana com dados simulados nesses módulos é uma semana de decisões calibradas por número de exemplo — a prioridade de carga não é administrativa, é decisória." },
  { module: "documents", probabilityLabel: "71%", status: "atencao", text: "Padrão em integrações: HRIS e CRM chegam rápido, contratos (CLM) atrasam 4-6 semanas por dependência do jurídico — exatamente o documento que protege os R$ 89M do Q4. Se o export de contratos não chegar até 20/jul, escalar ao sponsor antes que vire gargalo da blindagem." },

  { module: "decisions", probabilityLabel: "—", status: "atencao", text: "As 3 decisões pendentes têm o mesmo padrão: cada semana de adiamento transfere valor para o lado de fora (pipeline precificado errado, talento cortejado pelo mercado, conta sondada pela Accenture). Decisão adiada aqui não é neutra — é uma escolha silenciosa pelo pior cenário." },
  { module: "decisions", probabilityLabel: "58%", status: "neutro", text: "Duas das três decisões dependem do mesmo insumo (dados reais de contratos e retenção — documentos P1 pendentes). Decidir antes da carga é decidir no escuro; carregar os documentos esta semana destrava as duas decisões com risco menor." },

  { module: "synergies", probabilityLabel: "76%", status: "atencao", text: "O cross-sell de IA responde por mais da metade do alvo total de sinergias e depende de uma única alavanca (deal desk / M-42, em risco). Sinergia concentrada em uma alavanca única é o padrão nº 1 de destruição de valor pós-M&A — desconcentrar: 2-3 sinergias de custo (infra, fornecedores) dão colchão enquanto a receita amadurece." },
  { module: "synergies", probabilityLabel: "—", status: "neutro", text: "Benchmark de 40+ integrações: sinergias de custo capturam 80-90% do prometido; de receita, 40-60% — e mais lento. A composição atual (maioria receita) sugere comunicar ao conselho um cenário-base com haircut de 40% sobre receita, mantendo o stretch como upside — credibilidade vale mais que manchete." },
];

async function seedNewInsights() {
  const modules = [...new Set(NEW_INSIGHTS.map((i) => i.module))];
  await db.delete(predictiveInsights).where(inArray(predictiveInsights.module, modules));
  await db.insert(predictiveInsights).values(NEW_INSIGHTS);
  console.log(`seeded ${NEW_INSIGHTS.length} new predictive insights (${modules.length} modules)`);
}

// ---------------------------------------------------------------------------
// 3. Decisions — the 3 pending decisions the header always referenced.
// ---------------------------------------------------------------------------

const DECISIONS = [
  {
    title: "Aprovar rate card unificado do deal desk",
    context: "A conversão proposta→piloto está em 50% vs. 62% de plano. Diagnóstico: dual rate card — vendedores ex-Atos precificam pilotos de IA com lógica de margem de infraestrutura, saindo 15-20% acima do mercado. O milestone M-42 (deal desk unificado) está em risco aguardando esta decisão.",
    options: "1) Rate card unificado com fee fixo + success fee para pilotos (recomendação do deal desk). 2) Manter dois rate cards com teto de desvio. 3) Adiar até o fechamento financeiro do Q2.",
    owner: "CEO + VP Com.",
    deadline: "2026-07-18",
    impact: "R$ 42M de propostas em aberto precificadas com a régua antiga; ~R$ 3-4M/semana de pipeline em risco",
    status: "pendente" as const,
  },
  {
    title: "Pacote de retenção Argentina antes do cliff de 30/jul",
    context: "5 talentos-chave em risco na Argentina concentram 80% do conhecimento dos contratos de utilities AR. O bônus de retenção assinado no closing tem cliff de vesting em 30/jul — cohorts de M&A regionais mostram pico de saídas entre o 4º e 7º mês. eNPS local em 38 e Globant/MELI contratando agressivamente em BA.",
    options: "1) Pacote individual (bônus + rota de carreira regional) para os 5 nomes antes do cliff. 2) Programa coletivo de retenção AR (mais caro, menos cirúrgico). 3) Aceitar o risco e preparar sucessão.",
    owner: "CHRO",
    deadline: "2026-07-15",
    impact: "Perda dos 5 nomes compromete os contratos de utilities AR (R$ ~20M ARR) e o plano de blindagem das contas telecom",
    status: "pendente" as const,
  },
  {
    title: "Resposta à ofensiva da Accenture nas utilities",
    context: "Accenture abordou dois clientes utilities da base legada oferecendo 'auditoria gratuita de governança de IA' — movimento defensivo direto contra o selo ABRIA durante a janela de fragilidade da integração. As duas contas têm renovação no Q4 sem trava contratual.",
    options: "1) Antecipar renovação com adendo de governança ABRIA (transforma defesa em up-sell). 2) Contra-oferta comercial direta (desconto). 3) Não reagir e monitorar.",
    owner: "CEO",
    deadline: "2026-07-25",
    impact: "2 contas utilities somando R$ ~30M de ARR expostas no Q4",
    status: "pendente" as const,
  },
];

async function seedDecisions() {
  await db.delete(decisions).where(inArray(decisions.title, DECISIONS.map((d) => d.title)));
  await db.insert(decisions).values(DECISIONS);
  // The header count is now a real query — remove the mock KPI.
  await db.delete(kpiSnapshots).where(eq(kpiSnapshots.key, "decisoes_pendentes"));
  console.log(`seeded ${DECISIONS.length} decisions, removed mock KPI`);
}

// ---------------------------------------------------------------------------
// 4. Synergies — target vs captured, MERKO doctrine (owner/value/deadline/milestone).
// ---------------------------------------------------------------------------

const SYNERGIES = [
  { name: "Cross-sell de IA na base legada Atos", type: "receita" as const, owner: "VP Com.", targetValue: "40", capturedValue: "11.4", deadline: "2027-04-30", milestone: "R$ 40M de ARR incremental de IA contratado na base legada em 12 meses", status: "em_risco" as const },
  { name: "Deal desk unificado — recuperação de conversão", type: "receita" as const, owner: "VP Com.", targetValue: "12", capturedValue: "0", deadline: "2026-10-31", milestone: "Conversão proposta→piloto ≥ 62% por 2 trimestres consecutivos", status: "em_risco" as const },
  { name: "Up-sell de governança ABRIA nas renovações", type: "receita" as const, owner: "CEO", targetValue: "9", capturedValue: "2.1", deadline: "2026-12-31", milestone: "Adendo de governança assinado em ≥ 8 das 11 renovações Q4", status: "no_plano" as const },
  { name: "Consolidação de infraestrutura e data centers", type: "custo" as const, owner: "COO", targetValue: "14", capturedValue: "5.2", deadline: "2027-04-30", milestone: "Migração de 60% dos workloads legados para a infra combinada", status: "no_plano" as const },
  { name: "Renegociação de fornecedores e licenças", type: "custo" as const, owner: "CFO", targetValue: "8", capturedValue: "3.6", deadline: "2026-12-31", milestone: "Contratos top-20 de fornecedores renegociados com a escala combinada", status: "no_plano" as const },
  { name: "Hub nearshore Uruguai", type: "custo" as const, owner: "COO", targetValue: "8", capturedValue: "0", deadline: "2027-06-30", milestone: "Primeiras 40 posições operando de Montevidéu com custo/posição -25%", status: "no_plano" as const },
];

async function seedSynergies() {
  await db.delete(synergies).where(inArray(synergies.name, SYNERGIES.map((s) => s.name)));
  await db.insert(synergies).values(SYNERGIES);
  console.log(`seeded ${SYNERGIES.length} synergies`);
}

// ---------------------------------------------------------------------------
// 5. KPI explanations — hover cards ("what am I looking at + predictive angle").
// ---------------------------------------------------------------------------

const KPI_EXPLANATIONS: Record<string, string> = {
  saude_integracao: "Índice composto (0-100) das 6 dimensões da integração: talentos, clientes, pipeline de IA, cultura, prazo e riscos. Recalculado a cada ciclo de dados. Acima de 80 = integração saudável; a tendência semanal importa mais que o nível absoluto.",
  pontos_atencao: "Dimensões do índice em estado de atenção (âmbar). Hoje: conversão do pipeline de IA e retenção na Argentina. São os dois vetores que puxariam o índice para baixo nas próximas 4 semanas se nada for feito.",
  semaforo_talentos: "Retenção dos profissionais classificados como talentos-chave (conhecimento crítico de clientes/projetos). Meta: 92% em 12 meses. Atenção: o número atual embute bônus com cliff em 30/jul — o comportamento real da base só aparece em agosto.",
  semaforo_clientes: "NPS da base de clientes herdada da Atos, medido mensalmente desde o closing (baseline abril: 84). Subir durante integração é atípico — verificar taxa de resposta antes de comemorar.",
  semaforo_pipeline: "Valor total de oportunidades de IA na base combinada, todos os estágios. O volume está saudável; o gargalo é a conversão proposta→piloto (50% vs. 62% de plano) — causa provável: dual rate card.",
  semaforo_cultura: "eNPS combinado das duas operações. CUIDADO: a média (61) esconde distribuição bimodal — BR ex-Atos 71 × AR/CL/CO 38. Decidir pela média subtrata exatamente o cluster onde o risco mora.",
  semaforo_100dias: "Milestones do plano de integração concluídos no prazo (38 de 47 planejados até D-64). Burn-up colado no plano; os 2 em risco (M-42, M-44) têm dependências mapeadas.",
  semaforo_riscos: "Riscos da matriz oficial em estado de atenção. R1 (talentos AR) e R2 (churn de contas grandes) — ambos com mitigação em curso e prazo antes de 30/jul.",
  retencao_chave: "Percentual dos talentos-chave que permanecem na empresa desde o closing. Meta contratada com o conselho: >92% em 12 meses. Lido junto com o cliff de vesting de 30/jul — retention bonus segura até o cliff; o teste real vem depois.",
  saidas_voluntarias: "Saídas voluntárias acumuladas desde o Day 1 (D-64), sobre a base de ~2.800. 1,1% está abaixo do histórico de M&A regional (2-4% no mesmo período) — mas o benchmark também mostra pico entre o 4º e 7º mês.",
  talentos_risco: "Profissionais com risco ativo de saída mapeado individualmente (sinal direto, assédio de mercado ou insatisfação reportada). Cada um tem ação de retenção com dono e prazo — ver tabela abaixo.",
  enps_combinado: "Employee NPS da operação combinada, medido por pulso mensal. A média esconde a divergência entre origens — o gráfico ao lado abre por população. AR/CL/CO em queda livre é o sinal mais importante do módulo.",
  nps_base_legada: "Satisfação (NPS) dos clientes herdados da Atos. Baseline pré-closing: 84. A régua de sucesso da integração é MANTER — subir é bônus. Mediana de mercado em integrações: queda de 4-6 pontos nos primeiros 6 meses.",
  contratos_renovados: "Contratos legados renovados desde o closing (22 de 23). Atenção: 96% é inflado por cláusulas de continuidade pré-closing — o teste real são os 11 vencimentos SEM trava no Q4 (R$ 89M).",
  churn_receita: "Receita perdida por cancelamento/downgrade desde o closing, sobre o ARR legado total. 0,8% está dentro da banda esperada (1-2% no semestre pós-closing).",
  contas_atencao: "Contas com risco ativo identificado (RFP aberta a concorrentes, insatisfação com transição ou sondagem da concorrência). Cada uma tem plano de blindagem com executivo responsável — ver tabela.",
  pipeline_total_ia: "Somatório das oportunidades de IA em todos os estágios do funil na base combinada. Cresceu R$ 38M no trimestre — o problema não é volume, é conversão entre estágios.",
  conversao_piloto: "Percentual de propostas que viram piloto contratado. Plano: 62%. Diagnóstico da diferença: vendedores ex-Atos convertem a 41% vs. 64% dos originais — dual rate card, não competência. Decisão do rate card unificado pendente (ver Decisões).",
  base_ia_ativa: "Percentual da base de clientes legados com pelo menos 1 solução de IA ativa ou piloto em curso. Meta D-64 do plano: 22%. É a métrica-mãe da tese da aquisição.",
  receita_incremental_ia: "ARR de IA efetivamente contratado na base legada desde o closing — a sinergia de receita já capturada, auditável contrato a contrato.",
  sov_ia_latam: "Share of voice da Semantix nas menções de mídia sobre IA enterprise na América Latina. Dobrou desde o anúncio — mas o tom ainda é 'anúncio', não 'entrega'. Janela de ~60 dias para converter.",
  mencoes_positivas: "Percentual de menções positivas ou neutras na cobertura de mídia. Tom dominante atual: expectativa de execução.",
  stix_30d: "Variação da ação STIX.F (OTC) nos últimos 30 dias. O papel precifica a promessa de sinergias em 12 meses; benchmark de captura real é 18-24 — ver leitura preditiva da Visão Geral.",
  compromissos_ceo: "Aparições públicas do CEO agendadas nos próximos 30 dias. Sobrecarga de agenda externa no M3-M6 correlaciona negativamente com velocidade de decisão interna — ver risco não-mapeado no módulo Riscos.",
};

async function seedKpiExplanations() {
  let updated = 0;
  for (const [key, explanation] of Object.entries(KPI_EXPLANATIONS)) {
    const res = await db
      .update(kpiSnapshots)
      .set({ explanation })
      .where(eq(kpiSnapshots.key, key))
      .returning({ id: kpiSnapshots.id });
    updated += res.length;
  }
  console.log(`updated ${updated} KPI explanations`);
}

async function main() {
  await seedChartSeries();
  await seedNewInsights();
  await seedDecisions();
  await seedSynergies();
  await seedKpiExplanations();
  console.log("SEED V2 DONE");
  process.exit(0);
}

main().catch((err) => {
  console.error("SEED_V2_FAILED", err);
  process.exit(1);
});
