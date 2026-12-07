"use client";

import { useState } from "react";
import { FileText, RotateCcw } from "lucide-react";
import type { ProjectBriefData } from "@/types/analysis";
import { BRIEF_SECTION_DEFINITIONS, formatBriefAsText } from "@/lib/utils";
import { CopyButton } from "@/components/CopyButton";

interface ProjectBriefProps {
  projectTitle: string;
  initialBrief: ProjectBriefData;
}

export function ProjectBrief({
  projectTitle,
  initialBrief,
}: ProjectBriefProps) {
  const [brief, setBrief] = useState<ProjectBriefData>(initialBrief);
  const [isEdited, setIsEdited] = useState(false);

  function handleSectionChange(key: keyof ProjectBriefData, value: string) {
    setBrief((prev) => ({ ...prev, [key]: value }));
    setIsEdited(true);
  }

  function handleReset() {
    setBrief(initialBrief);
    setIsEdited(false);
  }

  const formattedBrief = formatBriefAsText(projectTitle, brief);

  return (
    <section
      aria-labelledby="project-brief-heading"
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-col gap-3 border-b border-slate-200 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-2.5">
          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
            <FileText className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <div className="flex items-center gap-2">
              <h3
                id="project-brief-heading"
                className="text-lg font-bold text-slate-900"
              >
                Generated Project Brief
              </h3>
              {isEdited && (
                <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700">
                  Edited
                </span>
              )}
            </div>
            <p className="text-xs text-slate-600">
              Built strictly from confirmed facts. Click any section below to
              edit before copying.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isEdited && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900"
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
              className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 transition-colors focus-within:border-indigo-400 focus-within:bg-white focus-within:ring-2 focus-within:ring-indigo-100"
            >
              <label
                htmlFor={inputId}
                className="block text-xs font-bold uppercase tracking-wider text-slate-700"
              >
                {number}. {label}
              </label>
              <textarea
                id={inputId}
                rows={rows}
                value={brief[key]}
                onChange={(e) => handleSectionChange(key, e.target.value)}
                className="mt-2 w-full resize-y rounded-lg border border-transparent bg-transparent p-1.5 text-sm leading-relaxed text-slate-800 focus:border-slate-200 focus:bg-white focus:outline-none"
              />
            </div>
          );
        })}
      </div>
    </section>
  );
}
