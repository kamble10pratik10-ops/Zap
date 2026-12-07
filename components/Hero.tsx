"use client";

import {
  ArrowDown,
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
} from "lucide-react";

interface HeroProps {
  onStartAnalysing: () => void;
}

export function Hero({ onStartAnalysing }: HeroProps) {
  return (
    <section id="top" className="border-b border-slate-200/80 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
            Requirement Clarity Tool for Freelancers &amp; Dev Teams
          </span>

          <h1 className="mt-5 text-3xl font-bold tracking-tight text-slate-900 sm:text-5xl sm:leading-tight">
            Stop guessing what your client actually wants.
          </h1>

          <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
            Turn unclear project requests into structured briefs, clear
            deliverables and the right questions to ask.
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onStartAnalysing}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
            >
              <span>Analyse a project request</span>
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Example vague request illustration */}
        <div className="mx-auto mt-10 max-w-4xl rounded-2xl border border-slate-200 bg-slate-50 p-5 sm:p-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
            <div className="md:w-5/12">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Typical vague client message
              </p>
              <blockquote className="mt-2 rounded-xl border border-slate-200 bg-white p-4 text-sm italic text-slate-700 shadow-2xs">
                &ldquo;Build a modern website for my business as soon as
                possible.&rdquo;
              </blockquote>
              <p className="mt-2.5 text-xs leading-relaxed text-slate-600">
                BriefReady never invents missing scope. It separates what the
                client actually stated from subjective wording and unanswered
                decisions.
              </p>
            </div>

            <div className="grid flex-1 grid-cols-1 gap-2.5 sm:grid-cols-3">
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  <span>Confirmed</span>
                </div>
                <p className="mt-1.5 text-xs text-emerald-900">
                  A business website is required.
                </p>
              </div>

              <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-800">
                  <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                  <span>Unclear</span>
                </div>
                <p className="mt-1.5 text-xs text-amber-900">
                  &ldquo;Modern&rdquo; style &amp; &ldquo;as soon as
                  possible&rdquo; timeline.
                </p>
              </div>

              <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-3.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-rose-800">
                  <HelpCircle className="h-4 w-4" aria-hidden="true" />
                  <span>Missing</span>
                </div>
                <p className="mt-1.5 text-xs text-rose-900">
                  Page count, budget, content owner &amp; features.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
