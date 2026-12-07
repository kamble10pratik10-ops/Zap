"use client";

import { FileCheck2 } from "lucide-react";

interface HeaderProps {
  onStartAnalysing: () => void;
}

export function Header({ onStartAnalysing }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
        <a
          href="#top"
          className="flex items-center gap-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:rounded-lg"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-xs">
            <FileCheck2 className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="text-lg font-bold tracking-tight">BriefReady</span>
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex"
        >
          <a
            href="#top"
            className="transition-colors hover:text-slate-900 focus:outline-none focus:text-indigo-600"
          >
            Home
          </a>
          <a
            href="#how-it-works"
            className="transition-colors hover:text-slate-900 focus:outline-none focus:text-indigo-600"
          >
            How it works
          </a>
          <a
            href="#about"
            className="transition-colors hover:text-slate-900 focus:outline-none focus:text-indigo-600"
          >
            About
          </a>
        </nav>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onStartAnalysing}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
          >
            Start analysing
          </button>
        </div>
      </div>

      {/* Mobile navigation */}
      <nav
        aria-label="Mobile navigation"
        className="flex items-center justify-center gap-6 border-t border-slate-100 px-4 py-2 text-xs font-medium text-slate-600 md:hidden"
      >
        <a href="#top" className="hover:text-slate-900">
          Home
        </a>
        <a href="#how-it-works" className="hover:text-slate-900">
          How it works
        </a>
        <a href="#about" className="hover:text-slate-900">
          About
        </a>
      </nav>
    </header>
  );
}
