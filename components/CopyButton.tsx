"use client";

import { useState } from "react";
import { Check, Copy, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface CopyButtonProps {
  text: string;
  label?: string;
  copiedLabel?: string;
  className?: string;
}

export function CopyButton({
  text,
  label = "Copy",
  copiedLabel = "Copied",
  className,
}: CopyButtonProps) {
  const [status, setStatus] = useState<"idle" | "copied" | "error">("idle");

  async function handleCopy() {
    if (!navigator?.clipboard) {
      setStatus("error");
      setTimeout(() => setStatus("idle"), 2500);
      return;
    }

    try {
      await navigator.clipboard.writeText(text);
      setStatus("copied");
      setTimeout(() => setStatus("idle"), 2000);
    } catch {
      setStatus("error");
      setTimeout(() => setStatus("idle"), 2500);
    }
  }

  return (
    <div className="inline-flex items-center gap-2">
      <button
        type="button"
        onClick={handleCopy}
        className={cn(
          "inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-1",
          status === "copied"
            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
            : status === "error"
            ? "border-rose-200 bg-rose-50 text-rose-700"
            : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900",
          className
        )}
        aria-live="polite"
      >
        {status === "copied" ? (
          <>
            <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" />
            <span>{copiedLabel}</span>
          </>
        ) : status === "error" ? (
          <>
            <AlertCircle className="h-4 w-4 text-rose-600" aria-hidden="true" />
            <span>Copy failed</span>
          </>
        ) : (
          <>
            <Copy className="h-4 w-4 text-slate-500" aria-hidden="true" />
            <span>{label}</span>
          </>
        )}
      </button>
    </div>
  );
}
