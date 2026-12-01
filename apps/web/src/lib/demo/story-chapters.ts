import type { LucideIcon } from "lucide-react";
import { Building2, ClipboardList, Filter, Sparkles, FlaskConical, BadgeCheck, Activity } from "lucide-react";

export type StoryChapter = {
  id: string;
  moment: number;
  title: string;
  subtitle: string;
  narrative: string;
  href: string;
  cta: string;
  icon: LucideIcon;
  synthetic: boolean;
};

/** Escritório contábil fictício — Contabilis Prime (dados sintéticos). */
export const STORY_CHAPTERS: StoryChapter[] = [
  {
    id: "before",
    moment: 1,
    title: "Antes do AgentPlace",
    subtitle: "Contabilis Prime · 38 colaboradores",
    narrative:
      "Triagem manual de documentos fiscais consome 620 h/mês. Erros críticos em 4,2% dos lotes e fila de revisão sem priorização.",
    href: "/demo/story",
    cta: "Iniciar história",
    icon: Building2,
    synthetic: true,
  },
  {
    id: "diagnosis",
    moment: 2,
    title: "Diagnóstico operacional",
    subtitle: "Mapeamento da rotina de triagem",
    narrative: "Entrevista adaptativa e intake estruturado registram volume, esforço e critérios de sucesso.",
    href: "/app/pulse/discovery",
    cta: "Abrir Discovery",
    icon: ClipboardList,
    synthetic: false,
  },
  {
    id: "gaps",
    moment: 3,
    title: "Gargalos priorizados",
    subtitle: "Oportunidades com evidência",
    narrative: "O motor de diagnóstico classifica processos prontos para automação versus os que exigem clarificação.",
    href: "/app/pulse/discovery",
    cta: "Revisar oportunidades",
    icon: Filter,
    synthetic: false,
  },
  {
    id: "recommend",
    moment: 4,
    title: "Recomendação de agentes",
    subtitle: "Fit no marketplace",
    narrative: "Compare fornecedores por categoria, precisão declarada e custo por documento antes do teste.",
    href: "/app/marketplace?category=document-triage",
    cta: "Ver catálogo",
    icon: Sparkles,
    synthetic: true,
  },
  {
    id: "trial",
    moment: 5,
    title: "Experimentação e ROI",
    subtitle: "Teste supervisionado",
    narrative: "Execute amostra sintética, revise casos críticos e gere relatório com premissas explícitas.",
    href: "/app/pulse/reports/demo",
    cta: "Relatório de exemplo",
    icon: FlaskConical,
    synthetic: true,
  },
  {
    id: "hire",
    moment: 6,
    title: "Contratação e frota",
    subtitle: "Da intenção ao acompanhamento",
    narrative: "Registre contratação demonstrativa, ative o agente em Meus agentes e acompanhe status operacional.",
    href: "/app/agents",
    cta: "Gerir frota",
    icon: BadgeCheck,
    synthetic: false,
  },
  {
    id: "monitor",
    moment: 7,
    title: "Degradação e recalibragem",
    subtitle: "Monitoring sintético",
    narrative: "Séries temporais simuladas sinalizam risco e disparam recomendações de recalibragem determinísticas.",
    href: "/app/pulse/monitoring?scenario=degrading",
    cta: "Ver monitoring",
    icon: Activity,
    synthetic: true,
  },
];

export const STORY_RESET_KEY = "agentplace-demo-story-v1";