"use client";

import { useRef, useState } from "react";
import {
  GitCompareArrows,
  Loader2,
  PlusCircle,
  Pencil,
  MinusCircle,
  CheckCircle2,
} from "lucide-react";
import type {
  OutputLanguage,
  ProjectBriefData,
  ScopeChangeItem,
  ScopeCheckApiResponse,
  ScopeCheckResult,
} from "@/types/analysis";
import { MAX_REQUEST_LENGTH } from "@/lib/schemas";
import { CopyButton } from "@/components/CopyButton";

interface ScopeDriftCheckerProps {
  projectTitle: string;
  confirmedBrief: ProjectBriefData;
  confirmedDeliverables: string[];
  outputLanguage: OutputLanguage;
}

function ScopeChangeList({
  title,
  items,
  variant,
}: {
  title: string;
  items: ScopeChangeItem[];
  variant: "added" | "changed" | "removed";
}) {
  if (items.length === 0) return null;

  const styleMap = {
    added: {
      border: "border-[#6545F5]/30",
      badge: "border-[#6545F5]/35 bg-[#6545F5]/15 text-[#C8BCFF]",
      icon: PlusCircle,
    },
    changed: {
      border: "border-amber-500/30",
      badge: "border-amber-500/30 bg-amber-500/10 text-amber-300",
      icon: Pencil,
    },
    removed: {
      border: "border-rose-500/30",
      badge: "border-rose-500/30 bg-rose-500/10 text-rose-300",
      icon: MinusCircle,
    },
  }[variant];

  const Icon = styleMap.icon;

  return (
    <div className="space-y-2.5">
      <div className="flex items-center gap-2">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${styleMap.badge}`}
        >
          <Icon className="h-3.5 w-3.5" aria-hidden="true" />
          <span>
            {title} ({items.length})
          </span>
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {items.map((change, idx) => (
          <article
            key={`${change.item}-${idx}`}
            className={`rounded-xl border ${styleMap.border} bg-[#1C1D21] p-4`}
          >
            <h4 className="text-[14px] font-semibold text-zinc-100">
              {change.item}
            </h4>

            {change.previousBriefDetail && (
              <p className="mt-1.5 text-xs text-zinc-400">
                <span className="font-semibold text-zinc-300">
                  Previously in brief:{" "}
                </span>
                {change.previousBriefDetail}
              </p>
            )}

            <p className="mt-1.5 text-[13px] leading-relaxed text-zinc-300">
              {change.newDetail}
            </p>

            {change.evidenceVerified && change.evidence && (
              <p className="mt-2.5 rounded-lg border border-white/[0.07] bg-[#141518] px-3 py-2 text-xs italic text-zinc-200">
                New message quote: &ldquo;{change.evidence}&rdquo;
              </p>
            )}

            <p className="mt-2.5 text-xs text-zinc-400">
              <span className="font-semibold text-zinc-200">Impact: </span>
              {change.impact}
            </p>

            <div className="mt-3 rounded-lg border border-white/[0.07] bg-[#141518] px-3 py-2">
              <p className="text-xs font-medium text-zinc-400">
                Ask the client
              </p>
              <p className="mt-0.5 text-[13px] font-medium text-zinc-100">
                {change.question}
              </p>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

export function ScopeDriftChecker({
  projectTitle,
  confirmedBrief,
  confirmedDeliverables,
  outputLanguage,
}: ScopeDriftCheckerProps) {
  const [newMessage, setNewMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ScopeCheckResult | null>(null);
  const inFlightRef = useRef(false);

  async function handleCheck(e: React.FormEvent) {
    e.preventDefault();
    if (inFlightRef.current) return;

    const trimmed = newMessage.trim();
    if (!trimmed) {
      setError("Please paste a new client message to check for scope changes.");
      return;
    }
    if (trimmed.length > MAX_REQUEST_LENGTH) {
      setError(
        `Message cannot exceed ${MAX_REQUEST_LENGTH.toLocaleString()} characters.`
      );
      return;
    }

    inFlightRef.current = true;
    setError(null);
    setIsLoading(true);

    try {
      const response = await fetch("/api/scope-check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectTitle,
          confirmedBrief,
          confirmedDeliverables,
          newMessage: trimmed,
          outputLanguage,
        }),
      });

      let payload: ScopeCheckApiResponse | null = null;
      try {
        payload = (await response.json()) as ScopeCheckApiResponse;
      } catch {
        payload = null;
      }

      if (!response.ok || !payload?.success || !payload.data) {
        setError(
          payload?.error || "Could not check for scope changes. Please retry."
        );
        return;
      }

      setResult(payload.data);
    } catch {
      setError(
        "Network error while checking scope changes. Please try again."
      );
    } finally {
      inFlightRef.current = false;
      setIsLoading(false);
    }
  }

  return (
    <section
      id="section-scope-check"
      aria-labelledby="scope-check-heading"
      className="scroll-mt-24 rounded-2xl border border-white/[0.08] bg-[#191A1E] p-5 sm:p-6"
    >
      <div className="flex items-start gap-3 border-b border-white/[0.08] pb-4">
        <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-300">
          <GitCompareArrows className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <h3
            id="scope-check-heading"
            className="text-lg font-semibold text-white sm:text-xl"
          >
            Catch Scope Changes
          </h3>
          <p className="mt-0.5 text-[13px] text-zinc-400 sm:text-[14px]">
            Compare a new client message against your confirmed brief to spot
            added, changed, or removed requirements before scope drifts.
          </p>
        </div>
      </div>

      <form onSubmit={handleCheck} className="mt-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor="scope-check-textarea"
            className="text-[13px] font-medium text-zinc-300"
          >
            New client message to compare
          </label>
          <button
            type="button"
            disabled={isLoading}
            onClick={() =>
              setNewMessage(
                "Hey, by the way can we also add an admin dashboard, WhatsApp notifications, and multi-language Hindi support? Also we need it 1 week earlier."
              )
            }
            className="rounded-lg border border-white/[0.08] bg-[#1C1D21] px-2.5 py-1 text-xs font-medium text-zinc-300 transition-colors hover:border-[#6545F5]/50 hover:text-white"
          >
            Fill sample scope-creep message
          </button>
        </div>

        <textarea
          id="scope-check-textarea"
          rows={3}
          value={newMessage}
          onChange={(e) => {
            setNewMessage(e.target.value);
            if (error) setError(null);
          }}
          disabled={isLoading}
          placeholder="Paste a follow-up message asking for new features, timeline changes, or removals..."
          className="w-full rounded-xl border border-white/[0.1] bg-[#141518] p-3.5 text-[14px] leading-relaxed text-zinc-100 placeholder:text-zinc-500 focus:border-[#6545F5] focus:outline-none focus:ring-2 focus:ring-[#6545F5]/25"
        />

        {error && (
          <p
            role="alert"
            className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-[13px] text-rose-300"
          >
            {error}
          </p>
        )}

        <div className="flex items-center justify-end">
          <button
            type="submit"
            disabled={isLoading || !newMessage.trim()}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#6545F5]/50 bg-[#6545F5]/20 px-5 py-2.5 text-[14px] font-semibold text-[#D6CCFF] transition-colors hover:bg-[#6545F5] hover:text-white disabled:cursor-not-allowed disabled:border-white/[0.08] disabled:bg-[#27282E] disabled:text-zinc-500 sm:w-auto"
          >
            {isLoading && (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            )}
            <span>{isLoading ? "Comparing scope..." : "Check Scope Drift"}</span>
          </button>
        </div>
      </form>

      {result && (
        <div className="mt-5 space-y-4 border-t border-white/[0.08] pt-5">
          <div
            className={`rounded-xl border p-4 ${
              result.hasScopeChanges
                ? "border-amber-500/30 bg-[#141518]"
                : "border-emerald-500/30 bg-[#141518]"
            }`}
          >
            <div className="flex items-center gap-2">
              <CheckCircle2
                className={`h-4 w-4 ${
                  result.hasScopeChanges
                    ? "text-amber-300"
                    : "text-emerald-300"
                }`}
                aria-hidden="true"
              />
              <p className="text-[14px] font-medium text-zinc-100">
                {result.summary}
              </p>
            </div>
          </div>

          <ScopeChangeList
            title="Added to scope"
            items={result.added}
            variant="added"
          />
          <ScopeChangeList
            title="Changed from brief"
            items={result.changed}
            variant="changed"
          />
          <ScopeChangeList
            title="Removed or dropped"
            items={result.removed}
            variant="removed"
          />

          <div className="rounded-xl border border-[#6545F5]/30 bg-[#141518] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-[14px] font-semibold text-zinc-100">
                Ready-to-send scope check message
              </h4>
              <CopyButton
                text={result.friendlyScopeCheckMessage}
                label="Copy Scope Message"
                copiedLabel="Copied!"
              />
            </div>
            <p className="mt-2.5 whitespace-pre-wrap text-[13px] leading-relaxed text-zinc-300">
              {result.friendlyScopeCheckMessage}
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
