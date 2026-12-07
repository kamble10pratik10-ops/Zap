"use client";

import { FileCheck2 } from "lucide-react";

interface HeaderProps {
  onStartAnalysing: () => void;
}

export function Header({ onStartAnalysing }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#111214]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <a
          href="#top"
          className="flex items-center gap-2.5 rounded-lg text-zinc-100 transition-opacity hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-[#6545F5]"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#6545F5] text-white">
            <FileCheck2 className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="text-[17px] font-semibold tracking-tight">
            BriefReady
          </span>
        </a>

        <nav
          aria-label="Primary navigation"
          className="order-3 flex w-full items-center justify-center gap-6 border-t border-white/[0.06] pt-2 text-[13px] font-medium text-zinc-400 md:order-2 md:w-auto md:border-t-0 md:pt-0 md:text-[14px]"
        >
          <a
            href="#top"
            className="transition-colors hover:text-zinc-100 focus:text-white focus:outline-none"
          >
            Home
          </a>
          <a
            href="#how-it-works"
            className="transition-colors hover:text-zinc-100 focus:text-white focus:outline-none"
          >
            How it works
          </a>
          <a
            href="#about"
            className="transition-colors hover:text-zinc-100 focus:text-white focus:outline-none"
          >
            About
          </a>
        </nav>

        <div className="order-2 md:order-3">
          <button
            type="button"
            onClick={onStartAnalysing}
            className="rounded-lg bg-[#6545F5] px-4 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-[#785BF7] active:bg-[#5738DF] focus:outline-none focus:ring-2 focus:ring-[#6545F5] focus:ring-offset-2 focus:ring-offset-[#111214] sm:text-[14px]"
          >
            Start analysing
          </button>
        </div>
      </div>
    </header>
  );
}
