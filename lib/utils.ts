import type {
  AnalysisResult,
  ClientQuestion,
  ProjectBriefData,
  QuestionPriority,
} from "@/types/analysis";
import type { RawAiAnalysis } from "@/lib/schemas";

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

export interface EvidenceVerification {
  verified: boolean;
  evidence: string;
  note?: string;
}

/**
 * Normalizes whitespace in a string while keeping a map from each character
 * index in the normalized string back to its index in the original string.
 */
function buildWhitespaceNormalizedMap(text: string): {
  normalized: string;
  indexMap: number[];
} {
  let normalized = "";
  const indexMap: number[] = [];
  let inWhitespace = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const isSpace = /\s/.test(ch);

    if (isSpace) {
      if (!inWhitespace && normalized.length > 0) {
        normalized += " ";
        indexMap.push(i);
      }
      inWhitespace = true;
    } else {
      normalized += ch;
      indexMap.push(i);
      inWhitespace = false;
    }
  }

  return { normalized: normalized.trimEnd(), indexMap };
}

/**
 * Checks whether a quotation is an exact substring of the original request.
 * Attempts safe repair (wrapping quotes, case differences, or collapsed whitespace)
 * and slices the exact original substring when matched.
 */
export function verifyEvidenceQuotation(
  originalText: string,
  rawQuote: string
): EvidenceVerification {
  const quote = rawQuote.trim();
  if (!quote) {
    return {
      verified: false,
      evidence: "",
      note: "No source quotation was provided.",
    };
  }

  // 1. Exact substring match
  if (originalText.includes(quote)) {
    return { verified: true, evidence: quote };
  }

  // 2. Strip surrounding quotes or trailing ellipsis that models sometimes add
  const cleaned = quote
    .replace(/^["'“”`]+|["'“”`]+$/g, "")
    .replace(/(\.{3}|…)+$/g, "")
    .trim();

  if (cleaned.length > 0 && originalText.includes(cleaned)) {
    return { verified: true, evidence: cleaned };
  }

  // 3. Case-insensitive exact-length match against original text
  if (cleaned.length > 0) {
    const lowerOriginal = originalText.toLowerCase();
    const lowerCleaned = cleaned.toLowerCase();
    const matchIndex = lowerOriginal.indexOf(lowerCleaned);
    if (matchIndex !== -1) {
      return {
        verified: true,
        evidence: originalText.slice(matchIndex, matchIndex + cleaned.length),
      };
    }

    // 4. Whitespace-normalized case-insensitive match mapped back to original text
    const { normalized: normOrig, indexMap } =
      buildWhitespaceNormalizedMap(originalText);
    const { normalized: normQuote } = buildWhitespaceNormalizedMap(cleaned);

    if (normQuote.length > 0) {
      const normMatchIndex = normOrig
        .toLowerCase()
        .indexOf(normQuote.toLowerCase());

      if (normMatchIndex !== -1) {
        const startOriginal = indexMap[normMatchIndex];
        const endNormIndex = normMatchIndex + normQuote.length - 1;
        const endOriginal = (indexMap[endNormIndex] ?? startOriginal) + 1;

        if (startOriginal !== undefined && endOriginal > startOriginal) {
          return {
            verified: true,
            evidence: originalText.slice(startOriginal, endOriginal),
          };
        }
      }
    }
  }

  return {
    verified: false,
    evidence: "",
    note: "Quoted text did not match an exact phrase in the request — review manually.",
  };
}

const PRIORITY_ORDER: Record<QuestionPriority, number> = {
  high: 0,
  medium: 1,
  low: 2,
};

/**
 * Verifies all AI quotations against the original request text and normalizes
 * the analysis object for safe frontend rendering.
 */
export function sanitizeAndVerifyAnalysis(
  raw: RawAiAnalysis,
  originalText: string
): AnalysisResult {
  const confirmed = raw.confirmed.map((item) => {
    const check = verifyEvidenceQuotation(originalText, item.evidence);
    return {
      title: item.title.trim(),
      description: item.description.trim(),
      evidence: check.evidence,
      status: "confirmed" as const,
      evidenceVerified: check.verified,
      evidenceNote: check.note,
    };
  });

  const unclear = raw.unclear.map((item) => {
    const check = verifyEvidenceQuotation(originalText, item.evidence);
    return {
      title: item.title.trim(),
      evidence: check.evidence,
      reason: item.reason.trim(),
      clarification: item.clarification.trim(),
      question: item.question.trim(),
      status: "unclear" as const,
      evidenceVerified: check.verified,
      evidenceNote: check.note,
    };
  });

  const missing = raw.missing.map((item) => ({
    field: item.field.trim(),
    reason: item.reason.trim(),
    question: item.question.trim(),
    status: "missing" as const,
  }));

  const vagueTerms = raw.vagueTerms
    .map((item) => {
      const termCheck = verifyEvidenceQuotation(originalText, item.term);
      if (!termCheck.verified) {
        return null;
      }
      const contextCheck = verifyEvidenceQuotation(originalText, item.context);
      return {
        term: termCheck.evidence,
        context: contextCheck.verified ? contextCheck.evidence : termCheck.evidence,
        explanation: item.explanation.trim(),
        clarification: item.clarification.trim(),
        contextVerified: contextCheck.verified,
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  const deliverables = raw.deliverables.map((item) => {
    const check = verifyEvidenceQuotation(originalText, item.source);
    return {
      title: item.title.trim(),
      description: item.description.trim(),
      source: check.evidence,
      status: "confirmed" as const,
      sourceVerified: check.verified,
    };
  });

  const pendingDeliverables = raw.pendingDeliverables.map((item) => ({
    item: item.item.trim(),
    reason: item.reason.trim(),
  }));

  const seenQuestions = new Set<string>();
  const clientQuestions: ClientQuestion[] = [...raw.clientQuestions]
    .sort((a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority])
    .filter((q) => {
      const normalized = q.question
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, " ")
        .trim();
      if (!normalized || seenQuestions.has(normalized)) {
        return false;
      }
      seenQuestions.add(normalized);
      return true;
    })
    .map((q, index) => ({
      id: `question-${index + 1}`,
      question: q.question.trim(),
      priority: q.priority,
      reason: q.reason.trim(),
    }));

  return {
    projectTitle: raw.projectTitle.trim(),
    summary: raw.summary.trim(),
    confirmed,
    unclear,
    missing,
    vagueTerms,
    deliverables,
    pendingDeliverables,
    clientQuestions,
    brief: {
      projectOverview: raw.brief.projectOverview.trim(),
      projectObjective: raw.brief.projectObjective.trim(),
      confirmedRequirements: raw.brief.confirmedRequirements.trim(),
      deliverables: raw.brief.deliverables.trim(),
      constraintsAndDates: raw.brief.constraintsAndDates.trim(),
      rolesAndResponsibilities: raw.brief.rolesAndResponsibilities.trim(),
      pendingDecisions: raw.brief.pendingDecisions.trim(),
      definitionOfDone: raw.brief.definitionOfDone.trim(),
    },
  };
}

export const BRIEF_SECTION_DEFINITIONS: Array<{
  key: keyof ProjectBriefData;
  number: string;
  label: string;
}> = [
  { key: "projectOverview", number: "1", label: "Project Overview" },
  { key: "projectObjective", number: "2", label: "Project Objective" },
  { key: "confirmedRequirements", number: "3", label: "Confirmed Requirements" },
  { key: "deliverables", number: "4", label: "Deliverables" },
  { key: "constraintsAndDates", number: "5", label: "Constraints and Dates" },
  {
    key: "rolesAndResponsibilities",
    number: "6",
    label: "Roles and Responsibilities",
  },
  { key: "pendingDecisions", number: "7", label: "Pending Decisions" },
  { key: "definitionOfDone", number: "8", label: "Definition of Done" },
];

export function formatBriefAsText(
  projectTitle: string,
  brief: ProjectBriefData
): string {
  const sections = BRIEF_SECTION_DEFINITIONS.map(
    ({ key, number, label }) => `${number}. ${label}\n${brief[key]}`
  ).join("\n\n");

  return `PROJECT BRIEF — ${projectTitle}\n${"=".repeat(40)}\n\n${sections}`;
}

export interface EditableChecklistItem {
  id: string;
  text: string;
  checked: boolean;
  source?: string;
  isCustom?: boolean;
}

export function formatChecklistAsText(
  items: EditableChecklistItem[],
  pendingItems: Array<{ item: string; reason: string }>
): string {
  const confirmedLines =
    items.length > 0
      ? items
          .map((item) => `[${item.checked ? "x" : " "}] ${item.text}`)
          .join("\n")
      : "No confirmed deliverables yet.";

  const pendingLines =
    pendingItems.length > 0
      ? `\n\nTo be confirmed:\n${pendingItems
          .map((p) => `- ${p.item} (${p.reason})`)
          .join("\n")}`
      : "";

  return `DELIVERABLES CHECKLIST\n${confirmedLines}${pendingLines}`;
}

export function formatQuestionsAsText(questions: ClientQuestion[]): string {
  if (questions.length === 0) {
    return "No client clarification questions generated.";
  }

  return [
    "CLIENT CLARIFICATION QUESTIONS",
    ...questions.map(
      (q, index) =>
        `${index + 1}. [${q.priority.toUpperCase()}] ${q.question}\n   Reason: ${q.reason}`
    ),
  ].join("\n\n");
}
