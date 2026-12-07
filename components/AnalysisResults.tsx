import {
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  MessageSquareWarning,
} from "lucide-react";
import type { AnalysisResult } from "@/types/analysis";
import { RequirementCard } from "@/components/RequirementCard";

interface AnalysisResultsProps {
  analysis: AnalysisResult;
}

export function AnalysisResults({ analysis }: AnalysisResultsProps) {
  return (
    <div className="space-y-8">
      {/* Summary Header */}
      <section
        aria-labelledby="analysis-project-title"
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
              Requirement Analysis
            </p>
            <h2
              id="analysis-project-title"
              className="mt-1 text-2xl font-bold tracking-tight text-slate-900"
            >
              {analysis.projectTitle}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              {analysis.summary}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 sm:w-auto">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-center">
              <div className="flex items-center justify-center gap-1 text-xs font-semibold text-emerald-800">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Confirmed</span>
              </div>
              <p className="mt-1 text-2xl font-bold text-emerald-900">
                {analysis.confirmed.length}
              </p>
            </div>

            <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-center">
              <div className="flex items-center justify-center gap-1 text-xs font-semibold text-amber-800">
                <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Unclear</span>
              </div>
              <p className="mt-1 text-2xl font-bold text-amber-900">
                {analysis.unclear.length}
              </p>
            </div>

            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-center">
              <div className="flex items-center justify-center gap-1 text-xs font-semibold text-rose-800">
                <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Missing</span>
              </div>
              <p className="mt-1 text-2xl font-bold text-rose-900">
                {analysis.missing.length}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Section A — Confirmed */}
      <section
        aria-labelledby="section-confirmed-heading"
        className="rounded-2xl border border-emerald-200/80 bg-emerald-50/30 p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
              <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h3
                id="section-confirmed-heading"
                className="text-base font-bold text-slate-900"
              >
                Section A — Confirmed Requirements
              </h3>
              <p className="text-xs text-slate-600">
                Details explicitly stated in the original client request.
              </p>
            </div>
          </div>
          <span className="rounded-full border border-emerald-200 bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
            {analysis.confirmed.length} Confirmed
          </span>
        </div>

        {analysis.confirmed.length > 0 ? (
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            {analysis.confirmed.map((item, idx) => (
              <RequirementCard
                key={`${item.title}-${idx}`}
                variant="confirmed"
                item={item}
              />
            ))}
          </div>
        ) : (
          <p className="mt-4 rounded-xl border border-emerald-200 bg-white p-4 text-sm text-slate-600">
            No explicit requirements could be confirmed from this request.
          </p>
        )}
      </section>

      {/* Section B — Unclear */}
      <section
        aria-labelledby="section-unclear-heading"
        className="rounded-2xl border border-amber-200/80 bg-amber-50/30 p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-100 text-amber-700">
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h3
                id="section-unclear-heading"
                className="text-base font-bold text-slate-900"
              >
                Section B — Unclear Requirements
              </h3>
              <p className="text-xs text-slate-600">
                Mentioned in the request, but too vague or subjective to act on
                without clarification.
              </p>
            </div>
          </div>
          <span className="rounded-full border border-amber-200 bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
            {analysis.unclear.length} Unclear
          </span>
        </div>

        {analysis.unclear.length > 0 ? (
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            {analysis.unclear.map((item, idx) => (
              <RequirementCard
                key={`${item.title}-${idx}`}
                variant="unclear"
                item={item}
              />
            ))}
          </div>
        ) : (
          <p className="mt-4 rounded-xl border border-amber-200 bg-white p-4 text-sm text-slate-600">
            No ambiguous phrases or unclear requirements were detected.
          </p>
        )}
      </section>

      {/* Section C — Missing */}
      <section
        aria-labelledby="section-missing-heading"
        className="rounded-2xl border border-rose-200/80 bg-rose-50/30 p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-100 text-rose-700">
              <HelpCircle className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h3
                id="section-missing-heading"
                className="text-base font-bold text-slate-900"
              >
                Section C — Missing Information
              </h3>
              <p className="text-xs text-slate-600">
                Not specified in the request at all. These decisions must be
                confirmed with the client.
              </p>
            </div>
          </div>
          <span className="rounded-full border border-rose-200 bg-rose-100 px-3 py-1 text-xs font-semibold text-rose-800">
            {analysis.missing.length} Missing
          </span>
        </div>

        {analysis.missing.length > 0 ? (
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            {analysis.missing.map((item, idx) => (
              <RequirementCard
                key={`${item.field}-${idx}`}
                variant="missing"
                item={item}
              />
            ))}
          </div>
        ) : (
          <p className="mt-4 rounded-xl border border-rose-200 bg-white p-4 text-sm text-slate-600">
            No critical missing information was flagged.
          </p>
        )}
      </section>

      {/* Vague Terms Detected */}
      {analysis.vagueTerms.length > 0 && (
        <section
          aria-labelledby="vague-terms-heading"
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
        >
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
              <MessageSquareWarning className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h3
                id="vague-terms-heading"
                className="text-base font-bold text-slate-900"
              >
                Vague Terms Detected
              </h3>
              <p className="text-xs text-slate-600">
                Subjective words or phrases that could materially affect scope
                or expectations.
              </p>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
            {analysis.vagueTerms.map((vague, idx) => (
              <div
                key={`${vague.term}-${idx}`}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center rounded-md border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-900">
                    &ldquo;{vague.term}&rdquo;
                  </span>
                  {vague.contextVerified && (
                    <span className="text-[11px] font-medium text-slate-500">
                      Context verified
                    </span>
                  )}
                </div>

                <p className="mt-2 break-words text-xs italic text-slate-600">
                  Context: &ldquo;{vague.context}&rdquo;
                </p>
                <p className="mt-2 text-xs leading-relaxed text-slate-700">
                  <span className="font-semibold text-slate-900">
                    Why it is subjective:{" "}
                  </span>
                  {vague.explanation}
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
                  <span className="font-semibold text-slate-900">
                    Clarify with client:{" "}
                  </span>
                  {vague.clarification}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
