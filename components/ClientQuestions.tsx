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
    badge: "border-rose-200 bg-rose-50 text-rose-800",
    label: "HIGH PRIORITY",
  },
  medium: {
    badge: "border-amber-200 bg-amber-50 text-amber-800",
    label: "MEDIUM PRIORITY",
  },
  low: {
    badge: "border-slate-200 bg-slate-100 text-slate-700",
    label: "LOW PRIORITY",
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
      aria-labelledby="client-questions-heading"
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-col gap-3 border-b border-slate-200 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-2.5">
          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
            <MessageCircleQuestion className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h3
              id="client-questions-heading"
              className="text-lg font-bold text-slate-900"
            >
              Prioritised Client Questions
            </h3>
            <p className="text-xs text-slate-600">
              Questions generated from unclear and missing requirements. Edit
              any question before sending to your client.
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
                className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 transition-colors focus-within:border-indigo-300 focus-within:bg-white"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold tracking-wide ${style.badge}`}
                  >
                    {style.label}
                  </span>
                  <span className="text-xs font-medium text-slate-400">
                    Question {index + 1}
                  </span>
                </div>

                <label htmlFor={inputId} className="sr-only">
                  Edit client question {index + 1}
                </label>
                <input
                  id={inputId}
                  type="text"
                  value={q.question}
                  onChange={(e) => handleQuestionChange(q.id, e.target.value)}
                  className="mt-2.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
                />

                <p className="mt-2 text-xs leading-relaxed text-slate-600">
                  <span className="font-semibold text-slate-800">
                    Why ask this:{" "}
                  </span>
                  {q.reason}
                </p>
              </div>
            );
          })}
        </div>
      ) : (
        <p className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
          No open client questions were needed for this request.
        </p>
      )}
    </section>
  );
}
