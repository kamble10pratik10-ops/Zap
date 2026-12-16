import { SessionDraftSchema, type SessionDraft } from "@/lib/schemas";

export const SESSION_DRAFT_STORAGE_KEY = "briefready-session-draft-v1";

export type LoadDraftResult =
  | { status: "empty" }
  | { status: "restored"; draft: SessionDraft }
  | { status: "corrupted"; message: string };

export function loadSessionDraft(): LoadDraftResult {
  if (typeof window === "undefined") {
    return { status: "empty" };
  }

  let raw: string | null = null;
  try {
    raw = window.sessionStorage.getItem(SESSION_DRAFT_STORAGE_KEY);
  } catch {
    return { status: "empty" };
  }

  if (!raw) {
    return { status: "empty" };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    clearSessionDraft();
    return {
      status: "corrupted",
      message:
        "Saved tab recovery data was corrupted, so BriefReady started with a clean workspace.",
    };
  }

  const validated = SessionDraftSchema.safeParse(parsed);
  if (!validated.success) {
    clearSessionDraft();
    return {
      status: "corrupted",
      message:
        "Saved tab recovery data was outdated or invalid, so BriefReady started with a clean workspace.",
    };
  }

  const draft = validated.data;
  const hasMeaningfulContent =
    draft.requestText.trim().length > 0 ||
    draft.importedSources.length > 0 ||
    draft.analysis !== null;

  if (!hasMeaningfulContent) {
    return { status: "empty" };
  }

  return { status: "restored", draft };
}

export function saveSessionDraft(draft: SessionDraft): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  try {
    window.sessionStorage.setItem(
      SESSION_DRAFT_STORAGE_KEY,
      JSON.stringify(draft)
    );
    return true;
  } catch {
    return false;
  }
}

export function clearSessionDraft(): void {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.sessionStorage.removeItem(SESSION_DRAFT_STORAGE_KEY);
  } catch {
    // Ignore storage access errors in restricted browser contexts.
  }
}
