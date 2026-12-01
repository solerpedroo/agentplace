export type AgentTier = "recommended" | "budget" | "specialist";

export const AGENT_CATEGORIES = {
  document_triage: "Triagem documental",
  finance_ops: "Conferência financeira",
  customer_service: "Atendimento ao cliente",
  commercial: "Gestão comercial",
  collections: "Cobrança",
  admin_ops: "Operações administrativas",
  hr_ops: "Recursos humanos",
  software_ops: "Desenvolvimento de software",
} as const;

export type AgentCategory = keyof typeof AGENT_CATEGORIES;

export type AgentExecutionMode = "local_trial" | "demo_only" | "integration_required";

export type CatalogAgent = {
  id: string;
  name: string;
  vendor: string;
  tagline: string;
  vertical: AgentCategory;
  category: AgentCategory;
  task: string;
  pricePerUnit: number;
  priceUnitLabel: string;
  monthlyEstimate: number;
  accuracyClaim: number;
  knownFailureModes: string[];
  limits: string[];
  compatibility: string[];
  integrations: string[];
  securityNotes: string[];
  executionMode: AgentExecutionMode;
  tier: AgentTier;
  recommended?: boolean;
  demoBadge?: string;
};

export type FleetStatus =
  | "evaluating"
  | "hire_requested"
  | "active_demo"
  | "paused"
  | "cancelled";

export type FleetEvent = {
  at: string;
  status: FleetStatus;
  detail: string;
};

export type FleetAgentRecord = {
  id: string;
  agentId: string;
  status: FleetStatus;
  routineLabel: string;
  createdAt: string;
  updatedAt: string;
  reportId?: string;
  discoveryId?: string;
  monthlyEstimate: number;
  contactNote?: string;
  events: FleetEvent[];
};

export type DocumentLabel = "financeiro" | "juridico" | "operacoes" | "indefinido";

export type DocumentInput = {
  id: string;
  title: string;
  text: string;
};

export type SampleCase = {
  id: string;
  expectedLabel: DocumentLabel;
  expectedCritical: boolean;
};

export type TrialCaseResult = {
  caseId: string;
  predictedLabel: DocumentLabel;
  flaggedForReview: boolean;
  elapsedMs: number;
  matched: boolean;
  criticalError: boolean;
  reviewed: boolean;
  operatorNote?: string;
  operatorCritical?: boolean;
  correctedLabel?: Exclude<DocumentLabel, "indefinido">;
};

export type TrialStatus =
  | "queued"
  | "running"
  | "needs_review"
  | "completed"
  | "failed";

export type TrialCriteria = {
  minAccuracy: number;
  maxCriticalErrors: number;
  minMonthlyNetSavings: number;
};

export type TrialEconomics = {
  recurringMonthlyCost: number;
  initialInvestment: number;
  realizableShare: number;
  humanMinutesPerCase: number;
};

export type DiscoveryInput = {
  routineId: string;
  routineLabel: string;
  agentId: string;
  sampleSize: number;
  successCriteria: string;
  unacceptableError: string;
  baselineMinutesPerCase: number;
  baselineHourlyCost: number;
  monthlyVolume: number;
  opportunityId?: string;
  opportunityEvidence?: string;
  baselineEvidence?: "declared" | "observed" | "synthetic";
  criteria?: TrialCriteria;
  economics?: TrialEconomics;
};

export type DiscoverySession = DiscoveryInput & {
  id: string;
  createdAt: string;
  criteria: TrialCriteria;
  economics: TrialEconomics;
  agentPricePerUnit: number;
};

export type TrialJob = {
  id: string;
  discoveryId: string;
  agentId: string;
  status: TrialStatus;
  results: TrialCaseResult[];
  datasetVersion: string;
  executorVersion: string;
  execution?: { id: string; elapsedMs: number };
  documentIds: string[];
  finishedExecutionAt?: string;
  error?: "timeout" | "invalid_output" | "executor_failed" | "interrupted";
  startedAt?: string;
  completedAt?: string;
  humanReviewed: boolean;
};

export type ReportMetrics = {
  accuracy: number;
  criticalErrors: number;
  operatorCriticalErrors: number;
  casesTotal: number;
  casesMatched: number;
  baselineMinutesTotal: number;
  agentMinutesTotal: number;
  minutesSaved: number;
  baselineCost: number;
  agentCost: number;
  netMonthlySavings: number;
  potentialMonthlySavings: number;
  realizedMonthlySavings: null;
  recurringMonthlyCost: number;
  initialInvestment: number;
  annualRoi: number | null;
  paybackDays: number | null;
};

export type ReportDecision = "hire" | "adjust" | "keep";

export type PulseReport = {
  id: string;
  trialId: string;
  discoveryId: string;
  agentId: string;
  metrics: ReportMetrics;
  premises: {
    monthlyVolume: number;
    baselineMinutesPerCase: number;
    baselineHourlyCost: number;
    agentPricePerUnit: number;
    baselineEvidence: DiscoveryInput["baselineEvidence"];
    economics: TrialEconomics;
  };
  criteria: TrialCriteria;
  financialModel: "cash-v1";
  unacceptableError: string;
  opportunityId?: string;
  opportunityEvidence?: string;
  recommendation: ReportDecision;
  narrative: string;
  createdAt: string;
};

export type HireRequest = {
  id: string;
  reportId: string;
  agentId: string;
  status: "hire_requested";
  createdAt: string;
  contactNote: string;
};

export type RoutineOption = {
  id: string;
  label: string;
  description: string;
  defaultBaselineMinutes: number;
  defaultMonthlyVolume: number;
};
