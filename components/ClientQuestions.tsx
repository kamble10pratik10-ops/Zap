"use client";

import { useState } from "react";
import { MessageCircleQuestion, RotateCcw, Send } from "lucide-react";
import type {
  ClientQuestion,
  OutputLanguage,
  QuestionPriority,
} from "@/types/analysis";
import {
  formatFriendlyClientMessage,
  formatQuestionsAsText,
} from "@/lib/utils";
import { CopyButton } from "@/components/CopyButton";

interface ClientQuestionsProps {
  projectTitle: string;
  outputLanguage: OutputLanguage;
  initialQuestions: ClientQuestion[];
  onQuestionsChange?: (questions: ClientQuestion[]) => void;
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

export function ClientQuestions({
  projectTitle,
  outputLanguage,
  initialQuestions,
  onQuestionsChange,
}: ClientQuestionsProps) {
  const [questions, setQuestions] =
    useState<ClientQuestion[]>(initialQuestions);
  const [showComposer, setShowComposer] = useState(true);
  const [customDraft, setCustomDraft] = useState<string | null>(null);

  function handleQuestionChange(id: string, value: string) {
    setQuestions((prev) => {
      const next = prev.map((q) =>
        q.id === id ? { ...q, question: value } : q
      );
      onQuestionsChange?.(next);
      return next;
    });
  }

  const autoDraft = formatFriendlyClientMessage(
    projectTitle,
    questions,
    outputLanguage
  );
  const composerValue = customDraft ?? autoDraft;

  return (
    <section
      id="section-client-questions"
      aria-labelledby="client-questions-heading"
      className="flex scroll-mt-24 flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#191A1E] p-5 sm:p-6"
    >
      <div>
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
                sending.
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
      </div>

      {/* Editable Client Message Composer */}
      <div className="mt-6 rounded-xl border border-[#6545F5]/25 bg-[#141518] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Send className="h-4 w-4 text-[#B8AAFF]" aria-hidden="true" />
            <h4 className="text-[14px] font-semibold text-zinc-100">
              Client Message Composer
            </h4>
            {customDraft !== null && (
              <span className="rounded-full border border-[#6545F5]/35 bg-[#6545F5]/15 px-2 py-0.5 text-xs font-medium text-[#C8BCFF]">
                Edited
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {customDraft !== null && (
              <button
                type="button"
                onClick={() => setCustomDraft(null)}
                className="inline-flex items-center gap-1 rounded-lg border border-white/[0.1] bg-[#1C1D21] px-2.5 py-1.5 text-xs font-medium text-zinc-300 transition-colors hover:border-white/20 hover:text-white"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                <span>Sync with questions</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowComposer((prev) => !prev)}
              className="rounded-lg border border-white/[0.1] bg-[#1C1D21] px-3 py-1.5 text-xs font-medium text-zinc-300 transition-colors hover:border-white/20 hover:text-white"
            >
              {showComposer ? "Hide composer" : "Open composer"}
            </button>
            <CopyButton
              text={composerValue}
              label="Copy Message"
              copiedLabel="Message Copied!"
            />
          </div>
        </div>

        {showComposer && (
          <div className="mt-3">
            <label htmlFor="client-message-composer" className="sr-only">
              Edit friendly message to client
            </label>
            <textarea
              id="client-message-composer"
              rows={7}
              value={composerValue}
              onChange={(e) => setCustomDraft(e.target.value)}
              className="w-full resize-y rounded-lg border border-white/[0.08] bg-[#1C1D21] p-3 text-[13px] leading-relaxed text-zinc-200 focus:border-[#6545F5] focus:outline-none focus:ring-2 focus:ring-[#6545F5]/25"
            />
          </div>
        )}
      </div>
    </section>
  );
}
