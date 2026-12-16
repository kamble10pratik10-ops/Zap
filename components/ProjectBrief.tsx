"use client";

import { useState } from "react";
import { FileText, RotateCcw } from "lucide-react";
import type { ProjectBriefData } from "@/types/analysis";
import { BRIEF_SECTION_DEFINITIONS, formatBriefAsText } from "@/lib/utils";
import { CopyButton } from "@/components/CopyButton";

interface ProjectBriefProps {
  projectTitle: string;
  initialBrief: ProjectBriefData;
  originalBrief?: ProjectBriefData;
  onBriefChange?: (brief: ProjectBriefData) => void;
}

export function ProjectBrief({
  projectTitle,
  initialBrief,
  originalBrief,
  onBriefChange,
}: ProjectBriefProps) {
  const resetTarget = originalBrief ?? initialBrief;
  const [brief, setBrief] = useState<ProjectBriefData>(initialBrief);
  const [isEdited, setIsEdited] = useState(
    () => JSON.stringify(initialBrief) !== JSON.stringify(resetTarget)
  );

  function handleSectionChange(key: keyof ProjectBriefData, value: string) {
    setBrief((prev) => {
      const next = { ...prev, [key]: value };
      onBriefChange?.(next);
      return next;
    });
    setIsEdited(true);
  }

  function handleReset() {
    setBrief(resetTarget);
    onBriefChange?.(resetTarget);
    setIsEdited(false);
  }

  const formattedBrief = formatBriefAsText(projectTitle, brief);

  return (
    <section
      id="section-project-brief"
      aria-labelledby="project-brief-heading"
      className="scroll-mt-24 rounded-2xl border border-white/[0.08] bg-[#191A1E] p-5 sm:p-6"
    >
      <div className="flex flex-col gap-3 border-b border-white/[0.08] pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#6545F5]/35 bg-[#6545F5]/15 text-[#B8AAFF]">
            <FileText className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3
                id="project-brief-heading"
                className="text-lg font-semibold text-white sm:text-xl"
              >
                Generated Project Brief
              </h3>
              {isEdited && (
                <span className="rounded-full border border-[#6545F5]/35 bg-[#6545F5]/15 px-2.5 py-0.5 text-xs font-medium text-[#C8BCFF]">
                  Edited
                </span>
              )}
            </div>
            <p className="mt-0.5 text-[13px] text-zinc-400 sm:text-[14px]">
              Built strictly from confirmed facts. Click any section below to
              edit before copying or sharing.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isEdited && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#141518] px-3 py-2 text-[13px] font-medium text-zinc-300 transition-colors hover:border-white/20 hover:bg-[#23242A] hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
          )}
          <CopyButton
            text={formattedBrief}
            label="Copy Brief"
            copiedLabel="Brief Copied!"
          />
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
        {BRIEF_SECTION_DEFINITIONS.map(({ key, number, label }) => {
          const inputId = `brief-section-${key}`;
          const lineCount = brief[key].split("\n").length;
          const rows = Math.max(3, Math.min(8, lineCount + 1));

          return (
            <div
              key={key}
              className="rounded-xl border border-white/[0.08] bg-[#1C1D21] p-4 transition-colors focus-within:border-[#6545F5] focus-within:ring-2 focus-within:ring-[#6545F5]/20"
            >
              <label
                htmlFor={inputId}
                className="block text-[13px] font-semibold text-zinc-200"
              >
                {number}. {label}
              </label>
              <textarea
                id={inputId}
                rows={rows}
                value={brief[key]}
                onChange={(e) => handleSectionChange(key, e.target.value)}
                className="mt-2 w-full resize-y rounded-lg border border-white/[0.06] bg-[#141518] p-2.5 text-[14px] leading-relaxed text-zinc-200 focus:border-[#6545F5]/60 focus:outline-none"
              />
            </div>
          );
        })}
      </div>
    </section>
  );
}
