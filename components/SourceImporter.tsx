"use client";

import { useRef, useState } from "react";
import { FileAudio2, FileText, Upload, X } from "lucide-react";
import { MAX_REQUEST_LENGTH } from "@/lib/schemas";

export type ImportedSource = { id: string; name: string; kind: string; block: string };

export function SourceImporter({ disabled, onAppend, sources, onSourcesChange, onRemove }: {
  disabled: boolean;
  onAppend: (text: string) => void;
  sources: ImportedSource[];
  onSourcesChange: (sources: ImportedSource[]) => void;
  onRemove: (source: ImportedSource) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const inFlightRef = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function importFiles(files: FileList | null) {
    if (!files?.length || inFlightRef.current) return;
    inFlightRef.current = true;
    setBusy(true);
    setError("");
    const additions: ImportedSource[] = [];
    const blocks: string[] = [];
    try {
      for (const file of Array.from(files)) {
        const ext = file.name.toLowerCase().split(".").pop() || "";
        const isAudio = file.type.startsWith("audio/") || ["wav", "mp3", "m4a", "ogg", "webm", "aac", "flac"].includes(ext);
        const isPdf = file.type === "application/pdf" || ext === "pdf";
        let extracted: string;
        let kind: string;
        if (isAudio || isPdf) {
          const form = new FormData();
          form.append("file", file);
          const response = await fetch("/api/extract-source", { method: "POST", body: form });
          const payload = await response.json().catch(() => null) as { success?: boolean; text?: string; error?: string } | null;
          if (!response.ok || !payload?.success || !payload.text) throw new Error(payload?.error || `Could not read ${file.name}.`);
          extracted = payload.text;
          kind = isAudio ? "Voice transcript" : "PDF text extraction";
        } else if (["txt", "md", "markdown", "eml", "csv", "html", "htm", "log"].includes(ext) || file.type.startsWith("text/")) {
          extracted = await file.text();
          if (["html", "htm"].includes(ext)) extracted = extracted.replace(/<\s*br\s*\/?\s*>/gi, "\n").replace(/<\/(p|div|li|h[1-6])\s*>/gi, "\n").replace(/<[^>]*>/g, " ").replace(/&nbsp;/gi, " ").replace(/&amp;/gi, "&").replace(/&lt;/gi, "<").replace(/&gt;/gi, ">");
          if (ext === "eml") extracted = extracted.replace(/\r\n/g, "\n");
          kind = ext === "eml" ? "Email" : "Text attachment";
        } else {
          throw new Error(`${file.name}: use .eml, .txt, .md, .csv, .html, .pdf, or an audio file.`);
        }
        const cleaned = extracted.trim();
        if (!cleaned) throw new Error(`${file.name} did not contain readable text.`);
        const block = `\n\n===== SOURCE: ${file.name} (${kind}) =====\n${cleaned}\n===== END SOURCE: ${file.name} =====`;
        blocks.push(block);
        additions.push({ id: `${Date.now()}-${Math.random()}`, name: file.name, kind, block });
      }
      onAppend(blocks.join(""));
      onSourcesChange([...sources, ...additions]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to import that file.");
    } finally {
      inFlightRef.current = false;
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  const removeSource = (id: string) => {
    const removed = sources.find((source) => source.id === id);
    if (removed) onRemove(removed);
    onSourcesChange(sources.filter((source) => source.id !== id));
  };

  return <div className="mt-4 rounded-xl border border-white/[0.08] bg-[#141518] p-3.5">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-start gap-2.5"><span className="mt-0.5 text-[#B8AAFF]" aria-hidden="true"><Upload className="h-4 w-4" /></span><div><p className="text-[13px] font-semibold text-zinc-200">Add source material</p><p className="mt-0.5 text-xs text-zinc-500">Emails and text attachments stay verbatim. PDF and voice files are extracted into attributed source blocks.</p></div></div>
      <label className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border border-white/10 bg-[#1C1D21] px-3 py-2 text-xs font-semibold text-zinc-200 hover:border-[#6545F5]/50 ${disabled || busy ? "pointer-events-none opacity-50" : ""}`}><input ref={inputRef} type="file" multiple accept=".eml,.txt,.md,.markdown,.csv,.html,.htm,.log,.pdf,audio/*,.wav,.mp3,.m4a,.ogg,.webm,.aac" className="sr-only" disabled={disabled || busy} onChange={(e) => void importFiles(e.target.files)} /><span>{busy ? "Reading sources…" : "Choose files"}</span></label>
    </div>
    {error && <p role="alert" className="mt-2 text-xs text-rose-300">{error}</p>}
    {sources.length > 0 && <ul className="mt-3 flex flex-wrap gap-2">{sources.map((source) => <li key={source.id} className="inline-flex max-w-full items-center gap-2 rounded-lg border border-white/[0.08] bg-[#1C1D21] px-2.5 py-1.5 text-xs text-zinc-300"><span aria-hidden="true">{source.kind === "Voice transcript" ? <FileAudio2 className="h-3.5 w-3.5 text-emerald-300" /> : <FileText className="h-3.5 w-3.5 text-[#B8AAFF]" />}</span><span className="max-w-[220px] truncate" title={source.name}>{source.name}</span><button type="button" aria-label={`Remove ${source.name}`} onClick={() => removeSource(source.id)} className="rounded p-0.5 text-zinc-500 hover:text-white"><X className="h-3.5 w-3.5" /></button></li>)}</ul>}
    <p className="mt-2 text-[11px] text-zinc-600">Imported text counts toward the {MAX_REQUEST_LENGTH.toLocaleString()} character limit. Review PDF and voice-note extraction against the original; uploaded files are processed and not retained by BriefReady.</p>
  </div>;
}
