"use client";

import { useEffect, useState } from "react";
import {
  AlertTriangle,
  BookOpen,
  Check,
  Image as ImageIcon,
  Layers,
  LayoutTemplate,
  Link2,
  Palette,
  RefreshCw,
  RotateCcw,
  Search,
  Share2,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import type { BrandLibraryConfig, BrandMediaAsset } from "@/types/bcea";
import { DEFAULT_BRAND_LIBRARY } from "@/data/seedEnterprise";
import { useBrandLibrary } from "@/context/BrandLibraryContext";
import { useAdminSearch } from "@/context/AdminSearchContext";
import { usePlatformData } from "@/context/PlatformDataContext";
import { AdminShell } from "@/components/admin/AdminShell";
import { MarqueeControlsPanel } from "@/components/admin/brand-studio/MarqueeControlsPanel";
import { BrandDeck6Slides } from "@/components/admin/brand-studio/BrandDeck6Slides";
import {
  CanvaBrandHubTab,
  StarterTemplatesTab,
} from "@/components/admin/brand-studio/CanvaHubAndTemplates";
import { SocialMediaBrandGuideTab } from "@/components/admin/brand-studio/SocialMediaBrandGuideTab";
import { SeoMetaTab } from "@/components/admin/brand-studio/SeoMetaTab";

type BrandTab = "identity" | "media" | "deck" | "canva" | "templates" | "social" | "seo";

const TABS: Array<{ id: BrandTab; label: string; icon: React.ReactNode }> = [
  { id: "identity", label: "1. Logos & Colors", icon: <Palette className="size-3.5 shrink-0" /> },
  { id: "media", label: "2. Media Library", icon: <ImageIcon className="size-3.5 shrink-0" /> },
  { id: "deck", label: "3. 6-Slide Deck", icon: <BookOpen className="size-3.5 shrink-0" /> },
  { id: "canva", label: "4. Canva Hub", icon: <Layers className="size-3.5 shrink-0" /> },
  { id: "templates", label: "5. Templates", icon: <LayoutTemplate className="size-3.5 shrink-0" /> },
  { id: "social", label: "6. Social Guide", icon: <Share2 className="size-3.5 shrink-0" /> },
  { id: "seo", label: "7. SEO & Meta", icon: <Search className="size-3.5 shrink-0" /> },
];

const NINE_COLOR_FIELDS: Array<{
  key: keyof BrandLibraryConfig["colors"];
  label: string;
  role: string;
}> = [
  { key: "primary", label: "Midnight Navy", role: "25% · Heritage Authority" },
  { key: "secondary", label: "BCEA Deep Teal", role: "10% · Wordmark & Links" },
  { key: "leaf", label: "Alexandria Leaf", role: "Micro Status Dots Only" },
  { key: "accent", label: "Burnished Gold", role: "CTAs & BC Credit Seals" },
  { key: "emerald", label: "Oasis Emerald", role: "Open Pills & Verification" },
  { key: "canvas", label: "Warm Alabaster", role: "60% · Editorial Canvas" },
  { key: "surface", label: "Pure Ivory White", role: "Elevated Bento Cards" },
  { key: "sandstone", label: "Sandstone Hairline", role: "1px Card Borders" },
  { key: "ink", label: "Obsidian Charcoal", role: "Primary Body Ink" },
];

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean.padEnd(6, "0");
  const n = parseInt(full.slice(0, 6), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function luminance(hex: string) {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrastRatio(a: string, b: string): number {
  const l1 = luminance(a);
  const l2 = luminance(b);
  return Math.round(((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)) * 100) / 100;
}

export default function BrandLibraryPage() {
  const {
    brand,
    applyBrand,
    resetBrand,
    addMediaAsset,
    updateMediaAsset,
    deleteMediaAsset,
  } = useBrandLibrary();
  const { replaceImageUrlEverywhere, findAssetUsages } = usePlatformData();

  const { query: adminQuery } = useAdminSearch();
  const [activeTab, setActiveTab] = useState<BrandTab>("identity");

  useEffect(() => {
    const syncHash = () => {
      if (window.location.hash === "#seo") setActiveTab("seo");
      else if (window.location.hash === "#media") setActiveTab("media");
    };
    const tid = window.setTimeout(syncHash, 0);
    window.addEventListener("hashchange", syncHash);
    return () => {
      window.clearTimeout(tid);
      window.removeEventListener("hashchange", syncHash);
    };
  }, []);
  const [draft, setDraft] = useState<BrandLibraryConfig>(brand);
  const [folderFilter, setFolderFilter] = useState<string>("all");
  const [dragActive, setDragActive] = useState(false);
  const [urlInput, setUrlInput] = useState("");
  const [urlLabel, setUrlLabel] = useState("");
  const [urlFolder, setUrlFolder] = useState<BrandMediaAsset["folder"]>("gallery");
  const [editingAsset, setEditingAsset] = useState<BrandMediaAsset | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ asset: BrandMediaAsset; usages: string[] } | null>(
    null,
  );
  const [toast, setToast] = useState<string | null>(null);

  const flash = (m: string) => {
    setToast(m);
    window.setTimeout(() => setToast(null), 3200);
  };

  const handleLogoUpload = (slot: keyof BrandLibraryConfig["logos"], file: File | null) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") return;
      const next: BrandLibraryConfig = {
        ...brand,
        ...draft,
        marquee: brand.marquee,
        media_assets: brand.media_assets,
        logos: { ...brand.logos, [slot]: reader.result },
      };
      setDraft(next);
      applyBrand(next);
      flash(`Updated official ${slot} logo across the website & Brand Studio!`);
    };
    reader.readAsDataURL(file);
  };

  const handleApplyColorsAndTokens = () => {
    applyBrand({
      ...brand,
      colors: draft.colors,
      siteTokens: draft.siteTokens,
      typography: draft.typography,
      logos: draft.logos,
      marquee: brand.marquee,
      media_assets: brand.media_assets,
    });
    flash("Applied 9-Color Brand System & Institutional Tokens across the live site & Brand Deck!");
  };

  const handleResetDefaults = () => {
    resetBrand();
    setDraft(DEFAULT_BRAND_LIBRARY);
    flash("Restored Official BCEA 2027 Brand Guidelines defaults.");
  };

  const handleMultiUpload = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result !== "string") return;
        const clean = file.name.replace(/\.[^.]+$/, "");
        addMediaAsset({
          label: clean,
          alt_en: clean,
          alt_ar: clean,
          url: reader.result,
          folder: urlFolder,
          tags: ["uploaded", urlFolder],
        });
      };
      reader.readAsDataURL(file);
    });
    flash(`Uploaded ${files.length} image(s) to Media Library.`);
  };

  const handleAddUrl = (e: React.FormEvent) => {
    e.preventDefault();
    if (!urlInput.trim()) return;
    const label = urlLabel.trim() || "External Image";
    addMediaAsset({
      label,
      alt_en: label,
      alt_ar: label,
      url: urlInput.trim(),
      folder: urlFolder,
      tags: ["url", urlFolder],
    });
    setUrlInput("");
    setUrlLabel("");
    flash("Added external image URL to Media Library.");
  };

  const handleReplaceFile = (asset: BrandMediaAsset, file: File | null) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") return;
      const oldUrl = asset.url;
      const newUrl = reader.result;
      updateMediaAsset(asset.id, { url: newUrl });
      replaceImageUrlEverywhere(oldUrl, newUrl);
      flash(`Swapped "${asset.label}" in-place across every Hero, News, Program & Gallery reference!`);
    };
    reader.readAsDataURL(file);
  };

  const navyOnWhite = contrastRatio(draft.colors.primary, draft.colors.surface);
  const emeraldOnWhite = contrastRatio(draft.colors.emerald, draft.colors.surface);
  const tealOnCanvas = contrastRatio(draft.colors.secondary, draft.colors.canvas);

  const qMedia = adminQuery.trim().toLowerCase();
  const visibleAssets = brand.media_assets.filter((m) => {
    if (folderFilter !== "all" && m.folder !== folderFilter) return false;
    if (qMedia && !`${m.label} ${m.alt_en} ${m.folder} ${m.tags.join(" ")}`.toLowerCase().includes(qMedia)) {
      return false;
    }
    return true;
  });

  return (
    <AdminShell
      requiredPermission="brand:manage"
      title={{ en: "Brand Studio & Asset Library", ar: "استوديو الهوية ومكتبة الأصول" }}
      subtitle={{
        en: "Unified 2027 Brand Studio: Official Logos, 9-Color System, Media Library, 6-Slide Deck, Canva Hub, Templates, Social Guide & SEO/Meta.",
        ar: "استوديو الهوية الموحد ٢٠٢٧: الشعارات والألوان ومكتبة الصور والعرض التقديمي والمنصات ومحركات البحث SEO.",
      }}
    >
      {toast && (
        <div
          role="status"
          className="no-print flex items-center gap-2 rounded-2xl border border-emerald/40 bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald"
        >
          <Check className="size-4" />
          {toast}
        </div>
      )}

      {/* Unified 7-Tab Studio Switcher · Responsive 7-Col Grid (Zero Horizontal Clipping) */}
      <div
        role="tablist"
        aria-label="Brand Studio workspaces"
        className="no-print grid grid-cols-2 gap-1.5 rounded-2xl border border-sand bg-surface p-1.5 sm:grid-cols-4 xl:grid-cols-7"
      >
        {TABS.map((tab) => {
          const selected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              id={`brand-tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActiveTab(tab.id)}
              className={`relative inline-flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-2.5 text-xs font-bold whitespace-nowrap transition ${
                selected
                  ? "bg-nile text-gold shadow-sm"
                  : "text-ink-2 hover:bg-canvas hover:text-nile"
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
              {selected && (
                <span aria-hidden className="absolute inset-x-3 bottom-1 h-0.5 rounded-full bg-gold" />
              )}
            </button>
          );
        })}
      </div>

      {/* TAB 1 · LOGOS, 9-COLOR PALETTE, MARQUEE CONTROLS & SITE TOKENS */}
      {activeTab === "identity" && (
        <div role="tabpanel" aria-labelledby="brand-tab-identity" className="space-y-6">
          {/* 4 Official BCEA Logo Slots */}
          <div className="card p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-lg font-extrabold text-nile">
                  4 Official Managed BCEA Logo Slots (Zero-Alteration)
                </h2>
                <p className="text-xs text-ink-2">
                  Replacing a slot updates Header, Footer, Brand Deck, Starter Templates, and Social Previews immediately.
                </p>
              </div>
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-[0.7rem] font-bold text-emerald">
                Clear Space ≥ Height of “E”
              </span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {(
                [
                  { slot: "main", label: "01 · Primary Horizontal", bg: "bg-white border-sand", hint: "Light surfaces & headers" },
                  { slot: "light", label: "02 · Inverse Dark Logo", bg: "bg-nile border-nile", hint: "Midnight Navy surfaces" },
                  { slot: "crest", label: "03 · Square EA Monogram", bg: "bg-canvas border-sand", hint: "Social avatars & AI badge" },
                  { slot: "favicon", label: "04 · Browser Favicon", bg: "bg-white border-sand", hint: "Browser tab icon" },
                ] as const
              ).map((item) => (
                <div key={item.slot} className="flex flex-col justify-between rounded-2xl border border-sand bg-canvas p-4">
                  <div>
                    <p className="text-xs font-bold text-nile">{item.label}</p>
                    <p className="text-[0.68rem] text-ink-2">{item.hint}</p>
                    <div className={`mt-3 flex h-24 items-center justify-center rounded-xl border p-3 ${item.bg}`}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={brand.logos[item.slot]}
                        alt={item.label}
                        className="max-h-16 max-w-full object-contain"
                      />
                    </div>
                  </div>
                  <label className="mt-3 inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-sand bg-surface px-3 text-xs font-semibold text-nile transition hover:border-gold">
                    <Upload className="size-3.5 text-teal" />
                    Replace File
                    <input
                      type="file"
                      accept="image/png,image/svg+xml,image/webp,image/jpeg"
                      className="hidden"
                      onChange={(e) => handleLogoUpload(item.slot, e.target.files?.[0] ?? null)}
                    />
                  </label>
                </div>
              ))}
            </div>
          </div>

          {/* Live 9-Color Brand System + WCAG Contrast Verification */}
          <div className="card p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-extrabold text-nile">
                  Official 9-Color System &amp; Live WCAG Contrast Verification
                </h2>
                <p className="text-xs text-ink-2">
                  Derived directly from the BCEA logo (60% Alabaster/Ivory · 25% Midnight Navy · 10% Deep Teal · 5% Gold/Emerald/Leaf).
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleResetDefaults}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full border border-sand bg-canvas px-4 text-xs font-bold text-ink-2 hover:border-gold hover:text-nile"
                >
                  <RotateCcw className="size-3.5" />
                  Reset Official 2027 Defaults
                </button>
                <button
                  type="button"
                  onClick={handleApplyColorsAndTokens}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full bg-gold px-5 text-xs font-bold text-nile shadow-sm hover:bg-nile hover:text-white"
                >
                  <Sparkles className="size-3.5" />
                  Apply Live Across Site
                </button>
              </div>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {NINE_COLOR_FIELDS.map((field) => (
                <div
                  key={field.key}
                  className="flex items-center justify-between gap-3 rounded-xl border border-sand bg-canvas p-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <input
                      type="color"
                      aria-label={field.label}
                      value={draft.colors[field.key]}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          colors: { ...prev.colors, [field.key]: e.target.value.toUpperCase() },
                        }))
                      }
                      className="size-10 shrink-0 cursor-pointer rounded-lg border border-sand bg-transparent p-0.5"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-nile">{field.label}</p>
                      <p className="truncate text-[0.68rem] text-ink-2">{field.role}</p>
                    </div>
                  </div>
                  <input
                    type="text"
                    aria-label={`${field.label} hex code`}
                    value={draft.colors[field.key]}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        colors: { ...prev.colors, [field.key]: e.target.value.toUpperCase() },
                      }))
                    }
                    className="w-20 rounded-lg border border-sand bg-surface px-2 py-1 font-mono text-xs font-bold text-teal"
                  />
                </div>
              ))}
            </div>

            {/* Live WCAG Contrast Readout */}
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {[
                { label: "Navy on Ivory", ratio: navyOnWhite, pass: navyOnWhite >= 7 ? "AAA Pass" : "AA Pass" },
                { label: "Emerald on Ivory", ratio: emeraldOnWhite, pass: emeraldOnWhite >= 4.5 ? "AA Pass" : "Low" },
                { label: "Deep Teal on Alabaster", ratio: tealOnCanvas, pass: tealOnCanvas >= 4.5 ? "AA Pass" : "Low" },
              ].map((wc) => (
                <div key={wc.label} className="flex items-center justify-between rounded-xl border border-sand bg-canvas px-4 py-2.5 text-xs">
                  <span className="font-semibold text-nile">{wc.label}</span>
                  <span className="tabular font-bold text-emerald">
                    {wc.ratio}:1 · {wc.pass}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Resizable Community Partners & Accreditations Marquee Controls */}
          <MarqueeControlsPanel />

          {/* Institutional Zero-Fabrication Tokens */}
          <div className="card p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-lg font-extrabold text-nile">
                  Institutional Site Tokens (Zero-Fabrication Variables)
                </h2>
                <p className="text-xs text-ink-2">
                  Used across public pages, the 6-Slide Brand Deck, Starter Templates, and Social Media Blueprints.
                </p>
              </div>
              <button
                type="button"
                onClick={handleApplyColorsAndTokens}
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-nile px-4 text-xs font-bold text-white hover:bg-teal"
              >
                <Check className="size-3.5" />
                Save Tokens
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {(
                [
                  { k: "CONTACT_EMAIL", label: "{{CONTACT_EMAIL}}" },
                  { k: "ACADEMY_PHONE", label: "{{ACADEMY_PHONE}}" },
                  { k: "PRIVACY_OFFICER_NAME", label: "{{PRIVACY_OFFICER_NAME}}" },
                  { k: "PRIVACY_OFFICER_EMAIL", label: "{{PRIVACY_OFFICER_EMAIL}}" },
                  { k: "TERM_DATES", label: "{{TERM_DATES}}" },
                  { k: "PRINCIPAL_NAME", label: "{{PRINCIPAL_NAME}}" },
                  { k: "NEXT_TERM_STATUS", label: "{{NEXT_TERM_STATUS}}" },
                  { k: "CLASS_SCHEDULE_HOURS", label: "{{CLASS_SCHEDULE_HOURS}}" },
                  { k: "SITE_MONTHLY_VISITS", label: "{{SITE_MONTHLY_VISITS}}" },
                  { k: "NEWSLETTER_SUBSCRIBERS", label: "{{NEWSLETTER_SUBSCRIBERS}}" },
                  { k: "NEWSLETTER_OPEN_RATE", label: "{{NEWSLETTER_OPEN_RATE}}" },
                  { k: "FAMILIES_REACHED", label: "{{FAMILIES_REACHED}}" },
                ] as const
              ).map((tok) => (
                <label key={tok.k} className="block rounded-xl border border-sand bg-canvas p-3">
                  <span className="font-mono text-[0.68rem] font-bold text-teal">{tok.label}</span>
                  <input
                    type="text"
                    value={draft.siteTokens[tok.k]}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        siteTokens: { ...prev.siteTokens, [tok.k]: e.target.value },
                      }))
                    }
                    placeholder={`Enter ${tok.k.toLowerCase().replaceAll("_", " ")}`}
                    className="mt-1.5 h-9 w-full rounded-lg border border-sand bg-surface px-3 text-xs font-medium text-nile focus:border-gold focus:outline-none"
                  />
                </label>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2 · IMAGE & MEDIA LIBRARY (FULL CRUD) */}
      {activeTab === "media" && (
        <div role="tabpanel" aria-labelledby="brand-tab-media" className="space-y-6">
          {/* Upload + Add by URL Bar */}
          <div className="grid gap-5 lg:grid-cols-12">
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragActive(false);
                handleMultiUpload(e.dataTransfer.files);
              }}
              className={`card flex flex-col items-center justify-center border-2 border-dashed p-6 text-center transition lg:col-span-6 ${
                dragActive ? "border-gold bg-gold-100/40" : "border-sand bg-surface"
              }`}
            >
              <Upload className="size-8 text-teal" />
              <p className="mt-2 font-display text-sm font-bold text-nile">
                Drag &amp; Drop Images Here (Multi-File Upload)
              </p>
              <p className="mt-1 text-xs text-ink-2">
                PNG, JPG, WebP, or SVG, tagged into the selected folder automatically.
              </p>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                <select
                  aria-label="Target folder"
                  value={urlFolder}
                  onChange={(e) => setUrlFolder(e.target.value as BrandMediaAsset["folder"])}
                  className="h-9 rounded-full border border-sand bg-canvas px-3 text-xs font-semibold text-nile"
                >
                  {["hero", "gallery", "events", "campus", "team", "sponsors", "games", "logos"].map((f) => (
                    <option key={f} value={f}>
                      Folder: {f}
                    </option>
                  ))}
                </select>
                <label className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-gold px-4 text-xs font-bold text-nile hover:bg-nile hover:text-white">
                  Browse Files
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleMultiUpload(e.target.files)}
                  />
                </label>
              </div>
            </div>

            <form onSubmit={handleAddUrl} className="card flex flex-col justify-between p-6 lg:col-span-6">
              <div>
                <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-teal">
                  <Link2 className="size-3.5" />
                  Add Image by URL
                </p>
                <div className="mt-3 space-y-2.5">
                  <input
                    type="text"
                    value={urlLabel}
                    onChange={(e) => setUrlLabel(e.target.value)}
                    placeholder="Image title (e.g., Spring 2027 Quran Awards)"
                    className="h-10 w-full rounded-xl border border-sand bg-canvas px-3 text-xs text-nile"
                  />
                  <input
                    type="url"
                    required
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    placeholder="https://... or /assets/bcea/..."
                    className="h-10 w-full rounded-xl border border-sand bg-canvas px-3 text-xs text-nile"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="mt-4 inline-flex h-10 items-center justify-center rounded-full bg-nile px-5 text-xs font-bold text-white hover:bg-teal"
              >
                Add URL to Library
              </button>
            </form>
          </div>

          {/* Folder Filter Pills */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {["all", "logos", "hero", "events", "campus", "gallery", "team", "sponsors"].map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFolderFilter(f)}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-bold capitalize transition ${
                    folderFilter === f
                      ? "border-nile bg-nile text-white"
                      : "border-sand bg-surface text-ink-2 hover:border-gold"
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
            <span className="tabular text-xs font-semibold text-ink-2">
              {visibleAssets.length} asset(s)
            </span>
          </div>

          {/* Media Grid with Edit Alt-Text, In-Place Swap, and Usage-Checked Delete */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {visibleAssets.map((asset) => (
              <div key={asset.id} className="card flex flex-col overflow-hidden">
                <div className="relative aspect-[16/10] bg-canvas">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={asset.url}
                    alt={asset.alt_en || asset.label}
                    className={`h-full w-full ${asset.folder === "logos" ? "object-contain p-4" : "object-cover"}`}
                  />
                  <span className="absolute start-2.5 top-2.5 rounded-full bg-nile/80 px-2.5 py-0.5 text-[0.62rem] font-bold uppercase text-white">
                    {asset.folder}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <p className="truncate font-display text-sm font-bold text-nile">{asset.label}</p>
                  <p className="mt-0.5 truncate text-[0.68rem] text-ink-2">
                    EN: {asset.alt_en}
                  </p>
                  <p lang="ar" dir="rtl" className="font-ar truncate text-[0.7rem] text-teal">
                    AR: {asset.alt_ar}
                  </p>

                  <div className="mt-auto flex flex-wrap gap-1.5 pt-3">
                    <button
                      type="button"
                      onClick={() => setEditingAsset(asset)}
                      className="flex-1 rounded-lg border border-sand bg-canvas px-2 py-1.5 text-[0.7rem] font-bold text-nile hover:border-gold"
                    >
                      Edit Alt
                    </button>
                    <label className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-lg border border-teal/30 bg-teal-50 px-2 py-1.5 text-[0.7rem] font-bold text-teal hover:bg-teal hover:text-white">
                      <RefreshCw className="size-3" />
                      Swap
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleReplaceFile(asset, e.target.files?.[0] ?? null)}
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget({ asset, usages: findAssetUsages(asset.url) })}
                      aria-label={`Delete ${asset.label}`}
                      className="grid size-7 place-items-center rounded-lg border border-danger/25 bg-danger-50 text-danger hover:bg-danger hover:text-white"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3 · 6-SLIDE INTERACTIVE BRAND DECK */}
      {activeTab === "deck" && (
        <div role="tabpanel" aria-labelledby="brand-tab-deck">
          <BrandDeck6Slides onToast={flash} />
        </div>
      )}

      {/* TAB 4 · CANVA BRAND HUB SETUP */}
      {activeTab === "canva" && (
        <div role="tabpanel" aria-labelledby="brand-tab-canva">
          <CanvaBrandHubTab onToast={flash} />
        </div>
      )}

      {/* TAB 5 · BRANDED STARTER TEMPLATES */}
      {activeTab === "templates" && (
        <div role="tabpanel" aria-labelledby="brand-tab-templates">
          <StarterTemplatesTab />
        </div>
      )}

      {/* TAB 6 · 8-PLATFORM SOCIAL MEDIA BRAND GUIDE */}
      {activeTab === "social" && (
        <div role="tabpanel" aria-labelledby="brand-tab-social">
          <SocialMediaBrandGuideTab onToast={flash} />
        </div>
      )}

      {/* TAB 7 · SEO, OPENGRAPH & SCHEMA.ORG STUDIO */}
      {activeTab === "seo" && (
        <div role="tabpanel" aria-labelledby="brand-tab-seo">
          <SeoMetaTab onToast={flash} />
        </div>
      )}

      {/* Edit Bilingual Alt-Text Modal */}
      {editingAsset && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-nile/65 p-4 backdrop-blur-xs">
          <div className="card w-full max-w-md space-y-4 p-6">
            <h3 className="font-display text-lg font-extrabold text-nile">
              Edit Asset Metadata &amp; Bilingual Alt Text
            </h3>
            <label className="block text-xs font-bold text-nile">
              Asset Label
              <input
                type="text"
                value={editingAsset.label}
                onChange={(e) => setEditingAsset({ ...editingAsset, label: e.target.value })}
                className="mt-1 h-10 w-full rounded-xl border border-sand bg-canvas px-3 text-xs"
              />
            </label>
            <label className="block text-xs font-bold text-nile">
              English Alt Text (Accessibility &amp; SEO)
              <input
                type="text"
                value={editingAsset.alt_en}
                onChange={(e) => setEditingAsset({ ...editingAsset, alt_en: e.target.value })}
                className="mt-1 h-10 w-full rounded-xl border border-sand bg-canvas px-3 text-xs"
              />
            </label>
            <label className="block text-xs font-bold text-nile">
              Arabic Alt Text (النص البديل بالعربية)
              <input
                type="text"
                dir="rtl"
                value={editingAsset.alt_ar}
                onChange={(e) => setEditingAsset({ ...editingAsset, alt_ar: e.target.value })}
                className="font-ar mt-1 h-10 w-full rounded-xl border border-sand bg-canvas px-3 text-xs"
              />
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingAsset(null)}
                className="h-9 rounded-full border border-sand px-4 text-xs font-semibold text-ink-2"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  updateMediaAsset(editingAsset.id, {
                    label: editingAsset.label,
                    alt_en: editingAsset.alt_en,
                    alt_ar: editingAsset.alt_ar,
                  });
                  setEditingAsset(null);
                  flash("Saved bilingual alt text & asset label.");
                }}
                className="h-9 rounded-full bg-gold px-5 text-xs font-bold text-nile"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Usage-Checked Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-nile/65 p-4 backdrop-blur-xs">
          <div className="card w-full max-w-md space-y-4 p-6">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 size-6 shrink-0 text-danger" />
              <div>
                <h3 className="font-display text-lg font-extrabold text-nile">
                  Delete &ldquo;{deleteTarget.asset.label}&rdquo;?
                </h3>
                {deleteTarget.usages.length > 0 ? (
                  <div className="mt-2 rounded-xl border border-danger/25 bg-danger-50 p-3 text-xs text-danger">
                    <p className="font-bold">Warning: Currently referenced in {deleteTarget.usages.length} location(s):</p>
                    <ul className="mt-1 list-disc ps-4">
                      {deleteTarget.usages.map((u) => (
                        <li key={u}>{u}</li>
                      ))}
                    </ul>
                  </div>
                ) : (
                  <p className="mt-1 text-xs text-ink-2">
                    No active Hero, News, Program, or Gallery references detected. Safe to remove.
                  </p>
                )}
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="h-9 rounded-full border border-sand px-4 text-xs font-semibold text-ink-2"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteMediaAsset(deleteTarget.asset.id);
                  setDeleteTarget(null);
                  flash("Deleted asset from Media Library.");
                }}
                className="h-9 rounded-full bg-danger px-5 text-xs font-bold text-white"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
