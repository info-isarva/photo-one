"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Check,
  Pencil,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  X,
} from "lucide-react";
import {
  addDocument,
  deleteDocument,
  resetDocuments,
  saveDocument,
} from "@/lib/app-store";
import { useDocuments } from "@/hooks/useAppStore";
import {
  formatSizeLabel,
  type DocumentOption,
  type DocumentRule,
} from "@/lib/documents";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

function emptyRule(): DocumentRule {
  return { title: "", detail: "" };
}

function cloneDoc(doc: DocumentOption): DocumentOption {
  return JSON.parse(JSON.stringify(doc)) as DocumentOption;
}

export default function AdminMastersPage() {
  const { docs, ready } = useDocuments();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<DocumentOption | null>(null);
  const [flash, setFlash] = useState("");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return docs;
    return docs.filter((d) =>
      [d.name, d.doc, d.background, d.blurb, d.flag].join(" ").toLowerCase().includes(q),
    );
  }, [docs, query]);

  useEffect(() => {
    if (!editingId) {
      setDraft(null);
      return;
    }
    const found = docs.find((d) => d.id === editingId);
    if (found) setDraft(cloneDoc(found));
  }, [editingId, docs]);

  function showFlash(msg: string) {
    setFlash(msg);
    window.setTimeout(() => setFlash(""), 2200);
  }

  function startEdit(doc: DocumentOption) {
    setEditingId(doc.id);
    setDraft(cloneDoc(doc));
  }

  function cancelEdit() {
    setEditingId(null);
    setDraft(null);
  }

  function saveEdit() {
    if (!draft) return;
    const cleaned: DocumentOption = {
      ...draft,
      name: draft.name.trim() || "Untitled country",
      doc: draft.doc.trim() || "Document",
      background: draft.background.trim() || "White",
      flag: draft.flag.trim().toLowerCase() || "ae",
      blurb: draft.blurb.trim(),
      widthMm: Number(draft.widthMm) || 35,
      heightMm: Number(draft.heightMm) || 45,
      priceAed: Number(draft.priceAed) || 0,
      size: formatSizeLabel(Number(draft.widthMm) || 35, Number(draft.heightMm) || 45),
      rules: draft.rules
        .map((r) => ({ title: r.title.trim(), detail: r.detail.trim() }))
        .filter((r) => r.title || r.detail)
        .map((r) => ({
          title: r.title || "Rule",
          detail: r.detail || "—",
        })),
    };
    saveDocument(cleaned);
    setEditingId(null);
    setDraft(null);
    showFlash(`Saved “${cleaned.name}” — live on customer country & guidelines`);
  }

  if (!ready) {
    return <p className="text-sm text-muted">Loading masters…</p>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="max-w-xl text-sm text-muted">
            Edit sizes, backgrounds, prices, and capture rules. Changes sync instantly to the
            customer order flow (country picker + guidelines).
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            withArrow={false}
            onClick={() => {
              if (!confirm("Reset all country masters to defaults?")) return;
              resetDocuments();
              cancelEdit();
              showFlash("Masters reset to defaults");
            }}
          >
            <RotateCcw size={15} />
            Reset defaults
          </Button>
          <Button
            type="button"
            withArrow={false}
            onClick={() => {
              const created = addDocument();
              startEdit(created);
              showFlash("New country added — fill details and save");
            }}
          >
            <Plus size={15} />
            Add country
          </Button>
        </div>
      </div>

      {flash ? (
        <div className="rounded-xl border border-teal/30 bg-teal/10 px-4 py-2.5 text-sm font-semibold text-teal">
          {flash}
        </div>
      ) : null}

      <div className="rounded-2xl border border-white bg-white p-4 shadow-[0_8px_30px_rgba(10,37,64,0.05)]">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search country, document, background…"
          className="h-11 w-full rounded-xl border border-line bg-surface-low/40 px-3 text-sm outline-none ring-teal/30 focus:border-teal focus:ring-2"
        />
      </div>

      <div className="space-y-4">
        {filtered.map((doc) => {
          const isEditing = editingId === doc.id && draft;
          return (
            <article
              key={doc.id}
              className={cn(
                "overflow-hidden rounded-2xl border bg-white shadow-[0_8px_30px_rgba(10,37,64,0.05)]",
                isEditing ? "border-teal/40 ring-1 ring-teal/20" : "border-white",
                !doc.active && !isEditing ? "opacity-70" : "",
              )}
            >
              {!isEditing ? (
                <div className="flex flex-col gap-4 p-5 lg:flex-row lg:items-start lg:justify-between">
                  <div className="min-w-0 flex-1 space-y-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-display text-lg font-bold text-ink-strong">{doc.name}</h2>
                      <span className="rounded-md bg-teal/10 px-2 py-0.5 text-[11px] font-bold text-teal">
                        {doc.size}
                      </span>
                      <span
                        className={cn(
                          "rounded-full px-2 py-0.5 text-[11px] font-bold",
                          doc.active ? "bg-teal/15 text-teal" : "bg-surface-low text-muted",
                        )}
                      >
                        {doc.active ? "Active on site" : "Hidden on site"}
                      </span>
                      <span className="text-xs text-muted">flag:{doc.flag}</span>
                    </div>
                    <p className="text-sm text-muted">
                      {doc.doc} · {doc.background} · AED {doc.priceAed.toFixed(2)}
                    </p>
                    <p className="text-sm text-ink">{doc.blurb}</p>
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-muted">
                        Rules shown to customer
                      </p>
                      <ul className="mt-2 grid gap-2 sm:grid-cols-2">
                        {doc.rules.map((rule, i) => (
                          <li
                            key={`${doc.id}-r-${i}`}
                            className="rounded-xl bg-surface-low/70 px-3 py-2.5 text-sm"
                          >
                            <div className="font-semibold text-ink-strong">{rule.title}</div>
                            <div className="mt-0.5 text-xs text-muted">{rule.detail}</div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <button
                      type="button"
                      onClick={() => startEdit(doc)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-line bg-white px-3.5 py-2 text-sm font-semibold text-ink-strong transition hover:border-teal/40 hover:text-teal"
                    >
                      <Pencil size={15} />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (!confirm(`Delete “${doc.name}”?`)) return;
                        const ok = deleteDocument(doc.id);
                        showFlash(ok ? "Country removed" : "Keep at least one country");
                      }}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-coral/25 bg-coral/5 px-3.5 py-2 text-sm font-semibold text-coral transition hover:bg-coral/10"
                    >
                      <Trash2 size={15} />
                      Delete
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-5 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="font-display text-lg font-bold text-ink-strong">
                      Editing · {draft.name || "New country"}
                    </h2>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={cancelEdit}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-line px-3.5 py-2 text-sm font-semibold text-muted hover:text-ink"
                      >
                        <X size={15} />
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={saveEdit}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-teal px-3.5 py-2 text-sm font-semibold text-white shadow-md shadow-teal/25 hover:bg-teal/90"
                      >
                        <Save size={15} />
                        Save changes
                      </button>
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    {(
                      [
                        ["name", "Country name", "text"],
                        ["doc", "Document type", "text"],
                        ["background", "Background", "text"],
                        ["flag", "Flag code (us, ae, eu, in…)", "text"],
                        ["blurb", "Short blurb (customer list)", "text"],
                        ["priceAed", "Price (AED)", "number"],
                        ["widthMm", "Width (mm)", "number"],
                        ["heightMm", "Height (mm)", "number"],
                      ] as const
                    ).map(([key, label, type]) => (
                      <label key={key} className="block sm:col-span-1">
                        <span className="mb-1 block text-xs font-bold uppercase tracking-wider text-muted">
                          {label}
                        </span>
                        <input
                          type={type}
                          step={type === "number" ? "0.01" : undefined}
                          value={String(draft[key] ?? "")}
                          onChange={(e) => {
                            const value =
                              type === "number" ? Number(e.target.value) : e.target.value;
                            setDraft({ ...draft, [key]: value });
                          }}
                          className="h-11 w-full rounded-xl border border-line bg-surface-low/40 px-3 text-sm outline-none ring-teal/30 focus:border-teal focus:ring-2"
                        />
                      </label>
                    ))}
                  </div>

                  <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-semibold text-ink">
                    <input
                      type="checkbox"
                      checked={draft.active}
                      onChange={(e) => setDraft({ ...draft, active: e.target.checked })}
                      className="h-4 w-4 accent-teal"
                    />
                    Active on customer site
                  </label>

                  <div>
                    <div className="mb-2 flex items-center justify-between gap-3">
                      <p className="text-xs font-bold uppercase tracking-wider text-muted">
                        Capture / guidelines rules
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          setDraft({ ...draft, rules: [...draft.rules, emptyRule()] })
                        }
                        className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-teal hover:text-ink-strong"
                      >
                        <Plus size={14} />
                        Add rule
                      </button>
                    </div>
                    <div className="space-y-2">
                      {draft.rules.map((rule, idx) => (
                        <div
                          key={idx}
                          className="grid gap-2 rounded-xl border border-line/60 bg-surface-low/40 p-3 sm:grid-cols-[1fr_1.4fr_auto]"
                        >
                          <input
                            value={rule.title}
                            placeholder="Rule title"
                            onChange={(e) => {
                              const rules = [...draft.rules];
                              rules[idx] = { ...rules[idx], title: e.target.value };
                              setDraft({ ...draft, rules });
                            }}
                            className="h-10 rounded-lg border border-line bg-white px-3 text-sm outline-none focus:border-teal"
                          />
                          <input
                            value={rule.detail}
                            placeholder="Rule detail shown to customer"
                            onChange={(e) => {
                              const rules = [...draft.rules];
                              rules[idx] = { ...rules[idx], detail: e.target.value };
                              setDraft({ ...draft, rules });
                            }}
                            className="h-10 rounded-lg border border-line bg-white px-3 text-sm outline-none focus:border-teal"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setDraft({
                                ...draft,
                                rules: draft.rules.filter((_, i) => i !== idx),
                              })
                            }
                            className="inline-flex h-10 cursor-pointer items-center justify-center rounded-lg border border-coral/20 px-3 text-coral hover:bg-coral/10"
                            aria-label="Remove rule"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      ))}
                      {draft.rules.length === 0 ? (
                        <p className="text-xs text-muted">Add at least one rule for guidelines.</p>
                      ) : null}
                    </div>
                  </div>

                  <p className="flex items-start gap-2 rounded-xl bg-teal/10 px-3.5 py-3 text-xs leading-5 text-teal">
                    <Check size={14} className="mt-0.5 shrink-0" />
                    Saving updates the shared master. Customer country list, guidelines step, and
                    checkout price read from this same store.
                  </p>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
