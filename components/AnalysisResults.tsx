"use client";

import { useState } from "react";
import {
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  MessageSquareWarning,
  ChevronDown,
  ChevronUp,
  ArrowUp,
  Lock,
  Clock,
} from "lucide-react";
import type { AnalysisResult } from "@/types/analysis";
import { RequirementCard } from "@/components/RequirementCard";

interface AnalysisResultsProps {
  analysis: AnalysisResult;
  onBackToInput: () => void;
}

export function AnalysisResults({
  analysis,
  onBackToInput,
}: AnalysisResultsProps) {
  const [openSections, setOpenSections] = useState({
    confirmed: true,
    unclear: true,
    missing: true,
    quoteBlockers: true,
    vague: true,
  });

  function toggleSection(key: keyof typeof openSections) {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  const unresolvedItems = [
    ...analysis.unclear.map((u) => ({
      title: u.title,
      sourceType: "Unclear" as const,
      quoteImpact: u.quoteImpact,
      quoteImpactNote: u.quoteImpactNote,
    })),
    ...analysis.missing.map((m) => ({
      title: m.field,
      sourceType: "Missing" as const,
      quoteImpact: m.quoteImpact,
      quoteImpactNote: m.quoteImpactNote,
    })),
  ];

  const blocksQuoteItems = unresolvedItems.filter(
    (item) => item.quoteImpact === "blocks_quote"
  );
  const decideLaterItems = unresolvedItems.filter(
    (item) => item.quoteImpact === "decide_later"
  );

  return (
    <div className="animate-fade-in-up space-y-6">
      {/* 1. Analysis Overview */}
      <section
        id="results-overview"
        aria-labelledby="analysis-project-title"
        className="rounded-2xl border border-white/[0.08] bg-[#191A1E] p-5 sm:p-7"
      >
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#B8AAFF]">
              Analysis Overview
            </p>
            <h2
              id="analysis-project-title"
              className="mt-1.5 text-2xl font-bold tracking-tight text-white sm:text-[26px]"
            >
              {analysis.projectTitle}
            </h2>
            <p className="mt-2 text-[14px] leading-relaxed text-zinc-300 sm:text-[15px]">
              {analysis.summary}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2.5 sm:gap-3 lg:shrink-0">
            <a
              href="#section-confirmed"
              className="rounded-xl border border-emerald-500/25 bg-[#1C1D21] px-3.5 py-3 text-center transition-colors hover:border-emerald-500/45"
            >
              <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-emerald-300">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Confirmed</span>
              </div>
              <p className="mt-1 text-2xl font-bold text-white">
                {analysis.confirmed.length}
              </p>
            </a>

            <a
              href="#section-unclear"
              className="rounded-xl border border-amber-500/25 bg-[#1C1D21] px-3.5 py-3 text-center transition-colors hover:border-amber-500/45"
            >
              <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-amber-300">
                <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Unclear</span>
              </div>
              <p className="mt-1 text-2xl font-bold text-white">
                {analysis.unclear.length}
              </p>
            </a>

            <a
              href="#section-missing"
              className="rounded-xl border border-rose-500/25 bg-[#1C1D21] px-3.5 py-3 text-center transition-colors hover:border-rose-500/45"
            >
              <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-rose-300">
                <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Missing</span>
              </div>
              <p className="mt-1 text-2xl font-bold text-white">
                {analysis.missing.length}
              </p>
            </a>
          </div>
        </div>

        {/* Quick navigation bar & Back to input */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.07] pt-4">
          <nav
            aria-label="Results sections"
            className="flex flex-wrap items-center gap-2 text-[13px]"
          >
            <a
              href="#section-confirmed"
              className="rounded-lg border border-white/[0.08] bg-[#141518] px-2.5 py-1 text-zinc-300 transition-colors hover:border-white/20 hover:text-white"
            >
              Confirmed
            </a>
            <a
              href="#section-unclear"
              className="rounded-lg border border-white/[0.08] bg-[#141518] px-2.5 py-1 text-zinc-300 transition-colors hover:border-white/20 hover:text-white"
            >
              Unclear
            </a>
            <a
              href="#section-missing"
              className="rounded-lg border border-white/[0.08] bg-[#141518] px-2.5 py-1 text-zinc-300 transition-colors hover:border-white/20 hover:text-white"
            >
              Missing
            </a>
            {unresolvedItems.length > 0 && (
              <a
                href="#section-quote-blockers"
                className="rounded-lg border border-white/[0.08] bg-[#141518] px-2.5 py-1 text-zinc-300 transition-colors hover:border-white/20 hover:text-white"
              >
                Quote blockers ({blocksQuoteItems.length})
              </a>
            )}
            {analysis.vagueTerms.length > 0 && (
              <a
                href="#section-vague-terms"
                className="rounded-lg border border-white/[0.08] bg-[#141518] px-2.5 py-1 text-zinc-300 transition-colors hover:border-white/20 hover:text-white"
              >
                Vague terms ({analysis.vagueTerms.length})
              </a>
            )}
            <a
              href="#section-project-brief"
              className="rounded-lg border border-white/[0.08] bg-[#141518] px-2.5 py-1 text-zinc-300 transition-colors hover:border-white/20 hover:text-white"
            >
              Brief
            </a>
            <a
              href="#section-deliverables"
              className="rounded-lg border border-white/[0.08] bg-[#141518] px-2.5 py-1 text-zinc-300 transition-colors hover:border-white/20 hover:text-white"
            >
              Checklist
            </a>
            <a
              href="#section-client-questions"
              className="rounded-lg border border-white/[0.08] bg-[#141518] px-2.5 py-1 text-zinc-300 transition-colors hover:border-white/20 hover:text-white"
            >
              Questions
            </a>
            <a
              href="#section-reply-loop"
              className="rounded-lg border border-white/[0.08] bg-[#141518] px-2.5 py-1 text-zinc-300 transition-colors hover:border-white/20 hover:text-white"
            >
              Client reply
            </a>
            <a
              href="#section-scope-check"
              className="rounded-lg border border-white/[0.08] bg-[#141518] px-2.5 py-1 text-zinc-300 transition-colors hover:border-white/20 hover:text-white"
            >
              Scope check
            </a>
            <a
              href="#section-share-approval"
              className="rounded-lg border border-white/[0.08] bg-[#141518] px-2.5 py-1 text-zinc-300 transition-colors hover:border-white/20 hover:text-white"
            >
              Client approval
            </a>
          </nav>

          <button
            type="button"
            onClick={onBackToInput}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#6545F5]/40 bg-[#6545F5]/10 px-3 py-1.5 text-[13px] font-medium text-[#C8BCFF] transition-colors hover:bg-[#6545F5]/20 hover:text-white focus:outline-none focus:ring-2 focus:ring-[#6545F5]"
          >
            <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to input</span>
          </button>
        </div>
      </section>

      {/* 2. Confirmed Requirements */}
      <section
        id="section-confirmed"
        aria-labelledby="section-confirmed-heading"
        className="scroll-mt-24 rounded-2xl border border-emerald-500/20 bg-[#191A1E] p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-300">
              <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h3
                id="section-confirmed-heading"
                className="text-lg font-semibold text-white sm:text-xl"
              >
                Confirmed Requirements
              </h3>
              <p className="text-[13px] text-zinc-400 sm:text-[14px]">
                Explicit facts directly supported by the client&apos;s message.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
              {analysis.confirmed.length} Confirmed
            </span>
            <button
              type="button"
              onClick={() => toggleSection("confirmed")}
              aria-expanded={openSections.confirmed}
              aria-label={
                openSections.confirmed
                  ? "Collapse Confirmed Requirements"
                  : "Expand Confirmed Requirements"
              }
              className="rounded-lg border border-white/[0.08] bg-[#141518] p-1.5 text-zinc-400 transition-colors hover:text-white focus:outline-none focus:ring-2 focus:ring-[#6545F5]"
            >
              {openSections.confirmed ? (
                <ChevronUp className="h-4 w-4" aria-hidden="true" />
              ) : (
                <ChevronDown className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {openSections.confirmed &&
          (analysis.confirmed.length > 0 ? (
            <div
              className={`mt-5 grid grid-cols-1 gap-4 ${
                analysis.confirmed.length >= 2 ? "md:grid-cols-2" : ""
              }`}
            >
              {analysis.confirmed.map((item, idx) => (
                <RequirementCard
                  key={`${item.title}-${idx}`}
                  variant="confirmed"
                  item={item}
                />
              ))}
            </div>
          ) : (
            <p className="mt-4 rounded-xl border border-white/[0.08] bg-[#141518] p-4 text-[14px] text-zinc-400">
              No explicit requirements could be confirmed from this request.
            </p>
          ))}
      </section>

      {/* 3. Unclear Requirements */}
      <section
        id="section-unclear"
        aria-labelledby="section-unclear-heading"
        className="scroll-mt-24 rounded-2xl border border-amber-500/20 bg-[#191A1E] p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-300">
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h3
                id="section-unclear-heading"
                className="text-lg font-semibold text-white sm:text-xl"
              >
                Unclear Requirements
              </h3>
              <p className="text-[13px] text-zinc-400 sm:text-[14px]">
                Mentioned in the request, but too ambiguous or subjective to act
                on safely.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-300">
              {analysis.unclear.length} Unclear
            </span>
            <button
              type="button"
              onClick={() => toggleSection("unclear")}
              aria-expanded={openSections.unclear}
              aria-label={
                openSections.unclear
                  ? "Collapse Unclear Requirements"
                  : "Expand Unclear Requirements"
              }
              className="rounded-lg border border-white/[0.08] bg-[#141518] p-1.5 text-zinc-400 transition-colors hover:text-white focus:outline-none focus:ring-2 focus:ring-[#6545F5]"
            >
              {openSections.unclear ? (
                <ChevronUp className="h-4 w-4" aria-hidden="true" />
              ) : (
                <ChevronDown className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {openSections.unclear &&
          (analysis.unclear.length > 0 ? (
            <div
              className={`mt-5 grid grid-cols-1 gap-4 ${
                analysis.unclear.length >= 2 ? "md:grid-cols-2" : ""
              }`}
            >
              {analysis.unclear.map((item, idx) => (
                <RequirementCard
                  key={`${item.title}-${idx}`}
                  variant="unclear"
                  item={item}
                />
              ))}
            </div>
          ) : (
            <p className="mt-4 rounded-xl border border-white/[0.08] bg-[#141518] p-4 text-[14px] text-zinc-400">
              No ambiguous phrases or unclear requirements were detected.
            </p>
          ))}
      </section>

      {/* 4. Missing Information */}
      <section
        id="section-missing"
        aria-labelledby="section-missing-heading"
        className="scroll-mt-24 rounded-2xl border border-rose-500/20 bg-[#191A1E] p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-300">
              <HelpCircle className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h3
                id="section-missing-heading"
                className="text-lg font-semibold text-white sm:text-xl"
              >
                Missing Information
              </h3>
              <p className="text-[13px] text-zinc-400 sm:text-[14px]">
                Not specified in the request at all. Clarify these decisions
                before quoting or building.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="rounded-full border border-rose-500/30 bg-rose-500/10 px-3 py-1 text-xs font-semibold text-rose-300">
              {analysis.missing.length} Missing
            </span>
            <button
              type="button"
              onClick={() => toggleSection("missing")}
              aria-expanded={openSections.missing}
              aria-label={
                openSections.missing
                  ? "Collapse Missing Information"
                  : "Expand Missing Information"
              }
              className="rounded-lg border border-white/[0.08] bg-[#141518] p-1.5 text-zinc-400 transition-colors hover:text-white focus:outline-none focus:ring-2 focus:ring-[#6545F5]"
            >
              {openSections.missing ? (
                <ChevronUp className="h-4 w-4" aria-hidden="true" />
              ) : (
                <ChevronDown className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {openSections.missing &&
          (analysis.missing.length > 0 ? (
            <div
              className={`mt-5 grid grid-cols-1 gap-4 ${
                analysis.missing.length >= 2 ? "md:grid-cols-2" : ""
              }`}
            >
              {analysis.missing.map((item, idx) => (
                <RequirementCard
                  key={`${item.field}-${idx}`}
                  variant="missing"
                  item={item}
                />
              ))}
            </div>
          ) : (
            <p className="mt-4 rounded-xl border border-white/[0.08] bg-[#141518] p-4 text-[14px] text-zinc-400">
              No critical missing information was flagged.
            </p>
          ))}
      </section>

      {/* 4b. Quote Readiness — What Blocks a Quote */}
      {unresolvedItems.length > 0 && (
        <section
          id="section-quote-blockers"
          aria-labelledby="quote-blockers-heading"
          className="scroll-mt-24 rounded-2xl border border-white/[0.08] bg-[#191A1E] p-5 sm:p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-300">
                <Lock className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h3
                  id="quote-blockers-heading"
                  className="text-lg font-semibold text-white sm:text-xl"
                >
                  What Blocks a Quote
                </h3>
                <p className="text-[13px] text-zinc-400 sm:text-[14px]">
                  Separates decisions that block pricing/time estimation from
                  details you can confirm later.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="rounded-full border border-rose-500/30 bg-rose-500/10 px-3 py-1 text-xs font-semibold text-rose-300">
                {blocksQuoteItems.length} Estimate blockers
              </span>
              <button
                type="button"
                onClick={() => toggleSection("quoteBlockers")}
                aria-expanded={openSections.quoteBlockers}
                aria-label={
                  openSections.quoteBlockers
                    ? "Collapse What Blocks a Quote"
                    : "Expand What Blocks a Quote"
                }
                className="rounded-lg border border-white/[0.08] bg-[#141518] p-1.5 text-zinc-400 transition-colors hover:text-white focus:outline-none focus:ring-2 focus:ring-[#6545F5]"
              >
                {openSections.quoteBlockers ? (
                  <ChevronUp className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <ChevronDown className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {openSections.quoteBlockers && (
            <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-2">
              {/* Group 1: Need an answer before estimating */}
              <div className="rounded-xl border border-rose-500/25 bg-[#1C1D21] p-4">
                <div className="flex items-center justify-between gap-2 border-b border-white/[0.07] pb-3">
                  <div className="flex items-center gap-2">
                    <Lock
                      className="h-4 w-4 text-rose-300"
                      aria-hidden="true"
                    />
                    <h4 className="text-[15px] font-semibold text-rose-200">
                      Need an answer before estimating
                    </h4>
                  </div>
                  <span className="text-xs font-semibold text-rose-300">
                    {blocksQuoteItems.length}
                  </span>
                </div>

                {blocksQuoteItems.length > 0 ? (
                  <ul className="mt-3 space-y-2.5">
                    {blocksQuoteItems.map((item, idx) => (
                      <li
                        key={`${item.title}-${idx}`}
                        className="rounded-lg border border-white/[0.07] bg-[#141518] p-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[14px] font-semibold text-zinc-100">
                            {item.title}
                          </span>
                          <span className="rounded border border-white/[0.1] bg-[#1C1D21] px-2 py-0.5 text-xs text-zinc-300">
                            {item.sourceType}
                          </span>
                        </div>
                        <p className="mt-1 text-[13px] leading-relaxed text-zinc-400">
                          {item.quoteImpactNote}
                        </p>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-3 text-[13px] text-zinc-400">
                    No quote-blocking gaps remain — you can draft an initial
                    estimate.
                  </p>
                )}
              </div>

              {/* Group 2: Can decide later */}
              <div className="rounded-xl border border-white/[0.08] bg-[#1C1D21] p-4">
                <div className="flex items-center justify-between gap-2 border-b border-white/[0.07] pb-3">
                  <div className="flex items-center gap-2">
                    <Clock
                      className="h-4 w-4 text-zinc-300"
                      aria-hidden="true"
                    />
                    <h4 className="text-[15px] font-semibold text-zinc-100">
                      Can decide later
                    </h4>
                  </div>
                  <span className="text-xs font-semibold text-zinc-400">
                    {decideLaterItems.length}
                  </span>
                </div>

                {decideLaterItems.length > 0 ? (
                  <ul className="mt-3 space-y-2.5">
                    {decideLaterItems.map((item, idx) => (
                      <li
                        key={`${item.title}-${idx}`}
                        className="rounded-lg border border-white/[0.07] bg-[#141518] p-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[14px] font-semibold text-zinc-100">
                            {item.title}
                          </span>
                          <span className="rounded border border-white/[0.1] bg-[#1C1D21] px-2 py-0.5 text-xs text-zinc-300">
                            {item.sourceType}
                          </span>
                        </div>
                        <p className="mt-1 text-[13px] leading-relaxed text-zinc-400">
                          {item.quoteImpactNote}
                        </p>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-3 text-[13px] text-zinc-400">
                    All remaining items affect initial scope or estimation.
                  </p>
                )}
              </div>
            </div>
          )}
        </section>
      )}

      {/* 5. Vague Terms Detected */}
      {analysis.vagueTerms.length > 0 && (
        <section
          id="section-vague-terms"
          aria-labelledby="vague-terms-heading"
          className="scroll-mt-24 rounded-2xl border border-white/[0.08] bg-[#191A1E] p-5 sm:p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#6545F5]/35 bg-[#6545F5]/15 text-[#B8AAFF]">
                <MessageSquareWarning className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h3
                  id="vague-terms-heading"
                  className="text-lg font-semibold text-white sm:text-xl"
                >
                  Vague Terms Detected
                </h3>
                <p className="text-[13px] text-zinc-400 sm:text-[14px]">
                  Subjective words found in the request that can cause scope
                  misunderstandings.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="rounded-full border border-white/[0.1] bg-[#141518] px-3 py-1 text-xs font-semibold text-zinc-300">
                {analysis.vagueTerms.length} Flagged
              </span>
              <button
                type="button"
                onClick={() => toggleSection("vague")}
                aria-expanded={openSections.vague}
                aria-label={
                  openSections.vague
                    ? "Collapse Vague Terms Detected"
                    : "Expand Vague Terms Detected"
                }
                className="rounded-lg border border-white/[0.08] bg-[#141518] p-1.5 text-zinc-400 transition-colors hover:text-white focus:outline-none focus:ring-2 focus:ring-[#6545F5]"
              >
                {openSections.vague ? (
                  <ChevronUp className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <ChevronDown className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {openSections.vague && (
            <div
              className={`mt-5 grid grid-cols-1 gap-4 ${
                analysis.vagueTerms.length >= 2 ? "md:grid-cols-2" : ""
              }`}
            >
              {analysis.vagueTerms.map((vague, idx) => (
                <article
                  key={`${vague.term}-${idx}`}
                  className="rounded-xl border border-white/[0.08] bg-[#1C1D21] p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center rounded-md border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-[13px] font-semibold text-amber-300">
                      &ldquo;{vague.term}&rdquo;
                    </span>
                    <span className="text-xs font-medium text-zinc-400">
                      {vague.contextVerified
                        ? "Verified in request"
                        : "Matched term"}
                    </span>
                  </div>

                  <div className="mt-3 rounded-lg border border-white/[0.07] bg-[#141518] px-3 py-2">
                    <p className="text-xs font-medium text-zinc-400">
                      Original context
                    </p>
                    <p className="mt-1 break-words text-[13px] italic leading-relaxed text-zinc-200">
                      &ldquo;{vague.context}&rdquo;
                    </p>
                  </div>

                  <p className="mt-3 text-[13px] leading-relaxed text-zinc-300 sm:text-[14px]">
                    <span className="font-semibold text-zinc-100">
                      Why it is ambiguous:{" "}
                    </span>
                    {vague.explanation}
                  </p>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-zinc-300 sm:text-[14px]">
                    <span className="font-semibold text-zinc-100">
                      Clarify with client:{" "}
                    </span>
                    {vague.clarification}
                  </p>
                </article>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
