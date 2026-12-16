"use client";

import { useRef, useState } from "react";
import {
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  MessageSquareReply,
  Loader2,
  RotateCcw,
} from "lucide-react";
import type {
  AnalysisResult,
  FollowUpApiResponse,
  FollowUpResult,
  OutputLanguage,
  ProjectBriefData,
  ReplyResolutionStatus,
} from "@/types/analysis";
import { MAX_REQUEST_LENGTH } from "@/lib/schemas";

interface ClientReplyLoopProps {
  originalRequest: string;
  analysis: AnalysisResult;
  currentBrief: ProjectBriefData;
  outputLanguage: OutputLanguage;
  onApplyFollowUp: (updatedAnalysis: AnalysisResult) => void;
  canUndo: boolean;
  onUndoFollowUp: () => void;
}

const STATUS_STYLES: Record<
  ReplyResolutionStatus,
  { badge: string; label: string; icon: typeof CheckCircle2 }
> = {
  resolved: {
    badge: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
    label: "Resolved",
    icon: CheckCircle2,
  },
  partly_answered: {
    badge: "border-amber-500/30 bg-amber-500/10 text-amber-300",
    label: "Partly answered",
    icon: AlertTriangle,
  },
  still_open: {
    badge: "border-rose-500/30 bg-rose-500/10 text-rose-300",
    label: "Still open",
    icon: HelpCircle,
  },
};

export function ClientReplyLoop({
  originalRequest,
  analysis,
  currentBrief,
  outputLanguage,
  onApplyFollowUp,
  canUndo,
  onUndoFollowUp,
}: ClientReplyLoopProps) {
  const [replyText, setReplyText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [followUpResult, setFollowUpResult] = useState<FollowUpResult | null>(
    null
  );
  const inFlightRef = useRef(false);

  const openItems = [
    ...analysis.unclear.map((u) => `${u.title} (${u.question})`),
    ...analysis.missing.map((m) => `${m.field} (${m.question})`),
  ];

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (inFlightRef.current) return;

    const trimmed = replyText.trim();
    if (!trimmed) {
      setError("Please paste the client's reply before updating the brief.");
      return;
    }
    if (trimmed.length > MAX_REQUEST_LENGTH) {
      setError(
        `Reply cannot exceed ${MAX_REQUEST_LENGTH.toLocaleString()} characters.`
      );
      return;
    }

    inFlightRef.current = true;
    setError(null);
    setIsLoading(true);

    try {
      const response = await fetch("/api/followup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          originalRequest,
          clientReply: trimmed,
          currentBrief,
          openItems,
          outputLanguage,
        }),
      });

      let payload: FollowUpApiResponse | null = null;
      try {
        payload = (await response.json()) as FollowUpApiResponse;
      } catch {
        payload = null;
      }

      if (!response.ok || !payload?.success || !payload.data) {
        setError(
          payload?.error || "Could not process client reply. Please try again."
        );
        return;
      }

      setFollowUpResult(payload.data);
      onApplyFollowUp(payload.data.updatedAnalysis);
    } catch {
      setError(
        "Network error while processing the client reply. Please try again."
      );
    } finally {
      inFlightRef.current = false;
      setIsLoading(false);
    }
  }

  return (
    <section
      id="section-reply-loop"
      aria-labelledby="reply-loop-heading"
      className="scroll-mt-24 rounded-2xl border border-white/[0.08] bg-[#191A1E] p-5 sm:p-6"
    >
      <div className="flex flex-col gap-3 border-b border-white/[0.08] pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#6545F5]/35 bg-[#6545F5]/15 text-[#B8AAFF]">
            <MessageSquareReply className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h3
              id="reply-loop-heading"
              className="text-lg font-semibold text-white sm:text-xl"
            >
              Close the Loop with Client Replies
            </h3>
            <p className="mt-0.5 text-[13px] text-zinc-400 sm:text-[14px]">
              Paste your client&apos;s answers to mark open items as resolved,
              partly answered, or still open and update the brief.
            </p>
          </div>
        </div>

        {canUndo && (
          <button
            type="button"
            onClick={() => {
              onUndoFollowUp();
              setFollowUpResult(null);
            }}
            className="inline-flex items-center gap-1.5 self-start rounded-lg border border-white/[0.1] bg-[#141518] px-3 py-1.5 text-[13px] font-medium text-zinc-300 transition-colors hover:border-white/20 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Undo reply update</span>
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="mt-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor="client-reply-textarea"
            className="text-[13px] font-medium text-zinc-300"
          >
            Client&apos;s reply message
          </label>
          <button
            type="button"
            disabled={isLoading}
            onClick={() =>
              setReplyText(
                "We need 5 pages: Home, Services, Pricing, Portfolio and Contact. Budget is around ₹40,000 and we want to launch by 15 February. I will share all photos and text, please use a clean minimal style like Stripe."
              )
            }
            className="rounded-lg border border-white/[0.08] bg-[#1C1D21] px-2.5 py-1 text-xs font-medium text-zinc-300 transition-colors hover:border-[#6545F5]/50 hover:text-white"
          >
            Fill sample reply
          </button>
        </div>

        <textarea
          id="client-reply-textarea"
          rows={4}
          value={replyText}
          onChange={(e) => {
            setReplyText(e.target.value);
            if (error) setError(null);
          }}
          disabled={isLoading}
          placeholder="Paste the client's WhatsApp or email answers here..."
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
            disabled={isLoading || !replyText.trim()}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#6545F5] px-5 py-2.5 text-[14px] font-semibold text-white transition-colors hover:bg-[#785BF7] disabled:cursor-not-allowed disabled:bg-[#27282E] disabled:text-zinc-500 sm:w-auto"
          >
            {isLoading && (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            )}
            <span>
              {isLoading ? "Updating brief..." : "Update Brief from Reply"}
            </span>
          </button>
        </div>
      </form>

      {followUpResult && (
        <div className="mt-5 space-y-3 border-t border-white/[0.08] pt-5">
          <div className="rounded-xl border border-emerald-500/25 bg-[#141518] p-3.5">
            <p className="text-[14px] font-medium text-emerald-200">
              {followUpResult.summary}
            </p>
            <p className="mt-1 text-xs text-zinc-400">
              The Confirmed / Unclear / Missing cards, Project Brief, Checklist,
              and Client Questions above have been updated.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {followUpResult.replyStatuses.map((item, idx) => {
              const style = STATUS_STYLES[item.status];
              const Icon = style.icon;
              return (
                <div
                  key={`${item.itemTitle}-${idx}`}
                  className="rounded-xl border border-white/[0.08] bg-[#1C1D21] p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="text-[14px] font-semibold text-zinc-100">
                      {item.itemTitle}
                    </h4>
                    <span
                      className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${style.badge}`}
                    >
                      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{style.label}</span>
                    </span>
                  </div>

                  <p className="mt-2 text-[13px] leading-relaxed text-zinc-300">
                    {item.summary}
                  </p>

                  {item.evidenceVerified && item.clientAnswerEvidence && (
                    <p className="mt-2.5 rounded-lg border border-white/[0.07] bg-[#141518] px-3 py-2 text-xs italic text-zinc-200">
                      Client quote: &ldquo;{item.clientAnswerEvidence}&rdquo;
                    </p>
                  )}

                  {item.remainingQuestion && (
                    <p className="mt-2 text-xs text-amber-300">
                      Remaining question: {item.remainingQuestion}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
