"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Copy, Printer, Ruler } from "lucide-react";
import { useBrandLibrary } from "@/context/BrandLibraryContext";

const SLIDE_NAMES = [
  "1. Cover",
  "2. Essence & Charter",
  "3. Logo Architecture",
  "4. 9-Color System",
  "5. Bilingual Type",
  "6. Brand in Action",
];

/**
 * Native React port of Phase 1 (6-Slide Executive Brand Guidelines Deck)
 * from `bcea_2027_official_brand_guidelines_studio.html`.
 * Live-bound to active `BrandLibraryContext` logos, 9 color tokens, campus photos, and siteTokens.
 */
export function BrandDeck6Slides({ onToast }: { onToast: (msg: string) => void }) {
  const { brand } = useBrandLibrary();
  const [slide, setSlide] = useState(1);
  const [showClearSpace, setShowClearSpace] = useState(false);

  const campusPhoto =
    brand.media_assets.find((m) => m.url.includes("quran-competition"))?.url ??
    brand.media_assets.find((m) => m.folder === "events" || m.folder === "campus")?.url ??
    "/assets/bcea/events/quran-competition-winners.webp";

  const emailTok = brand.siteTokens.CONTACT_EMAIL || "{{CONTACT_EMAIL}}";
  const phoneTok = brand.siteTokens.ACADEMY_PHONE || "{{ACADEMY_PHONE}}";
  const termTok = brand.siteTokens.TERM_DATES || "{{TERM_DATES}}";

  const palette = [
    { name: "Midnight Navy", hex: brand.colors.primary, role: "Primary Heritage Navy · Dark covers & authority headers (25%)", darkText: false },
    { name: "BCEA Deep Teal", hex: brand.colors.secondary, role: "Official Logo Teal · Primary brand accent, links & subheads (10%)", darkText: false },
    { name: "Alexandria Leaf", hex: brand.colors.leaf, role: "Official Crest Green · Micro-accents, live dots & verified badges", darkText: true },
    { name: "Burnished Gold", hex: brand.colors.accent, role: "Academic Gold · Primary CTAs, BC Credit seals & Gold Sponsors", darkText: false },
    { name: "Oasis Emerald", hex: brand.colors.emerald, role: "Active Emerald · Enrollment-open pills & prayer highlights (5.77:1 AA)", darkText: false },
    { name: "Warm Alabaster", hex: brand.colors.canvas, role: "Editorial Canvas · Primary light slide & paper surface (60%)", darkText: true },
    { name: "Pure Ivory White", hex: brand.colors.surface, role: "Elevated Surface · Bento cards, forms & typography panels", darkText: true },
    { name: "Sandstone Hairline", hex: brand.colors.sandstone, role: "Structural Divider · 1px subtle Bento borders & table dividers", darkText: true },
    { name: "Obsidian Charcoal", hex: brand.colors.ink, role: "Primary Body Ink · High-contrast crisp readable body copy", darkText: false },
  ];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (["INPUT", "TEXTAREA", "SELECT"].includes((document.activeElement?.tagName ?? ""))) return;
      if (e.key === "ArrowRight") setSlide((s) => (s === 6 ? 1 : s + 1));
      if (e.key === "ArrowLeft") setSlide((s) => (s === 1 ? 6 : s - 1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const copyHex = async (hex: string, name: string) => {
    try {
      await navigator.clipboard.writeText(hex);
      onToast(`Copied ${name} (${hex})`);
    } catch {
      onToast(`${name}: ${hex}`);
    }
  };

  return (
    <div className="space-y-4">
      {/* Slide Deck Top Action Strip */}
      <div className="no-print card flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="flex flex-wrap items-center gap-1.5">
          {SLIDE_NAMES.map((name, i) => {
            const num = i + 1;
            const active = slide === num;
            return (
              <button
                key={name}
                type="button"
                onClick={() => setSlide(num)}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  active ? "bg-nile text-gold" : "bg-canvas text-ink-2 hover:text-nile"
                }`}
              >
                {name}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSlide((s) => (s === 1 ? 6 : s - 1))}
            className="inline-flex h-8 items-center gap-1 rounded-lg border border-sand bg-canvas px-2.5 text-xs font-semibold text-nile hover:border-gold"
          >
            <ChevronLeft className="size-3.5" />
            Prev
          </button>
          <button
            type="button"
            onClick={() => setSlide((s) => (s === 6 ? 1 : s + 1))}
            className="inline-flex h-8 items-center gap-1 rounded-lg bg-gold px-3 text-xs font-bold text-nile hover:bg-nile hover:text-white"
          >
            Next
            <ChevronRight className="size-3.5" />
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-nile px-3.5 text-xs font-bold text-white hover:bg-teal"
          >
            <Printer className="size-3.5" />
            Export 6-Slide PDF
          </button>
        </div>
      </div>

      {/* SLIDE 1 · COVER */}
      <section
        className={`${slide === 1 ? "flex" : "hidden print:flex"} geo-pattern-dark min-h-[560px] flex-col justify-between overflow-hidden rounded-2xl border border-nile p-8 text-white shadow-xl md:p-12 print:break-after-page`}
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <span className="inline-flex items-center rounded-xl bg-white px-4 py-2.5 shadow-md">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={brand.logos.main} alt="Official BCEA Logo" className="h-11 w-auto object-contain" />
          </span>
          <div className="inline-flex items-center gap-2 rounded-full border border-gold/50 bg-gold/10 px-4 py-1.5">
            <span className="size-2 rounded-full bg-leaf" />
            <span className="text-[0.68rem] font-bold uppercase tracking-[0.18em] text-gold">
              Surrey, BC · Est. 1976
            </span>
          </div>
        </div>

        <div className="my-8 grid items-end gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="mb-3 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-white/70">
              <span className="h-px w-8 bg-gold" />
              <span>BC Egyptian Academy for Arabic &amp; Islamic Studies</span>
            </div>
            <h2 className="font-display text-4xl font-extrabold leading-[1.06] text-white md:text-5xl">
              Official Brand Identity
              <br />
              &amp; Style Guide <span className="text-gold">· 2027</span>
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/80">
              Modern Alexandrian Heritage meets 2027 Canadian Academic Excellence. A unified bilingual identity system for Surrey families, BC Ministry accreditation, and Community Partners.
            </p>
          </div>

          <div className="rounded-[20px] border border-white/15 bg-white/[0.05] p-6 backdrop-blur-sm lg:col-span-5">
            <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-2.5 text-[0.68rem]">
              <span className="font-bold uppercase tracking-[0.15em] text-gold">Bilingual Identity · الهوية الرسمية</span>
              <span className="text-white/60">2027 Edition</span>
            </div>
            <h3 lang="ar" dir="rtl" className="font-ar text-xl font-bold leading-relaxed text-white">
              الأكاديمية المصرية في كولومبيا البريطانية للدراسات العربية والإسلامية
            </h3>
            <p lang="ar" dir="rtl" className="font-ar mt-2 text-sm text-white/80">
              الدليل الرسمي للهوية البصرية ومعايير التصميم والخطوط المعتمدة · إصدار ٢٠٢٧
            </p>
            <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-[0.7rem] text-white/70">
              <span>K–12 Arabic · BC Credit · Quran · Adult Program</span>
              <span className="font-bold text-gold">v2027.1</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/15 pt-4 text-xs text-white/70">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-semibold text-white">https://bcegyptianacademy.org/</span>
            <span>·</span>
            <span>{emailTok}</span>
            <span>·</span>
            <span>{phoneTok}</span>
          </div>
          <span className="font-bold tracking-widest text-gold">01 / 06</span>
        </div>
      </section>

      {/* SLIDE 2 · BRAND ESSENCE & ETHICAL CHARTER */}
      <section
        className={`${slide === 2 ? "flex" : "hidden print:flex"} geo-pattern-light min-h-[560px] flex-col justify-between overflow-hidden rounded-2xl border border-sand p-7 text-ink shadow-xl md:p-10 print:break-after-page`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sand pb-3.5">
          <div>
            <p className="text-[0.68rem] font-bold uppercase tracking-[0.18em] text-teal">01 · Brand Foundation</p>
            <h2 className="font-display text-2xl font-extrabold text-nile">Brand Essence &amp; Ethical Charter</h2>
          </div>
          <div className="text-end">
            <p lang="ar" dir="rtl" className="font-ar text-lg font-bold text-nile">جوهر العلامة والميثاق الأخلاقي</p>
            <p className="text-[0.7rem] text-ink-2">Surrey, BC · Serving Families Since 1976</p>
          </div>
        </div>

        <div className="my-5 grid flex-1 gap-5 lg:grid-cols-12">
          <div className="flex flex-col gap-4 lg:col-span-7">
            <div className="card p-5">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[0.68rem] font-bold uppercase tracking-[0.16em] text-gold-600">Brand Positioning</span>
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[0.68rem] font-bold text-emerald">
                  Est. 1976 · Accredited
                </span>
              </div>
              <p className="font-display text-xl font-bold leading-snug text-nile">
                “Modern Alexandrian Heritage meets 2027 Canadian Academic Excellence.”
              </p>
              <p className="mt-2 text-xs leading-relaxed text-ink-2">
                Authoritative enough for BC Ministry high school accreditation and local business sponsors; warm, dignified, and welcoming for Surrey families across generations.
              </p>
            </div>

            <div className="card flex-1 p-5">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-[0.68rem] font-bold uppercase tracking-[0.16em] text-teal">Four Academic Pillars</span>
                <span lang="ar" dir="rtl" className="font-ar text-xs font-bold text-nile">الركائز الأكاديمية الأربع</span>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  { dot: "bg-teal", title: "K–12 Arabic Language", desc: "Structured reading, writing, grammar, and confident bilingual fluency." },
                  { dot: "bg-gold", title: "BC High School Credit", desc: "Accredited high school language pathways recognized toward BC graduation." },
                  { dot: "bg-emerald", title: "Quran & Islamic Studies", desc: "Tajweed mastery, authentic Islamic knowledge, and prophetic character." },
                  { dot: "bg-leaf", title: "Adult Program", desc: "Dedicated Arabic & Quranic courses tailored for Adult Learners." },
                ].map((p) => (
                  <div key={p.title} className="rounded-xl border border-sand bg-canvas p-3.5">
                    <div className="flex items-center gap-2">
                      <span className={`size-2 rounded-full ${p.dot}`} />
                      <span className="font-display text-xs font-bold text-nile">{p.title}</span>
                    </div>
                    <p className="mt-1 text-[0.72rem] leading-snug text-ink-2">{p.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="geo-pattern-dark flex flex-col justify-between rounded-[18px] border border-nile p-6 text-white lg:col-span-5">
            <div>
              <span className="inline-flex rounded-full border border-gold/40 bg-gold/15 px-3 py-1 text-[0.65rem] font-bold uppercase tracking-[0.15em] text-gold">
                Non-Negotiable Ethical Charter
              </span>
              <h3 className="mt-3 font-display text-xl font-bold">
                Modesty, Tolerance &amp; Academic Dignity
              </h3>
              <ul className="mt-4 space-y-3 text-xs leading-relaxed text-white/85">
                <li className="flex items-start gap-2.5">
                  <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-emerald/40 font-bold text-leaf">✓</span>
                  <span><strong className="text-white">Islamic &amp; Academic Ethos:</strong> Every visual, photo, and headline upholds Islamic modesty, community tolerance, and scholarly prestige.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-emerald/40 font-bold text-leaf">✓</span>
                  <span><strong className="text-white">Voice Attributes:</strong> Dignified, warm, trustworthy, bilingual, and family-centered.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-emerald/40 font-bold text-leaf">✓</span>
                  <span><strong className="text-white">Respectful Nomenclature:</strong> Always write <strong className="text-gold">“Adult Program”</strong> or <strong className="text-gold">“Adult Learners”</strong>.</span>
                </li>
              </ul>
            </div>

            <div className="mt-4 rounded-xl border border-white/15 bg-white/[0.06] p-4">
              <p className="text-[0.65rem] font-bold uppercase tracking-[0.15em] text-gold">Strict Visual Exclusions</p>
              <div className="mt-2 grid grid-cols-2 gap-1.5 text-[0.72rem] text-white/80">
                <span>✕ Daycare clip-art</span>
                <span>✕ Neon lime blobs</span>
                <span>✕ Childish doodles</span>
                <span>✕ Intrusive ad popups</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-sand pt-3 text-[0.7rem] text-ink-2">
          <span>BC Egyptian Academy · Official 2027 Brand Guidelines</span>
          <span className="font-bold text-nile">02 / 06</span>
        </div>
      </section>

      {/* SLIDE 3 · OFFICIAL LOGO ARCHITECTURE & USAGE RULES */}
      <section
        className={`${slide === 3 ? "flex" : "hidden print:flex"} geo-pattern-light min-h-[560px] flex-col justify-between overflow-hidden rounded-2xl border border-sand p-7 text-ink shadow-xl md:p-10 print:break-after-page`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sand pb-3.5">
          <div>
            <p className="text-[0.68rem] font-bold uppercase tracking-[0.18em] text-teal">02 · Zero-Alteration Standard</p>
            <h2 className="font-display text-2xl font-extrabold text-nile">Official Logo Architecture &amp; Usage Rules</h2>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setShowClearSpace((v) => !v)}
              className={`no-print inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition ${
                showClearSpace
                  ? "border-gold bg-gold text-nile"
                  : "border-gold/50 bg-gold-100 text-nile hover:bg-gold"
              }`}
            >
              <Ruler className="size-3.5" />
              {showClearSpace ? "Hide Clear-Space Guides" : "Toggle Clear-Space Guides"}
            </button>
            <p lang="ar" dir="rtl" className="font-ar hidden text-lg font-bold text-nile sm:block">
              الشعار الرسمي وقواعد الاستخدام
            </p>
          </div>
        </div>

        {/* 4 Official Managed Lockups */}
        <div className="mt-5 grid gap-4 md:grid-cols-12">
          <div className="card flex flex-col justify-between p-4 md:col-span-4">
            <div className="mb-2 flex items-center justify-between text-[0.65rem]">
              <span className="font-bold uppercase tracking-wider text-teal">01 · Primary Horizontal</span>
              <span className="text-ink-2">On Ivory / Alabaster</span>
            </div>
            <div className="relative flex h-28 items-center justify-center rounded-xl border border-sand bg-white p-4">
              <div
                className={`relative p-1.5 transition-all ${
                  showClearSpace ? "rounded bg-gold/10 outline-2 outline-dashed outline-gold outline-offset-[14px]" : ""
                }`}
              >
                {showClearSpace && (
                  <span className="absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-gold px-1.5 py-0.5 text-[0.58rem] font-extrabold text-nile">
                    Min Clear Space = Height of “E”
                  </span>
                )}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={brand.logos.main} alt="Primary Horizontal BCEA Logo" className="h-11 w-auto object-contain" />
              </div>
            </div>
            <p className="mt-2.5 text-[0.7rem] text-ink-2">Default lockup for headers, print stationery, brochures, and official certificates.</p>
          </div>

          <div className="card flex flex-col justify-between p-4 md:col-span-4">
            <div className="mb-2 flex items-center justify-between text-[0.65rem]">
              <span className="font-bold uppercase tracking-wider text-teal">02 · Dark Surface Lockup</span>
              <span className="text-ink-2">On Midnight Navy</span>
            </div>
            <div className="flex h-28 items-center justify-center rounded-xl bg-nile p-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={brand.logos.light} alt="Inverse Dark Surface BCEA Logo" className="h-11 w-auto object-contain" />
            </div>
            <p className="mt-2.5 text-[0.7rem] text-ink-2">Use the official inverse lockup, or frame the untouched primary PNG inside a crisp Ivory pill.</p>
          </div>

          <div className="card flex flex-col justify-between p-4 md:col-span-2">
            <span className="mb-2 text-[0.65rem] font-bold uppercase tracking-wider text-teal">03 · Square Crest</span>
            <div className="flex h-28 items-center justify-center rounded-xl border border-sand bg-canvas p-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={brand.logos.crest} alt="Square EA Monogram Crest" className="size-16 object-contain" />
            </div>
            <p className="mt-2.5 text-[0.7rem] text-ink-2">Social avatars &amp; seals.</p>
          </div>

          <div className="card flex flex-col justify-between p-4 md:col-span-2">
            <span className="mb-2 text-[0.65rem] font-bold uppercase tracking-wider text-teal">04 · Favicon</span>
            <div className="flex h-28 flex-col items-center justify-center gap-2 rounded-xl border border-sand bg-white p-3">
              <div className="flex items-center gap-2.5">
                <span className="grid size-10 place-items-center rounded-lg border border-sand bg-canvas p-1">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={brand.logos.favicon} alt="32px Favicon" className="size-7 object-contain" />
                </span>
                <span className="grid size-7 place-items-center rounded border border-sand bg-canvas p-0.5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={brand.logos.favicon} alt="16px Favicon" className="size-4 object-contain" />
                </span>
              </div>
              <span className="text-[0.65rem] text-ink-2">32px · 16px</span>
            </div>
            <p className="mt-2.5 text-[0.7rem] text-ink-2">Browser tabs &amp; icons.</p>
          </div>
        </div>

        {/* Clear Space + DO/DON'T */}
        <div className="my-4 grid gap-4 md:grid-cols-12">
          <div className="card flex flex-col justify-center p-5 md:col-span-5">
            <p className="text-[0.65rem] font-bold uppercase tracking-[0.15em] text-gold-600">Clear Space &amp; Proportion Rule</p>
            <h3 className="mt-1 font-display text-base font-bold text-nile">Minimum Breathing Room = Height of the “E”</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-2">
              Maintain unobstructed clear space on all four sides equal to or greater than the vertical height of the geometric <strong>“E”</strong> inside the green crest.
            </p>
            <div className="mt-3 flex items-center gap-3 rounded-lg border border-sand bg-canvas px-3 py-2 text-[0.72rem] font-bold text-teal">
              <span>Min Digital: 140px</span>
              <span className="text-sand">|</span>
              <span>Min Print: 35mm</span>
            </div>
          </div>

          <div className="card grid gap-3 p-4 sm:grid-cols-2 md:col-span-7">
            <div className="rounded-xl border border-emerald/25 bg-emerald-50/70 p-3.5 text-xs">
              <p className="font-display font-bold text-emerald">✓ Approved Usage (DO)</p>
              <ul className="mt-2 space-y-1 text-[0.72rem] text-ink">
                <li>• Insert the exact official uploaded PNG/SVG files.</li>
                <li>• Preserve original aspect ratio on every canvas.</li>
                <li>• Place on clean Ivory, Warm Alabaster, or framed Navy.</li>
                <li>• Pull exclusively from Official Logos folder.</li>
              </ul>
            </div>
            <div className="rounded-xl border border-danger/25 bg-danger-50/70 p-3.5 text-xs">
              <p className="font-display font-bold text-danger">✕ Zero-Alteration Guardrails (DON’T)</p>
              <ul className="mt-2 space-y-1 text-[0.72rem] text-ink">
                <li>• Never redraw, trace, or generate AI logo substitutes.</li>
                <li>• Never recolor the green crest or deep teal wordmark.</li>
                <li>• Never stretch, skew, rotate, or add heavy drop shadows.</li>
                <li>• Never place directly over busy unscreened photos.</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-sand pt-3 text-[0.7rem] text-ink-2">
          <span>BC Egyptian Academy · Official 2027 Brand Guidelines</span>
          <span className="font-bold text-nile">03 / 06</span>
        </div>
      </section>

      {/* SLIDE 4 · OFFICIAL 9-COLOR SYSTEM & ACCESSIBILITY */}
      <section
        className={`${slide === 4 ? "flex" : "hidden print:flex"} geo-pattern-light min-h-[560px] flex-col justify-between overflow-hidden rounded-2xl border border-sand p-7 text-ink shadow-xl md:p-10 print:break-after-page`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sand pb-3.5">
          <div>
            <p className="text-[0.68rem] font-bold uppercase tracking-[0.18em] text-teal">03 · Logo-Derived Editorial Palette</p>
            <h2 className="font-display text-2xl font-extrabold text-nile">Official 9-Color System &amp; Accessibility</h2>
          </div>
          <div className="text-end">
            <p lang="ar" dir="rtl" className="font-ar text-lg font-bold text-nile">نظام الألوان الرسمي ومعايير التباين</p>
            <p className="text-[0.7rem] text-ink-2">Click any swatch to copy HEX</p>
          </div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {palette.map((c) => (
            <button
              key={c.name}
              type="button"
              onClick={() => copyHex(c.hex, c.name)}
              className="card group flex items-center gap-3 p-3 text-start transition hover:border-gold"
            >
              <div
                className="flex size-12 shrink-0 items-end justify-end rounded-xl border border-sand p-1"
                style={{ backgroundColor: c.hex }}
              >
                <Copy className={`size-3 opacity-0 transition group-hover:opacity-100 ${c.darkText ? "text-nile" : "text-white"}`} />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="truncate font-display text-xs font-bold text-nile">{c.name}</span>
                  <span className="shrink-0 font-mono text-[0.7rem] font-bold text-teal">{c.hex}</span>
                </div>
                <p className="mt-0.5 line-clamp-2 text-[0.68rem] text-ink-2">{c.role}</p>
              </div>
            </button>
          ))}
        </div>

        {/* 60 / 25 / 10 / 5 Balance Bar + WCAG Pairings */}
        <div className="my-4 grid gap-4 lg:grid-cols-12">
          <div className="card flex flex-col justify-between p-4 lg:col-span-7">
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="font-bold uppercase tracking-wider text-nile">Visual Balance Ratio (60 / 25 / 10 / 5)</span>
              <span className="text-ink-2">2027 Editorial Hierarchy</span>
            </div>
            <div className="flex h-8 overflow-hidden rounded-lg border border-sand text-[0.68rem] font-bold">
              <div className="flex items-center justify-center border-r border-sand bg-canvas text-nile" style={{ width: "60%" }}>
                60% Alabaster &amp; Ivory
              </div>
              <div className="flex items-center justify-center bg-nile text-white" style={{ width: "25%" }}>
                25% Navy
              </div>
              <div className="flex items-center justify-center bg-teal text-white" style={{ width: "10%" }}>
                10%
              </div>
              <div className="flex" style={{ width: "5%" }}>
                <div className="flex-1 bg-gold" />
                <div className="flex-1 bg-emerald" />
                <div className="flex-1 bg-leaf" />
              </div>
            </div>
            <div className="mt-2 flex flex-wrap justify-between gap-2 text-[0.68rem] text-ink-2">
              <span>Canvas: <strong>{brand.colors.canvas}</strong></span>
              <span>Authority: <strong>{brand.colors.primary}</strong></span>
              <span>Accent: <strong>{brand.colors.secondary}</strong></span>
              <span>Highlights (5%): <strong>Gold · Emerald · Leaf</strong></span>
            </div>
          </div>

          <div className="card space-y-1.5 p-4 text-xs lg:col-span-5">
            <p className="text-[0.68rem] font-bold uppercase tracking-wider text-teal">Verified WCAG Contrast Pairings</p>
            <div className="flex items-center justify-between rounded-lg border border-sand bg-canvas px-3 py-1.5">
              <span className="flex items-center gap-2 font-medium text-nile">
                <span className="rounded bg-nile px-1.5 py-0.5 text-[0.65rem] font-bold text-white">Aa</span>
                #0B1F3A on #FFFFFF
              </span>
              <span className="font-bold text-emerald">16.5:1 AAA</span>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-sand bg-canvas px-3 py-1.5">
              <span className="flex items-center gap-2 font-medium text-nile">
                <span className="rounded bg-emerald px-1.5 py-0.5 text-[0.65rem] font-bold text-white">Aa</span>
                #13735E on #FFFFFF
              </span>
              <span className="font-bold text-emerald">5.77:1 AA</span>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-sand bg-canvas px-3 py-1.5">
              <span className="flex items-center gap-2 font-medium text-nile">
                <span className="size-3 rounded-full bg-leaf" />
                #6EB43F Alexandria Leaf
              </span>
              <span className="text-[0.68rem] font-semibold text-ink-2">Micro-accents &amp; dots only</span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-sand pt-3 text-[0.7rem] text-ink-2">
          <span>BC Egyptian Academy · Official 2027 Brand Guidelines</span>
          <span className="font-bold text-nile">04 / 06</span>
        </div>
      </section>

      {/* SLIDE 5 · BILINGUAL TYPOGRAPHY & VISUAL MOTIFS */}
      <section
        className={`${slide === 5 ? "flex" : "hidden print:flex"} geo-pattern-light min-h-[560px] flex-col justify-between overflow-hidden rounded-2xl border border-sand p-7 text-ink shadow-xl md:p-10 print:break-after-page`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sand pb-3.5">
          <div>
            <p className="text-[0.68rem] font-bold uppercase tracking-[0.18em] text-teal">04 · Equal First-Class Languages</p>
            <h2 className="font-display text-2xl font-extrabold text-nile">Bilingual Typography &amp; Visual Motifs</h2>
          </div>
          <p lang="ar" dir="rtl" className="font-ar text-lg font-bold text-nile">الطباعة ثنائية اللغة والهوية البصرية</p>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div className="card p-5">
            <div className="mb-3 flex items-center justify-between border-b border-sand pb-2 text-[0.68rem]">
              <span className="font-bold uppercase tracking-wider text-teal">English · Left-to-Right (LTR)</span>
              <span className="font-mono text-ink-2">-0.02em Display</span>
            </div>
            <p className="text-[0.65rem] font-bold uppercase tracking-wider text-gold-600">
              Display · Plus Jakarta Sans Bold / ExtraBold
            </p>
            <p className="mt-1 font-display text-2xl font-extrabold leading-tight text-nile">
              Empowering Surrey’s Next Generation
            </p>
            <p className="mt-3 text-[0.65rem] font-bold uppercase tracking-wider text-teal">
              Body &amp; UI · Inter Regular / Medium / SemiBold
            </p>
            <p className="mt-1 text-xs leading-relaxed text-ink-2">
              Serving K–12 Arabic learners, BC High School Credit students, Quran &amp; Islamic Studies classes, and our Adult Program with academic excellence since 1976.
            </p>
          </div>

          <div className="card p-5" dir="rtl" lang="ar">
            <div className="mb-3 flex items-center justify-between border-b border-sand pb-2 text-[0.72rem]">
              <span className="font-ar font-bold text-teal">العربية · من اليمين إلى اليسار (RTL)</span>
              <span className="font-mono text-[0.68rem] text-ink-2" dir="ltr">Line Height 1.75</span>
            </div>
            <p className="font-ar text-[0.7rem] font-semibold text-gold-600">
              العناوين · Readex Pro SemiBold / Bold
            </p>
            <p className="font-ar mt-1 text-xl font-bold leading-snug text-nile">
              تَمْكِينُ الأَجْيَالِ القَادِمَةِ بِعِلْمٍ رَاسِخٍ وَهُوِيَّةٍ أَصِيلَةٍ
            </p>
            <p className="font-ar mt-3 text-[0.7rem] font-semibold text-teal">
              النصوص والتشكيل · IBM Plex Sans Arabic Regular / Medium
            </p>
            <p className="font-ar mt-1 text-sm text-ink-2">
              تُقَدِّمُ الأكاديمية المصرية في كولومبيا البريطانية بَرَامِجَ مُعْتَمَدَةً لِلُّغَةِ العَرَبِيَّةِ وَالقُرْآنِ الكَرِيمِ وَالدِّرَاسَاتِ الإِسْلَامِيَّةِ وَبَرْنَامَجَ الكِبَارِ مُنْذُ عَامِ ١٩٧٦.
            </p>
          </div>
        </div>

        <div className="my-4 grid gap-4 lg:grid-cols-12">
          <div className="card flex flex-col gap-4 p-4 sm:flex-row lg:col-span-7">
            <div className="relative h-40 w-full shrink-0 overflow-hidden rounded-xl border border-sand bg-nile sm:w-52">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={campusPhoto} alt="BCEA Campus Photography" className="h-full w-full object-cover" />
              <span className="absolute bottom-2.5 start-2.5 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-nile/80 px-2.5 py-1 text-[0.65rem] font-semibold text-white backdrop-blur-md">
                <span className="size-1.5 rounded-full bg-leaf" />
                Quran Competition · Surrey
              </span>
            </div>
            <div className="flex flex-col justify-center">
              <p className="text-[0.65rem] font-bold uppercase tracking-[0.15em] text-gold-600">Photography Framing Rules</p>
              <h3 className="mt-1 font-display text-base font-bold text-nile">Authentic Moments, Unobstructed Faces</h3>
              <ul className="mt-1.5 space-y-1 text-xs text-ink-2">
                <li>• Feature real, joyful, modestly dressed BCEA students, graduations, and Quran competitions.</li>
                <li>• Limit overlays to <strong>one 3–5 word translucent corner pill</strong> so faces and certificates stay clear.</li>
              </ul>
            </div>
          </div>

          <div className="card flex flex-col justify-between p-4 lg:col-span-5">
            <div className="mb-2 flex items-center justify-between text-[0.68rem]">
              <span className="font-bold uppercase tracking-wider text-teal">3–5% Geometric Texture &amp; Bento</span>
              <span className="text-ink-2">18px · 1px Border</span>
            </div>
            <div className="grid flex-1 grid-cols-2 gap-2.5">
              <div className="geo-pattern-dark flex flex-col justify-between rounded-xl border border-nile p-3 text-white">
                <span className="text-[0.62rem] font-bold uppercase tracking-wider text-gold">Dark Surface</span>
                <span className="text-[0.7rem] text-white/80">4% white diamond linework on #0B1F3A</span>
              </div>
              <div className="geo-pattern-light flex flex-col justify-between rounded-xl border border-sand p-3">
                <span className="text-[0.62rem] font-bold uppercase tracking-wider text-teal">Light Canvas</span>
                <span className="text-[0.7rem] text-ink-2">4% navy linework on #FAF8F3</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-sand pt-3 text-[0.7rem] text-ink-2">
          <span>BC Egyptian Academy · Official 2027 Brand Guidelines</span>
          <span className="font-bold text-nile">05 / 06</span>
        </div>
      </section>

      {/* SLIDE 6 · BRAND IN ACTION */}
      <section
        className={`${slide === 6 ? "flex" : "hidden print:flex"} geo-pattern-dark min-h-[560px] flex-col justify-between overflow-hidden rounded-2xl border border-nile p-7 text-white shadow-xl md:p-10`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 pb-3.5">
          <div>
            <p className="text-[0.68rem] font-bold uppercase tracking-[0.18em] text-gold">05 · Cohesive Touchpoints</p>
            <h2 className="font-display text-2xl font-extrabold text-white">Brand In Action · Digital, Print &amp; Community</h2>
          </div>
          <p lang="ar" dir="rtl" className="font-ar text-lg font-bold text-white">تطبيقات الهوية البصرية</p>
        </div>

        <div className="my-5 grid flex-1 gap-4 md:grid-cols-2">
          {/* 01 Website Hero */}
          <div className="flex flex-col overflow-hidden rounded-[18px] border border-white/15 bg-canvas text-ink">
            <div className="flex items-center justify-between bg-nile px-4 py-2.5">
              <span className="rounded bg-white px-2 py-0.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={brand.logos.main} alt="BCEA" className="h-5 w-auto object-contain" />
              </span>
              <div className="flex items-center gap-2.5 text-[0.65rem] text-white/85">
                <span>Programs</span>
                <span>BC Credit</span>
                <span>Adult Program</span>
                <span className="rounded bg-gold px-2 py-0.5 font-bold text-nile">Enroll</span>
              </div>
            </div>
            <div className="geo-pattern-light flex flex-1 flex-col justify-between p-4">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald px-2.5 py-0.5 text-[0.65rem] font-semibold text-white">
                  <span className="size-1.5 rounded-full bg-leaf" />
                  Enrollment Open · {termTok}
                </span>
                <h4 className="mt-2 font-display text-base font-extrabold text-nile">
                  Accredited Arabic &amp; Islamic Education in Surrey
                </h4>
                <p className="mt-1 text-xs text-ink-2">K–12 Arabic, BC High School Credit, Quran &amp; Adult Program since 1976.</p>
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-sand pt-2 text-[0.68rem]">
                <span className="font-bold uppercase tracking-wider text-teal">01 · 2027 Website Experience</span>
                <span lang="ar" dir="rtl" className="font-ar font-bold text-nile">التسجيل مفتوح الآن</span>
              </div>
            </div>
          </div>

          {/* 02 Bilingual Newsletter */}
          <div className="flex flex-col overflow-hidden rounded-[18px] border border-white/15 bg-white text-ink">
            <div className="flex items-center justify-between border-b border-sand bg-canvas px-4 py-2.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={brand.logos.main} alt="BCEA" className="h-5 w-auto object-contain" />
              <span className="text-[0.65rem] font-bold uppercase tracking-wider text-teal">Weekly Family Update</span>
            </div>
            <div className="grid flex-1 items-center gap-3 p-4 sm:grid-cols-2">
              <div>
                <p className="text-[0.62rem] font-bold uppercase tracking-wider text-gold-600">Term Highlights</p>
                <p className="font-display text-sm font-bold text-nile">Welcome Back, BCEA Families</p>
                <p className="mt-1 text-[0.7rem] text-ink-2">Term: {termTok} · {emailTok}</p>
              </div>
              <div className="rounded-xl border border-sand bg-canvas p-3" dir="rtl" lang="ar">
                <p className="font-ar text-xs font-bold text-nile">أهلاً بعائلات الأكاديمية</p>
                <p className="font-ar mt-0.5 text-[0.7rem] text-ink-2">نرحب بطلابنا الكرام في الفصل الدراسي الجديد.</p>
              </div>
            </div>
            <div className="flex items-center justify-between border-t border-sand bg-canvas/70 px-4 py-2 text-[0.68rem] text-ink-2">
              <span className="font-bold uppercase tracking-wider text-teal">02 · Bilingual Newsletter</span>
              <span>bcegyptianacademy.org</span>
            </div>
          </div>

          {/* 03 Community Partner Spotlight */}
          <div className="flex flex-col justify-between rounded-[18px] border border-white/15 bg-white p-4 text-ink">
            <div className="flex items-center justify-between">
              <span className="rounded-full border border-gold/40 bg-gold-100 px-2.5 py-0.5 text-[0.65rem] font-bold uppercase tracking-wider text-nile">
                Community Partner
              </span>
              <span lang="ar" dir="rtl" className="font-ar text-xs font-bold text-teal">شريك المجتمع</span>
            </div>
            <div className="my-3 flex items-center gap-3 rounded-xl border border-sand bg-canvas p-3">
              <div className="grid h-12 w-16 shrink-0 place-items-center rounded-lg border border-sand bg-white text-[0.62rem] font-bold text-ink-2">
                Partner Logo
              </div>
              <div>
                <p className="font-display text-sm font-bold text-nile">Supporting Surrey Youth &amp; Education</p>
                <p className="text-[0.7rem] text-ink-2">Grateful to our local Community Partners investing in BCEA scholarships &amp; awards.</p>
              </div>
            </div>
            <div className="flex items-center justify-between border-t border-sand pt-2 text-[0.68rem] text-ink-2">
              <span className="font-bold uppercase tracking-wider text-teal">03 · Sponsor Spotlight Card</span>
              <span>{emailTok}</span>
            </div>
          </div>

          {/* 04 School Event Poster */}
          <div className="flex gap-3.5 rounded-[18px] border border-white/15 bg-canvas p-4 text-ink">
            <div className="geo-pattern-dark flex w-36 shrink-0 flex-col justify-between rounded-xl p-3 text-white">
              <span className="w-fit rounded bg-white px-1.5 py-0.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={brand.logos.main} alt="BCEA" className="h-3.5 w-auto object-contain" />
              </span>
              <div>
                <span className="inline-block rounded-full bg-gold px-2 py-0.5 text-[0.58rem] font-bold text-nile">Surrey Community</span>
                <p className="mt-1 font-display text-xs font-extrabold leading-tight">Annual Quran &amp; Heritage Night</p>
                <p lang="ar" dir="rtl" className="font-ar mt-0.5 text-[0.68rem] text-gold">أمسية القرآن والتراث</p>
              </div>
              <div className="border-t border-white/15 pt-1 text-[0.6rem] text-white/75">
                <div>{termTok}</div>
                <div>{phoneTok}</div>
              </div>
            </div>
            <div className="flex flex-col justify-between py-0.5">
              <div>
                <p className="text-[0.65rem] font-bold uppercase tracking-wider text-gold-600">04 · Event Posters &amp; Flyers</p>
                <h4 className="mt-0.5 font-display text-sm font-bold text-nile">Clean Print &amp; Digital Hierarchy</h4>
                <p className="mt-1 text-xs leading-relaxed text-ink-2">
                  Reusable for Fall Registration, Ramadan Community Nights, and Eid Bazaars with unobstructed photography and live verified tokens.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-[0.68rem] font-bold text-emerald">
                <span className="size-1.5 rounded-full bg-emerald" />
                Ready in Branded Starter Templates Tab
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-white/15 pt-3 text-[0.7rem] text-white/70">
          <span>BC Egyptian Academy · Official 2027 Brand Guidelines · https://bcegyptianacademy.org/</span>
          <span className="font-bold text-gold">06 / 06</span>
        </div>
      </section>
    </div>
  );
}
