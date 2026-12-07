"use client";

import { useRef, useState } from "react";
import { AlertCircle, RefreshCw, ShieldCheck, Layers, Send } from "lucide-react";
import type { AnalysisResult, AnalyzeApiResponse } from "@/types/analysis";
import { MAX_REQUEST_LENGTH } from "@/lib/schemas";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { RequestInput } from "@/components/RequestInput";
import { LoadingState } from "@/components/LoadingState";
import { AnalysisResults } from "@/components/AnalysisResults";
import { ProjectBrief } from "@/components/ProjectBrief";
import { DeliverablesChecklist } from "@/components/DeliverablesChecklist";
import { ClientQuestions } from "@/components/ClientQuestions";

export default function HomePage() {
  const [requestText, setRequestText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [analysisRunId, setAnalysisRunId] = useState(0);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const resultsRef = useRef<HTMLDivElement | null>(null);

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

  async function runAnalysis() {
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
    if (isLoading) return;

    setValidationError(null);
    setApiError(null);
    setIsLoading(true);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ requestText: trimmed }),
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

      setAnalysis(payload.data);
      setAnalysisRunId((prev) => prev + 1);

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
      setIsLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Header onStartAnalysing={scrollToAnalyzer} />

      <main className="flex-1">
        <Hero onStartAnalysing={scrollToAnalyzer} />

        <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6">
          <RequestInput
            value={requestText}
            onChange={handleTextChange}
            onSubmit={runAnalysis}
            isLoading={isLoading}
            validationError={validationError}
            textareaRef={textareaRef}
          />

          {apiError && (
            <div
              role="alert"
              className="flex flex-col justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-5 sm:flex-row sm:items-center"
            >
              <div className="flex items-start gap-3">
                <AlertCircle
                  className="mt-0.5 h-5 w-5 shrink-0 text-rose-600"
                  aria-hidden="true"
                />
                <div>
                  <h2 className="text-sm font-bold text-rose-900">
                    Analysis could not be completed
                  </h2>
                  <p className="mt-0.5 text-sm text-rose-800">{apiError}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={runAnalysis}
                className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-xl border border-rose-300 bg-white px-4 py-2 text-xs font-semibold text-rose-800 transition-colors hover:bg-rose-100 sm:self-center"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Retry</span>
              </button>
            </div>
          )}

          {isLoading && <LoadingState />}

          {!isLoading && analysis && (
            <div
              ref={resultsRef}
              key={analysisRunId}
              className="space-y-8 scroll-mt-24"
            >
              <AnalysisResults analysis={analysis} />

              <ProjectBrief
                projectTitle={analysis.projectTitle}
                initialBrief={analysis.brief}
              />

              <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
                <DeliverablesChecklist
                  initialDeliverables={analysis.deliverables}
                  pendingDeliverables={analysis.pendingDeliverables}
                />

                <ClientQuestions initialQuestions={analysis.clientQuestions} />
              </div>
            </div>
          )}

          {/* How it works */}
          <section
            id="how-it-works"
            aria-labelledby="how-it-works-heading"
            className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
          >
            <h2
              id="how-it-works-heading"
              className="text-xl font-bold tracking-tight text-slate-900"
            >
              How BriefReady works
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">
              Three simple steps to turn ambiguous messages into an agreed plan
              before writing code.
            </p>

            <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-100 text-indigo-700">
                  <Send className="h-4 w-4" aria-hidden="true" />
                </span>
                <h3 className="mt-3 text-sm font-bold text-slate-900">
                  1. Paste the raw request
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  Drop in a WhatsApp chat, email, or quick client note exactly as
                  you received it. No account or login needed.
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-100 text-indigo-700">
                  <Layers className="h-4 w-4" aria-hidden="true" />
                </span>
                <h3 className="mt-3 text-sm font-bold text-slate-900">
                  2. Audit confirmed vs. missing
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  BriefReady extracts confirmed facts with exact verified quotes
                  and separates ambiguous phrases and missing decisions.
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-100 text-indigo-700">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                </span>
                <h3 className="mt-3 text-sm font-bold text-slate-900">
                  3. Edit and copy deliverables
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  Tweak the 8-section brief, deliverables checklist, and
                  prioritised client questions directly in your browser, then
                  copy in one click.
                </p>
              </div>
            </div>
          </section>

          {/* About */}
          <section
            id="about"
            aria-labelledby="about-heading"
            className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
          >
            <h2
              id="about-heading"
              className="text-xl font-bold tracking-tight text-slate-900"
            >
              About BriefReady
            </h2>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600">
              Built for freelancers and small development teams, BriefReady
              follows one core principle:{" "}
              <strong className="font-semibold text-slate-900">
                never guess what the client meant
              </strong>
              . Every confirmed requirement and deliverable is checked verbatim
              against the original request, while unresolved scope items stay
              marked &ldquo;To be confirmed&rdquo; until the client answers
              your clarification questions.
            </p>
          </section>
        </div>
      </main>

      <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          BriefReady &mdash; Turn vague project requests into clear, actionable
          briefs.
        </div>
      </footer>
    </div>
  );
}
