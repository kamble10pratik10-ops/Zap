"use client";

import { useMemo, useSyncExternalStore } from "react";
import Link from "next/link";
import { AlertCircle, ArrowLeft, FileCheck2 } from "lucide-react";
import { decodeSharePayload } from "@/lib/share";
import { ClientApprovalView } from "@/components/ClientApprovalView";

function subscribeToLocation(callback: () => void) {
  window.addEventListener("hashchange", callback);
  window.addEventListener("popstate", callback);
  return () => {
    window.removeEventListener("hashchange", callback);
    window.removeEventListener("popstate", callback);
  };
}

function getLocationSnapshot(): string {
  return `${window.location.hash}|${window.location.search}`;
}

function getServerSnapshot(): string {
  return "__ssr__";
}

export default function ReviewPage() {
  const locationKey = useSyncExternalStore(
    subscribeToLocation,
    getLocationSnapshot,
    getServerSnapshot
  );

  const payload = useMemo(() => {
    if (locationKey === "__ssr__") return null;
    const [hash, search] = locationKey.split("|");
    const hashMatch = (hash || "").match(/d=([^&]+)/);
    const searchParams = new URLSearchParams(search || "");
    const encoded = hashMatch?.[1] || searchParams.get("d") || "";
    return decodeSharePayload(encoded);
  }, [locationKey]);

  if (locationKey === "__ssr__") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#111214] p-6 text-zinc-300">
        Loading shared brief...
      </div>
    );
  }

  if (!payload) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#111214] px-4 text-center text-zinc-100">
        <div className="max-w-md rounded-2xl border border-white/[0.08] bg-[#191A1E] p-7">
          <div className="mx-auto mb-4 flex h-11 w-11 items-center justify-center rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-300">
            <AlertCircle className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="flex items-center justify-center gap-2 text-sm font-semibold text-zinc-300">
            <FileCheck2 className="h-4 w-4 text-[#B8AAFF]" aria-hidden="true" />
            <span>BriefReady</span>
          </div>
          <h1 className="mt-2 text-xl font-bold text-white">
            Approval link is missing or invalid
          </h1>
          <p className="mt-2 text-[14px] leading-relaxed text-zinc-400">
            Ask your developer to generate a fresh approval link from
            BriefReady, or open the main workspace to analyse a project request.
          </p>
          <Link
            href="/"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#6545F5] px-5 py-2.5 text-[14px] font-semibold text-white transition-colors hover:bg-[#785BF7]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Go to BriefReady</span>
          </Link>
        </div>
      </div>
    );
  }

  return <ClientApprovalView payload={payload} />;
}
