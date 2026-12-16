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
  initialItems?: EditableChecklistItem[] | null;
  pendingDeliverables: PendingDeliverable[];
  onDeliverablesChange?: (items: string[]) => void;
  onItemsChange?: (items: EditableChecklistItem[]) => void;
}

export function DeliverablesChecklist({
  initialDeliverables,
  initialItems,
  pendingDeliverables,
  onDeliverablesChange,
  onItemsChange,
}: DeliverablesChecklistProps) {
  const [items, setItems] = useState<EditableChecklistItem[]>(() =>
    initialItems && initialItems.length > 0
      ? initialItems
      : initialDeliverables.map((d, index) => ({
          id: `deliv-${index + 1}`,
          text: d.description ? `${d.title} — ${d.description}` : d.title,
          checked: false,
          source: d.sourceVerified ? d.source : undefined,
          isCustom: false,
        }))
  );
  const [newItemText, setNewItemText] = useState("");

  function updateItems(
    updater: (prev: EditableChecklistItem[]) => EditableChecklistItem[]
  ) {
    setItems((prev) => {
      const next = updater(prev);
      onDeliverablesChange?.(next.map((item) => item.text));
      onItemsChange?.(next);
      return next;
    });
  }

  function toggleItem(id: string) {
    updateItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, checked: !item.checked } : item
      )
    );
  }

  function updateItemText(id: string, text: string) {
    updateItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, text } : item))
    );
  }

  function removeItem(id: string) {
    updateItems((prev) => prev.filter((item) => item.id !== id));
  }

  function handleAddItem(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = newItemText.trim();
    if (!trimmed) return;

    updateItems((prev) => [
      ...prev,
      {
        id: `deliv-custom-${Date.now()}`,
        text: trimmed,
        checked: false,
        isCustom: true,
      },
    ]);
    setNewItemText("");
  }

  const completedCount = items.filter((item) => item.checked).length;

  return (
    <section
      id="section-deliverables"
      aria-labelledby="deliverables-checklist-heading"
      className="flex scroll-mt-24 flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#191A1E] p-5 sm:p-6"
    >
      <div>
        <div className="flex flex-col gap-3 border-b border-white/[0.08] pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-300">
              <CheckSquare className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h3
                id="deliverables-checklist-heading"
                className="text-lg font-semibold text-white sm:text-xl"
              >
                Deliverables Checklist
              </h3>
              <p className="mt-0.5 text-[13px] text-zinc-400">
                Confirmed deliverables only ({completedCount} of {items.length}{" "}
                checked).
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
                className="flex items-start gap-3 rounded-xl border border-white/[0.08] bg-[#1C1D21] p-3.5 transition-colors focus-within:border-[#6545F5]/60"
              >
                <input
                  type="checkbox"
                  checked={item.checked}
                  onChange={() => toggleItem(item.id)}
                  aria-label={`Mark deliverable "${item.text}" as completed`}
                  className="mt-1 h-4 w-4 shrink-0 cursor-pointer rounded border-white/20 bg-[#141518] accent-[#6545F5] focus:ring-2 focus:ring-[#6545F5]"
                />
                <div className="min-w-0 flex-1">
                  <div className="mb-1 flex flex-wrap items-center gap-2">
                    {item.isCustom ? (
                      <span className="rounded border border-[#6545F5]/35 bg-[#6545F5]/15 px-2 py-0.5 text-xs font-medium text-[#C8BCFF]">
                        Custom
                      </span>
                    ) : (
                      <span className="rounded border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 text-xs font-medium text-emerald-300">
                        Confirmed
                      </span>
                    )}
                  </div>
                  <textarea
                    rows={2}
                    value={item.text}
                    onChange={(e) => updateItemText(item.id, e.target.value)}
                    aria-label="Deliverable item text"
                    className={`w-full resize-none rounded-lg border border-transparent bg-[#141518] px-2.5 py-1.5 text-[14px] leading-snug focus:border-[#6545F5]/50 focus:outline-none ${
                      item.checked
                        ? "text-zinc-500 line-through"
                        : "text-zinc-100"
                    }`}
                  />
                  {item.source && (
                    <p className="mt-1.5 break-words text-xs text-zinc-400">
                      Source: &ldquo;{item.source}&rdquo;
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => removeItem(item.id)}
                  aria-label={`Remove deliverable "${item.text}"`}
                  className="rounded-lg p-1.5 text-zinc-500 transition-colors hover:bg-rose-500/15 hover:text-rose-300 focus:outline-none focus:ring-2 focus:ring-rose-400"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ))
          ) : (
            <p className="rounded-xl border border-white/[0.08] bg-[#141518] p-4 text-[14px] text-zinc-400">
              No confirmed deliverables yet. Add one below once confirmed with
              the client.
            </p>
          )}
        </div>

        {/* Add custom deliverable */}
        <form
          onSubmit={handleAddItem}
          className="mt-4 flex flex-col gap-2 sm:flex-row"
        >
          <label htmlFor="new-deliverable-input" className="sr-only">
            Add a new deliverable
          </label>
          <input
            id="new-deliverable-input"
            type="text"
            value={newItemText}
            onChange={(e) => setNewItemText(e.target.value)}
            placeholder="Add a confirmed deliverable..."
            className="flex-1 rounded-xl border border-white/[0.1] bg-[#141518] px-3.5 py-2.5 text-[14px] text-zinc-100 placeholder:text-zinc-500 focus:border-[#6545F5] focus:outline-none focus:ring-2 focus:ring-[#6545F5]/25"
          />
          <button
            type="submit"
            disabled={!newItemText.trim()}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#6545F5]/40 bg-[#6545F5]/15 px-4 py-2.5 text-[14px] font-semibold text-[#C8BCFF] transition-colors hover:bg-[#6545F5] hover:text-white disabled:cursor-not-allowed disabled:border-white/[0.08] disabled:bg-[#141518] disabled:text-zinc-500"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add item</span>
          </button>
        </form>
      </div>

      {/* Unresolved Deliverables — Strictly separate */}
      <div className="mt-6 rounded-xl border border-amber-500/25 bg-[#141518] p-4">
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
          <h4 className="text-[14px] font-semibold text-amber-300">
            To be confirmed (Not yet agreed deliverables)
          </h4>
        </div>
        <p className="mt-1 text-[13px] text-zinc-400">
          Keep these separate until the client confirms scope.
        </p>

        {pendingDeliverables.length > 0 ? (
          <ul className="mt-3 space-y-2">
            {pendingDeliverables.map((pending, index) => (
              <li
                key={`${pending.item}-${index}`}
                className="rounded-lg border border-white/[0.07] bg-[#1C1D21] px-3 py-2 text-[13px] leading-relaxed text-zinc-300"
              >
                <span className="font-semibold text-zinc-100">
                  {pending.item}:{" "}
                </span>
                {pending.reason}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-[13px] text-zinc-400">
            No unresolved deliverable decisions detected.
          </p>
        )}
      </div>
    </section>
  );
}
