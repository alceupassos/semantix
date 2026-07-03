export interface NavItem {
  slug: string;
  href: string;
  label: string;
  en: string;
  title: string;
  tEn: string;
}

export const NAV_ITEMS: NavItem[] = [
  { slug: "ov", href: "/dashboard/visao-geral", label: "Visão Geral", en: "Overview", title: "Visão Geral da Integração", tEn: "Integration Overview" },
  { slug: "tal", href: "/dashboard/talentos", label: "Talentos & Retenção", en: "Talent & Retention", title: "Talentos & Retenção", tEn: "Talent & Retention" },
  { slug: "cli", href: "/dashboard/clientes", label: "Clientes Legados & NPS", en: "Legacy Accounts & NPS", title: "Clientes Legados & NPS", tEn: "Legacy Accounts" },
  { slug: "ia", href: "/dashboard/pipeline-ia", label: "Pipeline de IA", en: "AI Pipeline", title: "Pipeline de IA — Cross-sell & Up-sell", tEn: "AI Pipeline" },
  { slug: "p100", href: "/dashboard/100-dias", label: "Plano 100 Dias", en: "100-Day Plan", title: "Plano de 100 Dias", tEn: "100-Day Plan" },
  { slug: "rk", href: "/dashboard/riscos", label: "Riscos", en: "Risk Board", title: "Riscos de Integração", tEn: "Risk Board" },
  { slug: "dec", href: "/dashboard/decisoes", label: "Decisões", en: "Decision Log", title: "Decisões Pendentes", tEn: "Decision Log" },
  { slug: "syn", href: "/dashboard/sinergias", label: "Sinergias", en: "Synergy Tracker", title: "Tracker de Sinergias", tEn: "Synergy Tracker" },
  { slug: "brf", href: "/dashboard/briefing", label: "Briefing Executivo", en: "Executive Brief", title: "Briefing Executivo Semanal", tEn: "Executive Brief" },
  { slug: "geo", href: "/dashboard/paises", label: "Visão por País", en: "Country View", title: "Visão por País", tEn: "Country View" },
  { slug: "nx", href: "/dashboard/narrativa", label: "Narrativa Externa", en: "External Narrative", title: "Narrativa Externa & Mercado", tEn: "External Narrative" },
  { slug: "sf", href: "/dashboard/sinais-fracos", label: "Sinais Fracos", en: "Weak Signals", title: "Sinais Fracos", tEn: "Weak Signals" },
  { slug: "doc", href: "/dashboard/documentos", label: "Documentos", en: "Data Room", title: "Documentos & Carga de Dados", tEn: "Data Room" },
];
