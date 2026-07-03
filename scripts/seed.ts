/**
 * Seeds the semantix schema with:
 *  - the admin user (Nelson) and the 5 agent constellation rows
 *  - the exact mock data set from the approved design (design-import/Cockpit
 *    Semantix.dc.html), so the dashboard renders identically to the design
 *    out of the box. Every row here is meant to be superseded, module by
 *    module, once a real document is uploaded (see the `documents` table).
 *
 * Run with: npx tsx scripts/seed.ts
 */
// Env vars are loaded via `node --env-file` in the npm script (see
// package.json "seed") rather than dotenv here — dotenv would need to run
// before the `db` import below is evaluated, but ESM hoists all imports
// above any other top-level statement, so a same-file dotenv.config() call
// always loses that race.
import { hash } from "bcryptjs";
import { db } from "../src/lib/db";
import {
  users,
  agents,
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
  kpiSnapshots,
  healthDimensions,
  healthForecast,
} from "../src/lib/db/schema";

async function seedAdminUser() {
  const email = "semantix@strategypartners.com.br";
  const passwordHash = await hash("4t0s322", 12);
  await db
    .insert(users)
    .values({ email, passwordHash, name: "Nelson Campelo", role: "admin" })
    .onConflictDoNothing({ target: users.email });
  console.log("seeded admin user:", email);
}

async function seedAgents() {
  await db
    .insert(agents)
    .values([
      { slug: "caio", displayName: "C.A.I.O.", isOrchestrator: true },
      { slug: "merko", displayName: "MERKO", isOrchestrator: false },
      { slug: "novae", displayName: "NOVAE", isOrchestrator: false },
      { slug: "asten", displayName: "ASTEN", isOrchestrator: false },
      { slug: "tycen", displayName: "TYCEN", isOrchestrator: false },
    ])
    .onConflictDoNothing({ target: agents.slug });
  console.log("seeded agents");
}

async function seedKpiSnapshots() {
  await db.insert(kpiSnapshots).values([
    { key: "saude_integracao", label: "Saúde da integração", value: "Estável · 82", status: "positivo", module: "overview" },
    { key: "pontos_atencao", label: "Pontos em atenção", value: "2", status: "atencao", module: "overview" },
    { key: "decisoes_pendentes", label: "Decisões pendentes", value: "3", status: "neutro", module: "overview" },
    { key: "semaforo_talentos", label: "TALENTOS", value: "94,2%", trend: "retenção-chave · meta 92%", status: "positivo", module: "overview" },
    { key: "semaforo_clientes", label: "CLIENTES", value: "NPS 87", trend: "base legada · baseline 84", status: "positivo", module: "overview" },
    { key: "semaforo_pipeline", label: "PIPELINE IA", value: "R$ 142M", trend: "conversão abaixo do plano", status: "atencao", module: "overview" },
    { key: "semaforo_cultura", label: "CULTURA", value: "eNPS 61", trend: "bimodal — AR em queda", status: "positivo", module: "overview" },
    { key: "semaforo_100dias", label: "100 DIAS", value: "38/47", trend: "milestones no prazo · 81%", status: "positivo", module: "overview" },
    { key: "semaforo_riscos", label: "RISCOS", value: "2/5", trend: "riscos em atenção", status: "atencao", module: "overview" },

    { key: "retencao_chave", label: "Retenção-chave", value: "94,2%", trend: "+2,2 p.p. vs meta 92%", status: "positivo", module: "talent" },
    { key: "saidas_voluntarias", label: "Saídas voluntárias D-64", value: "31/2.800", trend: "1,1% — abaixo do histórico M&A", status: "positivo", module: "talent" },
    { key: "talentos_risco", label: "Talentos-chave em risco", value: "7", trend: "5 na Argentina · 2 no Brasil", status: "atencao", module: "talent" },
    { key: "enps_combinado", label: "eNPS combinado", value: "61", trend: "bimodal — ver leitura abaixo", status: "atencao", module: "talent" },

    { key: "nps_base_legada", label: "NPS base legada", value: "87", trend: "+3 vs baseline abril", status: "positivo", module: "clients" },
    { key: "contratos_renovados", label: "Contratos renovados", value: "96%", trend: "22/23 — com trava pré-closing", status: "atencao", module: "clients" },
    { key: "churn_receita", label: "Churn de receita", value: "0,8%", trend: "dentro da banda esperada", status: "positivo", module: "clients" },
    { key: "contas_atencao", label: "Contas em atenção", value: "3", trend: "2 telecom · 1 utilities", status: "atencao", module: "clients" },

    { key: "pipeline_total_ia", label: "Pipeline total de IA", value: "R$ 142M", trend: "+R$ 38M no trimestre", status: "positivo", module: "ai_pipeline" },
    { key: "conversao_piloto", label: "Conversão proposta→piloto", value: "50%", trend: "plano: 62% — gargalo", status: "atencao", module: "ai_pipeline" },
    { key: "base_ia_ativa", label: "Base legada com IA ativa", value: "18%", trend: "plano D-64: 22%", status: "atencao", module: "ai_pipeline" },
    { key: "receita_incremental_ia", label: "Receita incremental de IA", value: "R$ 11,4M", trend: "ARR contratado pós-closing", status: "positivo", module: "ai_pipeline" },

    { key: "sov_ia_latam", label: "Share of voice — IA LatAm", value: "14%", trend: "+5 p.p. desde o anúncio", status: "positivo", module: "narrative" },
    { key: "mencoes_positivas", label: "Menções positivas/neutras", value: "91%", trend: "tom dominante: execução", status: "positivo", module: "narrative" },
    { key: "stix_30d", label: "STIX.F — 30 dias", value: "+9,2%", trend: "US$ 2,84 · vol. médio +18%", status: "positivo", module: "narrative" },
    { key: "compromissos_ceo", label: "Compromissos públicos CEO", value: "4", trend: "próximos 30 dias", status: "neutro", module: "narrative" },
  ]);
  console.log("seeded kpi snapshots");
}

async function seedHealthDimensions() {
  const dims: [string, number, number][] = [
    ["Talentos", 88, 92],
    ["Clientes", 90, 88],
    ["Pipeline IA", 64, 80],
    ["Cultura", 78, 82],
    ["Prazo", 81, 90],
    ["Riscos", 70, 85],
  ];
  await db.insert(healthDimensions).values(dims.map(([dimension, atual, meta]) => ({ dimension, atual, meta })));
  console.log("seeded health dimensions");
}

async function seedHealthForecast() {
  const weeks = ["S1", "S2", "S3", "S4", "S5", "S6", "S7", "S8", "S9", "S10", "S11", "S12"];
  const realized = [74, 76, 75, 78, 79, 81, 80, 82, 82, null, null, null];
  const forecast = [null, null, null, null, null, null, null, null, 82, 83, 84, 85];
  const low = [null, null, null, null, null, null, null, null, 82, 80, 79, 78];
  const high = [null, null, null, null, null, null, null, null, 82, 86, 88, 90];
  await db.insert(healthForecast).values(
    weeks.map((weekLabel, i) => ({
      weekLabel,
      realized: realized[i],
      forecast: forecast[i],
      low: low[i],
      high: high[i],
    }))
  );
  console.log("seeded health forecast");
}

async function seedCountries() {
  await db.insert(countries).values([
    { name: "Brasil", revenuePct: "61", retentionPct: "95.0", nps: 88, aiPipeline: "R$ 98M", reading: "Motor da operação; concentração é o risco — 3 contas = 28% do ARR" },
    { name: "Argentina", revenuePct: "12", retentionPct: "89.1", nps: 79, aiPipeline: "R$ 11M", reading: "Único país abaixo da meta de retenção; ação presencial em julho" },
    { name: "Chile", revenuePct: "9", retentionPct: "93.4", nps: 85, aiPipeline: "R$ 9M", reading: "Estável; M-44 (contratos) é a única pendência relevante" },
    { name: "Colômbia", revenuePct: "8", retentionPct: "94.2", nps: 86, aiPipeline: "R$ 13M", reading: "Melhor conversão de IA fora do BR; candidato a 2º case regional" },
    { name: "Peru", revenuePct: "6", retentionPct: "96.0", nps: 90, aiPipeline: "R$ 6M", reading: "Pequeno e saudável; sem ação necessária" },
    { name: "Uruguai", revenuePct: "4", retentionPct: "97.1", nps: 91, aiPipeline: "R$ 5M", reading: "Hub de nearshore potencial — avaliar no plano 2027" },
  ]);
  console.log("seeded countries");
}

async function seedTalentRisks() {
  await db.insert(talentRisks).values([
    { name: "Dir. Delivery Utilities", country: "AR", criticality: "critica", action: "Pacote de retenção + rota de carreira regional", dueDate: "2026-07-08" },
    { name: "Arq. Chefe Cloud", country: "AR", criticality: "critica", action: "Conversa CEO + projeto âncora de IA", dueDate: "2026-07-10" },
    { name: "Ger. Contas Telecom", country: "AR", criticality: "alta", action: "Bônus de permanência + dupla com AE Semantix", dueDate: "2026-07-15" },
    { name: "Líder SecOps", country: "BR", criticality: "alta", action: "Promoção antecipada — aprovação pendente", dueDate: "2026-07-12" },
    { name: "Ger. Projetos Gov", country: "BR", criticality: "media", action: "Mentoria executiva + visibilidade no comitê", dueDate: "2026-07-22" },
  ]);
  console.log("seeded talent risks");
}

async function seedLegacyAccounts() {
  await db.insert(legacyAccounts).values([
    { account: "Telecom Andina", sector: "TELCO", arr: "R$ 31M", situation: "RFP aberta a concorrentes; executivo legado sem conversa de permanência", owner: "CEO" },
    { account: "Operadora Cone Sul", sector: "TELCO", arr: "R$ 18M", situation: "Renovação Q4 sem trava; sondada pela Accenture", owner: "VP Com." },
    { account: "Energética BR", sector: "UTIL", arr: "R$ 22M", situation: "Insatisfação com SLA de transição; plano de recuperação em curso", owner: "COO" },
  ]);
  console.log("seeded legacy accounts");
}

async function seedAiOpportunities() {
  await db.insert(aiOpportunities).values([
    { client: "Banco Top-5 BR", solution: "Antifraude + governança", value: "R$ 18M", stage: "Piloto — resultados em validação; case público em negociação", estimatedClose: "AGO" },
    { client: "Seguradora Regional", solution: "Sinistros preditivos", value: "R$ 9M", stage: "Proposta — pricing revisado pelo deal desk", estimatedClose: "AGO" },
    { client: "Utility CO", solution: "Anomalias SCADA", value: "R$ 12M", stage: "Piloto — replicação do case BR com ajuste regulatório", estimatedClose: "SET" },
    { client: "Telecom Andina", solution: "Churn + atendimento IA", value: "R$ 14M", stage: "Proposta — vinculada à blindagem da conta", estimatedClose: "SET" },
    { client: "Agroindústria Sul", solution: "Yield prediction", value: "R$ 7M", stage: "Prospecção — primeiro logo do setor; exige vendedor dedicado", estimatedClose: "OUT" },
  ]);
  console.log("seeded ai opportunities");
}

async function seedMilestones() {
  await db.insert(milestones).values([
    { code: "M-41", name: "Unificação de folha e benefícios BR", track: "Pessoas", dueDate: "2026-07-11", status: "no_prazo" },
    { code: "M-42", name: "Deal desk unificado com pricing de pilotos", track: "Comercial", dueDate: "2026-07-18", status: "em_risco", statusNote: "Em risco — decisão de rate card pendente" },
    { code: "M-43", name: "Selo ABRIA estendido à base legada (fase 1)", track: "Governança IA", dueDate: "2026-07-25", status: "no_prazo" },
    { code: "M-44", name: "Unificação de contratos Chile", track: "Jurídico", dueDate: "2026-07-30", status: "em_risco", statusNote: "Em risco — dependência de escritório externo" },
    { code: "M-45", name: "Programa AI Champions — turma 2 (AR/CL)", track: "Pessoas", dueDate: "2026-08-01", status: "no_prazo" },
    { code: "M-46", name: "Migração de 3 clientes-piloto para AI Suite", track: "Tech", dueDate: "2026-08-08", status: "no_prazo" },
  ]);
  console.log("seeded milestones");
}

async function seedRisks() {
  await db.insert(risks).values([
    { number: 1, name: "Perda de talentos críticos ex-Atos", owner: "CHRO", status: "atencao", mitigation: "Plano individual para 7 nomes; conversas antes do cliff de 30/jul", probability: 72, impact: 82 },
    { number: 2, name: "Churn de clientes grandes na transição", owner: "CEO", status: "atencao", mitigation: "Blindagem das 3 contas; adendo de governança nas renovações Q4", probability: 45, impact: 88 },
    { number: 3, name: "Choque cultural entre operações", owner: "CHRO", status: "sob_controle", mitigation: "AI Champions + presença de liderança em BA em julho", probability: 58, impact: 60 },
    { number: 4, name: "Atraso na captura de sinergias de IA", owner: "VP Com.", status: "sob_controle", mitigation: "Deal desk (M-42) + 3 pilotos financeiro até 15/ago", probability: 41, impact: 74 },
    { number: 5, name: "Variação regulatória multi-país", owner: "Jurídico", status: "sob_controle", mitigation: "Framework central adaptado por jurisdição; BCB monitorado", probability: 30, impact: 52 },
  ]);
  console.log("seeded risks");
}

async function seedWeakSignals() {
  await db.insert(weakSignals).values([
    { tag: "cliente", text: 'CTO de banco top-5 comentou em jantar que "a Semantix agora é grande demais para ser boutique e pequena demais para ser IBM".', analysis: "Agente SP: sinal de posicionamento — coincide com queda de 6% em RFPs convidadas no segmento financeiro. Sugere reforçar narrativa de \"profundidade + escala\" nos 10 maiores clientes financeiros antes do ciclo de orçamento de setembro." },
    { tag: "time", text: "Gerentes ex-Atos em Buenos Aires marcando reuniões sem convidar pares da Semantix original. Terceira ocorrência no mês.", analysis: 'Agente SP: padrão de "integração paralela" — correlaciona com eNPS AR em queda. Historicamente precede saídas em bloco quando persiste >60 dias. Recomenda-se presença física de liderança sênior em BA em julho.' },
    { tag: "concorrente", text: 'Accenture abordou dois clientes utilities da base legada oferecendo "auditoria gratuita de governança de IA".', analysis: "Agente SP: movimento defensivo direto contra o selo ABRIA. Provável teste de vulnerabilidade da base durante integração. Contramedida: antecipar renovação com adendo de governança nos 2 contratos." },
    { tag: "regulatorio", text: "BCB sinalizou em consulta pública que exigirá explicabilidade de modelos de crédito a partir de 2027.", analysis: "Agente SP: vento de cauda — capacidade de explicabilidade da Suite é diferencial direto. Janela de 6 meses para empacotar offering regulatório antes dos concorrentes." },
  ]);
  console.log("seeded weak signals");
}

async function seedDocuments() {
  await db.insert(documents).values([
    { name: "Export HRIS — headcount e saídas", description: "Base nominal, senioridade, país, data de saída", typicalSource: "Workday / ADP", feedsModule: "Talentos · Visão Geral", priority: "P1" },
    { name: "Pipeline comercial de IA", description: "Oportunidades, estágio, valor, origem do vendedor", typicalSource: "Salesforce / CRM", feedsModule: "Pipeline IA", priority: "P1" },
    { name: "Contratos legados — vencimentos e travas", description: "ARR, cláusulas de continuidade, datas de renovação", typicalSource: "Jurídico / CLM", feedsModule: "Clientes · Riscos", priority: "P1" },
    { name: "Plano de integração 100 dias", description: "Milestones, owners, dependências, baseline", typicalSource: "PMO de Integração", feedsModule: "100 Dias · Visão Geral", priority: "P1" },
    { name: "Pesquisa de pulso eNPS", description: "Resultados por origem (ex-Atos / Semantix) e país", typicalSource: "Qualtrics / Pulses", feedsModule: "Talentos · Sinais", priority: "P2" },
    { name: "NPS e health score de clientes", description: "Por conta, setor e país, com baseline pré-closing", typicalSource: "CS / Gainsight", feedsModule: "Clientes", priority: "P2" },
    { name: "Fechamento financeiro mensal", description: "Receita, margem por país e por linha de serviço", typicalSource: "ERP / FP&A", feedsModule: "Países · Visão Geral", priority: "P2" },
    { name: "Registro de riscos do PMO", description: "Matriz completa com owners e planos de mitigação", typicalSource: "PMO de Integração", feedsModule: "Riscos", priority: "P2" },
    { name: "Plano de retenção — bônus e cliffs", description: "Valores, datas de vesting, elegíveis", typicalSource: "RH / Remuneração", feedsModule: "Talentos · Preditivo", priority: "P3" },
    { name: "Clipping e share of voice", description: "Menções, sentimento, SOV vs concorrentes", typicalSource: "Agência / Meltwater", feedsModule: "Narrativa", priority: "P3" },
    { name: "Tabelas de preço legadas Atos", description: "Rate cards por serviço e país", typicalSource: "Comercial legado", feedsModule: "Pipeline IA · Preditivo", priority: "P3" },
    { name: "Atas do comitê de integração", description: "Decisões, pendências e escalações semanais", typicalSource: "Secretaria executiva", feedsModule: "Todos os módulos", priority: "P3" },
  ]);
  console.log("seeded documents");
}

async function seedPredictiveInsights() {
  await db.insert(predictiveInsights).values([
    { module: "overview", probabilityLabel: "72%", status: "atencao", text: "A retenção de 94,2% embute bônus com cliff de vesting em D-90 (30/jul). O comportamento real da base só aparece em agosto — cohorts de M&A regionais mostram pico de saídas entre o 4º e 7º mês. Antecipar conversas de carreira para antes do cliff." },
    { module: "overview", probabilityLabel: "64%", status: "atencao", text: "Renovação de 96% é inflada por cláusulas de continuidade pré-closing. O teste real são os 11 vencimentos sem trava no Q4 — R$ 89M de ARR, 60% em telecom e utilities, exatamente onde a Accenture está sondando a base." },
    { module: "overview", probabilityLabel: "81%", status: "positivo", text: "Expectativa de sinergia criada no anúncio assume captura em 12 meses; benchmark de 40+ integrações indica 18-24. Calibrar a narrativa com o conselho antes do Q3 earnings evita reprecificação de expectativa no pior momento." },

    { module: "talent", probabilityLabel: "72%", status: "atencao", text: "Probabilidade de 2+ saídas-chave na Argentina em 30 dias: eNPS local caiu para 38 e Globant/MELI contratam agressivamente em BA. Os 5 nomes em risco concentram 80% do conhecimento dos contratos de utilities AR." },
    { module: "talent", probabilityLabel: "—", status: "neutro", text: "A média de eNPS 61 é vaidade estatística: a distribuição é bimodal (BR ex-Atos 71 × AR/CL/CO 38). Decisões tomadas sobre a média vão subtratar exatamente o cluster onde o risco mora." },
    { module: "talent", probabilityLabel: "58%", status: "atencao", text: 'Diretoria é a única faixa abaixo da meta (91,2%). Padrão típico pós-M&A: camada intermediária perde poder antes de perder cargo. Se 2 diretores saírem, a régua informal de "quem manda" muda para pior nos times abaixo.' },

    { module: "clients", probabilityLabel: "64%", status: "atencao", text: "Q4 concentra R$ 89M de ARR vencendo sem trava contratual. Blindagem via adendo de governança de IA (selo ABRIA) transforma renovação defensiva em up-sell — e neutraliza a \"auditoria gratuita\" da Accenture." },
    { module: "clients", probabilityLabel: "—", status: "neutro", text: "NPS 87 subindo durante integração é atípico (mediana do benchmark: -4 a -6 pts nos primeiros 6 meses). Ou a execução está excepcional, ou a amostra de respondentes mudou. Verificar taxa de resposta antes de comemorar." },
    { module: "clients", probabilityLabel: "46%", status: "positivo", text: "As 2 contas telecom em atenção compartilham o mesmo executivo legado que ainda não teve conversa de permanência. Resolver a pessoa resolve as contas — o inverso não é verdade." },

    { module: "ai_pipeline", probabilityLabel: "—", status: "atencao", text: "Conversão proposta→piloto: vendedores Semantix-original convertem a 64%, ex-Atos a 41%. Não é competência — é dual rate card: a lógica de margem de infra precifica pilotos 15-20% acima do mercado. Deal desk unificado resolve em um ciclo." },
    { module: "ai_pipeline", probabilityLabel: "88%", status: "positivo", text: "Probabilidade de fechar 3 pilotos em financeiro até 15/ago mantido o ritmo. Priorizar os que geram case público: o primeiro case regulado com governança ABRIA vale mais que R$ 10M de pipeline novo." },
    { module: "ai_pipeline", probabilityLabel: "67%", status: "atencao", text: "Agro tem a maior propensão (82) e o menor pipeline (R$ 10M): a base legada Atos não tinha cobertura no setor. É o único quadrante onde contratar vendedor especializado supera cross-sell — decisão de estrutura, não de campanha." },

    { module: "risks", probabilityLabel: "—", status: "atencao", text: "Risco não mapeado: sobrecarga do próprio CEO. 4 compromissos públicos + integração + operação simultâneos. Em integrações analisadas, a agenda externa do CEO no M3-M6 correlaciona negativamente com velocidade de decisão interna. Delegar narrativa de 2º nível ao Chairman." },
    { module: "risks", probabilityLabel: "—", status: "atencao", text: "Dependência jurídica externa no M-44 (Chile) é o único caminho crítico com owner fora da empresa. Todo atraso de terceiro em milestone crítico deve ter plano B interno com gatilho de data — hoje não tem." },
    { module: "risks", probabilityLabel: "—", status: "neutro", text: "A matriz atual só tem riscos de execução. Falta o risco de tese: se a conversão de IA não corrigir até Q4, o problema deixa de ser operacional e passa a ser de valuation da aquisição — outro fórum, outra conversa." },
  ]);
  console.log("seeded predictive insights");
}

async function seedAgenda() {
  await db.insert(agendaItems).values([
    { eventDate: "2026-07-09", title: "IT Forum Trends — keynote CEO", detail: "Primeira aparição pública pós-D-60; narrativa: execução, não promessa" },
    { eventDate: "2026-07-17", title: "Earnings call STIX.F Q2", detail: "Analistas vão perguntar sobre ritmo de sinergias — preparar curva em J" },
    { eventDate: "2026-07-23", title: "Podcast IT Forum Líderes", detail: "Pauta: integração cultural; oportunidade de falar aos times internamente via canal externo" },
    { eventDate: "2026-07-30", title: "Accenture — resultados globais", detail: "Monitorar menções a LatAm e investimento em IA na região" },
  ]);
  console.log("seeded agenda");
}

async function main() {
  await seedAdminUser();
  await seedAgents();
  await seedKpiSnapshots();
  await seedHealthDimensions();
  await seedHealthForecast();
  await seedCountries();
  await seedTalentRisks();
  await seedLegacyAccounts();
  await seedAiOpportunities();
  await seedMilestones();
  await seedRisks();
  await seedWeakSignals();
  await seedDocuments();
  await seedPredictiveInsights();
  await seedAgenda();
  console.log("DONE");
  process.exit(0);
}

main().catch((err) => {
  console.error("SEED_FAILED", err);
  process.exit(1);
});
