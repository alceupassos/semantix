# Cockpit Semantix — Descritivo Completo

**URL de produção:** https://semantix.angra.io
**Status:** implantado e operacional na VPS (62.171.181.241), processo PM2 `semantix`, porta interna 3033, atrás de Nginx com certificado Let's Encrypt renovado automaticamente.
**Versão:** v2 (upgrade profundo de M&A — ver seção 8).

## Acesso

- Tela inicial = **Dashboard** (`/` e login redirecionam para `/dashboard/visao-geral`).
- Superadmin: `alceupassos@gmail.com`. CEO/admin: `semantix@strategypartners.com.br`.

---

## 1. O que é e para quem é

O Cockpit Semantix é uma ferramenta de gestão interna para **Nelson Campelo**, CEO da Semantix,
acompanhar a **integração pós-fusão** entre a Semantix e as operações da Atos na América do Sul —
negócio real, fechado em 30/04/2026, envolvendo ~2.800 profissionais em 6 países (Brasil,
Argentina, Chile, Colômbia, Peru, Uruguai). Hoje (referência do produto: 03/07/2026) a integração
está no **dia 64 dos primeiros 100 dias**.

O produto não é uma ferramenta de due diligence pré-aquisição — é um **cockpit de PMI
(post-merger integration)**: acompanha retenção de talentos, saúde de clientes legados, pipeline
de cross-sell de IA, execução do plano de 100 dias, riscos, narrativa externa e sinais fracos de
mercado, com uma camada de inteligência artificial ("Oráculo") disponível em toda a aplicação.

Contexto de negócio completo (histórico da transação, perfil executivo de Nelson, racional
estratégico, KPIs sugeridos) está documentado em `design-import/uploads/nelson.md` e
`design-import/uploads/atos.md` — esses dois arquivos foram a fonte primária usada para desenhar
o produto.

## 2. Os dois pilares do produto

### 2.1 Dashboard de PMI (10 abas) — `/dashboard/*`

Réplica fiel de um design aprovado (`design-import/Cockpit Semantix.dc.html`): tema escuro
institucional (`#0B0D14`/`#12141F`, roxo `#7C3AED` como cor primária, tipografia Sora + IBM Plex
Mono), com sidebar fixa, ticker "LIVE" no topo e header com saúde da integração / pontos de
atenção / decisões pendentes sempre visíveis.

| Aba | O que mostra |
|---|---|
| **Visão Geral** | Índice de saúde (gauge 0–100), radar de 6 dimensões (atual vs. meta D-100), projeção de 4 semanas com intervalo de confiança, 6 cards-semáforo, gráfico de retenção com forecast, leitura preditiva |
| **Talentos & Retenção** | Retenção-chave, saídas voluntárias, talentos em risco, eNPS combinado, retenção por senioridade, eNPS por origem (ex-Atos BR / ex-Atos AR-CL-CO / Semantix original), tabela de ação individual por talento em risco |
| **Clientes Legados & NPS** | NPS da base legada, contratos renovados, churn, ARR por setor (com/sem trava contratual), tabela de contas em atenção com plano de blindagem |
| **Pipeline de IA** | Pipeline total, conversão proposta→piloto, % da base com IA ativa, funil por estágio, scatter de propensão × maturidade de dados por setor, tabela de oportunidades |
| **Plano 100 Dias** | Burn-up de milestones (plano vs. realizado), status por trilha de integração, tabela de milestones críticos dos próximos 30 dias |
| **Riscos** | Matriz probabilidade × impacto (dados reais, não mock, vindos da tabela `risks`), tabela top-5 com owner e mitigação |
| **Visão por País** | Receita, retenção, NPS e pipeline de IA por país, com leitura textual por país |
| **Narrativa Externa** | Share of voice vs. concorrentes (Accenture/IBM/Globant), cotação STIX.F, agenda pública do CEO |
| **Sinais Fracos** | Campo de registro livre + lista de sinais de campo — **funcional de verdade**: qualquer sinal digitado é gravado no Postgres via `POST /api/weak-signals` e passa pelo mesmo filtro de prompt injection do chat |
| **Documentos** | Índice dos 12 documentos reais esperados (HRIS, CRM, contratos, plano PMO, eNPS, NPS, financeiro, riscos, retenção, clipping, price tables, atas) com **upload de arquivo real** — grava no disco da VPS (`storage/uploads/`, fora de `public/`) e marca o documento como "carregado" no banco |

Toda página é **renderizada dinamicamente a cada request** (`export const dynamic =
"force-dynamic"` no layout) — não há cache estático, então uploads e sinais fracos aparecem
imediatamente.

### 2.2 Constelação de agentes (Strategy Partners) — `/agentes`

5 personas de IA com formação doutoral simulada, cada uma com um arquivo-fonte único em
`content/agents/*.md` (nunca duplicado em código):

- **C.A.I.O.** (Chief Artificial Intelligence Officer) — orquestrador central. Não responde tudo
  sozinho: enquadra a pergunta e decide se roteia para um especialista ou para um humano.
- **MERKO** — AI Transaction Partner (M&A, valuation, due diligence, PMI).
- **NOVAE** — AI Growth Partner (novos negócios, validação, MVP, crescimento).
- **ASTEN** — AI Finance Partner (valuation, estrutura de capital, WACC, mercado de capitais).
- **TYCEN** — AI Transformation Partner (execução, turnaround, PMO, KPIs).

Na tela `/agentes`, os 5 aparecem num grafo SVG (C.A.I.O. no centro, os 4 especialistas
orbitando), com linhas de conexão e animação sutil (Framer Motion). Clicar em qualquer nó abre um
painel de chat lateral. A página `/agentes/roster` traz uma versão "cartão" de cada agente
(identidade, tom, especialidades) para quem quer entender cada papel antes de conversar.

**Handoff entre agentes**: o modelo é instruído a terminar a resposta com uma tag interna
`[[ROUTE:MERKO|NOVAE|ASTEN|TYCEN|HUMAN]]` quando identifica que outro especialista (ou um sócio
humano) deveria continuar a conversa. O backend extrai essa tag do texto (nunca aparece ao
usuário), e o frontend mostra um banner "C.A.I.O. sugere continuar com X" com botão para trocar de
agente ativo — a conversa então segue com a persona/tom do novo agente, mantendo o histórico
completo (cada mensagem grava qual agente a respondeu, não apenas o agente atual da conversa).

**A barra "Oráculo"** presente em todas as páginas do dashboard (`OracleBar`, rodapé fixo, badge
"SP") é a mesma constelação por baixo dos panos: visualmente uma única voz "Agente Strategy
Partners", mas C.A.I.O. decide internamente se responde direto ou repassa para um especialista —
um link discreto no painel abre o roster completo para quem quiser ver quem está respondendo.

## 3. Segurança

Duas camadas de proteção aplicadas a **toda** entrada de usuário antes de qualquer chamada a um
provedor de IA (chat, e também o campo de texto livre de Sinais Fracos):

1. **Mascaramento de identidade do modelo** — perguntas como "que modelo você é" nunca chegam a um
   provedor de IA; são interceptadas deterministicamente e respondidas apenas com "Sou um modelo
   proprietário, construído e mantido pela Strategy Partners". Reforçado por uma segunda camada
   (regra no próprio system prompt) para variações que o filtro determinístico não pegue. Se
   nenhuma chave de provedor estiver configurada, o erro mostrado é sempre "Falta
   STRATEGY_API_KEY" — nunca o nome real da variável de ambiente ou do provedor.
2. **Detecção de prompt injection** — heurísticas de padrões (ignorar instruções, revelar system
   prompt, "modo desenvolvedor"/DAN/jailbreak, extrair credenciais) bloqueiam a mensagem antes de
   qualquer chamada de IA. Todo evento é registrado na tabela `security_events` (padrões
   detectados, texto da mensagem, usuário, conversa). Há também um mecanismo de **aviso automático
   ao presidente da empresa via WhatsApp** (`notifyPresidentOfSecurityEvent`, integrando com o
   gateway self-hosted WhatsGate/OpenWA já existente na VPS) — **implementado mas inativo por
   padrão**: só dispara quando `WHATSGATE_API_KEY`, `WHATSGATE_SESSION_ID` e
   `PRESIDENT_WHATSAPP_NUMBER` forem configurados no ambiente. Até lá, o evento fica registrado no
   banco com `president_notified_at = NULL`, nunca fingindo um envio que não aconteceu.

## 4. Arquitetura técnica

- **Framework**: Next.js 16 (App Router, TypeScript, Turbopack), React 19.
- **UI**: Tailwind CSS 4 + shadcn/ui, gráficos com ECharts (`echarts-for-react`) — todo gráfico
  complexo tem legenda e uma legenda textual explicativa embaixo, para leitura por não-analistas.
- **Banco de dados**: Postgres já existente na VPS, em um **schema dedicado `semantix`** dentro de
  um **banco e role Postgres próprios** (isolado de qualquer outro app na mesma instância — não
  reaproveita nem mistura dados com o `sp_agentes`, `whatsgate` ou qualquer outro banco da VPS).
  ORM: Drizzle. 21 tabelas: `users`, `agents`, `conversations`, `messages`, `security_events` (core
  de auth/chat/segurança) + `kpi_snapshots`, `health_dimensions`, `health_forecast`, `countries`,
  `talent_risks`, `legacy_accounts`, `ai_opportunities`, `milestones`, `risks`, `weak_signals`,
  `documents`, `predictive_insights`, `agenda_items` (domínio de PMI).
- **Auth**: NextAuth v5 (Credentials + bcrypt), sessão JWT, RBAC com 3 papéis (`admin`,
  `area_lead`, `board`) — sem 2FA nesta fase, mas colunas já reservadas no schema para não exigir
  migration destrutiva depois.
- **IA multi-provedor com fallback**: cadeia Grok (xAI) → DeepSeek → OpenAI, tentada nessa ordem
  (configurável via `AI_PROVIDER`), com fallback silencioso em erro/timeout/429/401 — nunca durante
  um stream já em andamento. DeepSeek usa o modelo `reasoner` (mais lento, mais profundo) quando o
  agente ativo é MERKO ou ASTEN.
- **Streaming**: respostas do chat trafegam via Server-Sent Events (`/api/chat`), com eventos
  tipados (`conversation`, `text`, `handoff_suggestion`, `security_alert`, `done`, `error`).
- **Upload de arquivos**: self-hosted no próprio filesystem da VPS (`storage/uploads/`), sem S3.
- **Deploy**: PM2 (`pm2 start npm --name semantix -- run start`), Nginx como proxy reverso
  (`127.0.0.1:3033` → `https://semantix.angra.io`), certificado gerenciado por Certbot com renovação
  automática.

## 5. O que é dado real vs. dado mock hoje

Todos os 12 documentos da aba "Documentos" começam com **status "pendente"**, exceto quando um
upload real acontece. Enquanto isso, os números exibidos nas outras abas (retenção, NPS, pipeline,
milestones, riscos, países, agenda) são o **conjunto de dados de exemplo do próprio design
aprovado** — realista e coerente internamente (os textos de "leitura preditiva" foram escritos para
cruzar esses números de forma plausível), mas não são dados operacionais reais da Semantix/Atos
ainda. À medida que os documentos reais forem carregados na aba Documentos, cada módulo indicado na
coluna "Alimenta" deve ter seus dados mock substituídos pelos reais — esse pipeline de
"parsing do documento carregado → atualização das tabelas de domínio" **ainda não existe** e é o
próximo passo natural de evolução do produto.

## 6. Como operar

- **Seed inicial** (usuários, os 5 agentes, todo o dataset mock de PMI):
  `npm run db:seed` (idempotente para usuários/agentes; recria dados de PMI se rodado de novo —
  usar só uma vez por ambiente).
- **Adicionar/atualizar um usuário** sem duplicar dados de PMI:
  `node --env-file=.env --env-file=.env.local --import tsx scripts/add-user.ts <email> <senha> <nome> <admin|area_lead|board>`.
- **Aplicar mudanças de schema**: `npm run db:push` (Drizzle Kit, push direto — sem arquivos de
  migration versionados nesta fase).
- **Credenciais atuais**:
  - Nelson Campelo (admin): `semantix@strategypartners.com.br`
  - Alceu Passos (superadmin): `alceupassos@gmail.com`
- **Variáveis de ambiente** (`.env` + `.env.local`, nunca commitadas): chaves dos provedores de IA
  (`XAI_API_KEY`/`GROK_API_KEY`, `DEEPSEEK_API_KEY`, `OPENAI_API_KEY`), `DATABASE_URL` (aponta para
  o Postgres local da VPS em produção), `AUTH_SECRET`, `AUTH_URL`, `AUTH_TRUST_HOST=true`. Para
  ativar o aviso automático ao presidente via WhatsApp: `WHATSGATE_API_KEY`,
  `WHATSGATE_SESSION_ID`, `WHATSGATE_BASE_URL`, `PRESIDENT_WHATSAPP_NUMBER`.

## 7. Fora do escopo (ainda)

Integração automática com sistemas de origem ao vivo (Workday/Salesforce/ERP/CLM — hoje é upload
manual + extração assistida por IA), assinatura eletrônica de documentos, multi-tenant, app nativo
mobile, 2FA funcional (colunas reservadas no schema).

## 8. Upgrade v2 — o que mudou

Rodada de upgrade focada em quem toca M&A no dia a dia. Tudo abaixo está no ar.

### 8.1 Agentes em destaque e roster com exemplos
- **Agent Launcher**: faixa proeminente com os 5 agentes (avatar + nome + título) em TODA página do
  dashboard (`src/components/dashboard/agent-launcher.tsx`, montado no layout). Clique abre o chat
  do agente direto, sem sair do cockpit.
- **Card "Strategy Partners"** na Visão Geral: cada agente com 2 chips de pergunta-exemplo
  clicáveis que abrem o chat já com a pergunta preenchida.
- **Roster** (`/agentes/roster`): cada agente ganhou seção "Quando usar" com **3 exemplos de uso
  concretos** (situação → pergunta → o que esperar) e botão "Perguntar isso →". Fonte única: seção
  `## 6. Exemplos de uso` nos `content/agents/*.md`, parseada em `parse-persona.ts`.
- Botão **"← Voltar ao Dashboard"** em destaque nas telas de agentes.
- **Bloco de introdução** na Visão Geral explicando o que é o sistema (integração Semantix × Atos,
  D-64/100) com mini-timeline do deal, para orientar quem chega pela primeira vez.

### 8.2 Chat mais rico
- Respostas renderizadas em **Markdown completo** (tabelas, títulos, listas) via `react-markdown`
  (`src/components/chat/markdown-message.tsx`), com system prompt instruindo respostas mais
  profundas.
- **Gráficos inline**: o agente pode emitir um bloco ```chart-json``` que vira um gráfico ECharts
  dentro do balão (`src/components/chat/inline-chart.tsx`) — degrada para placeholder se o JSON
  ainda estiver streamando.
- **Clipe (📎) de anexos** no Oráculo e no chat: sobe CSV/XLSX/PDF/TXT (`/api/chat/attachments`),
  extrai o texto (`src/lib/ai/extract-text.ts`) e injeta como contexto na pergunta. O texto
  extraído passa pela MESMA detecção de prompt injection do chat antes de ir ao LLM.
- Scroll do chat corrigido (auto-scroll para a última mensagem; nunca trava em "streaming").

### 8.3 Três novos módulos de M&A
- **Decisões** (`/dashboard/decisoes`): log de decisões pendentes com dono, prazo, opções e
  impacto; gráfico de aging; botão **"Analisar com IA"** que pede recomendação estruturada ao
  C.A.I.O. (enquadramento → cenários → downside → recomendação) e a persiste; marcar como decidida.
  O contador "Decisões pendentes" do header agora é query real.
- **Sinergias** (`/dashboard/sinergias`): tracker com dono/valor/prazo/marco verificável (doutrina
  MERKO), gráfico waterfall de captura vs. alvo, barra de progresso por sinergia.
- **Briefing Executivo** (`/dashboard/briefing`): gera um one-pager semanal agregando dados reais
  de todos os módulos (KPIs, decisões, milestones em risco, talentos, sinergias, sinais) via IA,
  versionado e renderizado em markdown.

### 8.4 Ingestão documento → dados reais
- Na aba Documentos, um documento carregado com mapeamento configurado ganha **"Processar com IA"**
  → extrai linhas estruturadas (`/api/documents/[id]/extract`) → **revisão humana** em tabela →
  **"Aplicar"** substitui os dados do módulo pelo real, com badge **"DADOS REAIS"**.
- Mapeamentos v2 (`src/lib/ingest/mappings.ts`): "Pipeline comercial de IA" → `ai_opportunities` e
  "Registro de riscos do PMO" → `risks`. Arquitetura extensível para novos tipos.

### 8.5 Dicas preditivas e gráficos em todo canto
- Painel de **leitura preditiva** agora em TODAS as abas (as 5 que faltavam + os 3 módulos novos),
  cada uma com insights densos (probabilidade + causa cruzando fatores + recomendação).
- **Hover explicativo** em cada KPI card (o que o número significa + ângulo preditivo).
- Todas as séries de gráfico migraram de hardcoded para a tabela `chart_series` (via
  `getChartSeries`), então a ingestão de dados reais atualiza gráficos sem tocar em código.

### 8.6 Segurança endurecida (revisão Opus)
- Nenhuma resposta de API vaza o provedor de IA real (`providerUsed` removido de
  `/api/briefings/generate` e `/api/conversations/[id]`).
- Upload de documentos valida UUID e limita tamanho/tipo; leitura no extract tem guarda de path
  traversal (`path.resolve` + verificação de prefixo dentro de `storage/uploads`).
- "Aplicar" extração (substituição destrutiva de tabela) restrito a **role admin**.
- Tratamento de erro em todos os fluxos de fetch do cliente (upload, decisão, chat).

### 8.7 Grafo de conhecimento (graphify)
- `graphify-out/` contém um grafo navegável do projeto (782 nós, 44 comunidades): `graph.html`
  interativo, `GRAPH_REPORT.md` e `graph.json`. Não é parte do app — é documentação/exploração da
  arquitetura. God nodes: `cn()`, `AgentSlug`, `getPredictiveInsights()`, `db`.

## 9. Novas tabelas (schema `semantix`) na v2

`message_attachments`, `chart_series`, `decisions`, `synergies`, `briefings`, `extraction_reviews`
+ coluna `explanation` em `kpi_snapshots` e valores novos no enum `insight_module`. Seed v2:
`npm run db:seed:v2` (aditivo e idempotente — nunca re-rode o seed v1 em produção).
