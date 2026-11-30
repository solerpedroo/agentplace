export type AgentTier = "recommended" | "budget" | "specialist";

export type CatalogAgent = {
  id: string;
  name: string;
  vendor: string;
  tagline: string;
  vertical: "document_triage";
  task: string;
  pricePerUnit: number;
  priceUnitLabel: string;
  monthlyEstimate: number;
  accuracyClaim: number;
  knownFailureModes: string[];
  limits: string[];
  compatibility: string[];
  tier: AgentTier;
  recommended?: boolean;
};

export type SampleCase = {
  id: string;
  title: string;
  documentType: string;
  expectedLabel: string;
  expectedCritical: boolean;
  notes: string;
};

export type TrialCaseResult = {
  caseId: string;
  predictedLabel: string;
  matched: boolean;
  criticalError: boolean;
  reviewed: boolean;
  operatorNote?: string;
};

export type TrialStatus =
  | "queued"
  | "running"
  | "needs_review"
  | "completed";

export type DiscoverySession = {
  id: string;
  routineId: string;
  routineLabel: string;
  agentId: string;
  sampleSize: number;
  successCriteria: string;
  unacceptableError: string;
  baselineMinutesPerCase: number;
  baselineHourlyCost: number;
  monthlyVolume: number;
  createdAt: string;
};

export type TrialJob = {
  id: string;
  discoveryId: string;
  agentId: string;
  status: TrialStatus;
  results: TrialCaseResult[];
  startedAt?: string;
  completedAt?: string;
  humanReviewed: boolean;
};

export type ReportMetrics = {
  accuracy: number;
  criticalErrors: number;
  casesTotal: number;
  casesMatched: number;
  baselineMinutesTotal: number;
  agentMinutesTotal: number;
  minutesSaved: number;
  baselineCost: number;
  agentCost: number;
  netMonthlySavings: number;
  roiMultiple: number | null;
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
  };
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
