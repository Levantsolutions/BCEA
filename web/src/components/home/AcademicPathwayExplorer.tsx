"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  GraduationCap,
  HeartHandshake,
  Users,
} from "lucide-react";
import { usePlatformData } from "@/context/PlatformDataContext";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { Section, SectionHeader } from "@/components/ui/Section";
import { TokenText } from "@/components/ui/TokenText";

const STAGE_PHOTOS: Record<string, { src: string; badgeEn: string; badgeAr: string }> = {
  "grd-prek": {
    src: "/assets/bcea/campus/eid-butterflies-class.jpg",
    badgeEn: "Early Years · Surrey",
    badgeAr: "الطفولة المبكرة · سري",
  },
  "grd-elem": {
    src: "/assets/bcea/events/arabic-heritage-pennants.jpg",
    badgeEn: "Elementary Arabic Fluency",
    badgeAr: "طلاقة العربية للابتدائي",
  },
  "grd-mid": {
    src: "/assets/bcea/campus/ramadan-goals-class.jpg",
    badgeEn: "Middle Grades Workshop",
    badgeAr: "ورشة المرحلة الإعدادية",
  },
  "grd-hs1": {
    src: "/assets/bcea/events/community-food-drive.jpg",
    badgeEn: "High School Leadership",
    badgeAr: "قيادة طلاب الثانوية",
  },
  "grd-hs2": {
    src: "/assets/bcea/events/graduation-certificate.jpg",
    badgeEn: "BC Ministry Credit Track",
    badgeAr: "مسار الساعات المعتمدة",
  },
  "grd-adult": {
    src: "/assets/bcea/campus/teacher-poem-calligraphy.jpg",
    badgeEn: "Adult Arabic & Tajweed",
    badgeAr: "العربية والتجويد للكبار",
  },
};

const PILLAR_ICONS = [
  <BookOpen key="arabic" aria-hidden className="size-4 text-teal" />,
  <Award key="credit" aria-hidden className="size-4 text-gold-600" />,
  <HeartHandshake key="quran" aria-hidden className="size-4 text-emerald" />,
  <Users key="adult" aria-hidden className="size-4 text-nile" />,
];

const PILLAR_DOTS = ["bg-teal", "bg-gold", "bg-emerald", "bg-leaf"];

/**
 * 01 · ACADEMIC PATHWAY & PROGRAMS
 * Consolidates all 6 Grade Levels (Pre-K through Grade 11 BC Arabic Credit & Adult Program)
 * and the 4 BCEA Academic Pillars into ONE unified, non-repetitive interactive explorer.
 */
export function AcademicPathwayExplorer() {
  const { locale, t } = useLocale();
  const { gradeLevels, programs } = usePlatformData();

  const activeGrades = [...gradeLevels]
    .filter((g) => g.active)
    .sort((a, b) => a.order - b.order);

  const publishedPrograms = programs.filter((p) => p.status === "published").slice(0, 4);

  const [selectedId, setSelectedId] = useState<string>(activeGrades[0]?.id ?? "grd-prek");
  const current = activeGrades.find((g) => g.id === selectedId) ?? activeGrades[0];

  if (!current) return null;

  const photo = STAGE_PHOTOS[current.id] ?? STAGE_PHOTOS["grd-elem"];

  return (
    <Section id="academic-pathway" tone="canvas" texture labelledBy="academic-pathway-heading">
      <SectionHeader
        id="academic-pathway-heading"
        eyebrow={{ en: "01 · Academic Pathway & Programs", ar: "٠١ · المسار الأكاديمي والبرامج" }}
        title={{
          en: "One Structured Journey from Pre-K to Grade 11 BC Arabic Credit & Adult Mastery",
          ar: "مسار تعليمي متكامل من الروضة إلى معادلة الصف ١١ في BC وبرنامج الكبار",
        }}
        lead={{
          en: "Explore each stage's learning milestones, authentic Surrey campus life, and four core academic pillars, then jump directly into pre-filled registration.",
          ar: "استكشف مهارات كل مرحلة دراسية وركائزنا الأكاديمية الأربع، ثم انتقل مباشرة إلى التسجيل المعبّأ مسبقاً.",
        }}
        action={
          <Link
            href="/about/curriculum"
            className="inline-flex h-10 items-center gap-1.5 rounded-full border border-sand bg-surface px-4 text-sm font-semibold text-nile transition hover:border-gold"
          >
            <BookOpen aria-hidden className="size-4 text-teal" />
            {t("Full Curriculum", "المنهج الكامل")}
          </Link>
        }
      />

      {/* Unified 6-Stage Accessible Tab Rail (Zero text truncation) */}
      <div
        role="tablist"
        aria-label={t("Academic grade stages", "المراحل الدراسية")}
        className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6"
      >
        {activeGrades.map((g, idx) => {
          const selected = g.id === current.id;
          return (
            <button
              key={g.id}
              id={`stage-tab-${g.id}`}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setSelectedId(g.id)}
              className={`group relative flex h-full flex-col justify-between rounded-[18px] border p-3.5 text-start transition-all duration-250 ${
                selected
                  ? "border-nile bg-nile text-white shadow-[var(--shadow-lift)]"
                  : "border-sand bg-surface text-nile hover:-translate-y-0.5 hover:border-gold"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`tabular inline-flex size-6 items-center justify-center rounded-full text-[0.7rem] font-extrabold ${
                    selected ? "bg-gold text-nile" : "bg-teal-50 text-teal"
                  }`}
                >
                  0{idx + 1}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[0.65rem] font-bold ${
                    selected ? "bg-white/15 text-gold" : "bg-canvas text-ink-2"
                  }`}
                >
                  {locale === "ar" ? g.age_label_ar : g.age_label_en}
                </span>
              </div>

              <p className="mt-2.5 font-display text-[0.86rem] font-bold leading-snug">
                {locale === "ar" ? g.title_ar : g.title_en}
              </p>

              {/* WCAG 1.4.1 non-color shape indicator */}
              {selected && (
                <span
                  aria-hidden
                  className="mt-2.5 block h-0.5 w-8 rounded-full bg-gold"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Active Stage Showcase Panel (Asymmetric 12-Col Split) */}
      <div
        key={current.id}
        role="tabpanel"
        aria-labelledby={`stage-tab-${current.id}`}
        className="card mt-4 grid overflow-hidden border-sand animate-fade-up lg:grid-cols-12"
      >
        {/* Left 7 Cols: Stage Details & Milestones */}
        <div className="flex flex-col justify-between p-6 md:p-7 lg:col-span-7">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-teal">
                <GraduationCap aria-hidden className="size-3.5" />
                {locale === "ar" ? current.age_label_ar : current.age_label_en}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-sand bg-canvas px-3 py-1 text-xs font-semibold text-ink-2">
                <Calendar aria-hidden className="size-3.5 text-gold-600" />
                <TokenText k="CLASS_SCHEDULE_HOURS" />
              </span>
              {current.target_track === "bc_high_school_credit" && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-100 px-3 py-1 text-xs font-bold text-nile">
                  <Award aria-hidden className="size-3.5 text-gold-600" />
                  {t("BC Ministry Accredited", "معتمد من وزارة التعليم")}
                </span>
              )}
            </div>

            <h3 className="mt-3.5 font-display text-2xl font-extrabold text-nile md:text-[1.7rem]">
              {locale === "ar" ? current.title_ar : current.title_en}
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-2">
              {locale === "ar" ? current.summary_ar : current.summary_en}
            </p>

            <ul className="mt-5 space-y-2.5">
              {current.highlights.map((h, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm text-ink">
                  <CheckCircle2 aria-hidden className="mt-0.5 size-4 shrink-0 text-emerald" />
                  <span>{t(h)}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-sand pt-5">
            <Link
              href={`/register?track=${current.target_track}&grade=${encodeURIComponent(current.title_en)}`}
              className="inline-flex h-11 items-center gap-2 rounded-full bg-gold px-6 text-sm font-bold text-nile shadow-[var(--shadow-gold)] transition hover:bg-nile hover:text-white"
            >
              {t("Register for This Level", "سجّل لهذه المرحلة")}
              <ArrowRight aria-hidden className="rtl-flip size-4" />
            </Link>
            <Link
              href={`/about/curriculum?tab=${current.curriculum_tab}`}
              className="inline-flex h-11 items-center justify-center rounded-full border border-sand bg-canvas px-5 text-sm font-semibold text-nile transition hover:border-teal hover:text-teal"
            >
              {t("View Grade Syllabus", "عرض منهج المرحلة")}
            </Link>
          </div>
        </div>

        {/* Right 5 Cols: Authentic Campus Photography with Single 3–5 Word Corner Pill */}
        <div className="relative min-h-[250px] border-t border-sand bg-nile lg:col-span-5 lg:border-s lg:border-t-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={photo.src}
            alt={locale === "ar" ? current.title_ar : current.title_en}
            className="h-full w-full object-cover"
          />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-nile/70 via-nile/20 to-transparent" />
          <span className="absolute bottom-4 start-4 inline-flex items-center gap-2 rounded-full border border-white/25 bg-nile/80 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-md">
            <span aria-hidden className="size-1.5 rounded-full bg-leaf" />
            {locale === "ar" ? photo.badgeAr : photo.badgeEn}
          </span>
        </div>
      </div>

      {/* Four Official Academic Pillars Strip (Equal-Height Uniform Cards · Replaces Duplicate Bento) */}
      <div className="mt-5 grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {publishedPrograms.map((p, i) => (
          <Link
            key={p.id}
            href={`/programs#${p.id}`}
            className="card card-lift group flex h-full flex-col p-5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="grid size-9 place-items-center rounded-xl bg-canvas ring-1 ring-sand">
                {PILLAR_ICONS[i % PILLAR_ICONS.length]}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-canvas px-2.5 py-0.5 text-[0.68rem] font-semibold text-ink-2 ring-1 ring-sand/70">
                <span aria-hidden className={`size-1.5 rounded-full ${PILLAR_DOTS[i % PILLAR_DOTS.length]}`} />
                {t(p.ageOrGrade)}
              </span>
            </div>

            <h3 className="mt-3.5 font-display text-base font-extrabold text-nile group-hover:text-teal">
              {t(p.shortTitle)}
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-2">
              {t(p.summary)}
            </p>

            <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-xs font-bold text-teal group-hover:text-gold-600">
              {t("Explore program", "استكشف البرنامج")}
              <ArrowRight aria-hidden className="rtl-flip size-3.5" />
            </span>
          </Link>
        ))}
      </div>
    </Section>
  );
}
