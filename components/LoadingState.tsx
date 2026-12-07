import { Loader2 } from "lucide-react";

export function LoadingState() {
  return (
    <section
      aria-live="polite"
      aria-busy="true"
      className="rounded-2xl border border-indigo-100 bg-white p-8 shadow-sm"
    >
      <div className="flex flex-col items-center justify-center text-center">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
          <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
        </div>
        <h2 className="text-lg font-semibold text-slate-900">
          Analysing your project request...
        </h2>
        <p className="mt-1.5 max-w-md text-sm text-slate-600">
          Separating explicit facts from vague wording, flagging missing
          decisions, and verifying exact quotations from your text.
        </p>

        <div className="mt-6 grid w-full max-w-xl grid-cols-1 gap-2.5 text-left text-xs text-slate-600 sm:grid-cols-3">
          <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
            1. Extracting confirmed facts
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
            2. Flagging unclear &amp; missing scope
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
            3. Building brief &amp; questions
          </div>
        </div>
      </div>
    </section>
  );
}
