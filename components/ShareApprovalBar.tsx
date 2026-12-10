"use client";

import { useMemo, useState } from "react";
import { Share2, ExternalLink } from "lucide-react";
import type {
  ClientQuestion,
  PendingDeliverable,
  ProjectBriefData,
} from "@/types/analysis";
import { encodeSharePayload } from "@/lib/share";
import { CopyButton } from "@/components/CopyButton";

interface ShareApprovalBarProps {
  projectTitle: string;
  summary: string;
  brief: ProjectBriefData;
  deliverables: string[];
  pendingDeliverables: PendingDeliverable[];
  questions: ClientQuestion[];
}

export function ShareApprovalBar({
  projectTitle,
  summary,
  brief,
  deliverables,
  pendingDeliverables,
  questions,
}: ShareApprovalBarProps) {
  const [origin] = useState(() =>
    typeof window !== "undefined" ? window.location.origin : ""
  );

  const sharePath = useMemo(() => {
    const encoded = encodeSharePayload({
      version: 1,
      createdAt: new Date().toISOString().slice(0, 10),
      projectTitle,
      summary,
      brief,
      deliverables,
      pendingDecisions: pendingDeliverables.map(
        (p) => `${p.item}: ${p.reason}`
      ),
      openQuestions: questions.map((q) => ({
        question: q.question,
        priority: q.priority,
      })),
    });
    return `/review#d=${encoded}`;
  }, [
    projectTitle,
    summary,
    brief,
    deliverables,
    pendingDeliverables,
    questions,
  ]);

  const fullShareUrl = origin ? `${origin}${sharePath}` : sharePath;

  return (
    <section
      id="section-share-approval"
      aria-labelledby="share-approval-heading"
      className="scroll-mt-24 rounded-2xl border border-[#6545F5]/30 bg-[#191A1E] p-5 sm:p-6"
    >
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#6545F5]/35 bg-[#6545F5]/15 text-[#B8AAFF]">
            <Share2 className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h3
              id="share-approval-heading"
              className="text-lg font-semibold text-white sm:text-xl"
            >
              Client-Ready Approval Page
            </h3>
            <p className="mt-0.5 max-w-2xl text-[13px] text-zinc-400 sm:text-[14px]">
              Turn your reviewed brief, deliverables, and pending items into a
              clean shareable summary where your client can confirm the scope or
              point out corrections—no login or database required.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <CopyButton
            text={fullShareUrl}
            label="Copy Approval Link"
            copiedLabel="Link Copied!"
          />
          <a
            href={sharePath}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#6545F5] px-4 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-[#785BF7] focus:outline-none focus:ring-2 focus:ring-[#6545F5] focus:ring-offset-2 focus:ring-offset-[#191A1E]"
          >
            <span>Open Approval Page</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
