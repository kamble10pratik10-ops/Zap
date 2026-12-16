"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  RefreshCw,
  ShieldCheck,
  Layers,
  Send,
  RotateCcw,
  Trash2,
  X,
} from "lucide-react";
import type {
  AnalysisResult,
  AnalyzeApiResponse,
  ClientQuestion,
  OutputLanguage,
  ProjectBriefData,
} from "@/types/analysis";
import { MAX_REQUEST_LENGTH } from "@/lib/schemas";
import type { EditableChecklistItem } from "@/lib/utils";
import {
  clearSessionDraft,
  loadSessionDraft,
  saveSessionDraft,
} from "@/lib/draft";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { RequestInput } from "@/components/RequestInput";
import { LoadingState } from "@/components/LoadingState";
import { AnalysisResults } from "@/components/AnalysisResults";
import { ProjectBrief } from "@/components/ProjectBrief";
import { DeliverablesChecklist } from "@/components/DeliverablesChecklist";
import { ClientQuestions } from "@/components/ClientQuestions";
import { ClientReplyLoop } from "@/components/ClientReplyLoop";
import { ScopeDriftChecker } from "@/components/ScopeDriftChecker";
import { ShareApprovalBar } from "@/components/ShareApprovalBar";
import { ProposalBuilder } from "@/components/ProposalBuilder";
import { ProjectHistory } from "@/components/ProjectHistory";
import type { ImportedSource } from "@/components/SourceImporter";

function extractDeliverableTitles(data: AnalysisResult): string[] {
  return data.deliverables.map((d) =>
    d.description ? `${d.title} — ${d.description}` : d.title
  );
}

function buildChecklistFromAnalysis(
  data: AnalysisResult
): EditableChecklistItem[] {
  return data.deliverables.map((d, index) => ({
    id: `deliv-${index + 1}`,
    text: d.description ? `${d.title} — ${d.description}` : d.title,
    checked: false,
    source: d.sourceVerified ? d.source : undefined,
    isCustom: false,
  }));
}

export default function HomePage() {
  const [requestText, setRequestText] = useState("");
  const [outputLanguage, setOutputLanguage] =
    useState<OutputLanguage>("english");
  const [isLoading, setIsLoading] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);

  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [previousAnalysis, setPreviousAnalysis] =
    useState<AnalysisResult | null>(null);
  const [analysisRunId, setAnalysisRunId] = useState(0);
  const [workspaceVersion, setWorkspaceVersion] = useState(0);

  const [editedBrief, setEditedBrief] = useState<ProjectBriefData | null>(null);
  const [checklistItems, setChecklistItems] = useState<
    EditableChecklistItem[] | null
  >(null);
  const [editedQuestions, setEditedQuestions] = useState<ClientQuestion[]>([]);
  const [importedSources, setImportedSources] = useState<ImportedSource[]>([]);

  const [draftNotice, setDraftNotice] = useState<{
    kind: "restored" | "corrupted" | "cleared";
    message: string;
  } | null>(null);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const resultsRef = useRef<HTMLDivElement | null>(null);
  const analyzeInFlightRef = useRef(false);
  const draftHydratedRef = useRef(false);

  // Restore same-tab sessionStorage draft once on mount without auto-running API requests.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const loaded = loadSessionDraft();
      if (loaded.status === "restored") {
        const d = loaded.draft;
        setRequestText(d.requestText);
        setOutputLanguage(d.outputLanguage);
        setImportedSources(d.importedSources);
        setAnalysis(d.analysis);
        setPreviousAnalysis(d.previousAnalysis);
        setEditedBrief(d.editedBrief ?? d.analysis?.brief ?? null);
        setChecklistItems(
          d.checklistItems ??
            (d.analysis ? buildChecklistFromAnalysis(d.analysis) : null)
        );
        setEditedQuestions(
          d.editedQuestions ?? d.analysis?.clientQuestions ?? []
        );
        setAnalysisRunId((prev) => prev + 1);
        setWorkspaceVersion((prev) => prev + 1);
        setDraftNotice({
          kind: "restored",
          message: `Restored your saved work from this browser tab's sessionStorage (${new Date(d.savedAt).toLocaleTimeString()}). No AI request was re-run.`,
        });
      } else if (loaded.status === "corrupted") {
        setDraftNotice({
          kind: "corrupted",
          message: loaded.message,
        });
      }
      draftHydratedRef.current = true;
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  // Persist current workspace edits to this browser tab's sessionStorage.
  useEffect(() => {
    if (!draftHydratedRef.current) return;

    const hasContent =
      requestText.trim().length > 0 ||
      importedSources.length > 0 ||
      analysis !== null;

    if (!hasContent) {
      clearSessionDraft();
      return;
    }

    saveSessionDraft({
      version: 1,
      savedAt: new Date().toISOString(),
      requestText,
      outputLanguage,
      importedSources,
      analysis,
      previousAnalysis,
      editedBrief,
      checklistItems,
      editedQuestions: analysis ? editedQuestions : null,
    });
  }, [
    requestText,
    outputLanguage,
    importedSources,
    analysis,
    previousAnalysis,
    editedBrief,
    checklistItems,
    editedQuestions,
  ]);

  function scrollToAnalyzer() {
    const el = document.getElementById("analyze-section");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    setTimeout(() => {
      textareaRef.current?.focus();
    }, 350);
  }

  function handleTextChange(nextValue: string) {
    setRequestText(nextValue);
    if (validationError) setValidationError(null);
    if (apiError) setApiError(null);
  }

  function syncWorkspaceFromAnalysis(nextAnalysis: AnalysisResult) {
    setAnalysis(nextAnalysis);
    setEditedBrief(nextAnalysis.brief);
    setChecklistItems(buildChecklistFromAnalysis(nextAnalysis));
    setEditedQuestions(nextAnalysis.clientQuestions);
  }

  function handleClearSavedDraft() {
    if (analyzeInFlightRef.current) return;
    clearSessionDraft();
    setRequestText("");
    setOutputLanguage("english");
    setImportedSources([]);
    setAnalysis(null);
    setPreviousAnalysis(null);
    setEditedBrief(null);
    setChecklistItems(null);
    setEditedQuestions([]);
    setValidationError(null);
    setApiError(null);
    setDraftNotice({
      kind: "cleared",
      message: "Saved browser-tab draft cleared.",
    });
  }

  async function runAnalysis() {
    if (analyzeInFlightRef.current) return;

    const trimmed = requestText.trim();
    if (!trimmed) {
      setValidationError("Please paste a project request before analysing.");
      return;
    }
    if (trimmed.length > MAX_REQUEST_LENGTH) {
      setValidationError(
        `Project request cannot exceed ${MAX_REQUEST_LENGTH.toLocaleString()} characters.`
      );
      return;
    }

    analyzeInFlightRef.current = true;
    setValidationError(null);
    setApiError(null);
    setIsLoading(true);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          requestText: trimmed,
          outputLanguage,
        }),
      });

      let payload: AnalyzeApiResponse | null = null;
      try {
        payload = (await response.json()) as AnalyzeApiResponse;
      } catch {
        payload = null;
      }

      if (!response.ok || !payload?.success || !payload.data) {
        setApiError(
          payload?.error ||
            "Failed to analyse the project request. Please try again."
        );
        return;
      }

      setPreviousAnalysis(null);
      setDraftNotice(null);
      syncWorkspaceFromAnalysis(payload.data);
      setAnalysisRunId((prev) => prev + 1);
      setWorkspaceVersion(0);

      setTimeout(() => {
        resultsRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 100);
    } catch {
      setApiError(
        "Network error while contacting the server. Please check your connection and try again."
      );
    } finally {
      analyzeInFlightRef.current = false;
      setIsLoading(false);
    }
  }

  function handleApplyFollowUp(updatedAnalysis: AnalysisResult) {
    if (analysis && !previousAnalysis) {
      setPreviousAnalysis(analysis);
    }
    syncWorkspaceFromAnalysis(updatedAnalysis);
    setWorkspaceVersion((prev) => prev + 1);
  }

  function handleUndoFollowUp() {
    if (!previousAnalysis) return;
    syncWorkspaceFromAnalysis(previousAnalysis);
    setPreviousAnalysis(null);
    setWorkspaceVersion((prev) => prev + 1);
  }

  const activeBrief = editedBrief ?? analysis?.brief;
  const activeDeliverableTitles = checklistItems
    ? checklistItems.map((item) => item.text)
    : analysis
    ? extractDeliverableTitles(analysis)
    : [];
  const hasSavedDraft =
    requestText.trim().length > 0 ||
    importedSources.length > 0 ||
    analysis !== null;

  return (
    <div className="flex min-h-screen flex-col bg-[#111214]">
      <Header onStartAnalysing={scrollToAnalyzer} />

      <main className="flex-1">
        <Hero onStartAnalysing={scrollToAnalyzer} />

        <div className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6 sm:py-10">
          {draftNotice && (
            <div
              role="status"
              className={`flex flex-col justify-between gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center ${
                draftNotice.kind === "corrupted"
                  ? "border-amber-500/35 bg-amber-500/10 text-amber-100"
                  : draftNotice.kind === "restored"
                  ? "border-[#6545F5]/40 bg-[#6545F5]/10 text-zinc-100"
                  : "border-emerald-500/30 bg-emerald-500/10 text-emerald-100"
              }`}
            >
              <div className="flex items-start gap-2.5">
                <RotateCcw
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#B8AAFF]"
                  aria-hidden="true"
                />
                <p className="text-[13px] leading-relaxed">
                  {draftNotice.message}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                {draftNotice.kind === "restored" && (
                  <button
                    type="button"
                    onClick={handleClearSavedDraft}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/35 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-200 transition-colors hover:bg-rose-500/20"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Clear saved draft</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setDraftNotice(null)}
                  aria-label="Dismiss draft notice"
                  className="rounded-lg p-1.5 text-zinc-400 transition-colors hover:bg-white/10 hover:text-white"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}

          <RequestInput
            value={requestText}
            onChange={handleTextChange}
            outputLanguage={outputLanguage}
            onLanguageChange={setOutputLanguage}
            onSubmit={runAnalysis}
            isLoading={isLoading}
            validationError={validationError}
            textareaRef={textareaRef}
            sources={importedSources}
            onSourcesChange={setImportedSources}
            onRemoveSource={(source) =>
              setRequestText((current) => current.replace(source.block, ""))
            }
            onImportText={(text) =>
              setRequestText((current) => `${current.trimEnd()}${text}`)
            }
            hasSavedDraft={hasSavedDraft}
            onClearSavedDraft={handleClearSavedDraft}
          />

          {apiError && (
            <div
              role="alert"
              className="flex flex-col justify-between gap-4 rounded-2xl border border-rose-500/30 bg-[#191A1E] p-5 sm:flex-row sm:items-center"
            >
              <div className="flex items-start gap-3">
                <AlertCircle
                  className="mt-0.5 h-5 w-5 shrink-0 text-rose-400"
                  aria-hidden="true"
                />
                <div>
                  <h2 className="text-[15px] font-semibold text-rose-300">
                    Analysis could not be completed
                  </h2>
                  <p className="mt-1 text-[14px] text-zinc-300">{apiError}</p>
                </div>
              </div>
              <button
                type="button"
                disabled={isLoading}
                onClick={runAnalysis}
                className="inline-flex shrink-0 items-center justify-center gap-1.5 self-start rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-2 text-[13px] font-semibold text-rose-200 transition-colors hover:bg-rose-500/20 disabled:opacity-50 sm:self-center"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Retry</span>
              </button>
            </div>
          )}

          {isLoading && <LoadingState />}

          {!isLoading && analysis && activeBrief && (
            <div
              ref={resultsRef}
              key={analysisRunId}
              className="space-y-6 scroll-mt-24"
            >
              <AnalysisResults
                analysis={analysis}
                onBackToInput={scrollToAnalyzer}
              />

              <ProjectBrief
                key={`brief-${analysisRunId}-${workspaceVersion}`}
                projectTitle={analysis.projectTitle}
                initialBrief={activeBrief}
                originalBrief={analysis.brief}
                onBriefChange={setEditedBrief}
              />

              <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
                <DeliverablesChecklist
                  key={`deliv-${analysisRunId}-${workspaceVersion}`}
                  initialDeliverables={analysis.deliverables}
                  initialItems={checklistItems}
                  pendingDeliverables={analysis.pendingDeliverables}
                  onItemsChange={setChecklistItems}
                />

                <ClientQuestions
                  key={`questions-${analysisRunId}-${workspaceVersion}`}
                  projectTitle={analysis.projectTitle}
                  outputLanguage={outputLanguage}
                  initialQuestions={
                    editedQuestions.length > 0
                      ? editedQuestions
                      : analysis.clientQuestions
                  }
                  onQuestionsChange={setEditedQuestions}
                />
              </div>

              <ClientReplyLoop
                originalRequest={requestText}
                analysis={analysis}
                currentBrief={activeBrief}
                outputLanguage={outputLanguage}
                onApplyFollowUp={handleApplyFollowUp}
                canUndo={Boolean(previousAnalysis)}
                onUndoFollowUp={handleUndoFollowUp}
              />

              <ScopeDriftChecker
                projectTitle={analysis.projectTitle}
                confirmedBrief={activeBrief}
                confirmedDeliverables={activeDeliverableTitles}
                outputLanguage={outputLanguage}
              />

              <ShareApprovalBar
                projectTitle={analysis.projectTitle}
                summary={analysis.summary}
                brief={activeBrief}
                deliverables={activeDeliverableTitles}
                pendingDeliverables={analysis.pendingDeliverables}
                questions={editedQuestions}
              />

              <ProposalBuilder
                key={`proposal-${analysisRunId}-${workspaceVersion}`}
                analysis={analysis}
              />

              <ProjectHistory
                analysis={analysis}
                originalRequest={requestText}
                brief={activeBrief}
                deliverables={activeDeliverableTitles}
                questions={editedQuestions}
              />
            </div>
          )}

          {/* How it works */}
          <section
            id="how-it-works"
            aria-labelledby="how-it-works-heading"
            className="scroll-mt-24 rounded-2xl border border-white/[0.08] bg-[#191A1E] p-6 sm:p-7"
          >
            <h2
              id="how-it-works-heading"
              className="text-xl font-semibold tracking-tight text-white sm:text-[22px]"
            >
              How BriefReady works
            </h2>
            <p className="mt-1.5 text-[14px] text-zinc-400">
              Turn ambiguous messages into an approved scope before writing
              code.
            </p>

            <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
              <div className="rounded-xl border border-white/[0.08] bg-[#1C1D21] p-4">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#6545F5]/35 bg-[#6545F5]/15 text-[#B8AAFF]">
                  <Send className="h-4 w-4" aria-hidden="true" />
                </span>
                <h3 className="mt-3 text-[15px] font-semibold text-zinc-100">
                  1. Paste any request
                </h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-zinc-400 sm:text-[14px]">
                  Supports English, Hindi, Marathi, or mixed-language messages
                  with verbatim source quotes preserved.
                </p>
              </div>

              <div className="rounded-xl border border-white/[0.08] bg-[#1C1D21] p-4">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#6545F5]/35 bg-[#6545F5]/15 text-[#B8AAFF]">
                  <Layers className="h-4 w-4" aria-hidden="true" />
                </span>
                <h3 className="mt-3 text-[15px] font-semibold text-zinc-100">
                  2. Close the reply loop
                </h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-zinc-400 sm:text-[14px]">
                  See what blocks an estimate, send questions, paste the
                  client&apos;s answers, and catch scope drift early.
                </p>
              </div>

              <div className="rounded-xl border border-white/[0.08] bg-[#1C1D21] p-4">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#6545F5]/35 bg-[#6545F5]/15 text-[#B8AAFF]">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                </span>
                <h3 className="mt-3 text-[15px] font-semibold text-zinc-100">
                  3. Share for approval
                </h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-zinc-400 sm:text-[14px]">
                  Generate a clean, shareable approval page so your client can
                  confirm the final scope or send corrections.
                </p>
              </div>
            </div>
          </section>

          {/* About */}
          <section
            id="about"
            aria-labelledby="about-heading"
            className="scroll-mt-24 rounded-2xl border border-white/[0.08] bg-[#191A1E] p-6 sm:p-7"
          >
            <h2
              id="about-heading"
              className="text-xl font-semibold tracking-tight text-white sm:text-[22px]"
            >
              About BriefReady
            </h2>
            <p className="mt-2 max-w-3xl text-[14px] leading-relaxed text-zinc-400 sm:text-[15px]">
              Built for freelancers and small development teams, BriefReady
              follows one core principle:{" "}
              <strong className="font-semibold text-zinc-100">
                don&apos;t let AI guess what the client meant — let AI identify
                what needs to be clarified
              </strong>
              . Every confirmed requirement and deliverable is verified verbatim
              against the original message, while unresolved scope remains
              marked &ldquo;To be confirmed&rdquo;.
            </p>
          </section>
        </div>
      </main>

      <footer className="border-t border-white/[0.08] bg-[#111214] py-6 text-center text-[13px] text-zinc-500">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          BriefReady &mdash; Turn vague project requests into clear, actionable
          briefs.
        </div>
      </footer>
    </div>
  );
}
