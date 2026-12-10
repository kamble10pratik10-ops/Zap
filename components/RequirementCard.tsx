import {
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  Quote,
  ShieldAlert,
  Lock,
  Clock,
} from "lucide-react";
import type {
  ConfirmedRequirement,
  UnclearRequirement,
  MissingInformation,
  QuoteImpact,
} from "@/types/analysis";

type RequirementCardProps =
  | { variant: "confirmed"; item: ConfirmedRequirement }
  | { variant: "unclear"; item: UnclearRequirement }
  | { variant: "missing"; item: MissingInformation };

function QuoteImpactBadge({ impact }: { impact: QuoteImpact }) {
  if (impact === "blocks_quote") {
    return (
      <span className="inline-flex items-center gap-1 rounded-md border border-rose-500/25 bg-rose-500/10 px-2 py-0.5 text-xs font-medium text-rose-300">
        <Lock className="h-3 w-3" aria-hidden="true" />
        <span>Blocks estimate</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-md border border-white/[0.1] bg-[#141518] px-2 py-0.5 text-xs font-medium text-zinc-300">
      <Clock className="h-3 w-3 text-zinc-400" aria-hidden="true" />
      <span>Can decide later</span>
    </span>
  );
}

export function RequirementCard(props: RequirementCardProps) {
  if (props.variant === "confirmed") {
    const { item } = props;
    return (
      <article className="flex flex-col justify-between rounded-xl border border-white/[0.08] bg-[#1C1D21] p-5 transition-colors hover:border-emerald-500/30">
        <div>
          <div className="flex items-start justify-between gap-3">
            <h4 className="text-[15px] font-semibold leading-snug text-zinc-100 sm:text-base">
              {item.title}
            </h4>
            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-300">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Confirmed</span>
            </span>
          </div>

          <p className="mt-2.5 text-[14px] leading-relaxed text-zinc-300">
            {item.description}
          </p>
        </div>

        <div className="mt-4 rounded-lg border border-white/[0.07] border-l-2 border-l-emerald-400 bg-[#141518] p-3">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400">
              <Quote className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
              <span>Client quotation</span>
            </span>
            {item.evidenceVerified ? (
              <span className="text-xs font-medium text-emerald-300">
                Exact match
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-300">
                <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Needs review</span>
              </span>
            )}
          </div>
          {item.evidenceVerified ? (
            <p className="mt-1.5 break-words text-[13px] italic leading-relaxed text-zinc-200">
              &ldquo;{item.evidence}&rdquo;
            </p>
          ) : (
            <p className="mt-1.5 text-[13px] text-amber-300">
              {item.evidenceNote ||
                "Quotation could not be verified verbatim in the original text."}
            </p>
          )}
        </div>
      </article>
    );
  }

  if (props.variant === "unclear") {
    const { item } = props;
    return (
      <article className="flex flex-col justify-between rounded-xl border border-white/[0.08] bg-[#1C1D21] p-5 transition-colors hover:border-amber-500/30">
        <div>
          <div className="flex items-start justify-between gap-3">
            <h4 className="text-[15px] font-semibold leading-snug text-zinc-100 sm:text-base">
              {item.title}
            </h4>
            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-xs font-semibold text-amber-300">
              <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Unclear</span>
            </span>
          </div>

          <div className="mt-2">
            <QuoteImpactBadge impact={item.quoteImpact} />
          </div>

          <div className="mt-3 rounded-lg border border-amber-500/20 border-l-2 border-l-amber-400 bg-[#141518] p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-amber-300">
                Original client wording
              </span>
              {!item.evidenceVerified && (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-300">
                  <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Needs review</span>
                </span>
              )}
            </div>
            {item.evidenceVerified ? (
              <p className="mt-1.5 break-words text-[14px] font-medium italic leading-relaxed text-zinc-100">
                &ldquo;{item.evidence}&rdquo;
              </p>
            ) : (
              <p className="mt-1.5 text-[13px] text-amber-200">
                {item.evidenceNote ||
                  "Original wording could not be matched verbatim."}
              </p>
            )}
          </div>

          <div className="mt-3.5 space-y-2 text-[13px] leading-relaxed text-zinc-300 sm:text-[14px]">
            <p>
              <span className="font-semibold text-zinc-100">
                Why it is unclear:{" "}
              </span>
              {item.reason}
            </p>
            <p>
              <span className="font-semibold text-zinc-100">
                What needs clarification:{" "}
              </span>
              {item.clarification}
            </p>
          </div>
        </div>

        <div className="mt-4 rounded-lg border border-white/[0.07] bg-[#141518] px-3.5 py-2.5">
          <p className="text-xs font-medium text-zinc-400">
            Suggested client question
          </p>
          <p className="mt-1 text-[13px] font-medium leading-relaxed text-zinc-100 sm:text-[14px]">
            {item.question}
          </p>
        </div>
      </article>
    );
  }

  const { item } = props;
  return (
    <article className="flex flex-col justify-between rounded-xl border border-white/[0.08] bg-[#1C1D21] p-5 transition-colors hover:border-rose-500/30">
      <div>
        <div className="flex items-start justify-between gap-3">
          <h4 className="text-[15px] font-semibold leading-snug text-zinc-100 sm:text-base">
            {item.field}
          </h4>
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-rose-500/30 bg-rose-500/10 px-2.5 py-0.5 text-xs font-semibold text-rose-300">
            <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Missing</span>
          </span>
        </div>

        <div className="mt-2 flex flex-wrap items-center gap-2">
          <span className="inline-block rounded-md border border-white/[0.08] bg-[#141518] px-2.5 py-0.5 text-xs font-medium text-zinc-300">
            Not specified in the request &mdash; To be confirmed
          </span>
          <QuoteImpactBadge impact={item.quoteImpact} />
        </div>

        <p className="mt-3 text-[13px] leading-relaxed text-zinc-300 sm:text-[14px]">
          <span className="font-semibold text-zinc-100">Why it matters: </span>
          {item.reason}
        </p>
      </div>

      <div className="mt-4 rounded-lg border border-rose-500/20 bg-[#141518] px-3.5 py-2.5">
        <p className="text-xs font-medium text-rose-300">
          Decision / Question required
        </p>
        <p className="mt-1 text-[13px] font-medium leading-relaxed text-zinc-100 sm:text-[14px]">
          {item.question}
        </p>
      </div>
    </article>
  );
}
