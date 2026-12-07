"use client";

import type { RefObject } from "react";
import { Sparkles, ShieldCheck, Eraser, AlertCircle } from "lucide-react";
import { MAX_REQUEST_LENGTH } from "@/lib/schemas";
import { cn } from "@/lib/utils";

interface RequestInputProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  isLoading: boolean;
  validationError: string | null;
  textareaRef: RefObject<HTMLTextAreaElement | null>;
}

const SAMPLE_REQUESTS: Array<{ label: string; text: string }> = [
  {
    label: "Vague Business Website",
    text: "Build a modern website for my business as soon as possible. I need it to look professional and attract more customers.",
  },
  {
    label: "5-Page Portfolio",
    text: "Create a 5-page portfolio website using React. Include Home, About, Projects, Services and Contact pages. I will provide the content. Finish by 20 December.",
  },
  {
    label: "Food Delivery App",
    text: "Make a simple mobile app for food delivery with payment.",
  },
  {
    label: "Responsive Ecommerce",
    text: "Develop a responsive ecommerce website with product listings, cart and checkout. Use Next.js. The budget is ₹50,000 and delivery is required by 30 December.",
  },
];

export function RequestInput({
  value,
  onChange,
  onSubmit,
  isLoading,
  validationError,
  textareaRef,
}: RequestInputProps) {
  const charCount = value.length;
  const trimmedLength = value.trim().length;
  const isEmpty = trimmedLength === 0;
  const isOversized = charCount > MAX_REQUEST_LENGTH;
  const isDisabled = isLoading || isEmpty || isOversized;

  function handleFormSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!isDisabled) {
      onSubmit();
    }
  }

  return (
    <section
      id="analyze-section"
      aria-labelledby="request-input-heading"
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2
            id="request-input-heading"
            className="text-xl font-bold tracking-tight text-slate-900"
          >
            Paste your project request
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Paste a WhatsApp message, email, or client note to extract confirmed
            facts, unclear terms, and missing decisions.
          </p>
        </div>

        {value.length > 0 && (
          <button
            type="button"
            onClick={() => onChange("")}
            disabled={isLoading}
            className="inline-flex items-center gap-1.5 self-start rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 disabled:opacity-50"
          >
            <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Clear</span>
          </button>
        )}
      </div>

      {/* Sample presets for quick testing */}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-slate-500">
          Try an example:
        </span>
        {SAMPLE_REQUESTS.map((sample) => (
          <button
            key={sample.label}
            type="button"
            disabled={isLoading}
            onClick={() => onChange(sample.text)}
            className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700 transition-colors hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 disabled:opacity-50"
          >
            {sample.label}
          </button>
        ))}
      </div>

      <form onSubmit={handleFormSubmit} className="mt-4">
        <label htmlFor="project-request-textarea" className="sr-only">
          Client project request text
        </label>
        <textarea
          ref={textareaRef}
          id="project-request-textarea"
          name="requestText"
          rows={7}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={isLoading}
          placeholder="Example: Build a modern website for my business as soon as possible. I need it to look professional and attract more customers."
          aria-describedby="request-char-counter request-privacy-note"
          aria-invalid={isOversized || Boolean(validationError)}
          className={cn(
            "w-full rounded-xl border bg-slate-50/50 p-4 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 transition-colors focus:bg-white focus:outline-none focus:ring-2",
            isOversized || validationError
              ? "border-rose-300 focus:border-rose-500 focus:ring-rose-200"
              : "border-slate-300 focus:border-indigo-500 focus:ring-indigo-200"
          )}
        />

        {validationError && (
          <div
            role="alert"
            className="mt-2.5 flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700"
          >
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{validationError}</span>
          </div>
        )}

        {isOversized && !validationError && (
          <div
            role="alert"
            className="mt-2.5 flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700"
          >
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              Request exceeds the {MAX_REQUEST_LENGTH.toLocaleString()}-character
              limit. Please shorten it before analysing.
            </span>
          </div>
        )}

        <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <p
              id="request-char-counter"
              className={cn(
                "text-xs font-medium",
                isOversized
                  ? "text-rose-600"
                  : charCount > MAX_REQUEST_LENGTH * 0.9
                  ? "text-amber-600"
                  : "text-slate-500"
              )}
            >
              {charCount.toLocaleString()} /{" "}
              {MAX_REQUEST_LENGTH.toLocaleString()} characters
            </p>
            <p
              id="request-privacy-note"
              className="flex items-center gap-1.5 text-xs text-slate-500"
            >
              <ShieldCheck
                className="h-3.5 w-3.5 shrink-0 text-slate-400"
                aria-hidden="true"
              />
              <span>
                Privacy note: This MVP does not save requests in an application
                database.
              </span>
            </p>
          </div>

          <button
            type="submit"
            disabled={isDisabled}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500"
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            <span>{isLoading ? "Analysing..." : "Analyse Request"}</span>
          </button>
        </div>
      </form>
    </section>
  );
}
