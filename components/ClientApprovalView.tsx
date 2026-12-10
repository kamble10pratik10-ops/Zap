"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Edit3,
  FileCheck2,
  Clock,
  MessageCircleQuestion,
  ArrowLeft,
} from "lucide-react";
import type { ShareableBriefPayload } from "@/types/analysis";
import { BRIEF_SECTION_DEFINITIONS } from "@/lib/utils";
import { CopyButton } from "@/components/CopyButton";

interface ClientApprovalViewProps {
  payload: ShareableBriefPayload;
}

export function ClientApprovalView({ payload }: ClientApprovalViewProps) {
  const [clientName, setClientName] = useState("");
  const [decision, setDecision] = useState<"approve" | "changes">("approve");
  const [notes, setNotes] = useState("");

  const responseMessage =
    decision === "approve"
      ? `SCOPE APPROVED — ${payload.projectTitle}\nConfirmed by: ${clientName.trim() || "Client"}\nDate: ${new Date().toISOString().slice(0, 10)}\n\nI have reviewed the project brief and agreed deliverables above and confirm the scope as written.${notes.trim() ? `\n\nAdditional notes:\n${notes.trim()}` : ""}`
      : `CORRECTIONS REQUESTED — ${payload.projectTitle}\nReviewed by: ${clientName.trim() || "Client"}\nDate: ${new Date().toISOString().slice(0, 10)}\n\nPlease update the project brief with the following corrections or answers:\n${notes.trim() || "- (Please add your requested changes above before copying)"}`;

  return (
    <div className="min-h-screen bg-[#111214] text-zinc-100">
      <header className="border-b border-white/[0.08] bg-[#111214]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#6545F5] text-white">
              <FileCheck2 className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <span className="text-[16px] font-semibold tracking-tight text-white">
                BriefReady
              </span>
              <span className="ml-2 rounded-md border border-white/[0.1] bg-[#191A1E] px-2 py-0.5 text-xs text-zinc-400">
                Client Scope Review
              </span>
            </div>
          </div>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#191A1E] px-3 py-1.5 text-[13px] font-medium text-zinc-300 transition-colors hover:border-white/20 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Open BriefReady</span>
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6 sm:py-10">
        {/* Title & Summary */}
        <section className="rounded-2xl border border-white/[0.08] bg-[#191A1E] p-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#B8AAFF]">
            Proposed Project Scope &middot; Prepared {payload.createdAt}
          </p>
          <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            {payload.projectTitle}
          </h1>
          <p className="mt-2.5 text-[15px] leading-relaxed text-zinc-300">
            {payload.summary}
          </p>
        </section>

        {/* Project Brief */}
        <section className="rounded-2xl border border-white/[0.08] bg-[#191A1E] p-6">
          <h2 className="border-b border-white/[0.08] pb-3 text-lg font-semibold text-white">
            Project Brief
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            {BRIEF_SECTION_DEFINITIONS.map(({ key, number, label }) => (
              <div
                key={key}
                className="rounded-xl border border-white/[0.08] bg-[#1C1D21] p-4"
              >
                <h3 className="text-[13px] font-semibold text-zinc-200">
                  {number}. {label}
                </h3>
                <p className="mt-2 whitespace-pre-wrap text-[14px] leading-relaxed text-zinc-300">
                  {payload.brief[key]}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Deliverables & Pending */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <section className="rounded-2xl border border-emerald-500/20 bg-[#191A1E] p-5">
            <div className="flex items-center gap-2">
              <CheckCircle2
                className="h-5 w-5 text-emerald-300"
                aria-hidden="true"
              />
              <h2 className="text-base font-semibold text-white">
                Agreed Deliverables
              </h2>
            </div>
            {payload.deliverables.length > 0 ? (
              <ul className="mt-3 space-y-2">
                {payload.deliverables.map((item, idx) => (
                  <li
                    key={`${item}-${idx}`}
                    className="rounded-lg border border-white/[0.07] bg-[#1C1D21] px-3.5 py-2.5 text-[14px] text-zinc-200"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-[14px] text-zinc-400">
                No final deliverables confirmed yet.
              </p>
            )}
          </section>

          <section className="rounded-2xl border border-amber-500/20 bg-[#191A1E] p-5">
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-amber-300" aria-hidden="true" />
              <h2 className="text-base font-semibold text-white">
                To Be Confirmed
              </h2>
            </div>
            {payload.pendingDecisions.length > 0 ? (
              <ul className="mt-3 space-y-2">
                {payload.pendingDecisions.map((item, idx) => (
                  <li
                    key={`${item}-${idx}`}
                    className="rounded-lg border border-white/[0.07] bg-[#1C1D21] px-3.5 py-2.5 text-[14px] text-zinc-300"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-[14px] text-zinc-400">
                All scope items are resolved.
              </p>
            )}
          </section>
        </div>

        {/* Open Questions */}
        {payload.openQuestions.length > 0 && (
          <section className="rounded-2xl border border-white/[0.08] bg-[#191A1E] p-5">
            <div className="flex items-center gap-2">
              <MessageCircleQuestion
                className="h-5 w-5 text-[#B8AAFF]"
                aria-hidden="true"
              />
              <h2 className="text-base font-semibold text-white">
                Questions to Confirm
              </h2>
            </div>
            <ol className="mt-3 space-y-2">
              {payload.openQuestions.map((q, idx) => (
                <li
                  key={`${q.question}-${idx}`}
                  className="rounded-lg border border-white/[0.07] bg-[#1C1D21] px-3.5 py-2.5 text-[14px] text-zinc-200"
                >
                  <span className="font-semibold text-zinc-400">
                    {idx + 1}.{" "}
                  </span>
                  {q.question}
                </li>
              ))}
            </ol>
          </section>
        )}

        {/* Client Confirmation / Corrections Response Builder */}
        <section className="rounded-2xl border border-[#6545F5]/35 bg-[#191A1E] p-6">
          <h2 className="text-lg font-semibold text-white">
            Confirm Scope or Request Corrections
          </h2>
          <p className="mt-1 text-[14px] text-zinc-400">
            Choose an option below, then copy your confirmation message and
            send it back to your developer.
          </p>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setDecision("approve")}
              className={`flex items-center gap-2.5 rounded-xl border p-3.5 text-left transition-colors ${
                decision === "approve"
                  ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-200"
                  : "border-white/[0.08] bg-[#1C1D21] text-zinc-300 hover:border-white/20"
              }`}
            >
              <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
              <div>
                <p className="text-[14px] font-semibold">Confirm &amp; Approve</p>
                <p className="text-xs opacity-80">
                  The brief matches what I want built
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setDecision("changes")}
              className={`flex items-center gap-2.5 rounded-xl border p-3.5 text-left transition-colors ${
                decision === "changes"
                  ? "border-amber-500/50 bg-amber-500/15 text-amber-200"
                  : "border-white/[0.08] bg-[#1C1D21] text-zinc-300 hover:border-white/20"
              }`}
            >
              <Edit3 className="h-5 w-5 shrink-0" aria-hidden="true" />
              <div>
                <p className="text-[14px] font-semibold">
                  Point Out Corrections
                </p>
                <p className="text-xs opacity-80">
                  I want to change or answer something
                </p>
              </div>
            </button>
          </div>

          <div className="mt-4 space-y-3">
            <div>
              <label
                htmlFor="client-approval-name"
                className="block text-[13px] font-medium text-zinc-300"
              >
                Your name (optional)
              </label>
              <input
                id="client-approval-name"
                type="text"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="e.g. Aarav Sharma"
                className="mt-1.5 w-full rounded-xl border border-white/[0.1] bg-[#141518] px-3.5 py-2 text-[14px] text-zinc-100 placeholder:text-zinc-500 focus:border-[#6545F5] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="client-approval-notes"
                className="block text-[13px] font-medium text-zinc-300"
              >
                {decision === "approve"
                  ? "Additional notes (optional)"
                  : "Corrections or answers to open questions"}
              </label>
              <textarea
                id="client-approval-notes"
                rows={4}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={
                  decision === "approve"
                    ? "Any final note before kickoff..."
                    : "List any corrections or answers here (e.g. 6 pages instead of 5, budget is ₹45,000)..."
                }
                className="mt-1.5 w-full rounded-xl border border-white/[0.1] bg-[#141518] p-3.5 text-[14px] text-zinc-100 placeholder:text-zinc-500 focus:border-[#6545F5] focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-white/[0.08] bg-[#141518] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Response ready to send back
              </p>
              <CopyButton
                text={responseMessage}
                label="Copy Response"
                copiedLabel="Response Copied!"
              />
            </div>
            <pre className="mt-2.5 whitespace-pre-wrap font-sans text-[13px] leading-relaxed text-zinc-200">
              {responseMessage}
            </pre>
          </div>
        </section>
      </main>
    </div>
  );
}
