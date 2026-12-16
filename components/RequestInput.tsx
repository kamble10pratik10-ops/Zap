"use client";

import type { RefObject } from "react";
import {
  Sparkles,
  ShieldCheck,
  Eraser,
  AlertCircle,
  Languages,
} from "lucide-react";
import { MAX_REQUEST_LENGTH } from "@/lib/schemas";
import { cn } from "@/lib/utils";
import type { OutputLanguage } from "@/types/analysis";
import { SourceImporter, type ImportedSource } from "@/components/SourceImporter";

interface RequestInputProps {
  value: string;
  onChange: (value: string) => void;
  outputLanguage: OutputLanguage;
  onLanguageChange: (language: OutputLanguage) => void;
  onSubmit: () => void;
  isLoading: boolean;
  validationError: string | null;
  textareaRef: RefObject<HTMLTextAreaElement | null>;
  sources: ImportedSource[];
  onSourcesChange: (sources: ImportedSource[]) => void;
  onRemoveSource: (source: ImportedSource) => void;
  onImportText: (text: string) => void;
  hasSavedDraft?: boolean;
  onClearSavedDraft?: () => void;
}

const SAMPLE_REQUESTS: Array<{
  label: string;
  text: string;
  suggestedLang?: OutputLanguage;
}> = [
  {
    label: "Vague Business Website",
    text: "Build a modern website for my business as soon as possible. I need it to look professional and attract more customers.",
    suggestedLang: "english",
  },
  {
    label: "Detailed Portfolio",
    text: "Create a five-page portfolio website using React. It should include Home, About, Projects, Services and Contact pages. I will provide the text and images. The website must be completed by 20 January 2027.",
    suggestedLang: "english",
  },
  {
    label: "Food Delivery App",
    text: "Build a simple food delivery app for restaurants with online payment and live order tracking.",
    suggestedLang: "english",
  },
  {
    label: "Hinglish / Hindi Mix",
    text: "Mujhe apne coaching institute ke liye ek modern website aur student login portal chahiye. Fees online pay honi chahiye aur website jaldi ready karni hai.",
    suggestedLang: "hindi",
  },
  {
    label: "Marathi Mix",
    text: "Mala majhya bakery sathi ek simple website banvaychi aahe jithe online cake order karta yeil ani WhatsApp var notification milel. Lavkar kara.",
    suggestedLang: "marathi",
  },
];

const LANGUAGE_OPTIONS: Array<{ value: OutputLanguage; label: string }> = [
  { value: "english", label: "English" },
  { value: "hindi", label: "Hindi (हिंदी)" },
  { value: "marathi", label: "Marathi (मराठी)" },
  { value: "match", label: "Match client language" },
];

export function RequestInput({
  value,
  onChange,
  outputLanguage,
  onLanguageChange,
  onSubmit,
  isLoading,
  validationError,
  textareaRef,
  sources,
  onSourcesChange,
  onRemoveSource,
  onImportText,
  hasSavedDraft,
  onClearSavedDraft,
}: RequestInputProps) {
  const charCount = value.length;
  const trimmedLength = value.trim().length;
  const isEmpty = trimmedLength === 0;
  const isOversized = charCount > MAX_REQUEST_LENGTH;
  const isDisabled = isLoading || isEmpty || isOversized;

  function handleFormSubmit(e: React.FormEvent) {
    e.preventDefault();
    onSubmit();
  }

  return (
    <section
      id="analyze-section"
      aria-labelledby="request-input-heading"
      className="scroll-mt-20 rounded-2xl border border-white/[0.08] bg-[#191A1E] p-5 sm:p-7"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2
            id="request-input-heading"
            className="text-xl font-semibold tracking-tight text-white sm:text-[22px]"
          >
            Paste your project request
          </h2>
          <p className="mt-1 text-[14px] text-zinc-400">
            Supports English, Hindi, Marathi, or mixed-language messages.
            Original wording is preserved verbatim as evidence.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start">
          {value.length > 0 && (
            <button
              type="button"
              onClick={() => onChange("")}
              disabled={isLoading}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#141518] px-3 py-1.5 text-[13px] font-medium text-zinc-300 transition-colors hover:border-white/20 hover:bg-[#23242A] hover:text-white disabled:opacity-50"
            >
              <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear input</span>
            </button>
          )}
          {hasSavedDraft && onClearSavedDraft && (
            <button
              type="button"
              onClick={onClearSavedDraft}
              disabled={isLoading}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-[13px] font-medium text-rose-200 transition-colors hover:bg-rose-500/20 disabled:opacity-50"
            >
              <span>Clear saved draft</span>
            </button>
          )}
        </div>
      </div>

      {/* Example presets */}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="text-[13px] font-medium text-zinc-400">
          Try an example:
        </span>
        {SAMPLE_REQUESTS.map((sample) => (
          <button
            key={sample.label}
            type="button"
            disabled={isLoading}
            onClick={() => {
              onChange(sample.text);
              if (sample.suggestedLang) {
                onLanguageChange(sample.suggestedLang);
              }
            }}
            className="rounded-lg border border-white/[0.08] bg-[#1C1D21] px-3 py-1.5 text-[13px] font-medium text-zinc-300 transition-colors hover:border-[#6545F5]/60 hover:bg-[#6545F5]/15 hover:text-white focus:outline-none focus:ring-2 focus:ring-[#6545F5] disabled:opacity-50"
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
          placeholder="Example: Build a modern website for my business as soon as possible. Or paste a Hindi, Marathi, or Hinglish WhatsApp request..."
          aria-describedby="request-char-counter request-privacy-note"
          aria-invalid={isOversized || Boolean(validationError)}
          className={cn(
            "min-h-[172px] w-full rounded-xl border bg-[#141518] p-4 text-[15px] leading-relaxed text-zinc-100 placeholder:text-zinc-500 transition-colors focus:outline-none focus:ring-2",
            isOversized || validationError
              ? "border-rose-500/50 focus:border-rose-400 focus:ring-rose-500/20"
              : "border-white/[0.1] hover:border-white/20 focus:border-[#6545F5] focus:ring-[#6545F5]/25"
          )}
        />

        <SourceImporter
          disabled={isLoading}
          onAppend={onImportText}
          sources={sources}
          onSourcesChange={onSourcesChange}
          onRemove={onRemoveSource}
        />

        {/* Language selector row */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-[#141518] px-3.5 py-2.5">
          <div className="flex items-center gap-2 text-[13px] text-zinc-300">
            <Languages
              className="h-4 w-4 text-[#B8AAFF]"
              aria-hidden="true"
            />
            <label htmlFor="output-language-select" className="font-medium">
              Client questions &amp; message language:
            </label>
          </div>
          <select
            id="output-language-select"
            value={outputLanguage}
            disabled={isLoading}
            onChange={(e) =>
              onLanguageChange(e.target.value as OutputLanguage)
            }
            className="rounded-lg border border-white/[0.1] bg-[#1C1D21] px-3 py-1.5 text-[13px] font-medium text-zinc-100 focus:border-[#6545F5] focus:outline-none focus:ring-2 focus:ring-[#6545F5]/25"
          >
            {LANGUAGE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {validationError && (
          <div
            role="alert"
            className="mt-3 flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-[13px] font-medium text-rose-300"
          >
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{validationError}</span>
          </div>
        )}

        {isOversized && !validationError && (
          <div
            role="alert"
            className="mt-3 flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-[13px] font-medium text-rose-300"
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
                "text-[13px] font-medium",
                isOversized
                  ? "text-rose-400"
                  : charCount > MAX_REQUEST_LENGTH * 0.9
                  ? "text-amber-400"
                  : "text-zinc-400"
              )}
            >
              {charCount.toLocaleString()} /{" "}
              {MAX_REQUEST_LENGTH.toLocaleString()} characters
            </p>
            <p
              id="request-privacy-note"
              className="flex items-start gap-1.5 text-[13px] text-zinc-400"
            >
              <ShieldCheck
                className="mt-0.5 h-4 w-4 shrink-0 text-zinc-500"
                aria-hidden="true"
              />
              <span>
                Same-tab recovery stores your request, analysis, and edits
                unencrypted in this tab&apos;s browser{" "}
                <code className="text-zinc-300">sessionStorage</code> until you
                clear the draft or close this tab. Uploaded file binaries are
                never saved, and nothing is sent to a server database.
              </span>
            </p>
          </div>

          <button
            type="submit"
            disabled={isDisabled}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#6545F5] px-6 py-3 text-[15px] font-semibold text-white transition-colors hover:bg-[#785BF7] active:bg-[#5738DF] focus:outline-none focus:ring-2 focus:ring-[#6545F5] focus:ring-offset-2 focus:ring-offset-[#191A1E] disabled:cursor-not-allowed disabled:bg-[#27282E] disabled:text-zinc-500 sm:w-auto"
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            <span>{isLoading ? "Analysing..." : "Analyse Request"}</span>
          </button>
        </div>
      </form>
    </section>
  );
}
