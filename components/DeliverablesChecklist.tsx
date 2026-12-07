"use client";

import { useState } from "react";
import { CheckSquare, Plus, Trash2, Clock } from "lucide-react";
import type { DeliverableItem, PendingDeliverable } from "@/types/analysis";
import {
  type EditableChecklistItem,
  formatChecklistAsText,
} from "@/lib/utils";
import { CopyButton } from "@/components/CopyButton";

interface DeliverablesChecklistProps {
  initialDeliverables: DeliverableItem[];
  pendingDeliverables: PendingDeliverable[];
}

export function DeliverablesChecklist({
  initialDeliverables,
  pendingDeliverables,
}: DeliverablesChecklistProps) {
  const [items, setItems] = useState<EditableChecklistItem[]>(() =>
    initialDeliverables.map((d, index) => ({
      id: `deliv-${index + 1}`,
      text: d.description ? `${d.title} — ${d.description}` : d.title,
      checked: false,
      source: d.sourceVerified ? d.source : undefined,
    }))
  );
  const [newItemText, setNewItemText] = useState("");

  function toggleItem(id: string) {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, checked: !item.checked } : item
      )
    );
  }

  function updateItemText(id: string, text: string) {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, text } : item))
    );
  }

  function removeItem(id: string) {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }

  function handleAddItem(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = newItemText.trim();
    if (!trimmed) return;

    setItems((prev) => [
      ...prev,
      {
        id: `deliv-custom-${Date.now()}`,
        text: trimmed,
        checked: false,
      },
    ]);
    setNewItemText("");
  }

  const completedCount = items.filter((item) => item.checked).length;

  return (
    <section
      aria-labelledby="deliverables-checklist-heading"
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-col gap-3 border-b border-slate-200 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-2.5">
          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
            <CheckSquare className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h3
              id="deliverables-checklist-heading"
              className="text-lg font-bold text-slate-900"
            >
              Deliverables Checklist
            </h3>
            <p className="text-xs text-slate-600">
              Confirmed deliverables only ({completedCount} of {items.length}{" "}
              checked). Edit, add, or remove items directly in your browser.
            </p>
          </div>
        </div>

        <CopyButton
          text={formatChecklistAsText(items, pendingDeliverables)}
          label="Copy Checklist"
          copiedLabel="Checklist Copied!"
        />
      </div>

      {/* Confirmed Checklist Items */}
      <div className="mt-4 space-y-2.5">
        {items.length > 0 ? (
          items.map((item) => (
            <div
              key={item.id}
              className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50/50 p-3 transition-colors focus-within:border-indigo-300 focus-within:bg-white"
            >
              <input
                type="checkbox"
                checked={item.checked}
                onChange={() => toggleItem(item.id)}
                aria-label={`Mark deliverable "${item.text}" as completed`}
                className="mt-1.5 h-4 w-4 shrink-0 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              <div className="min-w-0 flex-1">
                <input
                  type="text"
                  value={item.text}
                  onChange={(e) => updateItemText(item.id, e.target.value)}
                  aria-label="Deliverable item text"
                  className={`w-full rounded bg-transparent px-1.5 py-0.5 text-sm focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-400 ${
                    item.checked
                      ? "text-slate-400 line-through"
                      : "text-slate-800"
                  }`}
                />
                {item.source && (
                  <p className="mt-1 px-1.5 text-[11px] text-slate-500">
                    Source: &ldquo;{item.source}&rdquo;
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => removeItem(item.id)}
                aria-label={`Remove deliverable "${item.text}"`}
                className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 focus:outline-none focus:ring-2 focus:ring-rose-400"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          ))
        ) : (
          <p className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
            No confirmed deliverables yet. Add one below once confirmed with the
            client.
          </p>
        )}
      </div>

      {/* Add new deliverable item */}
      <form onSubmit={handleAddItem} className="mt-4 flex gap-2">
        <label htmlFor="new-deliverable-input" className="sr-only">
          Add a new deliverable
        </label>
        <input
          id="new-deliverable-input"
          type="text"
          value={newItemText}
          onChange={(e) => setNewItemText(e.target.value)}
          placeholder="Add a confirmed deliverable..."
          className="flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
        />
        <button
          type="submit"
          disabled={!newItemText.trim()}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-slate-50 px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add</span>
        </button>
      </form>

      {/* Unresolved Deliverables — Kept strictly separate */}
      <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50/50 p-4">
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 text-amber-700" aria-hidden="true" />
          <h4 className="text-sm font-bold text-amber-900">
            To be confirmed (Not yet agreed deliverables)
          </h4>
        </div>
        <p className="mt-1 text-xs text-amber-800">
          These items require client confirmation before being added as agreed
          tasks.
        </p>

        {pendingDeliverables.length > 0 ? (
          <ul className="mt-3 space-y-2">
            {pendingDeliverables.map((pending, index) => (
              <li
                key={`${pending.item}-${index}`}
                className="rounded-lg border border-amber-200/80 bg-white px-3 py-2 text-xs text-slate-700"
              >
                <span className="font-semibold text-slate-900">
                  {pending.item}:{" "}
                </span>
                {pending.reason}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-xs text-amber-800">
            No unresolved deliverable decisions detected.
          </p>
        )}
      </div>
    </section>
  );
}
