import { z } from "zod";

export const MAX_REQUEST_LENGTH = 8000;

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
  status: z.literal("unclear").default("unclear"),
});

export const RawMissingSchema = z.object({
  field: z.string().min(1),
  reason: z.string().min(1),
  question: z.string().min(1),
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
