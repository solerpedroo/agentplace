import type { RoutineOption } from "@/lib/types";

export const ROUTINES: RoutineOption[] = [
  {
    id: "doc-conference",
    label: "Conferência documental mensal",
    description:
      "Receber, classificar e priorizar documentos (NF, contratos, comprovantes) antes do backoffice.",
    defaultBaselineMinutes: 8,
    defaultMonthlyVolume: 2000,
  },
  {
    id: "inbox-triage",
    label: "Triagem de caixa de entrada documental",
    description:
      "Separar anexos de e-mail em filas (financeiro, jurídico, operações) com flag de urgência.",
    defaultBaselineMinutes: 5,
    defaultMonthlyVolume: 3200,
  },
];
