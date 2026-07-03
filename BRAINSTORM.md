# Brainstorm — Cockpit Semantix (Integração Pós-Fusão Atos → Semantix)

> **Reescrito em 2026-07-03** após descoberta de `design-import/uploads/nelson.md`,
> `design-import/uploads/atos.md` e do design aprovado `design-import/Cockpit Semantix.dc.html`.
> A versão anterior deste documento presumia uma aquisição **ainda não fechada** ("Nelson
> conduzindo a compra da ATOs") — isso estava **errado**. O texto abaixo substitui o anterior por
> completo.

## Contexto real do negócio (fonte da verdade: `uploads/nelson.md` + `uploads/atos.md`)

- **"ATOs" = Atos**, multinacional francesa de TI (~67.000 funcionários, ~€10bi de receita,
  operações em 61 países, marcas Atos + Eviden). Em execução do seu plano "Genesis
  Transformation", a Atos **vendeu suas operações na América do Sul** para a Semantix.
- **Timeline real**: acordo vinculante assinado em **26/12/2025**; **closing em 30/04/2026**.
  Hoje (03/07/2026) a operação combinada está em **D-64 dos primeiros 100 dias** de integração.
- **Escopo da transação**: ~2.800 profissionais transferidos, em Brasil (principal), Argentina,
  Chile, Colômbia, Peru e Uruguai — operações completas de serviços de TI, transformação digital,
  infraestrutura e projetos complexos.
- **Nelson de Lorenzi Campelo** — ex-CEO da Atos América do Sul (2019–abr/2026), **assumiu como
  CEO da Semantix** no closing. 30+ anos de carreira (IBM, Capgemini, Nokia, Avaya, Atos, Ustore).
  Eleito Executivo de TI do Ano 2025 (IT Forum, categoria Empresa Integradora). Formação em
  Engenharia (UFRGS) + Transformação Digital (INSEAD). Perfil: forte em cultura/pessoas,
  orientado a resultado, comunicador público ativo (LinkedIn, coluna no IT Forum).
- **Leonardo Santos Poça D'Água** — fundador da Semantix, agora **Executive Chairman**, focado em
  estratégia de longo prazo e ecossistema de IA.
- **Semantix**: fundada em 2010, líder brasileira em dados/IA (Semantix AI Enterprise Suite,
  LinkAPI, Elemeno MLOps), aberta na Nasdaq via SPAC em 2022 (ticker **STIX.F**, OTC), primeiro
  selo ABRIA de Governança de IA no Brasil, ISO 27001/27701, SOC 2 Type II, PCI-DSS, NPS +90.
- **O que este cockpit realmente é**: **não** é uma ferramenta de due diligence pré-deal. É um
  **cockpit de gestão da integração pós-fusão (PMI)** para os primeiros 12–18 meses — o objetivo
  central declarado em `nelson.md` é "fornecer base completa para construção de Cockpit de Gestão
  / Dashboard Executivo para o CEO Nelson Campelo", com foco em retenção de talentos, continuidade
  de clientes legados, cross-sell de IA, execução do plano de 100 dias e narrativa externa.

## O design já aprovado (`design-import/Cockpit Semantix.dc.html`)

Existe um design **completo e aprovado** (745 linhas, tema escuro, `Sora` + `IBM Plex Mono`,
gráficos ECharts, paleta `#0B0D14`/`#12141F` fundo, `#7C3AED`/`#8B5CF6`/`#C4B5FD` roxo primário,
`#34D399` verde/`#F59E0B` âmbar/`#F87171` vermelho para status). Este design **é o produto**, não
uma referência solta — a implementação deve seguir a estrutura, os dados e o tom exatamente como
especificado nele. `Cockpit Variações.dc.html` é material de exploração anterior (3 direções
visuais testadas para a Visão Geral); a direção "Sala de Comando" foi a escolhida e é a que está
inteiramente detalhada no arquivo principal — não precisa ser reconsiderada.

### Estrutura de navegação (10 abas, sidebar esquerda)

| # | Aba | Conteúdo |
|---|-----|----------|
| 1 | **Visão Geral** | Índice de saúde da integração (gauge 0-100, radial pulsante), radar de 6 dimensões (Talentos/Clientes/Pipeline IA/Cultura/Prazo/Riscos) atual vs. meta D-100, forecast do índice 4 semanas (IC 80%), 6 cards-semáforo, gráfico de retenção realizado+forecast, painel "Leitura preditiva" |
| 2 | **Talentos & Retenção** | Retenção-chave %, saídas voluntárias, talentos-chave em risco, eNPS combinado, retenção por senioridade, eNPS por origem (ex-Atos BR / ex-Atos AR-CL-CO / Semantix original), tabela de talentos em risco com ação individual e prazo, leitura preditiva |
| 3 | **Clientes Legados & NPS** | NPS base legada, contratos renovados, churn de receita, contas em atenção, NPS mensal desde o closing, ARR legado por setor (com/sem trava contratual), tabela de contas em atenção com plano de blindagem, leitura preditiva |
| 4 | **Pipeline de IA** | Pipeline total, conversão proposta→piloto, % da base legada com IA ativa, receita incremental de IA, funil por estágio, scatter propensão×maturidade de dados por setor, tabela de oportunidades (quick wins), leitura preditiva |
| 5 | **Plano 100 Dias** | Burn-up de milestones (plano vs. realizado), status por trilha de integração (Governança IA/Comercial/Pessoas-Cultura/Tech-Plataforma/Jurídico-Contratos), tabela de milestones críticos dos próximos 30 dias |
| 6 | **Riscos** | Matriz probabilidade × impacto, tabela top-5 riscos com owner/status/mitigação, leitura preditiva de riscos de 2ª ordem (o que ainda não está na matriz) |
| 7 | **Visão por País** | Receita por país, saúde por país (retenção×NPS×pipeline), tabela detalhada por país (Brasil/Argentina/Chile/Colômbia/Peru/Uruguai) |
| 8 | **Narrativa Externa** | Share of voice vs. concorrentes (Accenture/IBM/Globant), menções positivas/neutras, cotação STIX.F, compromissos públicos do CEO, agenda pública e movimentos de mercado |
| 9 | **Sinais Fracos** | Campo de registro livre de sinais de campo (conversa com cliente, clima de time, movimento de concorrente) + lista de sinais já classificados pelo "Agente SP" com análise correlacionada aos outros módulos |
| 10 | **Documentos** | Índice de 12 documentos reais esperados, com prioridade (P1/P2/P3), fonte típica, módulo que alimenta, status (pendente/carregado) e botão de upload — "cada documento carregado substitui dados simulados pelos reais" |

Cada aba (exceto Sinais Fracos e Documentos) tem uma caixa **"Leitura preditiva"** com 2-3
insights, cada um com uma probabilidade (`72%`, `—` quando não é uma probabilidade pontual) e um
texto denso conectando causa/efeito, correlações entre módulos, benchmarks externos e uma
recomendação concreta — nunca uma frase vaga. Este é o padrão de qualidade a replicar: a IA
**nunca apenas descreve o número**, ela explica o que está por trás dele e o que fazer.

### Barra "Oráculo" (Agente Strategy Partners) — presente em todas as páginas

Barra fixa no rodapé, com badge **"SP"**, texto "DEEP SEARCH {status}" e um input
("Consultar o Agente de IA Strategy Partners — dados internos, projeções e fontes externas").
Ao perguntar, expande um painel acima da barra com síntese (texto corrido, não bullet dump) e uma
linha "FONTES:" citando as bases usadas (ex.: "HRIS combinado · pulso eNPS jun/26 · benchmark M&A
LatAm 2019-2025 · sinais de mercado AR (deep search)"). As respostas de exemplo no design (sobre
retenção/Argentina, sobre pipeline de IA, e uma síntese geral) são o padrão de profundidade e tom a
replicar: sempre cruzam pelo menos 2-3 fatores, citam um número específico, e terminam em uma
recomendação acionável — nunca um resumo genérico.

**Reconciliação com a constelação de 5 agentes (C.A.I.O./MERKO/NOVAE/ASTEN/TYCEN) já em
construção**: confirmado com o usuário — a barra única "SP" é a face visível de **C.A.I.O.
roteando internamente** para o especialista certo (MERKO para riscos/PMI/sinergias, ASTEN para
leituras financeiras/ARR/pipeline, NOVAE para cross-sell/crescimento, TYCEN para execução do plano
de 100 dias/KPIs), preservando a experiência de "uma só voz" mostrada no design. Um link discreto a
partir do painel do Oráculo abre o **roster dos 5 agentes** (`/agentes`, já planejado) para quem
quiser entender quem está respondendo e por quê — atendendo ao pedido original do usuário de "poder
escolher um agente para falar sobre assunto específico e ter um lugar explicando o que cada um faz"
sem contradizer o design aprovado.

## Modelo de dados de Documentos (fonte: seção 10 do design)

12 documentos reais esperados, cada um com prioridade, fonte típica e módulo(s) que alimenta —
este é o roteiro de ingestão real, não uma lista genérica:

| Prior. | Documento | Fonte típica | Alimenta |
|--------|-----------|--------------|----------|
| P1 | Export HRIS — headcount e saídas | Workday / ADP | Talentos · Visão Geral |
| P1 | Pipeline comercial de IA | Salesforce / CRM | Pipeline IA |
| P1 | Contratos legados — vencimentos e travas | Jurídico / CLM | Clientes · Riscos |
| P1 | Plano de integração 100 dias | PMO de Integração | 100 Dias · Visão Geral |
| P2 | Pesquisa de pulso eNPS | Qualtrics / Pulses | Talentos · Sinais |
| P2 | NPS e health score de clientes | CS / Gainsight | Clientes |
| P2 | Fechamento financeiro mensal | ERP / FP&A | Países · Visão Geral |
| P2 | Registro de riscos do PMO | PMO de Integração | Riscos |
| P3 | Plano de retenção — bônus e cliffs | RH / Remuneração | Talentos · Preditivo |
| P3 | Clipping e share of voice | Agência / Meltwater | Narrativa |
| P3 | Tabelas de preço legadas Atos | Comercial legado | Pipeline IA · Preditivo |
| P3 | Atas do comitê de integração | Secretaria executiva | Todos os módulos |

## Audience

- Tipo: interno/restrito, não SaaS público. Três círculos de acesso:
  1. **Nelson** (CEO) — acesso total, visão executiva.
  2. **PMO de integração + heads de área/país** (CHRO, VP Comercial, Jurídico, COO, heads de
     Argentina/Chile/Colômbia/Peru/Uruguai) — acesso operacional por área/país.
  3. **Leonardo (Chairman) / board / investidores** — visão executiva, sem necessariamente acesso
     a dados operacionais brutos por nome de pessoa/conta.
- Geografia: Brasil (PT-BR) + demais países da América do Sul → **PT-BR + Espanhol/Inglês** como
  evolução natural (v1 pode ficar em PT-BR + Inglês, conforme já decidido).
- Escala: dezenas de usuários, alta sensibilidade (dados de RH nominais, contratos, financeiro).
- Compliance: alto — dados de headcount/saídas, contratos e financeiro exigem RBAC granular, 2FA e
  trilha de auditoria (LGPD + regulação local de cada país).

## Core action (job-to-be-done)

1. **Comando executivo semanal**: Nelson (ou o PMO) abre o cockpit e em segundos vê o índice de
   saúde da integração, os pontos de atenção e as decisões pendentes — o "one-pager" que
   `nelson.md` pede explicitamente.
2. **Ação em item específico**: entrar em um talento em risco, uma conta em atenção ou um
   milestone atrasado para ver a recomendação e agir (não só visualizar).
3. **Consulta ao Oráculo (Agente Strategy Partners)**: perguntar em linguagem natural sobre
   qualquer módulo, recebendo síntese com fontes citadas — não uma aba de chat isolada, uma camada
   transversal presente em toda página, como no design.

## FEATURE_PROFILE

(Mantido do brainstorm anterior, ainda válido — apenas o enquadramento de negócio mudou.)

- **MongoDB**: NO — Postgres cobre o schema (as 10 abas mapeiam bem para tabelas relacionais).
- **Redis**: YES — filas de ingestão de documentos, rate limiting do Oráculo, suporte a real-time.
- **Payments**: NO.
- **Google OAuth2**: NO — convite + senha + 2FA.
- **Transactional Email**: YES — convites, alertas de risco/milestone atrasado, digest semanal.
- **File Upload**: YES — self-hosted na VPS; aceitar qualquer tipo de arquivo (os 12 documentos
  reais listados acima, tipicamente XLSX/CSV/PDF exportados de Workday/Salesforce/ERP/CLM).
- **Meilisearch**: YES — busca dentro dos documentos carregados e dos sinais fracos registrados.
- **Real-Time (WebSocket)**: YES — ticker ao vivo, atualização do índice de saúde, notificação de
  novo sinal fraco ou risco.
- **Push Notifications (FCM)**: NO — WhatsGate cobre alertas móveis.
- **Mobile nativo**: NO — web responsivo + WhatsGate.
- **GenAI (RAG multi-provider)**: YES — núcleo do Oráculo/C.A.I.O., grounded nos 12 documentos +
  dados estruturados de cada módulo, citando fontes como no design.
- **2FA**: YES.
- **RBAC**: YES — papéis mínimos: `admin` (Nelson/PMO central), `area_lead` (head de
  área/país — vê seu recorte), `board` (visão executiva agregada, sem dados nominais).
- **Feature Flags**: NO.
- **i18n**: YES — PT-BR + Inglês (Espanhol como evolução, dado o peso de Argentina/Chile/Colômbia).
- **PWA**: NO.
- **Admin Panel**: YES.

## Infraestrutura já existente a reaproveitar

- **Postgres** da VPS, schema dedicado `semantix` (confirmado).
- **WhatsGate** (gateway WhatsApp self-hosted) para alertas críticos — ex.: "talento crítico em
  risco de saída" ou "milestone M-44 atrasado" direto para o Nelson/PMO.
- Cadeia de IA multi-provider do `.env` (Grok → DeepSeek → OpenAI) como base do Oráculo.
- Padrões de código de `angra\agentes` (orquestração, fallback, schema auditável) — adaptados de
  forma isolada, conforme já decidido e em andamento.

## Out of scope (v1)

1. Integração automática com sistemas de origem (Workday/Salesforce/ERP/CLM) — ingestão via upload
   manual dos 12 documentos, não conectores ao vivo.
2. Assinatura eletrônica de documentos.
3. Multi-tenant / múltiplas integrações simultâneas — v1 é só a integração Atos→Semantix.
4. App nativo mobile.
5. Fechamento automático dos dados simulados do design — v1 pode conviver com dados mock nos
   módulos ainda sem documento carregado (o próprio design já prevê isso: "cada documento carregado
   substitui dados simulados pelos reais").

## Módulos do cockpit (mapeados 1:1 ao design aprovado)

1. Visão Geral (índice de saúde + radar + forecast + semáforos + preditivo)
2. Talentos & Retenção
3. Clientes Legados & NPS
4. Pipeline de IA
5. Plano 100 Dias
6. Riscos
7. Visão por País
8. Narrativa Externa
9. Sinais Fracos
10. Documentos (data room / carga de dados reais)
11. Oráculo transversal (Agente Strategy Partners = C.A.I.O. roteando para MERKO/NOVAE/ASTEN/TYCEN)
12. Constelação de agentes (`/agentes`) — roster e chat direto com cada especialista, acessível a
    partir do link discreto no painel do Oráculo
13. Admin / gestão de acessos (RBAC, convites, 2FA, trilha de auditoria)

## Próximo passo

Este documento substitui o anterior como input para o plano técnico de implementação. A ordem de
construção recomendada: (1) fundação já em andamento (Next.js, Postgres/Drizzle, auth, cadeia de
IA, constelação de agentes) — manter; (2) schema de dados dos 10 módulos (talentos, contas,
milestones, riscos, países, documentos, sinais) carregado a partir dos dados mock do próprio
design como seed inicial; (3) as 10 páginas do dashboard fiéis ao design (cores, tipografia,
gráficos ECharts, textos de leitura preditiva); (4) barra do Oráculo transversal ligada à camada de
IA já existente, com o C.A.I.O. roteando por baixo dos panos; (5) upload de documentos substituindo
dados mock por reais, módulo a módulo.
