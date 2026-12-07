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

function fallbackCopyText(text: string): boolean {
  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function CopyButton({
  text,
  label = "Copy",
  copiedLabel = "Copied",
  className,
}: CopyButtonProps) {
  const [status, setStatus] = useState<"idle" | "copied" | "error">("idle");

  async function handleCopy() {
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        setStatus("copied");
        setTimeout(() => setStatus("idle"), 2200);
        return;
      }
      if (fallbackCopyText(text)) {
        setStatus("copied");
        setTimeout(() => setStatus("idle"), 2200);
        return;
      }
      setStatus("error");
      setTimeout(() => setStatus("idle"), 2500);
    } catch {
      if (fallbackCopyText(text)) {
        setStatus("copied");
        setTimeout(() => setStatus("idle"), 2200);
      } else {
        setStatus("error");
        setTimeout(() => setStatus("idle"), 2500);
      }
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-live="polite"
      className={cn(
        "inline-flex items-center justify-center gap-1.5 rounded-lg border px-3.5 py-2 text-[13px] font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-[#6545F5] focus:ring-offset-2 focus:ring-offset-[#191A1E]",
        status === "copied"
          ? "border-emerald-500/35 bg-emerald-500/15 text-emerald-300"
          : status === "error"
          ? "border-rose-500/35 bg-rose-500/15 text-rose-300"
          : "border-white/[0.1] bg-[#141518] text-zinc-200 hover:border-white/20 hover:bg-[#23242A] hover:text-white",
        className
      )}
    >
      {status === "copied" ? (
        <>
          <Check className="h-4 w-4 text-emerald-400" aria-hidden="true" />
          <span>{copiedLabel}</span>
        </>
      ) : status === "error" ? (
        <>
          <AlertCircle className="h-4 w-4 text-rose-400" aria-hidden="true" />
          <span>Copy failed</span>
        </>
      ) : (
        <>
          <Copy className="h-4 w-4 text-zinc-400" aria-hidden="true" />
          <span>{label}</span>
        </>
      )}
    </button>
  );
}
