"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Image as ImageIcon, Plus, Save, Trash2 } from "lucide-react";
import type {
  AcademicGradeLevel,
  HeroSlide,
  Role,
  SadaqahTier,
  SponsorTierPlan,
} from "@/types/bcea";
import type { ProgramTrack } from "@/lib/schemas";
import { usePlatformData } from "@/context/PlatformDataContext";
import { MediaPickerModal } from "@/components/admin/MediaPickerModal";

type Author = { name: string; role: Role };

/* ------------------------------------------------------------------ */
/* 1. Hero Carousel Slides Editor                                      */
/* ------------------------------------------------------------------ */
export function HeroSlidesEditor({ author, onSaved }: { author: Author; onSaved: (m: string) => void }) {
  const { heroSlides, setHeroSlides } = usePlatformData();
  const [slides, setSlides] = useState<HeroSlide[]>(heroSlides);
  const [pickerSlideId, setPickerSlideId] = useState<string | null>(null);

  const move = (idx: number, dir: -1 | 1) => {
    const next = [...slides];
    const target = idx + dir;
    if (target < 0 || target >= next.length) return;
    [next[idx], next[target]] = [next[target], next[idx]];
    setSlides(next.map((s, i) => ({ ...s, order: i + 1 })));
  };

  const addSlide = () => {
    setSlides((prev) => [
      ...prev,
      {
        id: `hs-${Date.now()}`,
        image_url: "/assets/bcea/events/arabic-heritage-pennants.jpg",
        badge_en: "New Campus Moment",
        badge_ar: "لقطة جديدة من الحرم",
        order: prev.length + 1,
        active: true,
      },
    ]);
  };

  const save = () => {
    setHeroSlides(slides, author);
    onSaved("Hero Carousel Slides updated live on the homepage!");
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-lg font-bold text-nile">Hero Carousel Slides (7-Col Visual Showcase)</h2>
          <p className="text-xs text-ink-2">Keep pill badges to 3–5 words so real student faces &amp; certificates remain unobstructed.</p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={addSlide} className="inline-flex h-9 items-center gap-1 rounded-full border border-sand bg-surface px-4 text-xs font-bold text-nile hover:border-gold">
            <Plus className="size-3.5" /> Add Slide
          </button>
          <button type="button" onClick={save} className="inline-flex h-9 items-center gap-1.5 rounded-full bg-emerald px-5 text-xs font-bold text-white hover:bg-emerald-600">
            <Save className="size-3.5" /> Save &amp; Publish Slides
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {slides.map((s, idx) => (
          <div key={s.id} className="card grid gap-4 p-4 md:grid-cols-[150px_1fr_auto] md:items-center">
            <div className="space-y-2">
              <div className="aspect-[16/10] overflow-hidden rounded-xl bg-sand-50">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={s.image_url} alt={s.badge_en} className="h-full w-full object-cover" />
              </div>
              <button
                type="button"
                onClick={() => setPickerSlideId(s.id)}
                className="inline-flex h-7 w-full items-center justify-center gap-1 rounded-full border border-sand bg-canvas text-[0.7rem] font-bold text-nile hover:border-gold"
              >
                <ImageIcon className="size-3 text-teal" /> Change Photo
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-nile">Minimal Pill Badge (EN · 3–5 words)</label>
                <input
                  value={s.badge_en}
                  onChange={(e) => setSlides(slides.map((x) => (x.id === s.id ? { ...x, badge_en: e.target.value } : x)))}
                  className="h-9 w-full rounded-xl border border-sand bg-surface px-3 text-xs"
                />
              </div>
              <div dir="rtl">
                <label className="mb-1 block text-xs font-bold text-nile">الشارة المختصرة (العربية)</label>
                <input
                  value={s.badge_ar}
                  onChange={(e) => setSlides(slides.map((x) => (x.id === s.id ? { ...x, badge_ar: e.target.value } : x)))}
                  className="h-9 w-full rounded-xl border border-sand bg-surface px-3 text-xs"
                />
              </div>
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-nile">
                <input
                  type="checkbox"
                  checked={s.active}
                  onChange={(e) => setSlides(slides.map((x) => (x.id === s.id ? { ...x, active: e.target.checked } : x)))}
                  className="size-4 accent-emerald"
                />
                Visible on Homepage Hero
              </label>
            </div>

            <div className="flex items-center gap-1 md:flex-col">
              <button type="button" onClick={() => move(idx, -1)} className="grid size-8 place-items-center rounded-full border border-sand hover:border-gold" title="Move up"><ArrowUp className="size-3.5" /></button>
              <button type="button" onClick={() => move(idx, 1)} className="grid size-8 place-items-center rounded-full border border-sand hover:border-gold" title="Move down"><ArrowDown className="size-3.5" /></button>
              <button type="button" onClick={() => setSlides(slides.filter((x) => x.id !== s.id))} className="grid size-8 place-items-center rounded-full border border-danger/30 text-danger hover:bg-danger-50" title="Delete slide"><Trash2 className="size-3.5" /></button>
            </div>
          </div>
        ))}
      </div>

      <MediaPickerModal
        open={!!pickerSlideId}
        currentUrl={slides.find((s) => s.id === pickerSlideId)?.image_url}
        onSelect={(url) => {
          if (!pickerSlideId) return;
          setSlides((prev) => prev.map((s) => (s.id === pickerSlideId ? { ...s, image_url: url } : s)));
        }}
        onClose={() => setPickerSlideId(null)}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 2. Academic Grades & Levels Editor                                  */
/* ------------------------------------------------------------------ */
export function GradesEditor({ author, onSaved }: { author: Author; onSaved: (m: string) => void }) {
  const { gradeLevels, setGradeLevels } = usePlatformData();
  const [grades, setGrades] = useState<AcademicGradeLevel[]>(gradeLevels);

  const addGrade = () => {
    setGrades((prev) => [
      ...prev,
      {
        id: `grd-${Date.now()}`,
        order: prev.length + 1,
        title_en: "New Academic Level",
        title_ar: "مستوى دراسي جديد",
        age_label_en: "Ages / Level",
        age_label_ar: "المرحلة",
        summary_en: "Structured Arabic & Islamic curriculum milestones.",
        summary_ar: "معايير منظمة للعربية والدراسات الإسلامية.",
        highlights: [{ en: "Interactive weekend classroom instruction", ar: "تدريس صفي تفاعلي يوم الأحد" }],
        target_track: "k12_arabic",
        curriculum_tab: "k12_elementary",
        active: true,
      },
    ]);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-lg font-bold text-nile">Academic Grades &amp; Levels Pathway</h2>
          <p className="text-xs text-ink-2">Controls the 6-stage interactive Grades showcase on the homepage (dignified &ldquo;Adult Program&rdquo; / &ldquo;Adult Learners&rdquo; labels).</p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={addGrade} className="inline-flex h-9 items-center gap-1 rounded-full border border-sand bg-surface px-4 text-xs font-bold text-nile hover:border-gold">
            <Plus className="size-3.5" /> Add Level
          </button>
          <button
            type="button"
            onClick={() => {
              setGradeLevels(grades, author);
              onSaved("Updated Academic Grades & Levels live on the homepage!");
            }}
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-emerald px-5 text-xs font-bold text-white"
          >
            <Save className="size-3.5" /> Save &amp; Publish Grades
          </button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {grades.map((g) => (
          <div key={g.id} className="card space-y-3 p-4 text-xs">
            <div className="flex items-center justify-between">
              <label className="inline-flex items-center gap-2 font-bold text-nile">
                <input
                  type="checkbox"
                  checked={g.active}
                  onChange={(e) => setGrades(grades.map((x) => (x.id === g.id ? { ...x, active: e.target.checked } : x)))}
                  className="size-4 accent-emerald"
                />
                Active on Frontpage
              </label>
              <button type="button" onClick={() => setGrades(grades.filter((x) => x.id !== g.id))} className="text-danger hover:underline">
                Remove
              </button>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              <input value={g.title_en} onChange={(e) => setGrades(grades.map((x) => (x.id === g.id ? { ...x, title_en: e.target.value } : x)))} placeholder="Title (EN)" className="h-9 rounded-xl border border-sand bg-surface px-3" />
              <input dir="rtl" value={g.title_ar} onChange={(e) => setGrades(grades.map((x) => (x.id === g.id ? { ...x, title_ar: e.target.value } : x)))} placeholder="العنوان (AR)" className="h-9 rounded-xl border border-sand bg-surface px-3" />
              <input value={g.age_label_en} onChange={(e) => setGrades(grades.map((x) => (x.id === g.id ? { ...x, age_label_en: e.target.value } : x)))} placeholder="Badge (EN)" className="h-9 rounded-xl border border-sand bg-surface px-3" />
              <select
                value={g.target_track}
                onChange={(e) => setGrades(grades.map((x) => (x.id === g.id ? { ...x, target_track: e.target.value as ProgramTrack } : x)))}
                className="h-9 rounded-xl border border-sand bg-surface px-3"
              >
                <option value="k12_arabic">Track: K–12 Arabic</option>
                <option value="bc_high_school_credit">Track: BC High School Credit</option>
                <option value="islamic_studies">Track: Quran &amp; Islamic Studies</option>
                <option value="adult_arabic">Track: Adult Arabic Program</option>
              </select>
            </div>
            <input value={g.summary_en} onChange={(e) => setGrades(grades.map((x) => (x.id === g.id ? { ...x, summary_en: e.target.value } : x)))} placeholder="Short summary (EN)" className="h-9 w-full rounded-xl border border-sand bg-surface px-3" />
            <input dir="rtl" value={g.summary_ar} onChange={(e) => setGrades(grades.map((x) => (x.id === g.id ? { ...x, summary_ar: e.target.value } : x)))} placeholder="الملخص المختصر (AR)" className="h-9 w-full rounded-xl border border-sand bg-surface px-3" />
          </div>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 3. Sponsor Plans & Sadaqah Jariyah Pricing Editor                   */
/* ------------------------------------------------------------------ */
export function SponsorPlansEditor({ author, onSaved }: { author: Author; onSaved: (m: string) => void }) {
  const { sponsorPlans, setSponsorPlans, sadaqahTiers, setSadaqahTiers } = usePlatformData();
  const [plans, setPlans] = useState<SponsorTierPlan[]>(sponsorPlans);
  const [sadaqah, setSadaqah] = useState<SadaqahTier[]>(sadaqahTiers);

  const addPlan = () => {
    setPlans((prev) => [
      ...prev,
      {
        id: `plan-${Date.now()}`,
        tier_key: "custom",
        name_en: "Community Event Patron",
        name_ar: "راعي فعالية مجتمعية",
        price_cad: 200,
        interval: "monthly",
        features: [{ en: "Featured sponsor banner at academy community events", ar: "ظهور مميز في فعاليات الأكاديمية المجتمعية" }],
        highlighted: false,
        max_slots: 5,
        cta_label_en: "Reserve Slot",
        cta_label_ar: "احجز الباقة",
        cta_url: "#reserve-slot",
        active: true,
      },
    ]);
  };

  return (
    <div className="space-y-8">
      {/* Sponsorship Pricing Cards CRUD */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-bold text-nile">Community Patronage Pricing Plans (Live on /sponsors)</h2>
            <p className="text-xs text-ink-2">Add, edit, price, highlight, or hide sponsorship tiers with zero code changes.</p>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={addPlan} className="inline-flex h-9 items-center gap-1 rounded-full border border-sand bg-surface px-4 text-xs font-bold text-nile hover:border-gold">
              <Plus className="size-3.5" /> Add Tier Plan
            </button>
            <button
              type="button"
              onClick={() => {
                setSponsorPlans(plans, author);
                onSaved("Updated Sponsorship Pricing Tiers live on /sponsors!");
              }}
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-emerald px-5 text-xs font-bold text-white"
            >
              <Save className="size-3.5" /> Save &amp; Publish Tiers
            </button>
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          {plans.map((p) => (
            <div key={p.id} className="card space-y-3 p-4 text-xs">
              <div className="flex items-center justify-between gap-2">
                <label className="inline-flex items-center gap-1.5 font-bold text-nile">
                  <input type="checkbox" checked={p.active} onChange={(e) => setPlans(plans.map((x) => (x.id === p.id ? { ...x, active: e.target.checked } : x)))} className="size-4 accent-emerald" />
                  Active
                </label>
                <label className="inline-flex items-center gap-1.5 font-bold text-gold-600">
                  <input type="checkbox" checked={p.highlighted} onChange={(e) => setPlans(plans.map((x) => (x.id === p.id ? { ...x, highlighted: e.target.checked } : x)))} className="size-4 accent-gold" />
                  Highlighted Card
                </label>
                <button type="button" onClick={() => setPlans(plans.filter((x) => x.id !== p.id))} className="text-danger hover:underline">Delete</button>
              </div>
              <input value={p.name_en} onChange={(e) => setPlans(plans.map((x) => (x.id === p.id ? { ...x, name_en: e.target.value } : x)))} placeholder="Tier Name (EN)" className="h-9 w-full rounded-xl border border-sand bg-surface px-3 font-bold" />
              <input dir="rtl" value={p.name_ar} onChange={(e) => setPlans(plans.map((x) => (x.id === p.id ? { ...x, name_ar: e.target.value } : x)))} placeholder="اسم الباقة (AR)" className="h-9 w-full rounded-xl border border-sand bg-surface px-3" />
              <div className="grid grid-cols-3 gap-2">
                <input type="number" value={p.price_cad} onChange={(e) => setPlans(plans.map((x) => (x.id === p.id ? { ...x, price_cad: Number(e.target.value) } : x)))} placeholder="CAD" className="h-9 rounded-xl border border-sand bg-surface px-2.5 font-bold" />
                <select value={p.interval} onChange={(e) => setPlans(plans.map((x) => (x.id === p.id ? { ...x, interval: e.target.value as "monthly" | "annual" } : x)))} className="h-9 rounded-xl border border-sand bg-surface px-2">
                  <option value="monthly">/ month</option>
                  <option value="annual">/ year</option>
                </select>
                <input type="number" value={p.max_slots} onChange={(e) => setPlans(plans.map((x) => (x.id === p.id ? { ...x, max_slots: Number(e.target.value) } : x)))} placeholder="Max slots" className="h-9 rounded-xl border border-sand bg-surface px-2.5" />
              </div>
              <div>
                <label className="mb-1 block font-bold text-ink-2">Features (1 per line, EN)</label>
                <textarea
                  rows={4}
                  value={p.features.map((f) => f.en).join("\n")}
                  onChange={(e) => {
                    const lines = e.target.value.split("\n").filter((l) => l.trim().length > 0);
                    setPlans(
                      plans.map((x) =>
                        x.id === p.id
                          ? { ...x, features: lines.map((en, i) => ({ en, ar: x.features[i]?.ar || en })) }
                          : x,
                      ),
                    );
                  }}
                  className="w-full rounded-xl border border-sand bg-surface p-2.5 text-xs"
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Support Our School Tiers CRUD */}
      <div className="space-y-4 border-t border-sand pt-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-bold text-nile">Support Our School · General Giving &amp; Tuition Fund (/support &amp; /sponsors)</h2>
            <p className="text-xs text-ink-2">Configure suggested CAD amounts and payment links (official payment receipts only; no charitable tax receipts).</p>
          </div>
          <button
            type="button"
            onClick={() => {
              setSadaqahTiers(sadaqah, author);
              onSaved("Updated Support Our School tiers live!");
            }}
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-emerald px-5 text-xs font-bold text-white"
          >
            <Save className="size-3.5" /> Save Support Tiers
          </button>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {sadaqah.map((t) => (
            <div key={t.id} className="card space-y-2.5 p-4 text-xs">
              <input value={t.title_en} onChange={(e) => setSadaqah(sadaqah.map((x) => (x.id === t.id ? { ...x, title_en: e.target.value } : x)))} className="h-9 w-full rounded-xl border border-sand bg-surface px-3 font-bold" />
              <div className="grid grid-cols-2 gap-2">
                <input type="number" value={t.suggested_cad} onChange={(e) => setSadaqah(sadaqah.map((x) => (x.id === t.id ? { ...x, suggested_cad: Number(e.target.value) } : x)))} className="h-9 rounded-xl border border-sand bg-surface px-3 font-bold" />
                <select value={t.frequency} onChange={(e) => setSadaqah(sadaqah.map((x) => (x.id === t.id ? { ...x, frequency: e.target.value as "one_time" | "monthly" } : x)))} className="h-9 rounded-xl border border-sand bg-surface px-2">
                  <option value="one_time">One-Time</option>
                  <option value="monthly">Monthly</option>
                </select>
              </div>
              <input value={t.payment_url} onChange={(e) => setSadaqah(sadaqah.map((x) => (x.id === t.id ? { ...x, payment_url: e.target.value } : x)))} placeholder="Stripe Checkout or Contact URL" className="h-9 w-full rounded-xl border border-sand bg-surface px-3 font-mono" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
