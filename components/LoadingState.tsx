import { Loader2 } from "lucide-react";

export function LoadingState() {
  return (
    <section
      aria-live="polite"
      aria-busy="true"
      className="animate-fade-in-up rounded-2xl border border-[#6545F5]/30 bg-[#191A1E] p-7 sm:p-8"
    >
      <div className="flex flex-col items-center justify-center text-center">
        <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl border border-[#6545F5]/30 bg-[#6545F5]/15 text-[#9B87FF]">
          <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
        </div>
        <h2 className="text-lg font-semibold text-zinc-100">
          Analysing your project request...
        </h2>
        <p className="mt-1.5 max-w-md text-[14px] text-zinc-400">
          Separating explicit facts from subjective wording, detecting missing
          decisions, and verifying exact quotations.
        </p>

        <div className="mt-6 grid w-full max-w-2xl grid-cols-1 gap-2.5 text-left text-[13px] text-zinc-300 sm:grid-cols-3">
          <div className="rounded-xl border border-white/[0.07] bg-[#141518] px-3.5 py-2.5">
            1. Extracting confirmed facts
          </div>
          <div className="rounded-xl border border-white/[0.07] bg-[#141518] px-3.5 py-2.5">
            2. Flagging unclear &amp; missing scope
          </div>
          <div className="rounded-xl border border-white/[0.07] bg-[#141518] px-3.5 py-2.5">
            3. Drafting brief &amp; questions
          </div>
        </div>
      </div>
    </section>
  );
}
