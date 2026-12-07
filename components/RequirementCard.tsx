import {
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  Quote,
  ShieldAlert,
} from "lucide-react";
import type {
  ConfirmedRequirement,
  UnclearRequirement,
  MissingInformation,
} from "@/types/analysis";

type RequirementCardProps =
  | { variant: "confirmed"; item: ConfirmedRequirement }
  | { variant: "unclear"; item: UnclearRequirement }
  | { variant: "missing"; item: MissingInformation };

export function RequirementCard(props: RequirementCardProps) {
  if (props.variant === "confirmed") {
    const { item } = props;
    return (
      <article className="flex flex-col justify-between rounded-xl border border-emerald-200 bg-white p-4 shadow-2xs">
        <div>
          <div className="flex items-start justify-between gap-2">
            <h4 className="text-sm font-semibold text-slate-900">
              {item.title}
            </h4>
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Confirmed</span>
            </span>
          </div>

          <p className="mt-2 text-sm leading-relaxed text-slate-700">
            {item.description}
          </p>
        </div>

        <div className="mt-3.5 rounded-lg border border-slate-200 bg-slate-50 p-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              <Quote className="h-3 w-3" aria-hidden="true" />
              <span>Source quotation</span>
            </span>
            {item.evidenceVerified ? (
              <span className="text-[11px] font-medium text-emerald-700">
                Exact match
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-700">
                <ShieldAlert className="h-3 w-3" aria-hidden="true" />
                <span>Needs review</span>
              </span>
            )}
          </div>
          {item.evidenceVerified ? (
            <p className="mt-1 break-words text-xs italic text-slate-700">
              &ldquo;{item.evidence}&rdquo;
            </p>
          ) : (
            <p className="mt-1 text-xs text-amber-800">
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
      <article className="flex flex-col justify-between rounded-xl border border-amber-200 bg-white p-4 shadow-2xs">
        <div>
          <div className="flex items-start justify-between gap-2">
            <h4 className="text-sm font-semibold text-slate-900">
              {item.title}
            </h4>
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
              <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Unclear</span>
            </span>
          </div>

          <div className="mt-3 rounded-lg border border-amber-100 bg-amber-50/50 p-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wide text-amber-800">
                Original wording
              </span>
              {!item.evidenceVerified && (
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-700">
                  <ShieldAlert className="h-3 w-3" aria-hidden="true" />
                  <span>Needs review</span>
                </span>
              )}
            </div>
            {item.evidenceVerified ? (
              <p className="mt-1 break-words text-xs italic text-slate-800">
                &ldquo;{item.evidence}&rdquo;
              </p>
            ) : (
              <p className="mt-1 text-xs text-amber-900">
                {item.evidenceNote ||
                  "Original wording could not be matched verbatim."}
              </p>
            )}
          </div>

          <div className="mt-3 space-y-2 text-xs leading-relaxed text-slate-700">
            <p>
              <span className="font-semibold text-slate-900">
                Why it is unclear:{" "}
              </span>
              {item.reason}
            </p>
            <p>
              <span className="font-semibold text-slate-900">
                What needs clarification:{" "}
              </span>
              {item.clarification}
            </p>
          </div>
        </div>

        <div className="mt-3.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            Suggested client question
          </p>
          <p className="mt-1 text-xs font-medium text-slate-800">
            {item.question}
          </p>
        </div>
      </article>
    );
  }

  const { item } = props;
  return (
    <article className="flex flex-col justify-between rounded-xl border border-rose-200 bg-white p-4 shadow-2xs">
      <div>
        <div className="flex items-start justify-between gap-2">
          <h4 className="text-sm font-semibold text-slate-900">{item.field}</h4>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-800">
            <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Missing</span>
          </span>
        </div>

        <p className="mt-1.5 inline-block rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
          Not specified in the request &middot; To be confirmed
        </p>

        <p className="mt-2.5 text-xs leading-relaxed text-slate-700">
          <span className="font-semibold text-slate-900">
            Why it matters:{" "}
          </span>
          {item.reason}
        </p>
      </div>

      <div className="mt-3.5 rounded-lg border border-rose-100 bg-rose-50/50 px-3 py-2">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-rose-800">
          Decision / Question required
        </p>
        <p className="mt-1 text-xs font-medium text-slate-800">
          {item.question}
        </p>
      </div>
    </article>
  );
}
