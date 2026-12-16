"use client";

import { useMemo, useRef, useState, useSyncExternalStore } from "react";
import { History, LockKeyhole, ShieldCheck, Trash2 } from "lucide-react";
import type { AnalysisResult, ClientQuestion, ProjectBriefData } from "@/types/analysis";

const STORAGE_KEY = "briefready-encrypted-history-v1";
const ITERATIONS = 250_000;
const BRIEF_FIELDS: Array<keyof ProjectBriefData> = ["projectOverview", "projectObjective", "confirmedRequirements", "deliverables", "constraintsAndDates", "rolesAndResponsibilities", "pendingDecisions", "definitionOfDone"];
function subscribeVault(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("briefready-vault-change", callback);
  return () => { window.removeEventListener("storage", callback); window.removeEventListener("briefready-vault-change", callback); };
}
function getVaultSnapshot() { try { return Boolean(localStorage.getItem(STORAGE_KEY)); } catch { return false; } }
function getServerVaultSnapshot() { return false; }

type Snapshot = { id: string; createdAt: string; note: string; projectTitle: string; summary: string; originalRequest: string; brief: ProjectBriefData; deliverables: string[]; questions: ClientQuestion[] };
type Approval = { id: string; approvedBy: string; approvedAt: string; snapshotId: string };
type Vault = { salt: string; iv: string; ciphertext: string; iterations: number };
type VaultData = { snapshots: Snapshot[]; approvals: Approval[] };

const toBase64 = (data: Uint8Array) => {
  let binary = "";
  for (let offset = 0; offset < data.length; offset += 32_768) binary += String.fromCharCode(...data.subarray(offset, offset + 32_768));
  return btoa(binary);
};
const fromBase64 = (value: string) => Uint8Array.from(atob(value), (char) => char.charCodeAt(0));

async function deriveKey(passphrase: string, salt: Uint8Array) {
  const material = await crypto.subtle.importKey("raw", new TextEncoder().encode(passphrase), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey({ name: "PBKDF2", salt: new Uint8Array(salt).buffer as ArrayBuffer, iterations: ITERATIONS, hash: "SHA-256" }, material, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
}

async function encryptVault(data: VaultData, key: CryptoKey, salt: Uint8Array): Promise<Vault> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encrypted = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(JSON.stringify(data)));
  return { salt: toBase64(salt), iv: toBase64(iv), ciphertext: toBase64(new Uint8Array(encrypted)), iterations: ITERATIONS };
}

async function decryptVault(vault: Vault, passphrase: string): Promise<{ data: VaultData; key: CryptoKey; salt: Uint8Array }> {
  const salt = fromBase64(vault.salt);
  const key = await deriveKey(passphrase, salt);
  const plaintext = await crypto.subtle.decrypt({ name: "AES-GCM", iv: fromBase64(vault.iv) }, key, fromBase64(vault.ciphertext));
  const parsed = JSON.parse(new TextDecoder().decode(plaintext)) as VaultData;
  if (!Array.isArray(parsed.snapshots) || !Array.isArray(parsed.approvals)) throw new Error("Invalid project history.");
  return { data: parsed, key, salt };
}

export function ProjectHistory({ analysis, originalRequest, brief, deliverables, questions }: {
  analysis: AnalysisResult; originalRequest: string; brief: ProjectBriefData; deliverables: string[]; questions: ClientQuestion[];
}) {
  const vaultExists = useSyncExternalStore(subscribeVault, getVaultSnapshot, getServerVaultSnapshot);
  const [unlocked, setUnlocked] = useState(false);
  const [key, setKey] = useState<CryptoKey | null>(null);
  const [salt, setSalt] = useState<Uint8Array | null>(null);
  const [snapshots, setSnapshots] = useState<Snapshot[]>([]);
  const [approvals, setApprovals] = useState<Approval[]>([]);
  const [passphrase, setPassphrase] = useState("");
  const [confirmPassphrase, setConfirmPassphrase] = useState("");
  const [note, setNote] = useState("");
  const [approvedBy, setApprovedBy] = useState("");
  const [error, setError] = useState("");
  const [savedMessage, setSavedMessage] = useState("");
  const [busyAction, setBusyAction] = useState<
    "create" | "unlock" | "save" | "approve" | null
  >(null);
  const inFlightRef = useRef(false);

  const currentDraft = useMemo<Omit<Snapshot, "id" | "createdAt" | "note">>(() => ({
    projectTitle: analysis.projectTitle, summary: analysis.summary, originalRequest,
    brief, deliverables, questions,
  }), [analysis.projectTitle, analysis.summary, originalRequest, brief, deliverables, questions]);

  async function createVault() {
    if (inFlightRef.current) return;
    if (passphrase.length < 8) { setError("Use a passphrase with at least 8 characters."); return; }
    if (passphrase !== confirmPassphrase) { setError("The passphrases do not match."); return; }
    inFlightRef.current = true;
    setBusyAction("create");
    setError("");
    try {
      const nextSalt = crypto.getRandomValues(new Uint8Array(16));
      const nextKey = await deriveKey(passphrase, nextSalt);
      const initial = { ...currentDraft, id: crypto.randomUUID(), createdAt: new Date().toISOString(), note: "Initial saved version" };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(await encryptVault({ snapshots: [initial], approvals: [] }, nextKey, nextSalt)));
      window.dispatchEvent(new Event("briefready-vault-change")); setKey(nextKey); setSalt(nextSalt); setSnapshots([initial]); setApprovals([]); setUnlocked(true); setPassphrase(""); setConfirmPassphrase(""); setError(""); setSavedMessage("Encrypted project history enabled and first version saved.");
    } catch { setError("Could not create encrypted history in this browser."); }
    finally { inFlightRef.current = false; setBusyAction(null); }
  }

  async function unlockVault() {
    if (inFlightRef.current) return;
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) { window.dispatchEvent(new Event("briefready-vault-change")); setError("Saved history was not found."); return; }
    inFlightRef.current = true;
    setBusyAction("unlock");
    setError("");
    try {
      const opened = await decryptVault(JSON.parse(raw) as Vault, passphrase);
      setKey(opened.key); setSalt(opened.salt); setSnapshots(opened.data.snapshots); setApprovals(opened.data.approvals); setUnlocked(true); setPassphrase(""); setError("");
    } catch { setError("That passphrase did not unlock this project history."); }
    finally { inFlightRef.current = false; setBusyAction(null); }
  }

  async function persist(nextSnapshots: Snapshot[], nextApprovals: Approval[], successLabel = "Saved on this device.") {
    if (!key || !salt) return false;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(await encryptVault({ snapshots: nextSnapshots.slice(-30), approvals: nextApprovals }, key, salt)));
      setSnapshots(nextSnapshots.slice(-30)); setApprovals(nextApprovals); setSavedMessage(successLabel); window.setTimeout(() => setSavedMessage(""), 2500); return true;
    } catch { setError("Could not save. Browser storage may be full; export or clear older data."); return false; }
  }

  async function saveVersion() {
    if (inFlightRef.current) return;
    const cleanNote = note.trim();
    const next = { ...currentDraft, id: crypto.randomUUID(), createdAt: new Date().toISOString(), note: cleanNote || "Saved working version" };
    const previous = snapshots[snapshots.length - 1];
    if (previous && !cleanNote && JSON.stringify({ ...previous, id: "", createdAt: "", note: "" }) === JSON.stringify({ ...next, id: "", createdAt: "", note: "" })) { setError(""); setSavedMessage("No content changes since the last saved version."); return; }
    inFlightRef.current = true;
    setBusyAction("save");
    setError("");
    try {
      if (await persist([...snapshots, next], approvals, "Version saved on this device.")) setNote("");
    } finally { inFlightRef.current = false; setBusyAction(null); }
  }

  async function recordApproval() {
    if (inFlightRef.current) return;
    if (!approvedBy.trim() || snapshots.length === 0) { setError("Enter who approved the latest saved version."); return; }
    inFlightRef.current = true;
    setBusyAction("approve");
    setError("");
    try {
      const event = { id: crypto.randomUUID(), approvedBy: approvedBy.trim(), approvedAt: new Date().toISOString(), snapshotId: snapshots[snapshots.length - 1].id };
      if (await persist(snapshots, [...approvals, event], "Approval recorded locally.")) setApprovedBy("");
    } finally { inFlightRef.current = false; setBusyAction(null); }
  }

  function lockVault() { setUnlocked(false); setKey(null); setSalt(null); setSnapshots([]); setApprovals([]); }
  function deleteVault() { if (!window.confirm("Permanently delete encrypted history stored in this browser?")) return; localStorage.removeItem(STORAGE_KEY); window.dispatchEvent(new Event("briefready-vault-change")); lockVault(); setError(""); setSavedMessage("Encrypted local history deleted."); }

  const latest = snapshots[snapshots.length - 1];
  const previous = snapshots.length > 1 ? snapshots[snapshots.length - 2] : null;
  const changes = latest ? BRIEF_FIELDS.filter((field) => latest.brief[field] !== brief[field]) : [];
  const savedChanges = previous && latest ? BRIEF_FIELDS.filter((field) => previous.brief[field] !== latest.brief[field]) : [];
  const savedDeliverablesChanged = Boolean(previous && latest && JSON.stringify(previous.deliverables) !== JSON.stringify(latest.deliverables));
  const savedQuestionsChanged = Boolean(previous && latest && JSON.stringify(previous.questions) !== JSON.stringify(latest.questions));
  const savedSourceChanged = Boolean(previous && latest && previous.originalRequest !== latest.originalRequest);
  const currentQuestionsChanged = Boolean(latest && JSON.stringify(latest.questions) !== JSON.stringify(questions));

  return <section id="section-history" aria-labelledby="history-heading" className="scroll-mt-24 rounded-2xl border border-white/[0.08] bg-[#191A1E] p-5 sm:p-6">
    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/[0.08] pb-4"><div className="flex items-start gap-3"><span className="mt-0.5 flex h-9 w-9 items-center justify-center rounded-xl border border-sky-500/30 bg-sky-500/10 text-sky-300"><History className="h-5 w-5" aria-hidden="true" /></span><div><h3 id="history-heading" className="text-lg font-semibold text-white sm:text-xl">Private Project History</h3><p className="mt-0.5 text-[13px] text-zinc-400">Opt-in encrypted versions, corrections, comparisons, and approval records.</p></div></div>{unlocked && <button type="button" onClick={lockVault} className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#1C1D21] px-3 py-2 text-xs font-semibold text-zinc-300 hover:text-white"><LockKeyhole className="h-3.5 w-3.5" />Lock history</button>}</div>
    <div className="mt-3 flex gap-2 rounded-xl border border-sky-500/20 bg-sky-500/[0.06] p-3 text-xs leading-relaxed text-sky-100"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-sky-300" /><p>History is off until you enable it. When enabled, it is encrypted in this browser with your passphrase and never sent to our server. If you forget the passphrase, we cannot recover it. This protects stored history on this device; use device security for broader account protection.</p></div>

    {!unlocked ? <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end"><label className="text-xs font-medium text-zinc-400">{vaultExists ? "History passphrase" : "Create a passphrase (8+ characters)"}<input type="password" autoComplete="new-password" disabled={busyAction !== null} value={passphrase} onChange={(e) => setPassphrase(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && vaultExists) void unlockVault(); }} className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#141518] px-3 py-2.5 text-sm text-white disabled:opacity-60" /></label>{!vaultExists && <label className="text-xs font-medium text-zinc-400">Confirm passphrase<input type="password" autoComplete="new-password" disabled={busyAction !== null} value={confirmPassphrase} onChange={(e) => setConfirmPassphrase(e.target.value)} className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#141518] px-3 py-2.5 text-sm text-white disabled:opacity-60" /></label>}<button type="button" disabled={busyAction !== null} onClick={() => void (vaultExists ? unlockVault() : createVault())} className="rounded-lg bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sky-500 disabled:cursor-not-allowed disabled:opacity-50">{busyAction === "unlock" ? "Unlocking..." : busyAction === "create" ? "Enabling..." : vaultExists ? "Unlock history" : "Enable & save"}</button></div> : <>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row"><label className="flex-1 text-xs font-medium text-zinc-400">Correction note<input value={note} disabled={busyAction !== null} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Client confirmed two rounds of revisions" className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#141518] px-3 py-2.5 text-sm text-white placeholder:text-zinc-600 disabled:opacity-60" /></label><button type="button" disabled={busyAction !== null} onClick={() => void saveVersion()} className="self-end rounded-lg bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sky-500 disabled:cursor-not-allowed disabled:opacity-50">{busyAction === "save" ? "Saving..." : "Save version"}</button></div>
      <div className="mt-4 grid gap-4 lg:grid-cols-2"><div className="rounded-xl border border-white/[0.08] bg-[#141518] p-4"><h4 className="text-sm font-semibold text-white">Version trail <span className="ml-1 text-xs font-normal text-zinc-500">({snapshots.length})</span></h4>{latest && <div className="mt-3"><p className="text-xs text-zinc-400">Current edits vs latest saved version:</p>{changes.length || latest.originalRequest !== originalRequest || JSON.stringify(latest.deliverables) !== JSON.stringify(deliverables) || currentQuestionsChanged ? <ul className="mt-2 space-y-1 text-xs text-sky-200">{changes.map((field) => <li key={field}>• Updated {field.replace(/[A-Z]/g, (c) => ` ${c.toLowerCase()}`)}</li>)}{JSON.stringify(latest.deliverables) !== JSON.stringify(deliverables) && <li>• Deliverables checklist changed</li>}{currentQuestionsChanged && <li>• Client questions changed</li>}{latest.originalRequest !== originalRequest && <li>• Original client source changed</li>}</ul> : <p className="mt-1 text-xs text-zinc-500">No unsaved edits in the current draft.</p>}</div>}{previous && latest && <details className="mt-3 rounded-lg border border-white/[0.07] bg-[#1C1D21] p-3"><summary className="cursor-pointer text-xs font-semibold text-sky-200">Compare v{snapshots.length - 1} → v{snapshots.length}</summary>{savedChanges.length || savedDeliverablesChanged || savedQuestionsChanged || savedSourceChanged ? <ul className="mt-2 space-y-2">{savedChanges.map((field) => <li key={field} className="text-xs"><span className="font-semibold text-zinc-200">{field.replace(/[A-Z]/g, (c) => ` ${c.toLowerCase()}`)}</span><p className="mt-1 text-zinc-500">Before: {previous.brief[field] || "(empty)"}</p><p className="mt-1 text-sky-100">After: {latest.brief[field] || "(empty)"}</p></li>)}{savedDeliverablesChanged && <li className="text-xs"><span className="font-semibold text-zinc-200">Deliverables</span><p className="mt-1 text-zinc-500">Before: {previous.deliverables.join(" · ") || "(none)"}</p><p className="mt-1 text-sky-100">After: {latest.deliverables.join(" · ") || "(none)"}</p></li>}{savedQuestionsChanged && <li className="text-xs"><span className="font-semibold text-zinc-200">Client questions</span><p className="mt-1 text-zinc-500">Before: {previous.questions.map((item) => item.question).join(" · ") || "(none)"}</p><p className="mt-1 text-sky-100">After: {latest.questions.map((item) => item.question).join(" · ") || "(none)"}</p></li>}{savedSourceChanged && <li className="text-xs"><span className="font-semibold text-zinc-200">Original source</span><p className="mt-1 text-zinc-500">The request text changed between these versions.</p></li>}</ul> : <p className="mt-2 text-xs text-zinc-500">Project content matches between versions. Correction note: {latest.note}.</p>}</details>}{snapshots.length === 1 && <p className="mt-2 text-xs text-zinc-500">Save a corrected version to compare before and after.</p>}
        <ol className="mt-3 max-h-48 space-y-2 overflow-y-auto">{[...snapshots].reverse().map((item, index) => <li key={item.id} className="rounded-lg border border-white/[0.07] bg-[#1C1D21] p-2.5"><p className="text-xs font-semibold text-zinc-200">v{snapshots.length - index} · {item.note}</p><p className="mt-1 text-[11px] text-zinc-500">{new Date(item.createdAt).toLocaleString()} · {item.projectTitle}</p></li>)}</ol>
      </div>
      <div className="rounded-xl border border-white/[0.08] bg-[#141518] p-4"><h4 className="text-sm font-semibold text-white">Approval record</h4><p className="mt-1 text-xs leading-relaxed text-zinc-400">Record client approval against the latest saved version. This records your confirmation locally; it does not independently verify the client&apos;s identity.</p><div className="mt-3 flex gap-2"><input value={approvedBy} disabled={busyAction !== null} onChange={(e) => setApprovedBy(e.target.value)} placeholder="Approver name or role" className="min-w-0 flex-1 rounded-lg border border-white/10 bg-[#1C1D21] px-3 py-2 text-sm text-white placeholder:text-zinc-600 disabled:opacity-60" /><button type="button" disabled={!latest || busyAction !== null} onClick={() => void recordApproval()} className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-200 disabled:cursor-not-allowed disabled:opacity-40">{busyAction === "approve" ? "Recording..." : "Record approval"}</button></div>{approvals.length > 0 && <ul className="mt-3 space-y-2">{[...approvals].reverse().map((item) => <li key={item.id} className="rounded-lg border border-emerald-500/15 bg-emerald-500/[0.04] p-2.5 text-xs text-zinc-300"><span className="font-semibold text-emerald-200">{item.approvedBy}</span> approved {snapshots.findIndex((snapshot) => snapshot.id === item.snapshotId) + 1 > 0 ? `version ${snapshots.findIndex((snapshot) => snapshot.id === item.snapshotId) + 1}` : "a saved version"}<span className="block mt-1 text-[11px] text-zinc-500">{new Date(item.approvedAt).toLocaleString()}</span></li>)}</ul>}</div></div>
      </>}
    {error && <p role="alert" className="mt-3 text-xs text-rose-300">{error}</p>}{savedMessage && <p role="status" className="mt-3 text-xs text-emerald-300">{savedMessage}</p>}
    {vaultExists && <button type="button" onClick={deleteVault} className="mt-4 inline-flex items-center gap-1.5 text-xs text-rose-300 hover:text-rose-200"><Trash2 className="h-3.5 w-3.5" />Delete all encrypted history from this browser</button>}
  </section>;
}
