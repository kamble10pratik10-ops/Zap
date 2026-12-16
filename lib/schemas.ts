import { z } from "zod";

export const MAX_REQUEST_LENGTH = 8000;

export const OutputLanguageSchema = z
  .enum(["english", "hindi", "marathi", "match"])
  .default("english");

export const QuoteImpactSchema = z
  .enum(["blocks_quote", "decide_later"])
  .default("decide_later");

export const AnalyzeRequestSchema = z.object({
  requestText: z
    .string({ error: "Project request text is required." })
    .transform((value) => value.trim())
    .refine((value) => value.length > 0, {
      message: "Please paste a project request before analysing.",
    })
    .refine((value) => value.length <= MAX_REQUEST_LENGTH, {
      message: `Project request cannot exceed ${MAX_REQUEST_LENGTH.toLocaleString()} characters.`,
    }),
  outputLanguage: OutputLanguageSchema.optional().default("english"),
});

export const RawConfirmedSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  evidence: z.string().min(1),
  status: z.literal("confirmed").default("confirmed"),
});

export const RawUnclearSchema = z.object({
  title: z.string().min(1),
  evidence: z.string().min(1),
  reason: z.string().min(1),
  clarification: z.string().min(1),
  question: z.string().min(1),
  quoteImpact: QuoteImpactSchema,
  quoteImpactNote: z.string().min(1),
  status: z.literal("unclear").default("unclear"),
});

export const RawMissingSchema = z.object({
  field: z.string().min(1),
  reason: z.string().min(1),
  question: z.string().min(1),
  quoteImpact: QuoteImpactSchema,
  quoteImpactNote: z.string().min(1),
  status: z.literal("missing").default("missing"),
});

export const RawVagueTermSchema = z.object({
  term: z.string().min(1),
  context: z.string().min(1),
  explanation: z.string().min(1),
  clarification: z.string().min(1),
});

export const RawDeliverableSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  source: z.string().min(1),
  status: z.literal("confirmed").default("confirmed"),
});

export const RawPendingDeliverableSchema = z.object({
  item: z.string().min(1),
  reason: z.string().min(1),
});

export const RawClientQuestionSchema = z.object({
  question: z.string().min(1),
  priority: z.enum(["high", "medium", "low"]),
  reason: z.string().min(1),
});

export const RawProjectBriefSchema = z.object({
  projectOverview: z.string().min(1),
  projectObjective: z.string().min(1),
  confirmedRequirements: z.string().min(1),
  deliverables: z.string().min(1),
  constraintsAndDates: z.string().min(1),
  rolesAndResponsibilities: z.string().min(1),
  pendingDecisions: z.string().min(1),
  definitionOfDone: z.string().min(1),
});

export const RawAiAnalysisSchema = z.object({
  projectTitle: z.string().min(1),
  summary: z.string().min(1),
  confirmed: z.array(RawConfirmedSchema),
  unclear: z.array(RawUnclearSchema),
  missing: z.array(RawMissingSchema),
  vagueTerms: z.array(RawVagueTermSchema),
  deliverables: z.array(RawDeliverableSchema),
  pendingDeliverables: z.array(RawPendingDeliverableSchema),
  clientQuestions: z.array(RawClientQuestionSchema),
  brief: RawProjectBriefSchema,
});

export type RawAiAnalysis = z.infer<typeof RawAiAnalysisSchema>;

// --- Addition 1: Close the loop with client replies ---

export const FollowUpRequestSchema = z.object({
  originalRequest: z.string().trim().min(1, "Original request is required."),
  clientReply: z
    .string({ error: "Client reply text is required." })
    .transform((value) => value.trim())
    .refine((value) => value.length > 0, {
      message: "Please paste the client's reply before updating the brief.",
    })
    .refine((value) => value.length <= MAX_REQUEST_LENGTH, {
      message: `Client reply cannot exceed ${MAX_REQUEST_LENGTH.toLocaleString()} characters.`,
    }),
  currentBrief: RawProjectBriefSchema,
  openItems: z.array(z.string()).max(60),
  outputLanguage: OutputLanguageSchema.optional().default("english"),
});

export const RawReplyResolutionItemSchema = z.object({
  itemTitle: z.string().min(1),
  status: z.enum(["resolved", "partly_answered", "still_open"]),
  clientAnswerEvidence: z.string().default(""),
  summary: z.string().min(1),
  remainingQuestion: z.string().optional().default(""),
});

export const RawAiFollowUpSchema = z.object({
  summary: z.string().min(1),
  replyStatuses: z.array(RawReplyResolutionItemSchema),
  updatedAnalysis: RawAiAnalysisSchema,
});

export type RawAiFollowUp = z.infer<typeof RawAiFollowUpSchema>;

// --- Addition 2: Catch scope changes ---

export const ScopeCheckRequestSchema = z.object({
  projectTitle: z.string().trim().min(1),
  confirmedBrief: RawProjectBriefSchema,
  confirmedDeliverables: z.array(z.string()).max(60),
  newMessage: z
    .string({ error: "New client message is required." })
    .transform((value) => value.trim())
    .refine((value) => value.length > 0, {
      message: "Please paste a new client message to check for scope changes.",
    })
    .refine((value) => value.length <= MAX_REQUEST_LENGTH, {
      message: `Client message cannot exceed ${MAX_REQUEST_LENGTH.toLocaleString()} characters.`,
    }),
  outputLanguage: OutputLanguageSchema.optional().default("english"),
});

export const RawScopeChangeItemSchema = z.object({
  item: z.string().min(1),
  previousBriefDetail: z.string().optional().default(""),
  newDetail: z.string().min(1),
  evidence: z.string().default(""),
  impact: z.string().min(1),
  question: z.string().min(1),
});

export const RawAiScopeCheckSchema = z.object({
  summary: z.string().min(1),
  hasScopeChanges: z.boolean(),
  added: z.array(RawScopeChangeItemSchema),
  changed: z.array(RawScopeChangeItemSchema),
  removed: z.array(RawScopeChangeItemSchema),
  friendlyScopeCheckMessage: z.string().min(1),
});

export type RawAiScopeCheck = z.infer<typeof RawAiScopeCheckSchema>;

// --- Addition 5: Client-ready shareable approval page ---

export const ShareableBriefSchema = z.object({
  version: z.literal(1),
  createdAt: z.string().min(1),
  projectTitle: z.string().min(1),
  summary: z.string().min(1),
  brief: RawProjectBriefSchema,
  deliverables: z.array(z.string()),
  pendingDecisions: z.array(z.string()),
  openQuestions: z.array(
    z.object({
      question: z.string().min(1),
      priority: z.enum(["high", "medium", "low"]),
    })
  ),
});

// --- Same-tab browser recovery draft schema ---

export const AnalysisResultSchema = z.object({
  projectTitle: z.string().min(1),
  summary: z.string().min(1),
  outputLanguage: OutputLanguageSchema,
  confirmed: z.array(
    z.object({
      title: z.string().min(1),
      description: z.string().min(1),
      evidence: z.string(),
      status: z.literal("confirmed"),
      evidenceVerified: z.boolean(),
      evidenceNote: z.string().optional(),
    })
  ),
  unclear: z.array(
    z.object({
      title: z.string().min(1),
      evidence: z.string(),
      reason: z.string().min(1),
      clarification: z.string().min(1),
      question: z.string().min(1),
      quoteImpact: QuoteImpactSchema,
      quoteImpactNote: z.string().min(1),
      status: z.literal("unclear"),
      evidenceVerified: z.boolean(),
      evidenceNote: z.string().optional(),
    })
  ),
  missing: z.array(
    z.object({
      field: z.string().min(1),
      reason: z.string().min(1),
      question: z.string().min(1),
      quoteImpact: QuoteImpactSchema,
      quoteImpactNote: z.string().min(1),
      status: z.literal("missing"),
    })
  ),
  vagueTerms: z.array(
    z.object({
      term: z.string().min(1),
      context: z.string(),
      explanation: z.string().min(1),
      clarification: z.string().min(1),
      contextVerified: z.boolean(),
    })
  ),
  deliverables: z.array(
    z.object({
      title: z.string().min(1),
      description: z.string().min(1),
      source: z.string(),
      status: z.literal("confirmed"),
      sourceVerified: z.boolean(),
    })
  ),
  pendingDeliverables: z.array(RawPendingDeliverableSchema),
  clientQuestions: z.array(
    z.object({
      id: z.string().min(1),
      question: z.string().min(1),
      priority: z.enum(["high", "medium", "low"]),
      reason: z.string().min(1),
    })
  ),
  brief: RawProjectBriefSchema,
});

export const EditableChecklistItemSchema = z.object({
  id: z.string().min(1),
  text: z.string(),
  checked: z.boolean(),
  source: z.string().optional(),
  isCustom: z.boolean().optional(),
});

export const ImportedSourceSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  kind: z.string().min(1),
  block: z.string(),
});

export const SessionDraftSchema = z.object({
  version: z.literal(1),
  savedAt: z.string().min(1),
  requestText: z.string(),
  outputLanguage: OutputLanguageSchema,
  importedSources: z.array(ImportedSourceSchema),
  analysis: AnalysisResultSchema.nullable(),
  previousAnalysis: AnalysisResultSchema.nullable(),
  editedBrief: RawProjectBriefSchema.nullable(),
  checklistItems: z.array(EditableChecklistItemSchema).nullable(),
  editedQuestions: z
    .array(
      z.object({
        id: z.string().min(1),
        question: z.string(),
        priority: z.enum(["high", "medium", "low"]),
        reason: z.string().min(1),
      })
    )
    .nullable(),
});

export type SessionDraft = z.infer<typeof SessionDraftSchema>;
