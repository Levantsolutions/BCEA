"use client";

import { useMemo, useState } from "react";
import {
  Check,
  Code2,
  Copy,
  Globe,
  Image as ImageIcon,
  Plus,
  Save,
  Search,
  Share2,
  X,
} from "lucide-react";
import type { SeoMetaConfig, SeoPageOverride } from "@/types/bcea";
import { useBrandLibrary } from "@/context/BrandLibraryContext";
import { MediaPickerModal } from "@/components/admin/MediaPickerModal";

const PAGE_LABELS: Array<{ route: string; label: string }> = [
  { route: "/", label: "Home (/)" },
  { route: "/about", label: "About (/about)" },
  { route: "/programs", label: "Programs (/programs)" },
  { route: "/about/curriculum", label: "Curriculum (/about/curriculum)" },
  { route: "/about/calendar", label: "Calendar (/about/calendar)" },
  { route: "/news", label: "News (/news)" },
  { route: "/sponsors", label: "Sponsors (/sponsors)" },
  { route: "/register", label: "Register (/register)" },
  { route: "/contact", label: "Contact (/contact)" },
];

function CharMeter({ len, idealMin, idealMax }: { len: number; idealMin: number; idealMax: number }) {
  const status =
    len === 0
      ? "bg-sand-50 text-ink-2"
      : len >= idealMin && len <= idealMax
        ? "bg-emerald-50 text-emerald"
        : len > idealMax
          ? "bg-danger-50 text-danger"
          : "bg-gold-100 text-gold-600";
  return (
    <span className={`rounded-full px-2 py-0.5 font-mono text-[0.66rem] font-bold tabular-nums ${status}`}>
      {len} / {idealMin}–{idealMax} chars
    </span>
  );
}

export function SeoMetaTab({ onToast }: { onToast: (msg: string) => void }) {
  const { brand, updateSeoMeta } = useBrandLibrary();
  const [draft, setDraft] = useState<SeoMetaConfig>(brand.seoMeta);
  const [selectedRoute, setSelectedRoute] = useState<string>("/");
  const [previewLang, setPreviewLang] = useState<"en" | "ar">("en");
  const [newKeyword, setNewKeyword] = useState("");
  const [newSameAs, setNewSameAs] = useState("");
  const [ogPickerOpen, setOgPickerOpen] = useState(false);
  const [copiedSchema, setCopiedSchema] = useState(false);

  const activeOverride: SeoPageOverride = draft.pageOverrides[selectedRoute] ?? {
    titleEn: "",
    titleAr: "",
    descriptionEn: "",
    descriptionAr: "",
    noindex: false,
  };

  const updateOverride = (patch: Partial<SeoPageOverride>) => {
    setDraft((prev) => ({
      ...prev,
      pageOverrides: {
        ...prev.pageOverrides,
        [selectedRoute]: {
          ...activeOverride,
          ...patch,
        },
      },
    }));
  };

  const addKeyword = () => {
    const clean = newKeyword.trim();
    if (!clean || draft.focusKeywords.includes(clean)) return;
    setDraft((prev) => ({ ...prev, focusKeywords: [...prev.focusKeywords, clean] }));
    setNewKeyword("");
  };

  const addSameAs = () => {
    const clean = newSameAs.trim();
    if (!clean || draft.schemaOrg.sameAs.includes(clean)) return;
    setDraft((prev) => ({
      ...prev,
      schemaOrg: { ...prev.schemaOrg, sameAs: [...prev.schemaOrg.sameAs, clean] },
    }));
    setNewSameAs("");
  };

  const schemaJson = useMemo(() => {
    const s = draft.schemaOrg;
    return JSON.stringify(
      {
        "@context": "https://schema.org",
        "@type": "EducationalOrganization",
        name: s.officialName,
        url: draft.canonicalBaseUrl,
        foundingDate: s.foundingYear,
        image: draft.ogImageUrl.startsWith("http")
          ? draft.ogImageUrl
          : `${draft.canonicalBaseUrl.replace(/\/$/, "")}${draft.ogImageUrl}`,
        address: {
          "@type": "PostalAddress",
          streetAddress: s.streetAddress,
          addressLocality: s.locality,
          addressRegion: s.region,
          postalCode: s.postalCode,
          addressCountry: "CA",
        },
        geo: {
          "@type": "GeoCoordinates",
          latitude: Number(s.lat) || 49.1608,
          longitude: Number(s.lng) || -122.8696,
        },
        sameAs: s.sameAs,
      },
      null,
      2,
    );
  }, [draft]);

  const handleSaveAll = () => {
    updateSeoMeta(draft);
    if (typeof document !== "undefined") {
      const descMeta = document.querySelector<HTMLMetaElement>('meta[name="description"]');
      if (descMeta) descMeta.content = draft.defaultDescriptionEn;
      let ld = document.getElementById("bcea-org-schema") as HTMLScriptElement | null;
      if (!ld) {
        ld = document.createElement("script");
        ld.id = "bcea-org-schema";
        ld.type = "application/ld+json";
        document.head.appendChild(ld);
      }
      ld.textContent = schemaJson;
    }
    onToast("Saved bilingual SEO metadata, OpenGraph image, page overrides & Schema.org JSON-LD!");
  };

  const previewTitle =
    previewLang === "en"
      ? activeOverride.titleEn || draft.titleTemplateEn.replace("%s", "Home")
      : activeOverride.titleAr || draft.titleTemplateAr.replace("%s", "الرئيسية");
  const previewDesc =
    previewLang === "en"
      ? activeOverride.descriptionEn || draft.defaultDescriptionEn
      : activeOverride.descriptionAr || draft.defaultDescriptionAr;
  const previewUrl = `${draft.canonicalBaseUrl.replace(/\/$/, "")}${selectedRoute === "/" ? "" : selectedRoute}`;

  return (
    <div className="space-y-6">
      {/* Top Save Header */}
      <div className="card flex flex-wrap items-center justify-between gap-3 bg-nile p-5 text-white">
        <div>
          <p className="text-[0.68rem] font-bold uppercase tracking-widest text-gold">
            Bilingual Search &amp; Social Governance
          </p>
          <h2 className="font-display text-lg font-extrabold">
            SEO, OpenGraph Previews &amp; Schema.org Studio
          </h2>
          <p className="text-xs text-white/75">
            Control EN/AR search titles, OpenGraph share cards, per-route noindex rules, and EducationalOrganization JSON-LD.
          </p>
        </div>
        <button
          type="button"
          onClick={handleSaveAll}
          className="inline-flex h-10 items-center gap-2 rounded-full bg-gold px-5 text-xs font-extrabold text-nile hover:bg-white"
        >
          <Save className="size-4" />
          Save &amp; Apply SEO Config
        </button>
      </div>

      {/* 1. Global Search & Bilingual Metadata */}
      <div className="card space-y-5 p-6">
        <div className="flex items-center gap-2">
          <Globe className="size-4 text-teal" />
          <h3 className="font-display text-base font-extrabold text-nile">
            1. Global Search &amp; Bilingual Metadata
          </h3>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <div className="mb-1 flex items-center justify-between">
              <label className="text-xs font-bold text-nile">Global Title Template (EN)</label>
              <CharMeter len={draft.titleTemplateEn.length} idealMin={45} idealMax={60} />
            </div>
            <input
              value={draft.titleTemplateEn}
              onChange={(e) => setDraft({ ...draft, titleTemplateEn: e.target.value })}
              className="h-10 w-full rounded-xl border border-sand bg-canvas px-3 text-xs text-nile"
            />
          </div>
          <div dir="rtl">
            <div className="mb-1 flex items-center justify-between">
              <label className="text-xs font-bold text-nile">قالب العنوان العام (العربية)</label>
              <CharMeter len={draft.titleTemplateAr.length} idealMin={40} idealMax={60} />
            </div>
            <input
              value={draft.titleTemplateAr}
              onChange={(e) => setDraft({ ...draft, titleTemplateAr: e.target.value })}
              className="font-ar h-10 w-full rounded-xl border border-sand bg-canvas px-3 text-xs text-nile"
            />
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between">
              <label className="text-xs font-bold text-nile">Default Meta Description (EN)</label>
              <CharMeter len={draft.defaultDescriptionEn.length} idealMin={145} idealMax={160} />
            </div>
            <textarea
              rows={3}
              value={draft.defaultDescriptionEn}
              onChange={(e) => setDraft({ ...draft, defaultDescriptionEn: e.target.value })}
              className="w-full rounded-xl border border-sand bg-canvas p-3 text-xs text-nile"
            />
          </div>
          <div dir="rtl">
            <div className="mb-1 flex items-center justify-between">
              <label className="text-xs font-bold text-nile">الوصف التعريفي الافتراضي (العربية)</label>
              <CharMeter len={draft.defaultDescriptionAr.length} idealMin={120} idealMax={160} />
            </div>
            <textarea
              rows={3}
              value={draft.defaultDescriptionAr}
              onChange={(e) => setDraft({ ...draft, defaultDescriptionAr: e.target.value })}
              className="font-ar w-full rounded-xl border border-sand bg-canvas p-3 text-xs text-nile"
            />
          </div>
        </div>

        <div className="grid gap-4 border-t border-sand pt-4 md:grid-cols-12">
          <div className="md:col-span-5">
            <label className="mb-1 block text-xs font-bold text-nile">Canonical Base URL</label>
            <input
              type="url"
              value={draft.canonicalBaseUrl}
              onChange={(e) => setDraft({ ...draft, canonicalBaseUrl: e.target.value })}
              placeholder="https://bcegyptianacademy.org"
              className="h-10 w-full rounded-xl border border-sand bg-canvas px-3 font-mono text-xs text-nile"
            />
          </div>
          <div className="md:col-span-7">
            <label className="mb-1 block text-xs font-bold text-nile">Focus Keywords &amp; Target Topics</label>
            <div className="flex flex-wrap gap-1.5 rounded-xl border border-sand bg-canvas p-2.5">
              {draft.focusKeywords.map((kw) => (
                <span
                  key={kw}
                  className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2.5 py-1 text-[0.7rem] font-bold text-teal"
                >
                  {kw}
                  <button
                    type="button"
                    aria-label={`Remove ${kw}`}
                    onClick={() =>
                      setDraft((prev) => ({
                        ...prev,
                        focusKeywords: prev.focusKeywords.filter((x) => x !== kw),
                      }))
                    }
                    className="hover:text-danger"
                  >
                    <X className="size-3" />
                  </button>
                </span>
              ))}
              <div className="flex items-center gap-1">
                <input
                  value={newKeyword}
                  onChange={(e) => setNewKeyword(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addKeyword();
                    }
                  }}
                  placeholder="Add keyword…"
                  className="h-7 w-36 rounded-full border border-sand bg-surface px-2.5 text-[0.72rem]"
                />
                <button
                  type="button"
                  onClick={addKeyword}
                  className="inline-flex h-7 items-center gap-0.5 rounded-full bg-nile px-2.5 text-[0.7rem] font-bold text-white"
                >
                  <Plus className="size-3" /> Add
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Per-Page Meta Overrides + Live Google & Social Share Previews */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="card space-y-4 p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Search className="size-4 text-teal" />
              <h3 className="font-display text-base font-extrabold text-nile">
                2. Per-Page Meta Overrides
              </h3>
            </div>
            <label className="inline-flex items-center gap-2 rounded-full border border-sand bg-canvas px-3 py-1 text-xs font-bold text-nile">
              <input
                type="checkbox"
                checked={activeOverride.noindex}
                onChange={(e) => updateOverride({ noindex: e.target.checked })}
                className="size-4 accent-danger"
              />
              noindex (Hide route from Google)
            </label>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {PAGE_LABELS.map((p) => (
              <button
                key={p.route}
                type="button"
                onClick={() => setSelectedRoute(p.route)}
                className={`rounded-full border px-3 py-1 text-xs font-bold transition ${
                  selectedRoute === p.route
                    ? "border-nile bg-nile text-gold"
                    : "border-sand bg-canvas text-ink-2 hover:border-gold hover:text-nile"
                }`}
              >
                {p.label.split(" ")[0]}
              </button>
            ))}
          </div>

          <div className="space-y-3 pt-1">
            <div>
              <div className="mb-1 flex items-center justify-between">
                <label className="text-xs font-bold text-nile">Page Title — EN ({selectedRoute})</label>
                <CharMeter len={activeOverride.titleEn.length} idealMin={50} idealMax={60} />
              </div>
              <input
                value={activeOverride.titleEn}
                onChange={(e) => updateOverride({ titleEn: e.target.value })}
                className="h-10 w-full rounded-xl border border-sand bg-canvas px-3 text-xs text-nile"
              />
            </div>

            <div dir="rtl">
              <div className="mb-1 flex items-center justify-between">
                <label className="text-xs font-bold text-nile">عنوان الصفحة — العربية</label>
                <CharMeter len={activeOverride.titleAr.length} idealMin={45} idealMax={60} />
              </div>
              <input
                value={activeOverride.titleAr}
                onChange={(e) => updateOverride({ titleAr: e.target.value })}
                className="font-ar h-10 w-full rounded-xl border border-sand bg-canvas px-3 text-xs text-nile"
              />
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between">
                <label className="text-xs font-bold text-nile">Meta Description — EN</label>
                <CharMeter len={activeOverride.descriptionEn.length} idealMin={145} idealMax={160} />
              </div>
              <textarea
                rows={2}
                value={activeOverride.descriptionEn}
                onChange={(e) => updateOverride({ descriptionEn: e.target.value })}
                className="w-full rounded-xl border border-sand bg-canvas p-3 text-xs text-nile"
              />
            </div>

            <div dir="rtl">
              <div className="mb-1 flex items-center justify-between">
                <label className="text-xs font-bold text-nile">الوصف التعريفي — العربية</label>
                <CharMeter len={activeOverride.descriptionAr.length} idealMin={120} idealMax={160} />
              </div>
              <textarea
                rows={2}
                value={activeOverride.descriptionAr}
                onChange={(e) => updateOverride({ descriptionAr: e.target.value })}
                className="font-ar w-full rounded-xl border border-sand bg-canvas p-3 text-xs text-nile"
              />
            </div>
          </div>
        </div>

        {/* OpenGraph Image + Live SERP & Social Card Preview */}
        <div className="card space-y-4 p-6 lg:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Share2 className="size-4 text-teal" />
              <h3 className="font-display text-base font-extrabold text-nile">
                3. Live SERP &amp; Social Preview
              </h3>
            </div>
            <div className="inline-flex rounded-full border border-sand bg-canvas p-0.5 text-[0.7rem] font-bold">
              <button
                type="button"
                onClick={() => setPreviewLang("en")}
                className={`rounded-full px-2.5 py-0.5 ${previewLang === "en" ? "bg-nile text-white" : "text-ink-2"}`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setPreviewLang("ar")}
                className={`rounded-full px-2.5 py-0.5 ${previewLang === "ar" ? "bg-nile text-white" : "text-ink-2"}`}
              >
                العربية
              </button>
            </div>
          </div>

          {/* Default OG Image Picker */}
          <div className="flex items-center justify-between gap-3 rounded-xl border border-sand bg-canvas p-3">
            <div className="min-w-0">
              <p className="text-[0.68rem] font-bold uppercase tracking-wider text-teal">
                Default OpenGraph Image (1200×630)
              </p>
              <p className="truncate font-mono text-[0.7rem] text-ink-2">{draft.ogImageUrl}</p>
            </div>
            <button
              type="button"
              onClick={() => setOgPickerOpen(true)}
              className="inline-flex h-8 shrink-0 items-center gap-1 rounded-full bg-teal px-3 text-[0.72rem] font-bold text-white hover:bg-nile"
            >
              <ImageIcon className="size-3.5" /> Pick Image
            </button>
          </div>

          {/* Google Search SERP Preview */}
          <div
            dir={previewLang === "ar" ? "rtl" : "ltr"}
            className="rounded-2xl border border-sand bg-white p-4 shadow-2xs"
          >
            <p className="text-[0.65rem] font-bold uppercase tracking-wider text-ink-2">
              Google Search Result Preview
            </p>
            <p className="mt-2 truncate text-[0.72rem] text-emerald">{previewUrl}</p>
            <p className="mt-0.5 line-clamp-1 font-display text-sm font-bold text-[#1a0dab]">
              {previewTitle}
            </p>
            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#4d5156]">{previewDesc}</p>
            {activeOverride.noindex && (
              <span className="mt-2 inline-block rounded-full bg-danger-50 px-2 py-0.5 text-[0.65rem] font-bold text-danger">
                robots: noindex enabled for {selectedRoute}
              </span>
            )}
          </div>

          {/* WhatsApp / Facebook / LinkedIn Social Card Preview */}
          <div
            dir={previewLang === "ar" ? "rtl" : "ltr"}
            className="overflow-hidden rounded-2xl border border-sand bg-white shadow-2xs"
          >
            <div className="relative h-36 w-full bg-nile">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={draft.ogImageUrl}
                alt="OpenGraph share card preview"
                className="h-full w-full object-cover"
              />
              <span className="absolute start-2.5 top-2.5 rounded-full bg-nile/85 px-2.5 py-0.5 text-[0.64rem] font-bold text-gold backdrop-blur-xs">
                WhatsApp · Facebook · LinkedIn Card
              </span>
            </div>
            <div className="p-3.5">
              <p className="text-[0.66rem] font-semibold uppercase tracking-wider text-ink-2">
                {draft.canonicalBaseUrl.replace(/^https?:\/\//, "")}
              </p>
              <p className="mt-0.5 line-clamp-1 text-xs font-bold text-nile">{previewTitle}</p>
              <p className="mt-0.5 line-clamp-2 text-[0.72rem] text-ink-2">{previewDesc}</p>
            </div>
          </div>
        </div>
      </div>

      {/* 4. Schema.org EducationalOrganization Structured Data */}
      <div className="card space-y-4 p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Code2 className="size-4 text-teal" />
            <h3 className="font-display text-base font-extrabold text-nile">
              4. Structured Data (`Schema.org` · EducationalOrganization JSON-LD)
            </h3>
          </div>
          <button
            type="button"
            onClick={() => {
              navigator.clipboard?.writeText(schemaJson);
              setCopiedSchema(true);
              window.setTimeout(() => setCopiedSchema(false), 1800);
            }}
            className="inline-flex h-8 items-center gap-1.5 rounded-full border border-sand bg-canvas px-3 text-xs font-bold text-nile hover:border-gold"
          >
            {copiedSchema ? <Check className="size-3.5 text-emerald" /> : <Copy className="size-3.5" />}
            {copiedSchema ? "Copied JSON-LD" : "Copy JSON-LD"}
          </button>
        </div>

        <div className="grid gap-5 lg:grid-cols-12">
          <div className="grid gap-3 sm:grid-cols-2 lg:col-span-7">
            <label className="text-xs font-bold text-nile sm:col-span-2">
              Official Organization Name
              <input
                value={draft.schemaOrg.officialName}
                onChange={(e) =>
                  setDraft({ ...draft, schemaOrg: { ...draft.schemaOrg, officialName: e.target.value } })
                }
                className="mt-1 h-9 w-full rounded-xl border border-sand bg-canvas px-3 text-xs font-medium"
              />
            </label>
            <label className="text-xs font-bold text-nile">
              Founding Year
              <input
                value={draft.schemaOrg.foundingYear}
                onChange={(e) =>
                  setDraft({ ...draft, schemaOrg: { ...draft.schemaOrg, foundingYear: e.target.value } })
                }
                className="mt-1 h-9 w-full rounded-xl border border-sand bg-canvas px-3 font-mono text-xs"
              />
            </label>
            <label className="text-xs font-bold text-nile">
              Street Address
              <input
                value={draft.schemaOrg.streetAddress}
                onChange={(e) =>
                  setDraft({ ...draft, schemaOrg: { ...draft.schemaOrg, streetAddress: e.target.value } })
                }
                className="mt-1 h-9 w-full rounded-xl border border-sand bg-canvas px-3 text-xs"
              />
            </label>
            <label className="text-xs font-bold text-nile">
              City / Region / Postal
              <div className="mt-1 grid grid-cols-3 gap-1.5">
                <input
                  value={draft.schemaOrg.locality}
                  onChange={(e) =>
                    setDraft({ ...draft, schemaOrg: { ...draft.schemaOrg, locality: e.target.value } })
                  }
                  className="h-9 rounded-xl border border-sand bg-canvas px-2.5 text-xs"
                />
                <input
                  value={draft.schemaOrg.region}
                  onChange={(e) =>
                    setDraft({ ...draft, schemaOrg: { ...draft.schemaOrg, region: e.target.value } })
                  }
                  className="h-9 rounded-xl border border-sand bg-canvas px-2.5 text-xs"
                />
                <input
                  value={draft.schemaOrg.postalCode}
                  onChange={(e) =>
                    setDraft({ ...draft, schemaOrg: { ...draft.schemaOrg, postalCode: e.target.value } })
                  }
                  className="h-9 rounded-xl border border-sand bg-canvas px-2.5 font-mono text-xs"
                />
              </div>
            </label>
            <label className="text-xs font-bold text-nile">
              Geo Coordinates (Lat / Lng)
              <div className="mt-1 grid grid-cols-2 gap-1.5">
                <input
                  value={draft.schemaOrg.lat}
                  onChange={(e) =>
                    setDraft({ ...draft, schemaOrg: { ...draft.schemaOrg, lat: e.target.value } })
                  }
                  className="h-9 rounded-xl border border-sand bg-canvas px-2.5 font-mono text-xs"
                />
                <input
                  value={draft.schemaOrg.lng}
                  onChange={(e) =>
                    setDraft({ ...draft, schemaOrg: { ...draft.schemaOrg, lng: e.target.value } })
                  }
                  className="h-9 rounded-xl border border-sand bg-canvas px-2.5 font-mono text-xs"
                />
              </div>
            </label>

            <div className="sm:col-span-2">
              <p className="mb-1 text-xs font-bold text-nile">Social Profiles (`sameAs`)</p>
              <div className="space-y-1.5">
                {draft.schemaOrg.sameAs.map((url) => (
                  <div key={url} className="flex items-center justify-between gap-2 rounded-lg border border-sand bg-canvas px-3 py-1.5 font-mono text-[0.7rem]">
                    <span className="truncate text-ink-2">{url}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          schemaOrg: {
                            ...draft.schemaOrg,
                            sameAs: draft.schemaOrg.sameAs.filter((u) => u !== url),
                          },
                        })
                      }
                      className="text-danger hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                ))}
                <div className="flex gap-2">
                  <input
                    value={newSameAs}
                    onChange={(e) => setNewSameAs(e.target.value)}
                    placeholder="https://instagram.com/..."
                    className="h-9 flex-1 rounded-xl border border-sand bg-canvas px-3 font-mono text-xs"
                  />
                  <button
                    type="button"
                    onClick={addSameAs}
                    className="inline-flex h-9 items-center gap-1 rounded-full bg-nile px-3.5 text-xs font-bold text-white"
                  >
                    <Plus className="size-3.5" /> Add
                  </button>
                </div>
              </div>
            </div>
          </div>

          <pre className="max-h-72 overflow-auto rounded-2xl bg-nile p-4 font-mono text-[0.7rem] leading-relaxed text-emerald-100 lg:col-span-5">
            {schemaJson}
          </pre>
        </div>
      </div>

      <MediaPickerModal
        open={ogPickerOpen}
        currentUrl={draft.ogImageUrl}
        onSelect={(url) => setDraft((prev) => ({ ...prev, ogImageUrl: url }))}
        onClose={() => setOgPickerOpen(false)}
      />
    </div>
  );
}
