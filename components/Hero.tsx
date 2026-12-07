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
    <section id="top" className="border-b border-white/[0.08] bg-[#111214]">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center rounded-full border border-[#6545F5]/35 bg-[#6545F5]/10 px-3.5 py-1 text-[13px] font-medium text-[#B8AAFF]">
            Don&apos;t let AI guess what the client meant &middot; Identify what
            needs clarification
          </span>

          <h1 className="mt-5 text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-[52px] lg:leading-[1.1]">
            Stop guessing what your client actually wants.
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-[15px] leading-relaxed text-zinc-400 sm:text-[17px]">
            Turn unclear project requests into structured briefs, clear
            deliverables and the right questions to ask.
          </p>

          <div className="mt-6 flex items-center justify-center">
            <button
              type="button"
              onClick={onStartAnalysing}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#6545F5] px-6 py-3 text-[15px] font-semibold text-white transition-colors hover:bg-[#785BF7] active:bg-[#5738DF] focus:outline-none focus:ring-2 focus:ring-[#6545F5] focus:ring-offset-2 focus:ring-offset-[#111214] sm:w-auto"
            >
              <span>Analyse a project request</span>
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Example preview panel */}
        <div className="mx-auto mt-10 max-w-5xl rounded-2xl border border-white/[0.08] bg-[#191A1E] p-5 sm:p-6">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-stretch">
            <div className="flex flex-col justify-between rounded-xl border border-white/[0.08] bg-[#141518] p-4 lg:col-span-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  Typical vague client message
                </p>
                <blockquote className="mt-2.5 border-l-2 border-[#6545F5] pl-3.5 text-[14px] leading-relaxed text-zinc-200">
                  &ldquo;Build a modern website for my business as soon as
                  possible.&rdquo;
                </blockquote>
              </div>
              <p className="mt-3 text-[13px] leading-relaxed text-zinc-400">
                BriefReady separates explicit facts from subjective wording and
                missing scope before development begins.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:col-span-7">
              <div className="flex flex-col justify-between rounded-xl border border-emerald-500/25 bg-[#1C1D21] p-4">
                <div>
                  <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-300">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Confirmed</span>
                  </div>
                  <p className="mt-3 text-[14px] leading-relaxed text-zinc-200">
                    A business website is required.
                  </p>
                </div>
                <p className="mt-3 text-xs text-zinc-400">
                  Backed by exact wording
                </p>
              </div>

              <div className="flex flex-col justify-between rounded-xl border border-amber-500/25 bg-[#1C1D21] p-4">
                <div>
                  <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-xs font-semibold text-amber-300">
                    <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Unclear</span>
                  </div>
                  <p className="mt-3 text-[14px] leading-relaxed text-zinc-200">
                    &ldquo;Modern&rdquo; style and &ldquo;as soon as
                    possible&rdquo; timeline.
                  </p>
                </div>
                <p className="mt-3 text-xs text-zinc-400">
                  Needs specific clarification
                </p>
              </div>

              <div className="flex flex-col justify-between rounded-xl border border-rose-500/25 bg-[#1C1D21] p-4">
                <div>
                  <div className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/30 bg-rose-500/10 px-2.5 py-0.5 text-xs font-semibold text-rose-300">
                    <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Missing</span>
                  </div>
                  <p className="mt-3 text-[14px] leading-relaxed text-zinc-200">
                    Page count, budget, content owner &amp; features.
                  </p>
                </div>
                <p className="mt-3 text-xs text-zinc-400">
                  Not specified in request
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
