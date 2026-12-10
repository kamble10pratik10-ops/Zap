export type QuestionPriority = "high" | "medium" | "low";

export type OutputLanguage = "english" | "hindi" | "marathi" | "match";

export type QuoteImpact = "blocks_quote" | "decide_later";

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
  quoteImpact: QuoteImpact;
  quoteImpactNote: string;
  status: "unclear";
  evidenceVerified: boolean;
  evidenceNote?: string;
}

export interface MissingInformation {
  field: string;
  reason: string;
  question: string;
  quoteImpact: QuoteImpact;
  quoteImpactNote: string;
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
  outputLanguage: OutputLanguage;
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

export type ReplyResolutionStatus =
  | "resolved"
  | "partly_answered"
  | "still_open";

export interface ReplyResolutionItem {
  itemTitle: string;
  status: ReplyResolutionStatus;
  clientAnswerEvidence: string;
  evidenceVerified: boolean;
  summary: string;
  remainingQuestion?: string;
}

export interface FollowUpResult {
  summary: string;
  replyStatuses: ReplyResolutionItem[];
  updatedAnalysis: AnalysisResult;
}

export interface FollowUpApiResponse {
  success: boolean;
  data?: FollowUpResult;
  error?: string;
}

export interface ScopeChangeItem {
  item: string;
  previousBriefDetail?: string;
  newDetail: string;
  evidence: string;
  evidenceVerified: boolean;
  impact: string;
  question: string;
}

export interface ScopeCheckResult {
  summary: string;
  hasScopeChanges: boolean;
  added: ScopeChangeItem[];
  changed: ScopeChangeItem[];
  removed: ScopeChangeItem[];
  friendlyScopeCheckMessage: string;
}

export interface ScopeCheckApiResponse {
  success: boolean;
  data?: ScopeCheckResult;
  error?: string;
}

export interface ShareableBriefPayload {
  version: 1;
  createdAt: string;
  projectTitle: string;
  summary: string;
  brief: ProjectBriefData;
  deliverables: string[];
  pendingDecisions: string[];
  openQuestions: Array<{
    question: string;
    priority: QuestionPriority;
  }>;
}
