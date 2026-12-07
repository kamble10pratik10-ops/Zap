"use client";

import { useState } from "react";
import { MessageCircleQuestion } from "lucide-react";
import type { ClientQuestion, QuestionPriority } from "@/types/analysis";
import { formatQuestionsAsText } from "@/lib/utils";
import { CopyButton } from "@/components/CopyButton";

interface ClientQuestionsProps {
  initialQuestions: ClientQuestion[];
}

const PRIORITY_STYLES: Record<
  QuestionPriority,
  { badge: string; label: string }
> = {
  high: {
    badge: "border-rose-500/30 bg-rose-500/10 text-rose-300",
    label: "High priority",
  },
  medium: {
    badge: "border-amber-500/30 bg-amber-500/10 text-amber-300",
    label: "Medium priority",
  },
  low: {
    badge: "border-slate-500/30 bg-slate-500/10 text-zinc-300",
    label: "Low priority",
  },
};

export function ClientQuestions({ initialQuestions }: ClientQuestionsProps) {
  const [questions, setQuestions] =
    useState<ClientQuestion[]>(initialQuestions);

  function handleQuestionChange(id: string, value: string) {
    setQuestions((prev) =>
      prev.map((q) => (q.id === id ? { ...q, question: value } : q))
    );
  }

  return (
    <section
      id="section-client-questions"
      aria-labelledby="client-questions-heading"
      className="scroll-mt-24 rounded-2xl border border-white/[0.08] bg-[#191A1E] p-5 sm:p-6"
    >
      <div className="flex flex-col gap-3 border-b border-white/[0.08] pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#6545F5]/35 bg-[#6545F5]/15 text-[#B8AAFF]">
            <MessageCircleQuestion className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h3
              id="client-questions-heading"
              className="text-lg font-semibold text-white sm:text-xl"
            >
              Prioritised Client Questions
            </h3>
            <p className="mt-0.5 text-[13px] text-zinc-400">
              Grounded in unclear and missing items. Edit any question before
              copying.
            </p>
          </div>
        </div>

        <CopyButton
          text={formatQuestionsAsText(questions)}
          label="Copy Questions"
          copiedLabel="Questions Copied!"
        />
      </div>

      {questions.length > 0 ? (
        <div className="mt-4 space-y-3">
          {questions.map((q, index) => {
            const style = PRIORITY_STYLES[q.priority];
            const inputId = `client-question-${q.id}`;

            return (
              <div
                key={q.id}
                className="rounded-xl border border-white/[0.08] bg-[#1C1D21] p-4 transition-colors focus-within:border-[#6545F5]/60"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${style.badge}`}
                  >
                    {style.label}
                  </span>
                  <span className="text-xs font-medium text-zinc-400">
                    Question {index + 1}
                  </span>
                </div>

                <label htmlFor={inputId} className="sr-only">
                  Edit client question {index + 1}
                </label>
                <textarea
                  id={inputId}
                  rows={2}
                  value={q.question}
                  onChange={(e) => handleQuestionChange(q.id, e.target.value)}
                  className="mt-2.5 w-full resize-y rounded-lg border border-white/[0.08] bg-[#141518] px-3 py-2 text-[14px] font-medium leading-snug text-zinc-100 focus:border-[#6545F5] focus:outline-none focus:ring-2 focus:ring-[#6545F5]/25"
                />

                <p className="mt-2 text-[13px] leading-relaxed text-zinc-400">
                  <span className="font-semibold text-zinc-200">
                    Why it matters:{" "}
                  </span>
                  {q.reason}
                </p>
              </div>
            );
          })}
        </div>
      ) : (
        <p className="mt-4 rounded-xl border border-white/[0.08] bg-[#141518] p-4 text-[14px] text-zinc-400">
          No open client questions were needed for this request.
        </p>
      )}
    </section>
  );
}
