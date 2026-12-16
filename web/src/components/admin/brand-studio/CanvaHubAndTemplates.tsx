"use client";

import { useState } from "react";
import { CheckSquare, Copy, FolderTree, Image as ImageIcon } from "lucide-react";
import { useBrandLibrary } from "@/context/BrandLibraryContext";

/**
 * Tab 4 — Canva Brand Hub Setup (Phase 2 ported natively from official Brand Studio)
 */
export function CanvaBrandHubTab({ onToast }: { onToast: (msg: string) => void }) {
  const { brand } = useBrandLibrary();
  const [checks, setChecks] = useState<boolean[]>([true, true, false, false]);

  const palette = [
    { name: "Midnight Navy", hex: brand.colors.primary, role: "Primary Heritage Navy · Dark covers & headers (25%)" },
    { name: "BCEA Deep Teal", hex: brand.colors.secondary, role: "Official Logo Teal · Primary brand accent & links (10%)" },
    { name: "Alexandria Leaf", hex: brand.colors.leaf, role: "Official Crest Green · Micro-accents & live status dots" },
    { name: "Burnished Gold", hex: brand.colors.accent, role: "Academic Gold · Primary CTAs, BC Credit seals & Gold Sponsors" },
    { name: "Oasis Emerald", hex: brand.colors.emerald, role: "Active Emerald · Enrollment-open pills & prayer highlights" },
    { name: "Warm Alabaster", hex: brand.colors.canvas, role: "Editorial Canvas · Primary light paper surface (60%)" },
    { name: "Pure Ivory White", hex: brand.colors.surface, role: "Elevated Surface · Bento cards & forms" },
    { name: "Sandstone Hairline", hex: brand.colors.sandstone, role: "Structural Divider · 1px subtle card borders & rules" },
    { name: "Obsidian Charcoal", hex: brand.colors.ink, role: "Primary Body Ink · High-contrast crisp readable copy" },
  ];

  const copy = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      /* ignore */
    }
    onToast(`Copied ${label}`);
  };

  const checklist = [
    "Upload untouched official BCEA Horizontal & Inverse logos into Canva Brand Kit → Logos.",
    "Paste all 9 official HEX codes into BCEA Official 2027 Palette.",
    "Map Plus Jakarta Sans, Inter, Readex Pro, and IBM Plex Sans Arabic.",
    "Pin Ethical Charter: modesty, dignity, zero daycare clip-art, always “Adult Program”.",
  ];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="geo-pattern-dark flex flex-wrap items-center justify-between gap-4 rounded-[18px] p-6 text-white md:p-7">
        <div>
          <p className="text-[0.68rem] font-bold uppercase tracking-[0.18em] text-gold">
            Phase 2 · Canva Brand Hub Setup
          </p>
          <h2 className="mt-1 font-display text-2xl font-extrabold text-white">
            2-Minute Canva Brand Kit Checklist
          </h2>
          <p className="mt-1 text-xs text-white/80">
            Register these exact live tokens inside <strong>Canva → Brand → Brand Kits → &ldquo;BCEA 2027 Brand Kit&rdquo;</strong>.
          </p>
        </div>
        <button
          type="button"
          onClick={() => copy(palette.map((c) => c.hex).join(", "), "all 9 official HEX codes")}
          className="inline-flex h-10 items-center gap-2 rounded-xl bg-gold px-4 text-xs font-bold text-nile transition hover:bg-white"
        >
          <Copy className="size-3.5" />
          Copy All 9 HEX Codes
        </button>
      </div>

      {/* 1. 9-Color Click-to-Copy Swatches */}
      <div className="card p-6">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-display text-base font-extrabold text-nile">
            1. Official 9-Color Palette (Click Any Swatch to Copy)
          </h3>
          <span className="text-xs font-semibold text-teal">Live-Synced with Brand Library</span>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {palette.map((c) => (
            <button
              key={c.name}
              type="button"
              onClick={() => copy(c.hex, `${c.name} (${c.hex})`)}
              className="flex items-center gap-3 rounded-xl border border-sand bg-canvas p-3 text-start transition hover:border-gold"
            >
              <div className="size-10 shrink-0 rounded-lg border border-sand" style={{ backgroundColor: c.hex }} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate font-display text-xs font-bold text-nile">{c.name}</span>
                  <span className="font-mono text-xs font-bold text-teal">{c.hex}</span>
                </div>
                <p className="mt-0.5 truncate text-[0.7rem] text-ink-2">{c.role}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* 2. Exact Bilingual Font Mapping Table */}
      <div className="card p-6">
        <h3 className="mb-4 font-display text-base font-extrabold text-nile">
          2. Canva Brand Font Mapping (English LTR + Arabic RTL)
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-start text-xs">
            <thead>
              <tr className="border-b border-sand text-[0.68rem] uppercase tracking-wider text-teal">
                <th className="py-2.5 pe-4 text-start">Canva Brand Hub Slot</th>
                <th className="py-2.5 pe-4 text-start">Font Family</th>
                <th className="py-2.5 pe-4 text-start">Weight &amp; Spacing</th>
                <th className="py-2.5 text-start">Usage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sand text-xs">
              <tr>
                <td className="py-3 pe-4 font-bold text-nile">Title (EN)</td>
                <td className="py-3 pe-4 font-display font-extrabold">Plus Jakarta Sans</td>
                <td className="py-3 pe-4">ExtraBold · Letter Spacing <code>-20</code> (-0.02em)</td>
                <td className="py-3 text-ink-2">Covers, hero titles, posters</td>
              </tr>
              <tr>
                <td className="py-3 pe-4 font-bold text-nile">Heading (EN)</td>
                <td className="py-3 pe-4 font-display font-bold">Plus Jakarta Sans</td>
                <td className="py-3 pe-4">Bold · Letter Spacing <code>-20</code> (-0.02em)</td>
                <td className="py-3 text-ink-2">Slide &amp; section headers</td>
              </tr>
              <tr>
                <td className="py-3 pe-4 font-bold text-nile">Subheading &amp; Body (EN)</td>
                <td className="py-3 pe-4 font-medium">Inter</td>
                <td className="py-3 pe-4">Regular / Medium / SemiBold · 1.5 LH · Tabular</td>
                <td className="py-3 text-ink-2">Body copy, UI pills, countdowns</td>
              </tr>
              <tr>
                <td className="py-3 pe-4 font-bold text-nile">Section Header (AR)</td>
                <td className="py-3 pe-4 font-ar font-bold" lang="ar">Readex Pro · ريدكس برو</td>
                <td className="py-3 pe-4">SemiBold / Bold · RTL</td>
                <td className="py-3 text-ink-2">Arabic headlines &amp; titles</td>
              </tr>
              <tr>
                <td className="py-3 pe-4 font-bold text-nile">Body &amp; Tashkeel (AR)</td>
                <td className="py-3 pe-4 font-ar font-medium" lang="ar">IBM Plex Sans Arabic · آي بي إم بلكس</td>
                <td className="py-3 pe-4">Regular / Medium · 1.75 LH · RTL</td>
                <td className="py-3 text-ink-2">Voweled Arabic &amp; family notices</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. Folder Architecture & Launch Verification Checklist */}
      <div className="grid gap-5 md:grid-cols-2">
        <div className="card p-6">
          <div className="mb-3 flex items-center gap-2">
            <FolderTree className="size-4 text-teal" />
            <h3 className="font-display text-base font-extrabold text-nile">3. Canva Folder Organization</h3>
          </div>
          <div className="space-y-1.5 rounded-xl border border-sand bg-canvas p-4 font-mono text-xs text-nile">
            <div className="font-bold text-teal">BCEA 2027 Brand Kit/</div>
            <div className="ps-4">├── 01 — Official Logos (Do Not Alter)/</div>
            <div className="ps-8 text-ink-2">├── bcea-logo-main.png (Primary Horizontal)</div>
            <div className="ps-8 text-ink-2">├── bcea-logo-light.png (Dark Surfaces)</div>
            <div className="ps-8 text-ink-2">└── bcea-crest.png (Avatar / Favicon)</div>
            <div className="ps-4">├── 02 — Approved Campus Photography/</div>
            <div className="ps-4">├── 03 — Brand Guidelines Deck/</div>
            <div className="ps-4">└── 04 — Branded Starter Templates/</div>
          </div>
        </div>

        <div className="card p-6">
          <div className="mb-3 flex items-center gap-2">
            <CheckSquare className="size-4 text-emerald" />
            <h3 className="font-display text-base font-extrabold text-nile">4. Launch Verification Checklist</h3>
          </div>
          <div className="space-y-2.5 text-xs">
            {checklist.map((item, idx) => (
              <label key={item} className="flex cursor-pointer items-start gap-2.5">
                <input
                  type="checkbox"
                  checked={checks[idx]}
                  onChange={() =>
                    setChecks((prev) => prev.map((v, i) => (i === idx ? !v : v)))
                  }
                  className="mt-0.5 size-4 accent-emerald"
                />
                <span className={checks[idx] ? "text-nile font-semibold" : "text-ink-2"}>{item}</span>
              </label>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Tab 5 — Core Branded Starter Templates Live Preview (Phase 3 ported natively)
 */
export function StarterTemplatesTab() {
  const { brand } = useBrandLibrary();
  const photos = brand.media_assets.filter((m) => m.folder !== "logos");
  const [selectedPhoto, setSelectedPhoto] = useState(
    photos[0]?.url ?? "/assets/bcea/events/community-food-drive.jpg",
  );

  const emailTok = brand.siteTokens.CONTACT_EMAIL || "{{CONTACT_EMAIL}}";
  const phoneTok = brand.siteTokens.ACADEMY_PHONE || "{{ACADEMY_PHONE}}";
  const termTok = brand.siteTokens.TERM_DATES || "{{TERM_DATES}}";

  return (
    <div className="space-y-6">
      <div className="card flex flex-wrap items-center justify-between gap-4 p-5">
        <div>
          <p className="text-[0.68rem] font-bold uppercase tracking-[0.16em] text-teal">
            Phase 3 · Core Branded Starter Templates
          </p>
          <h2 className="font-display text-xl font-extrabold text-nile">
            Ready-to-Replicate Live Template Previews
          </h2>
          <p className="text-xs text-ink-2">
            All four templates dynamically bind to your live official BCEA logos, campus photos, and institutional tokens.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <ImageIcon className="size-4 text-teal" />
          <select
            aria-label="Preview campus photo in templates"
            value={selectedPhoto}
            onChange={(e) => setSelectedPhoto(e.target.value)}
            className="h-9 max-w-[230px] rounded-xl border border-sand bg-canvas px-3 text-xs font-semibold text-nile"
          >
            {photos.map((p) => (
              <option key={p.id} value={p.url}>
                {p.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Template 01: Bilingual Instagram 4:5 Post */}
        <div className="card flex flex-col p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <span className="text-[0.65rem] font-bold uppercase tracking-wider text-gold-600">Template 01 · Instagram Post</span>
              <h3 className="font-display text-base font-bold text-nile">Bilingual Announcement (1080 × 1350 px)</h3>
            </div>
            <span className="font-mono text-xs text-ink-2">4:5 Ratio</span>
          </div>
          <div className="mx-auto flex aspect-[4/5] w-full max-w-[340px] flex-col justify-between overflow-hidden rounded-2xl border border-sand bg-canvas shadow-lg">
            <div className="flex items-center justify-between border-b border-sand bg-white px-4 py-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={brand.logos.main} alt="BCEA" className="h-6 w-auto object-contain" />
              <span className="rounded-full bg-emerald px-2 py-0.5 text-[0.6rem] font-bold text-white">Open</span>
            </div>
            <div className="relative flex-1 overflow-hidden bg-nile">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={selectedPhoto} alt="Campus preview" className="h-full w-full object-cover" />
              <span className="absolute bottom-3 start-3 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-nile/80 px-2.5 py-1 text-[0.65rem] font-semibold text-white backdrop-blur-md">
                <span className="size-1.5 rounded-full bg-leaf" />
                Surrey Campus · Est. 1976
              </span>
            </div>
            <div className="geo-pattern-light p-4">
              <p className="font-display text-base font-extrabold leading-tight text-nile">Registration Now Open</p>
              <p lang="ar" dir="rtl" className="font-ar mt-0.5 text-sm font-bold text-teal">
                التسجيل مفتوح للفصل الدراسي الجديد
              </p>
              <div className="mt-2.5 flex items-center justify-between border-t border-sand pt-2 text-[0.68rem] text-ink-2">
                <span>{termTok}</span>
                <span className="font-bold text-gold-600">bcegyptianacademy.org</span>
              </div>
            </div>
          </div>
        </div>

        {/* Template 02: Newsletter Header & Community Partner Spotlight */}
        <div className="card flex flex-col justify-between p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <span className="text-[0.65rem] font-bold uppercase tracking-wider text-gold-600">Template 02 · Email &amp; Sponsor Banner</span>
              <h3 className="font-display text-base font-bold text-nile">Newsletter Header &amp; Community Partner Spotlight</h3>
            </div>
            <span className="font-mono text-xs text-ink-2">600px Email</span>
          </div>

          <div className="my-auto space-y-4">
            <div className="overflow-hidden rounded-xl border border-sand shadow-xs">
              <div className="geo-pattern-dark flex items-center justify-between px-5 py-4 text-white">
                <span className="rounded-lg bg-white px-2.5 py-1">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={brand.logos.main} alt="BCEA" className="h-6 w-auto object-contain" />
                </span>
                <div className="text-end">
                  <p className="text-[0.62rem] font-bold uppercase tracking-[0.15em] text-gold">Weekly Family Newsletter</p>
                  <p lang="ar" dir="rtl" className="font-ar text-xs text-white">النشرة الأسبوعية للأكاديمية</p>
                </div>
              </div>
              <div className="flex items-center justify-between border-t border-sand bg-white px-5 py-2.5 text-[0.7rem] text-ink-2">
                <span>Term: <strong className="text-nile">{termTok}</strong></span>
                <span>{emailTok}</span>
              </div>
            </div>

            <div className="rounded-2xl border border-sand bg-white p-5 shadow-xs">
              <div className="mb-3 flex items-center justify-between">
                <span className="rounded-full border border-gold/40 bg-gold-100 px-3 py-0.5 text-[0.65rem] font-bold uppercase tracking-wider text-nile">
                  Community Partner
                </span>
                <span lang="ar" dir="rtl" className="font-ar text-xs font-bold text-teal">شريك المجتمع</span>
              </div>
              <div className="flex items-center gap-4 rounded-xl border border-sand bg-canvas p-4">
                <div className="grid h-14 w-20 shrink-0 place-items-center rounded-lg border border-sand bg-white text-[0.68rem] font-semibold text-ink-2">
                  Partner Logo
                </div>
                <div>
                  <h4 className="font-display text-sm font-bold text-nile">Proudly Supporting BCEA Students</h4>
                  <p className="mt-1 text-xs leading-relaxed text-ink-2">
                    Thank you to our Surrey Community Partners for advancing Arabic literacy, BC High School Credit programs, and Quran competitions.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Template 03: School Event Poster / Flyer */}
        <div className="card flex flex-col p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <span className="text-[0.65rem] font-bold uppercase tracking-wider text-gold-600">Template 03 · Print &amp; Digital Flyer</span>
              <h3 className="font-display text-base font-bold text-nile">School Event Poster (US Letter · 8.5 × 11&quot;)</h3>
            </div>
            <span className="font-mono text-xs text-ink-2">Flyer</span>
          </div>
          <div className="geo-pattern-dark mx-auto flex aspect-[8.5/11] w-full max-w-[340px] flex-col justify-between overflow-hidden rounded-2xl border border-sand p-6 text-white shadow-lg">
            <div className="flex items-center justify-between">
              <span className="rounded-lg bg-white px-2.5 py-1">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={brand.logos.main} alt="BCEA" className="h-5 w-auto object-contain" />
              </span>
              <span className="text-[0.62rem] font-bold uppercase tracking-widest text-gold">Est. 1976</span>
            </div>
            <div className="my-3 text-center">
              <span className="inline-block rounded-full bg-emerald px-3 py-1 text-[0.65rem] font-bold text-white">
                Surrey Family Event
              </span>
              <h4 className="mt-3 font-display text-2xl font-extrabold leading-tight">
                Ramadan Community &amp; Quran Night
              </h4>
              <p lang="ar" dir="rtl" className="font-ar mt-1.5 text-base font-bold text-gold">
                أمسية رمضان والقرآن الكريم
              </p>
              <p className="mt-2 text-xs text-white/75">
                Celebrating K–12 students, BC High School Credit graduates, and our Adult Program learners.
              </p>
            </div>
            <div className="space-y-1.5 rounded-xl border border-white/15 bg-white/10 p-4 text-xs backdrop-blur-sm">
              <div className="flex justify-between"><span className="font-bold text-gold">Term:</span><span>{termTok}</span></div>
              <div className="flex justify-between"><span className="font-bold text-gold">Campus:</span><span>Surrey, British Columbia</span></div>
              <div className="flex justify-between"><span className="font-bold text-gold">Inquiries:</span><span>{phoneTok}</span></div>
            </div>
            <div className="border-t border-white/15 pt-2 text-center text-[0.65rem] text-white/70">
              https://bcegyptianacademy.org/ · {emailTok}
            </div>
          </div>
        </div>

        {/* Template 04: Official Academy Letterhead & Board Minutes */}
        <div className="card flex flex-col p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <span className="text-[0.65rem] font-bold uppercase tracking-wider text-gold-600">Template 04 · Official Document</span>
              <h3 className="font-display text-base font-bold text-nile">Academy Letterhead &amp; Board Minutes (US Letter)</h3>
            </div>
            <span className="font-mono text-xs text-ink-2">Document</span>
          </div>
          <div className="mx-auto flex aspect-[8.5/11] w-full max-w-[340px] flex-col justify-between overflow-hidden rounded-xl border border-sand bg-white shadow-lg">
            <div>
              <div className="flex h-2">
                <div className="w-3/4 bg-nile" />
                <div className="w-1/4 bg-gold" />
              </div>
              <div className="flex items-center justify-between gap-2 border-b border-sand px-5 pb-3 pt-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={brand.logos.main} alt="BCEA" className="h-5 w-auto object-contain" />
                <div lang="ar" dir="rtl" className="font-ar text-end text-[0.62rem] font-bold leading-tight text-nile">
                  الأكاديمية المصرية<br />في كولومبيا البريطانية
                </div>
              </div>
              <div className="space-y-2.5 p-5 text-[0.7rem] text-ink">
                <div className="flex justify-between text-[0.65rem] text-ink-2">
                  <span>Ref: BCEA-2027-01</span>
                  <span>{termTok}</span>
                </div>
                <p className="font-display text-sm font-bold text-nile">Official Academy Correspondence</p>
                <p>Dear BCEA Families and Community Partners,</p>
                <p className="leading-relaxed text-ink-2">
                  This official letterhead establishes a unified, authoritative standard for BC Ministry documentation, Board of Directors minutes, student credit letters, and family announcements.
                </p>
                <div className="pt-4">
                  <div className="mb-1 w-28 border-b border-nile/40" />
                  <p className="text-[0.68rem] font-bold text-nile">
                    {brand.siteTokens.PRINCIPAL_NAME || "Academy Administration"}
                  </p>
                  <p className="text-[0.62rem] text-ink-2">BC Egyptian Academy · Surrey, BC</p>
                </div>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-1 border-t border-sand bg-canvas px-4 py-2.5 text-[0.6rem] text-ink-2">
              <span>Surrey, BC · Est. 1976</span>
              <span>{emailTok}</span>
              <span>{phoneTok}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
