"use client";

import { useState } from "react";
import { Check, Link2, Search, Upload, X } from "lucide-react";
import type { BrandMediaAsset } from "@/types/bcea";
import { useBrandLibrary } from "@/context/BrandLibraryContext";

export function MediaPickerModal({
  open,
  currentUrl,
  onSelect,
  onClose,
}: {
  open: boolean;
  currentUrl?: string;
  onSelect: (url: string) => void;
  onClose: () => void;
}) {
  const { brand, addMediaAsset } = useBrandLibrary();
  const [query, setQuery] = useState("");
  const [folder, setFolder] = useState<string>("all");
  const [urlInput, setUrlInput] = useState("");
  const [urlLabel, setUrlLabel] = useState("");

  if (!open) return null;

  const filtered = brand.media_assets.filter((m) => {
    const matchFolder = folder === "all" || m.folder === folder;
    const matchQ =
      !query.trim() ||
      m.label.toLowerCase().includes(query.toLowerCase()) ||
      m.tags.some((tg) => tg.toLowerCase().includes(query.toLowerCase()));
    return matchFolder && matchQ;
  });

  const handleUpload = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    Array.from(files).forEach((file, idx) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result !== "string") return;
        const label = file.name.replace(/\.[^.]+$/, "");
        const added = addMediaAsset({
          label,
          alt_en: label,
          alt_ar: label,
          url: reader.result,
          folder: "gallery",
          tags: ["uploaded"],
        });
        if (idx === 0) {
          onSelect(added.url);
          onClose();
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const addByUrl = (e: React.FormEvent) => {
    e.preventDefault();
    if (!urlInput.trim()) return;
    const label = urlLabel.trim() || "External Asset";
    const added = addMediaAsset({
      label,
      alt_en: label,
      alt_ar: label,
      url: urlInput.trim(),
      folder: "gallery",
      tags: ["external"],
    });
    setUrlInput("");
    setUrlLabel("");
    onSelect(added.url);
    onClose();
  };

  const folders: Array<BrandMediaAsset["folder"] | "all"> = [
    "all",
    "events",
    "campus",
    "logos",
    "gallery",
    "hero",
    "sponsors",
    "games",
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Global Media Library Picker"
      className="fixed inset-0 z-50 flex items-center justify-center bg-nile/80 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="card flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-sand bg-nile px-6 py-4 text-white">
          <div>
            <h2 className="font-display text-lg font-bold">BCEA Centralized Media Library</h2>
            <p className="text-xs text-white/70">Pick an existing BCEA photo, upload new files, or add via URL.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close picker"
            className="grid size-9 place-items-center rounded-full bg-white/10 text-white hover:bg-gold hover:text-nile"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Filter + Upload Bar */}
        <div className="space-y-3 border-b border-sand bg-canvas p-4">
          <div className="flex flex-wrap items-center gap-2">
            <label className="relative flex-1 min-w-[200px]">
              <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-ink-2" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by label or tag…"
                className="h-9 w-full rounded-full border border-sand bg-surface ps-9 pe-3 text-xs"
              />
            </label>
            <label className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-emerald px-4 text-xs font-bold text-white hover:bg-emerald-600">
              <Upload className="size-3.5" /> Upload Image
              <input type="file" accept="image/*" multiple className="hidden" onChange={(e) => handleUpload(e.target.files)} />
            </label>
          </div>

          <form onSubmit={addByUrl} className="flex flex-wrap gap-2">
            <input
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="Or paste image URL (https://…)"
              className="h-8 flex-1 rounded-full border border-sand bg-surface px-3 text-xs"
            />
            <input
              value={urlLabel}
              onChange={(e) => setUrlLabel(e.target.value)}
              placeholder="Label"
              className="h-8 w-36 rounded-full border border-sand bg-surface px-3 text-xs"
            />
            <button type="submit" className="inline-flex h-8 items-center gap-1 rounded-full bg-nile px-3.5 text-xs font-bold text-white">
              <Link2 className="size-3" /> Add URL
            </button>
          </form>

          <div className="flex flex-wrap gap-1.5">
            {folders.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFolder(f)}
                className={`rounded-full px-3 py-1 text-[0.7rem] font-bold capitalize ${
                  folder === f ? "bg-nile text-white" : "bg-surface text-ink-2 hover:text-nile"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* Grid */}
        <div className="grid flex-1 gap-3 overflow-y-auto p-4 sm:grid-cols-3 md:grid-cols-4">
          {filtered.map((m) => {
            const picked = currentUrl === m.url;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  onSelect(m.url);
                  onClose();
                }}
                className={`group relative overflow-hidden rounded-2xl border text-start transition ${
                  picked ? "border-2 border-gold ring-2 ring-gold/30" : "border-sand hover:border-gold"
                }`}
              >
                <div className="aspect-[4/3] bg-sand-50">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={m.url} alt={m.alt_en} className="h-full w-full object-cover" />
                </div>
                {picked && (
                  <span className="absolute end-2 top-2 grid size-6 place-items-center rounded-full bg-gold text-nile">
                    <Check className="size-3.5" />
                  </span>
                )}
                <div className="p-2.5">
                  <p className="truncate text-xs font-bold text-nile">{m.label}</p>
                  <p className="text-[0.65rem] text-ink-2">{m.folder}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
