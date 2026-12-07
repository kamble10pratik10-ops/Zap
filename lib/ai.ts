import { GoogleGenAI, Type, type Schema } from "@google/genai";
import { buildAnalysisPrompt, BRIEFREADY_SYSTEM_PROMPT } from "@/lib/prompt";
import { RawAiAnalysisSchema } from "@/lib/schemas";
import { sanitizeAndVerifyAnalysis } from "@/lib/utils";
import type { AnalysisResult } from "@/types/analysis";

export class AiServiceError extends Error {
  statusCode: number;

  constructor(message: string, statusCode: number) {
    super(message);
    this.name = "AiServiceError";
    this.statusCode = statusCode;
  }
}

const ANALYSIS_RESPONSE_SCHEMA: Schema = {
  type: Type.OBJECT,
  required: [
    "projectTitle",
    "summary",
    "confirmed",
    "unclear",
    "missing",
    "vagueTerms",
    "deliverables",
    "pendingDeliverables",
    "clientQuestions",
    "brief",
  ],
  properties: {
    projectTitle: { type: Type.STRING },
    summary: { type: Type.STRING },
    confirmed: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        required: ["title", "description", "evidence", "status"],
        properties: {
          title: { type: Type.STRING },
          description: { type: Type.STRING },
          evidence: { type: Type.STRING },
          status: { type: Type.STRING, enum: ["confirmed"] },
        },
      },
    },
    unclear: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        required: [
          "title",
          "evidence",
          "reason",
          "clarification",
          "question",
          "status",
        ],
        properties: {
          title: { type: Type.STRING },
          evidence: { type: Type.STRING },
          reason: { type: Type.STRING },
          clarification: { type: Type.STRING },
          question: { type: Type.STRING },
          status: { type: Type.STRING, enum: ["unclear"] },
        },
      },
    },
    missing: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        required: ["field", "reason", "question", "status"],
        properties: {
          field: { type: Type.STRING },
          reason: { type: Type.STRING },
          question: { type: Type.STRING },
          status: { type: Type.STRING, enum: ["missing"] },
        },
      },
    },
    vagueTerms: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        required: ["term", "context", "explanation", "clarification"],
        properties: {
          term: { type: Type.STRING },
          context: { type: Type.STRING },
          explanation: { type: Type.STRING },
          clarification: { type: Type.STRING },
        },
      },
    },
    deliverables: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        required: ["title", "description", "source", "status"],
        properties: {
          title: { type: Type.STRING },
          description: { type: Type.STRING },
          source: { type: Type.STRING },
          status: { type: Type.STRING, enum: ["confirmed"] },
        },
      },
    },
    pendingDeliverables: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        required: ["item", "reason"],
        properties: {
          item: { type: Type.STRING },
          reason: { type: Type.STRING },
        },
      },
    },
    clientQuestions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        required: ["question", "priority", "reason"],
        properties: {
          question: { type: Type.STRING },
          priority: { type: Type.STRING, enum: ["high", "medium", "low"] },
          reason: { type: Type.STRING },
        },
      },
    },
    brief: {
      type: Type.OBJECT,
      required: [
        "projectOverview",
        "projectObjective",
        "confirmedRequirements",
        "deliverables",
        "constraintsAndDates",
        "rolesAndResponsibilities",
        "pendingDecisions",
        "definitionOfDone",
      ],
      properties: {
        projectOverview: { type: Type.STRING },
        projectObjective: { type: Type.STRING },
        confirmedRequirements: { type: Type.STRING },
        deliverables: { type: Type.STRING },
        constraintsAndDates: { type: Type.STRING },
        rolesAndResponsibilities: { type: Type.STRING },
        pendingDecisions: { type: Type.STRING },
        definitionOfDone: { type: Type.STRING },
      },
    },
  },
};

function stripCodeFences(raw: string): string {
  return raw
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
}

function isTransientOverloadError(message: string): boolean {
  const lower = message.toLowerCase();
  return (
    lower.includes("503") ||
    lower.includes("unavailable") ||
    lower.includes("high demand") ||
    lower.includes("overloaded")
  );
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function analyzeProjectRequest(
  requestText: string
): Promise<AnalysisResult> {
  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
  if (!apiKey) {
    throw new AiServiceError(
      "AI service is not configured. Please add GEMINI_API_KEY to your environment variables.",
      503
    );
  }

  const primaryModel = process.env.GEMINI_MODEL || "gemini-2.5-flash";
  const fallbackModel =
    primaryModel === "gemini-2.5-flash-lite" ? null : "gemini-2.5-flash-lite";
  const client = new GoogleGenAI({ apiKey });

  async function callModel(modelName: string) {
    return client.models.generateContent({
      model: modelName,
      contents: buildAnalysisPrompt(requestText),
      config: {
        systemInstruction: BRIEFREADY_SYSTEM_PROMPT,
        responseMimeType: "application/json",
        responseSchema: ANALYSIS_RESPONSE_SCHEMA,
        temperature: 0.1,
      },
    });
  }

  let rawResponseText: string | undefined;

  try {
    const modelsToTry: string[] = [primaryModel, primaryModel];
    if (fallbackModel) {
      modelsToTry.push(fallbackModel);
    }

    let lastError: unknown;
    for (let attempt = 0; attempt < modelsToTry.length; attempt++) {
      try {
        const response = await callModel(modelsToTry[attempt]);
        rawResponseText = response.text;
        lastError = undefined;
        break;
      } catch (err: unknown) {
        lastError = err;
        const msg = err instanceof Error ? err.message : String(err);
        if (!isTransientOverloadError(msg) || attempt === modelsToTry.length - 1) {
          throw err;
        }
        await sleep(1000 * (attempt + 1));
      }
    }

    if (lastError) {
      throw lastError;
    }
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    const lower = message.toLowerCase();

    if (isTransientOverloadError(message)) {
      throw new AiServiceError(
        "The AI model is temporarily experiencing high demand. Please wait a moment and try again.",
        503
      );
    }

    if (
      lower.includes("429") ||
      lower.includes("rate limit") ||
      lower.includes("quota") ||
      lower.includes("resource_exhausted")
    ) {
      throw new AiServiceError(
        "The AI service is temporarily rate-limited. Please wait a moment and try again.",
        429
      );
    }

    if (
      lower.includes("api key") ||
      lower.includes("permission") ||
      lower.includes("unauthorized") ||
      lower.includes("401") ||
      lower.includes("403")
    ) {
      throw new AiServiceError(
        "AI service authentication failed. Please check the server GEMINI_API_KEY configuration.",
        502
      );
    }

    throw new AiServiceError(
      "Unable to reach the AI analysis service right now. Please try again.",
      502
    );
  }

  if (!rawResponseText) {
    throw new AiServiceError(
      "The AI service returned an empty response. Please try again.",
      502
    );
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(stripCodeFences(rawResponseText));
  } catch {
    throw new AiServiceError(
      "The AI response could not be parsed as valid JSON. Please retry the analysis.",
      502
    );
  }

  const validated = RawAiAnalysisSchema.safeParse(parsedJson);
  if (!validated.success) {
    throw new AiServiceError(
      "The AI response did not match the expected structure. Please retry the analysis.",
      502
    );
  }

  return sanitizeAndVerifyAnalysis(validated.data, requestText);
}
