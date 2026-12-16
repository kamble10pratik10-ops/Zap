"use client";

import { useMemo, useState } from "react";
import { Calculator, Copy, Download, CircleAlert } from "lucide-react";
import type { AnalysisResult } from "@/types/analysis";

type EstimateLine = { id: string; title: string; hours: number };

export function ProposalBuilder({ analysis }: { analysis: AnalysisResult }) {
  const confirmed = analysis.deliverables.filter((item) => item.sourceVerified);
  const blockers = [
    ...analysis.unclear.filter((item) => item.quoteImpact === "blocks_quote").map((item) => item.title),
    ...analysis.missing.filter((item) => item.quoteImpact === "blocks_quote").map((item) => item.field),
  ];
  const [hourlyRate, setHourlyRate] = useState(1500);
  const [contingency, setContingency] = useState(10);
  const [currency, setCurrency] = useState("INR");
  const [paymentTerms, setPaymentTerms] = useState("50% to start, 50% on approval");
  const [lines, setLines] = useState<EstimateLine[]>(() => confirmed.map((item, index) => ({ id: `${index}-${item.title}`, title: item.title, hours: 4 })));
  const [copied, setCopied] = useState(false);

  const subtotal = useMemo(() => lines.reduce((sum, item) => sum + Math.max(0, item.hours) * Math.max(0, hourlyRate), 0), [lines, hourlyRate]);
  const total = Math.round(subtotal * (1 + Math.max(0, contingency) / 100));
  const money = (amount: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency, maximumFractionDigits: 0 }).format(amount);
  const proposalText = [
    `PROJECT PROPOSAL — ${analysis.projectTitle}`,
    "",
    `Summary: ${analysis.summary}`,
    "",
    "CONFIRMED DELIVERABLES & ESTIMATE",
    ...lines.map((line) => `• ${line.title}: ${line.hours} hours × ${money(hourlyRate)}/hour = ${money(line.hours * hourlyRate)}`),
    `Subtotal: ${money(subtotal)}`,
    `Contingency (${contingency}%): ${money(total - subtotal)}`,
    `Estimated total: ${money(total)}`,
    `Payment terms: ${paymentTerms || "To be agreed"}`,
    "",
    "OPEN SCOPE BLOCKERS — NOT INCLUDED IN THIS ESTIMATE",
    ...(blockers.length ? blockers.map((item) => `• ${item}`) : ["• No quote blockers detected in the current analysis."]),
    "",
    "Estimate is based only on confirmed deliverables and the assumptions entered above. Open blockers may change the estimate after clarification.",
  ].join("\n");

  async function copyProposal() {
    try {
      await navigator.clipboard.writeText(proposalText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  function downloadProposal() {
    const blob = new Blob([proposalText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${analysis.projectTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "project"}-proposal.txt`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <section id="section-proposal" aria-labelledby="proposal-heading" className="scroll-mt-24 rounded-2xl border border-white/[0.08] bg-[#191A1E] p-5 sm:p-6">
      <div className="flex flex-col gap-3 border-b border-white/[0.08] pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-300"><Calculator className="h-5 w-5" aria-hidden="true" /></span>
          <div><h3 id="proposal-heading" className="text-lg font-semibold text-white sm:text-xl">Estimate &amp; Proposal</h3><p className="mt-0.5 text-[13px] text-zinc-400">Build a draft from verified, confirmed deliverables only. Your rates and hours are editable assumptions.</p></div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={copyProposal} className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-[#1C1D21] px-3 py-2 text-xs font-semibold text-zinc-200 hover:border-emerald-400/40"> <Copy className="h-3.5 w-3.5" />{copied ? "Copied" : "Copy proposal"}</button>
          <button type="button" onClick={downloadProposal} className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-500"><Download className="h-3.5 w-3.5" />Download .txt</button>
        </div>
      </div>

      {blockers.length > 0 && <div className="mt-4 flex gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-[13px] leading-relaxed text-amber-100"><CircleAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" /><p><strong>{blockers.length} open quote blocker{blockers.length === 1 ? "" : "s"}.</strong> They stay outside this estimate; clarify them before treating the total as final. {blockers.slice(0, 4).join(" · ")}</p></div>}

      {lines.length === 0 ? <p className="mt-4 rounded-xl border border-white/10 bg-[#141518] p-4 text-sm text-zinc-300">No deliverable has a verified source quote yet. Confirm a deliverable against the client request before estimating.</p> : <>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <label className="text-xs font-medium text-zinc-400">Hourly rate<input type="number" min="0" step="50" value={hourlyRate} onChange={(e) => setHourlyRate(Number(e.target.value) || 0)} className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#141518] px-3 py-2 text-sm text-white" /></label>
          <label className="text-xs font-medium text-zinc-400">Currency<select value={currency} onChange={(e) => setCurrency(e.target.value)} className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#141518] px-3 py-2 text-sm text-white"><option value="INR">INR (₹)</option><option value="USD">USD ($)</option><option value="EUR">EUR (€)</option><option value="GBP">GBP (£)</option></select></label>
          <label className="text-xs font-medium text-zinc-400">Contingency (%)<input type="number" min="0" max="100" step="1" value={contingency} onChange={(e) => setContingency(Math.min(100, Math.max(0, Number(e.target.value) || 0)))} className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#141518] px-3 py-2 text-sm text-white" /></label>
        </div>
        <div className="mt-4 space-y-2">{lines.map((line, index) => <div key={line.id} className="grid grid-cols-[1fr_90px_110px] items-center gap-3 rounded-xl border border-white/[0.08] bg-[#1C1D21] p-3"><div className="min-w-0"><p className="truncate text-sm font-medium text-zinc-100">{line.title}</p><p className="mt-1 truncate text-xs text-zinc-500">Source: “{confirmed[index]?.source}”</p></div><label className="text-[11px] text-zinc-400">Hours<input type="number" min="0" step="0.5" value={line.hours} onChange={(e) => setLines((prev) => prev.map((entry) => entry.id === line.id ? { ...entry, hours: Number(e.target.value) || 0 } : entry))} className="mt-1 w-full rounded-md border border-white/10 bg-[#141518] px-2 py-1.5 text-sm text-white" /></label><p className="text-right text-sm font-semibold text-zinc-100">{money(line.hours * hourlyRate)}</p></div>)}</div>
        <label className="mt-4 block text-xs font-medium text-zinc-400">Payment terms / estimate assumptions<textarea rows={2} value={paymentTerms} onChange={(e) => setPaymentTerms(e.target.value)} className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#141518] p-3 text-sm text-white" /></label>
        <div className="mt-4 flex flex-wrap items-end justify-between gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/[0.06] p-4"><div className="text-xs text-zinc-400">Subtotal {money(subtotal)} <span className="px-1">+</span> contingency {money(total - subtotal)}</div><div className="text-right"><p className="text-xs font-medium uppercase tracking-wide text-emerald-300">Draft estimate</p><p className="mt-1 text-2xl font-bold text-white">{money(total)}</p></div></div>
      </>}
      <p className="mt-3 text-[11px] leading-relaxed text-zinc-500">This is a planning estimate, not a binding quote. Hours, rates, currency, and terms are entered by the freelancer; the AI does not invent a price.</p>
    </section>
  );
}
