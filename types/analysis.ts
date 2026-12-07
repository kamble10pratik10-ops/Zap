export type QuestionPriority = "high" | "medium" | "low";

export interface ConfirmedRequirement {
  title: string;
  description: string;
  evidence: string;
  status: "confirmed";
  evidenceVerified: boolean;
  evidenceNote?: string;
}

export interface UnclearRequirement {
  title: string;
  evidence: string;
  reason: string;
  clarification: string;
  question: string;
  status: "unclear";
  evidenceVerified: boolean;
  evidenceNote?: string;
}

export interface MissingInformation {
  field: string;
  reason: string;
  question: string;
  status: "missing";
}

export interface VagueTerm {
  term: string;
  context: string;
  explanation: string;
  clarification: string;
  contextVerified: boolean;
}

export interface DeliverableItem {
  title: string;
  description: string;
  source: string;
  status: "confirmed";
  sourceVerified: boolean;
}

export interface PendingDeliverable {
  item: string;
  reason: string;
}

export interface ClientQuestion {
  id: string;
  question: string;
  priority: QuestionPriority;
  reason: string;
}

export interface ProjectBriefData {
  projectOverview: string;
  projectObjective: string;
  confirmedRequirements: string;
  deliverables: string;
  constraintsAndDates: string;
  rolesAndResponsibilities: string;
  pendingDecisions: string;
  definitionOfDone: string;
}

export interface AnalysisResult {
  projectTitle: string;
  summary: string;
  confirmed: ConfirmedRequirement[];
  unclear: UnclearRequirement[];
  missing: MissingInformation[];
  vagueTerms: VagueTerm[];
  deliverables: DeliverableItem[];
  pendingDeliverables: PendingDeliverable[];
  clientQuestions: ClientQuestion[];
  brief: ProjectBriefData;
}

export interface AnalyzeApiResponse {
  success: boolean;
  data?: AnalysisResult;
  error?: string;
}
