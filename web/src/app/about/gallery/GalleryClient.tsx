"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, ShieldCheck, X } from "lucide-react";
import { GALLERY_CATEGORY_LABELS } from "@/data/gallery";
import type { CmsGalleryItem } from "@/types/bcea";
import { usePlatformData } from "@/context/PlatformDataContext";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { formatDate } from "@/lib/i18n/locale";
import { FilterPills } from "@/components/ui/Tabs";

type Filter = CmsGalleryItem["category"] | "all";

export function GalleryClient() {
  const { t, locale } = useLocale();
  const { gallery } = usePlatformData();
  const [filter, setFilter] = useState<Filter>("all");
  const [activeIdx, setActiveIdx] = useState<number | null>(null);

  const published = gallery.filter((g) => g.status === "published");
  const items = filter === "all" ? published : published.filter((g) => g.category === filter);

  const close = useCallback(() => setActiveIdx(null), []);
  const step = useCallback(
    (delta: number) =>
      setActiveIdx((i) => (i === null ? null : (i + delta + items.length) % items.length)),
    [items.length],
  );

  useEffect(() => {
    if (activeIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") step(document.documentElement.dir === "rtl" ? -1 : 1);
      else if (e.key === "ArrowLeft") step(document.documentElement.dir === "rtl" ? 1 : -1);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [activeIdx, close, step]);

  const options = (Object.keys(GALLERY_CATEGORY_LABELS) as Filter[]).map((k) => ({
    value: k,
    label: t(GALLERY_CATEGORY_LABELS[k]),
    count: k === "all" ? published.length : published.filter((g) => g.category === k).length,
  }));

  const current = activeIdx !== null ? items[activeIdx] : null;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-emerald/25 bg-emerald-50/70 px-5 py-4">
        <div className="flex items-start gap-3">
          <ShieldCheck aria-hidden className="mt-0.5 size-5 shrink-0 text-emerald" />
          <p className="text-sm text-nile">
            <strong>{t("Student Media Privacy Notice: ", "إشعار خصوصية صور الطلاب: ")}</strong>
            {t(
              "We respect family media preferences. Only photos published with academy consent verification appear here, and parents may request removal at any time.",
              "نحترم خصوصية الأسر وخيارات الموافقة على التصوير. تُنشر الصور المعتمدة فقط ويمكن لأولياء الأمور طلب إزالة أي صورة في أي وقت.",
            )}
          </p>
        </div>
        <Link
          href="/about/confidentiality#media-consent"
          className="text-sm font-semibold text-emerald underline-offset-4 hover:underline"
        >
          {t("Read Media Consent Policy", "اطّلع على سياسة الموافقة")}
        </Link>
      </div>

      <FilterPills
        options={options}
        value={filter}
        onChange={(v) => {
          setFilter(v);
          setActiveIdx(null);
        }}
        label={t("Filter gallery by category", "تصفية المعرض حسب الفئة")}
      />

      <div className="columns-1 gap-5 space-y-5 sm:columns-2 lg:columns-3">
        {items.map((item, i) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setActiveIdx(i)}
            className="card card-lift group block w-full break-inside-avoid overflow-hidden text-start"
          >
            <div
              className={`relative w-full overflow-hidden bg-sand-50 ${
                i % 3 === 0 ? "aspect-[4/3]" : i % 3 === 1 ? "aspect-square" : "aspect-[5/4]"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.media_url}
                alt={t(item.title)}
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
            </div>
            <div className="p-4">
              <p className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-gold-600">
                {t(GALLERY_CATEGORY_LABELS[item.category])} ·{" "}
                {formatDate(item.event_date, locale, { year: "numeric", month: "short" })}
              </p>
              <h3 className="mt-1 font-display text-base font-bold text-nile">{t(item.title)}</h3>
              <p className="mt-1 text-xs leading-relaxed text-ink-2">{t(item.caption)}</p>
            </div>
          </button>
        ))}
      </div>

      {current && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t(current.title)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-nile/92 p-4 backdrop-blur-sm"
          onClick={close}
        >
          <div
            className="relative w-full max-w-4xl overflow-hidden rounded-3xl border border-white/15 bg-nile shadow-[var(--shadow-lift)]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={close}
              aria-label={t("Close viewer", "إغلاق العارض")}
              className="absolute end-4 top-4 z-10 grid size-10 place-items-center rounded-full bg-nile/80 text-white transition hover:bg-gold hover:text-nile"
            >
              <X className="size-5" />
            </button>

            <div className="relative flex aspect-[16/10] w-full items-center justify-center bg-black">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={current.media_url} alt={t(current.title)} className="max-h-full max-w-full object-contain" />
              <button
                type="button"
                onClick={() => step(-1)}
                aria-label={t("Previous photo", "الصورة السابقة")}
                className="absolute start-3 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-nile/75 text-white transition hover:bg-gold hover:text-nile"
              >
                <ChevronLeft className="rtl-flip size-5" />
              </button>
              <button
                type="button"
                onClick={() => step(1)}
                aria-label={t("Next photo", "الصورة التالية")}
                className="absolute end-3 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-nile/75 text-white transition hover:bg-gold hover:text-nile"
              >
                <ChevronRight className="rtl-flip size-5" />
              </button>
            </div>

            <div className="flex flex-col gap-2 p-6 text-white sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-gold">
                  {t(GALLERY_CATEGORY_LABELS[current.category])} · {formatDate(current.event_date, locale)}
                </p>
                <h3 className="mt-1 font-display text-xl font-bold">{t(current.title)}</h3>
                <p className="mt-1 text-sm text-white/75">{t(current.caption)}</p>
              </div>
              <p className="shrink-0 text-xs text-white/60">
                {(activeIdx ?? 0) + 1} / {items.length}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
