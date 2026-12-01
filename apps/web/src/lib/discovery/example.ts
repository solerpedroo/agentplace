import { newProcess, type IntakeDraft } from "./diagnostic";

export function syntheticIntake(): IntakeDraft {
  return {
    profile: {
      sector: "Serviços contábeis",
      team: "Operações",
      objective: "Reduzir fila e retrabalho na conferência de documentos.",
    },
    processes: [
      {
        ...newProcess(), name: "Conferência documental",
        description: "A equipe separa notas fiscais, contratos e comprovantes pesquisáveis em filas e confere manualmente casos críticos.",
        pain: "rework", reworkPercent: "12", occurrences: "20", casesPerOccurrence: "40",
        monthlyVolume: "800", minutesPerCase: "7", hourlyCost: "65", risk: "high",
        evidence: "synthetic", evidenceNote: "Exemplo didático sem medições em empresa.",
        format: "text_pdf", integration: "manual", supervision: true, budgetMonthly: "500",
      },
      {
        ...newProcess(), name: "Distribuição de chamados",
        type: "support",
        description: "A equipe distribui chamados para as filas de suporte conforme suas categorias.",
        pain: "delay", reworkPercent: "5", occurrences: "20", casesPerOccurrence: "10",
        monthlyVolume: "200", minutesPerCase: "3", hourlyCost: "50", evidence: "synthetic",
        evidenceNote: "Exemplo didático sem medições em empresa.", supervision: true,
      },
    ],
  };
}
