import type {
  AnalysisResult,
  ClientQuestion,
  FollowUpResult,
  OutputLanguage,
  ProjectBriefData,
  QuestionPriority,
  ScopeChangeItem,
  ScopeCheckResult,
} from "@/types/analysis";
import type {
  RawAiAnalysis,
  RawAiFollowUp,
  RawAiScopeCheck,
} from "@/lib/schemas";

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
  originalText: string,
  outputLanguage: OutputLanguage = "english"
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
      quoteImpact: item.quoteImpact,
      quoteImpactNote: item.quoteImpactNote.trim(),
      status: "unclear" as const,
      evidenceVerified: check.verified,
      evidenceNote: check.note,
    };
  });

  const missing = raw.missing.map((item) => ({
    field: item.field.trim(),
    reason: item.reason.trim(),
    question: item.question.trim(),
    quoteImpact: item.quoteImpact,
    quoteImpactNote: item.quoteImpactNote.trim(),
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
        context: contextCheck.verified
          ? contextCheck.evidence
          : termCheck.evidence,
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
        .replace(/[^a-z0-9\u0900-\u097f]+/g, " ")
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
    outputLanguage,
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

export function sanitizeFollowUpResult(
  raw: RawAiFollowUp,
  originalRequest: string,
  clientReply: string,
  outputLanguage: OutputLanguage
): FollowUpResult {
  const combinedSource = `${originalRequest}\n\n${clientReply}`;

  const replyStatuses = raw.replyStatuses.map((item) => {
    if (item.status === "still_open" || !item.clientAnswerEvidence.trim()) {
      return {
        itemTitle: item.itemTitle.trim(),
        status: item.status,
        clientAnswerEvidence: "",
        evidenceVerified: false,
        summary: item.summary.trim(),
        remainingQuestion: item.remainingQuestion?.trim() || undefined,
      };
    }

    const check = verifyEvidenceQuotation(
      clientReply,
      item.clientAnswerEvidence
    );
    return {
      itemTitle: item.itemTitle.trim(),
      status: item.status,
      clientAnswerEvidence: check.verified ? check.evidence : "",
      evidenceVerified: check.verified,
      summary: item.summary.trim(),
      remainingQuestion: item.remainingQuestion?.trim() || undefined,
    };
  });

  return {
    summary: raw.summary.trim(),
    replyStatuses,
    updatedAnalysis: sanitizeAndVerifyAnalysis(
      raw.updatedAnalysis,
      combinedSource,
      outputLanguage
    ),
  };
}

export function sanitizeScopeCheckResult(
  raw: RawAiScopeCheck,
  newMessage: string
): ScopeCheckResult {
  function verifyScopeItems(
    items: RawAiScopeCheck["added"]
  ): ScopeChangeItem[] {
    return items.map((entry) => {
      const check = entry.evidence.trim()
        ? verifyEvidenceQuotation(newMessage, entry.evidence)
        : { verified: false, evidence: "" };
      return {
        item: entry.item.trim(),
        previousBriefDetail: entry.previousBriefDetail?.trim() || undefined,
        newDetail: entry.newDetail.trim(),
        evidence: check.verified ? check.evidence : "",
        evidenceVerified: check.verified,
        impact: entry.impact.trim(),
        question: entry.question.trim(),
      };
    });
  }

  return {
    summary: raw.summary.trim(),
    hasScopeChanges: raw.hasScopeChanges,
    added: verifyScopeItems(raw.added),
    changed: verifyScopeItems(raw.changed),
    removed: verifyScopeItems(raw.removed),
    friendlyScopeCheckMessage: raw.friendlyScopeCheckMessage.trim(),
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

export function formatFriendlyClientMessage(
  projectTitle: string,
  questions: ClientQuestion[],
  outputLanguage: OutputLanguage
): string {
  const numbered = questions
    .map((q, index) => `${index + 1}. ${q.question}`)
    .join("\n");

  if (outputLanguage === "hindi") {
    return `नमस्ते!\n\n"${projectTitle}" प्रोजेक्ट शेयर करने के लिए धन्यवाद। सही अनुमान (estimate) और क्लियर प्लान बनाने से पहले बस कुछ ज़रूरी बातें कन्फर्म करनी हैं:\n\n${numbered || "अभी कोई अतिरिक्त सवाल नहीं है।"}\n\nजैसे ही आप ये जानकारी शेयर करेंगे, मैं आपको फाइनल स्कोप और टाइमलाइन भेज दूँगा। धन्यवाद!`;
  }

  if (outputLanguage === "marathi") {
    return `नमस्कार!\n\n"${projectTitle}" प्रोजेक्टबद्दल माहिती शेअर केल्याबद्दल धन्यवाद. योग्य अंदाज (estimate) आणि स्पष्ट प्लॅन तयार करण्यासाठी खालील काही गोष्टी कन्फर्म करायच्या आहेत:\n\n${numbered || "सध्या कोणतेही अतिरिक्त प्रश्न नाहीत."}\n\nही माहिती मिळाल्यावर मी तुम्हाला फायनल स्कोप आणि टाइमलाइन पाठवेन. धन्यवाद!`;
  }

  return `Hi there,\n\nThanks for sharing the details for "${projectTitle}". Before I lock in an accurate estimate and timeline, could you please clarify a few quick points?\n\n${numbered || "Everything looks clear on our side!"}\n\nOnce you share these details, I'll update the project brief and send over the final scope for your confirmation.\n\nBest regards,`;
}
