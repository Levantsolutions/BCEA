"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Award,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  MapPin,
} from "lucide-react";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { usePlatformData } from "@/context/PlatformDataContext";
import { NewsletterCapture } from "@/components/newsletter/NewsletterCapture";
import { TokenText } from "@/components/ui/TokenText";

export function HeroCarousel() {
  const { locale, t } = useLocale();
  const { pages, heroSlides } = usePlatformData();
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  const activeSlides = [...heroSlides]
    .filter((s) => s.active)
    .sort((a, b) => a.order - b.order);
  const safeIdx = activeSlides.length ? idx % activeSlides.length : 0;
  const slide = activeSlides[safeIdx];

  const heroConfig =
    pages.find((p) => p.id === "page-home-hero" && p.status === "published") ?? pages[0];

  useEffect(() => {
    if (paused || activeSlides.length <= 1) return;
    const timer = window.setInterval(() => {
      setIdx((cur) => (cur + 1) % activeSlides.length);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [paused, activeSlides.length]);

  return (
    <section className="geo-pattern-dark hero-mesh relative w-full max-w-full overflow-hidden text-white">
      <div className="container-x relative grid grid-cols-1 gap-8 py-9 md:py-13 lg:grid-cols-12 lg:items-center lg:gap-10">
        {/* Left Executive Copy Column (5 of 12 cols · complete, zero truncation) */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="min-w-0 lg:col-span-5"
        >
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[0.72rem] font-semibold text-white backdrop-blur-md">
              <MapPin aria-hidden className="size-3.5 text-leaf" />
              {t("Surrey, BC · Est. 1976", "سري، BC · منذ ١٩٧٦")}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/45 bg-gold/15 px-3 py-1 text-[0.72rem] font-semibold text-gold">
              <Award aria-hidden className="size-3.5" />
              <TokenText
                k="NEXT_TERM_STATUS"
                fallback={{ en: "Registration open · 2026–27", ar: "التسجيل مفتوح ٢٠٢٦–٢٠٢٧" }}
              />
            </span>
          </div>

          <h1 className="mt-4 font-display text-3xl font-extrabold leading-[1.09] text-white sm:text-4xl lg:text-[2.55rem]">
            {t(heroConfig.headline)}
          </h1>

          {/* Complete subheadline · zero line-clamp or ellipsis truncation */}
          <p className="mt-3.5 text-[0.98rem] leading-relaxed text-white/85">
            {t(heroConfig.subheadline)}
          </p>

          {/* Authoritative Academic Dual CTAs (Zero Games CTA in Hero) */}
          <div className="mt-6 flex flex-wrap items-center gap-2.5">
            <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
              <Link
                href="/register"
                className="inline-flex h-11 items-center gap-2 rounded-full bg-gold px-6 text-sm font-bold text-nile shadow-[var(--shadow-gold)] transition hover:bg-white"
              >
                {t("Start Registration", "ابدأ التسجيل")}
                <ArrowRight aria-hidden className="rtl-flip size-4" />
              </Link>
            </motion.div>
            <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
              <Link
                href="/about/curriculum"
                className="inline-flex h-11 items-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 text-sm font-semibold text-white backdrop-blur-md transition hover:border-gold hover:bg-white hover:text-nile"
              >
                <BookOpen aria-hidden className="size-4 text-gold" />
                {t("Explore Curriculum & BC Credit", "استكشف المنهج وساعات الثانوية")}
              </Link>
            </motion.div>
          </div>

          {/* Crisp Inline Newsletter Bar · generous spacing so placeholder never clips */}
          <div className="mt-6 border-t border-white/15 pt-5">
            <p className="mb-2 text-[0.68rem] font-bold uppercase tracking-[0.14em] text-gold">
              {t("Weekly Surrey Family Bulletin", "النشرة الأسبوعية لأسر سري")}
            </p>
            <NewsletterCapture source="hero_bar" variant="bar" invert />
          </div>
        </motion.div>

        {/* Right Photo Carousel Column (7 of 12 cols · commanding authentic photography, minimal overlay) */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          className="min-w-0 lg:col-span-7"
        >
          {slide && (
            <div className="relative aspect-[16/10] min-h-[240px] w-full max-w-full overflow-hidden rounded-[22px] border border-white/20 bg-nile shadow-[var(--shadow-lift)] sm:min-h-[420px] lg:min-h-[470px]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={slide.id}
                  initial={{ opacity: 0.25, scale: 1.03 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0.25, scale: 0.99 }}
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-0"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={slide.image_url}
                    alt={locale === "ar" ? slide.badge_ar : slide.badge_en}
                    className="h-full w-full object-cover"
                  />
                  {/* Subtle 20% bottom scrim only · unobstructed faces & certificates */}
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/4 bg-gradient-to-t from-nile/65 via-nile/18 to-transparent" />
                </motion.div>
              </AnimatePresence>

              {/* Minimal Single-Line 3–5 Word Pill Badge + Compact Controls */}
              <div className="absolute inset-x-4 bottom-4 flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-nile/75 px-4 py-1.5 text-xs font-bold text-white backdrop-blur-md sm:text-sm">
                  <span aria-hidden className="size-2 rounded-full bg-leaf" />
                  {locale === "ar" ? slide.badge_ar : slide.badge_en}
                </span>

                <div className="flex items-center gap-2 rounded-full border border-white/20 bg-nile/70 px-2.5 py-1.5 backdrop-blur-md">
                  <div className="hidden items-center gap-1.5 pe-1 sm:flex" role="tablist" aria-label="Hero photos">
                    {activeSlides.map((s, i) => (
                      <button
                        key={s.id}
                        type="button"
                        role="tab"
                        aria-selected={i === safeIdx}
                        aria-label={`Slide ${i + 1}`}
                        onClick={() => setIdx(i)}
                        className={`h-1.5 rounded-full transition-all ${
                          i === safeIdx ? "w-5 bg-gold" : "w-1.5 bg-white/45 hover:bg-white/80"
                        }`}
                      />
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => setIdx((i) => (i - 1 + activeSlides.length) % activeSlides.length)}
                    aria-label={t("Previous photo", "الصورة السابقة")}
                    className="grid size-7 place-items-center rounded-full text-white transition hover:bg-gold hover:text-nile"
                  >
                    <ChevronLeft className="rtl-flip size-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setIdx((i) => (i + 1) % activeSlides.length)}
                    aria-label={t("Next photo", "الصورة التالية")}
                    className="grid size-7 place-items-center rounded-full text-white transition hover:bg-gold hover:text-nile"
                  >
                    <ChevronRight className="rtl-flip size-4" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </section>
  );
}
