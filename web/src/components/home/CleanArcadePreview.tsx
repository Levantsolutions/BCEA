"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import {
  ArrowRight,
  ExternalLink,
  Gamepad2,
  Lock,
  Maximize2,
  Play,
  ShieldCheck,
  X,
} from "lucide-react";
import type { ArcadeCategory, CleanArcadeGame } from "@/types/bcea";
import { usePlatformData } from "@/context/PlatformDataContext";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { Section, SectionHeader } from "@/components/ui/Section";
import { SponsorSlot } from "@/components/sponsors/SponsorSlot";

const CAT_LABELS: Record<ArcadeCategory | "all", { en: string; ar: string }> = {
  all: { en: "All Games", ar: "جميع الألعاب" },
  arabic: { en: "Arabic", ar: "اللغة العربية" },
  islamic: { en: "Islamic", ar: "إسلامية" },
  math: { en: "Math & Logic", ar: "الرياضيات والمنطق" },
};

export function ArcadeGameTheater({
  game,
  onClose,
}: {
  game: CleanArcadeGame;
  onClose: () => void;
}) {
  const { locale, t } = useLocale();
  const [loaded, setLoaded] = useState(false);
  const [focusLocked, setFocusLocked] = useState(false);
  const frameWrapRef = useRef<HTMLDivElement>(null);

  const goFullscreen = () => {
    const el = frameWrapRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen();
    } else {
      void el.requestFullscreen?.();
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={locale === "ar" ? game.title_ar : game.title_en}
      className="fixed inset-0 z-50 flex items-center justify-center bg-nile/90 p-3 backdrop-blur-md sm:p-6"
      onClick={() => !focusLocked && onClose()}
    >
      <div
        ref={frameWrapRef}
        className="flex h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border border-white/20 bg-nile text-white shadow-[var(--shadow-lift)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Theater Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/15 px-5 py-3.5">
          <div className="flex items-center gap-3">
            <span className="grid size-9 place-items-center rounded-xl bg-gold/20 text-gold">
              <Gamepad2 className="size-5" />
            </span>
            <div>
              <h3 className="font-display text-base font-bold sm:text-lg">
                {locale === "ar" ? game.title_ar : game.title_en}
              </h3>
              <p className="flex items-center gap-2 text-xs text-white/70">
                <ShieldCheck className="size-3.5 text-emerald-50" />
                {t("Powered by CleanArcade.com · 100% Ad-Free & Chat-Free", "بواسطة CleanArcade.com · خالٍ تماماً من الإعلانات والدردشة")}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setFocusLocked((v) => !v)}
              title={t("Toggle keyboard focus lock", "قفل التركيز للوحة المفاتيح")}
              className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition ${
                focusLocked
                  ? "border-gold bg-gold text-nile"
                  : "border-white/20 bg-white/10 text-white hover:border-gold"
              }`}
            >
              <Lock className="size-3.5" />
              <span className="hidden sm:inline">
                {focusLocked ? t("Focus Locked", "التركيز مقفل") : t("Focus Lock", "قفل التركيز")}
              </span>
            </button>
            <button
              type="button"
              onClick={goFullscreen}
              aria-label={t("Toggle fullscreen", "ملء الشاشة")}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 text-xs font-semibold text-white hover:border-gold"
            >
              <Maximize2 className="size-3.5" />
              <span className="hidden sm:inline">{t("Fullscreen", "ملء الشاشة")}</span>
            </button>
            <a
              href={game.embed_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 items-center gap-1 rounded-full border border-white/20 bg-white/10 px-3 text-xs font-semibold text-white hover:border-gold"
            >
              <ExternalLink className="size-3.5" />
            </a>
            <button
              type="button"
              onClick={onClose}
              aria-label={t("Close game theater", "إغلاق اللعبة")}
              className="grid size-9 place-items-center rounded-full bg-white/15 text-white hover:bg-gold hover:text-nile"
            >
              <X className="size-5" />
            </button>
          </div>
        </div>

        {/* Sandboxed CleanArcade iframe */}
        <div className="relative flex-1 bg-black">
          {!loaded && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-nile">
              <div className="skeleton h-12 w-12 rounded-full" />
              <p className="text-sm font-semibold text-white/80">
                {t("Loading kid-safe CleanArcade.com theater…", "جارٍ تحميل اللعبة الآمنة من CleanArcade.com…")}
              </p>
            </div>
          )}
          <iframe
            src={game.embed_url}
            title={game.title_en}
            sandbox="allow-scripts allow-same-origin allow-popups allow-forms allow-pointer-lock"
            allow="fullscreen; gamepad"
            onLoad={() => setLoaded(true)}
            className="h-full w-full border-0"
          />
        </div>
      </div>
    </div>
  );
}

export function CleanArcadePreview({ fullPage = false }: { fullPage?: boolean }) {
  const { t, locale } = useLocale();
  const { arcadeGames, recordTelemetry } = usePlatformData();
  const [cat, setCat] = useState<ArcadeCategory | "all">("all");
  const [activeGame, setActiveGame] = useState<CleanArcadeGame | null>(null);

  const published = arcadeGames.filter((g) => g.status === "published");
  const filtered = (cat === "all" ? published : published.filter((g) => g.category === cat)).slice(
    0,
    fullPage ? 20 : 4,
  );

  const launch = (game: CleanArcadeGame) => {
    setActiveGame(game);
    recordTelemetry("arcade_launch", { game_id: game.id, category: game.category });
  };

  const inner = (
    <div className="space-y-7">
      {fullPage && <SponsorSlot zone="interactive_result_spotlight" variant="micro" />}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div role="tablist" aria-label={t("Game categories", "فئات الألعاب")} className="flex flex-wrap gap-2">
          {(Object.keys(CAT_LABELS) as (ArcadeCategory | "all")[]).map((k) => (
            <button
              key={k}
              type="button"
              role="tab"
              aria-selected={cat === k}
              onClick={() => setCat(k)}
              className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
                cat === k
                  ? "border-nile bg-nile text-white shadow"
                  : "border-sand bg-surface text-ink-2 hover:border-gold hover:text-nile"
              }`}
            >
              {t(CAT_LABELS[k])}
            </button>
          ))}
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald/30 bg-emerald-50 px-3.5 py-1.5 text-xs font-bold text-emerald">
          <ShieldCheck aria-hidden className="size-4" />
          {t("100% Ad-Free & Chat-Free · CleanArcade.com", "خالٍ تماماً من الإعلانات والدردشة · CleanArcade.com")}
        </span>
      </div>

      <div className="grid items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {filtered.map((game) => (
          <article key={game.id} className="card card-lift group flex h-full flex-col overflow-hidden">
            <div className="relative aspect-[16/10] overflow-hidden bg-nile">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={game.thumbnail_url}
                alt={locale === "ar" ? game.title_ar : game.title_en}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-nile/80 via-nile/20 to-transparent" />
              <span className="absolute start-3 top-3 rounded-full bg-gold px-2.5 py-0.5 text-[0.68rem] font-bold uppercase text-nile">
                {t(CAT_LABELS[game.category])}
              </span>
              <span className="absolute bottom-3 start-3 text-xs font-semibold text-white/90">
                {game.age_range}
              </span>
            </div>

            <div className="flex flex-1 flex-col p-5">
              <h3 className="font-display text-lg font-bold text-nile">
                {locale === "ar" ? game.title_ar : game.title_en}
              </h3>
              <p className="mt-1.5 flex-1 text-xs leading-relaxed text-ink-2">
                {locale === "ar" ? game.description_ar : game.description_en}
              </p>
              <div className="mt-auto pt-4">
                <button
                  type="button"
                  onClick={() => launch(game)}
                  className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-full bg-emerald px-4 text-sm font-semibold text-white transition hover:bg-nile"
                >
                  <Play aria-hidden className="size-4 fill-current" />
                  {t("Play Now", "العب الآن")}
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {!fullPage && (
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/games"
            className="inline-flex h-11 items-center gap-2 rounded-full bg-nile px-6 text-sm font-semibold text-white transition hover:bg-gold hover:text-nile"
          >
            <Gamepad2 aria-hidden className="size-4 text-gold" />
            {t("Open Student Learning Games", "فتح أنشطة وألعاب الطلاب")}
            <ArrowRight aria-hidden className="rtl-flip size-4" />
          </Link>
          <Link
            href="/resources"
            className="inline-flex h-11 items-center gap-2 rounded-full border border-sand bg-canvas px-6 text-sm font-semibold text-nile transition hover:border-teal hover:text-teal"
          >
            {t("Downloadable Study Packs", "حزم الدراسة الرقمية")}
            <ArrowRight aria-hidden className="rtl-flip size-4" />
          </Link>
        </div>
      )}

      {activeGame && <ArcadeGameTheater game={activeGame} onClose={() => setActiveGame(null)} />}
    </div>
  );

  if (fullPage) return inner;

  return (
    <Section tone="surface" labelledBy="games-heading">
      <SectionHeader
        id="games-heading"
        eyebrow={{ en: "06 · Student Learning Activities", ar: "٠٦ · أنشطة التعلّم التفاعلية للطلاب" }}
        title={{ en: "Modest, Ad-Free Arabic, Islamic & Math Practice", ar: "أنشطة تعليمية هادفة وآمنة في العربية والإسلاميات والرياضيات" }}
        lead={{
          en: "Curated, chat-free enrichment activities hosted safely via CleanArcade.com alongside downloadable study packs to support home practice between Sundays.",
          ar: "أنشطة إثرائية منتقاة خالية من الإعلانات والدردشة لمساندة الطلاب في المراجعة المنزلية طوال الأسبوع.",
        }}
      />
      {inner}
    </Section>
  );
}
