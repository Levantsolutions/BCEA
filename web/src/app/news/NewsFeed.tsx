"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { NEWS_CATEGORY_LABELS } from "@/data/news";
import type { NewsCategory } from "@/lib/schemas";
import type { CmsArticle } from "@/types/bcea";
import { usePlatformData } from "@/context/PlatformDataContext";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { formatDate } from "@/lib/i18n/locale";
import { FilterPills } from "@/components/ui/Tabs";
import { SponsorSlot } from "@/components/sponsors/SponsorSlot";

type Filter = NewsCategory | "all";

export function NewsFeed() {
  const { t, locale } = useLocale();
  const { articles } = usePlatformData();
  const [filter, setFilter] = useState<Filter>("all");

  const published = articles.filter((a) => a.status === "published");
  const lead = published.find((a) => a.is_featured) ?? published[0];
  const pool =
    filter === "all"
      ? published.filter((a) => a.id !== lead?.id)
      : published.filter((a) => a.category === filter);

  const options = (Object.keys(NEWS_CATEGORY_LABELS) as Filter[]).map((k) => ({
    value: k,
    label: t(NEWS_CATEGORY_LABELS[k]),
    count: k === "all" ? published.length : published.filter((a) => a.category === k).length,
  }));

  const cards: Array<{ kind: "article"; article: CmsArticle } | { kind: "sponsor"; key: string }> = [];
  let hasSponsor = false;
  pool.forEach((article, idx) => {
    cards.push({ kind: "article", article });
    if ((idx + 1) % 3 === 0) {
      cards.push({ kind: "sponsor", key: `sp-${idx}` });
      hasSponsor = true;
    }
  });
  if (!hasSponsor) {
    cards.push({ kind: "sponsor", key: "sp-tail" });
  }

  return (
    <div className="space-y-10">
      {filter === "all" && lead && (
        <article className="card card-lift group grid overflow-hidden lg:grid-cols-[1.15fr_1fr]">
          <Link href={`/news/${lead.slug}`} className="relative block min-h-64 bg-sand-50">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={lead.featured_image_url}
              alt={t(lead.title)}
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
          </Link>
          <div className="flex flex-col justify-center p-7 md:p-10">
            <p className="eyebrow">
              {t("Featured Lead", "الخبر الرئيسي")} · {t(NEWS_CATEGORY_LABELS[lead.category])}
            </p>
            <h2 className="mt-3 font-display text-2xl font-extrabold leading-tight text-nile group-hover:text-gold-600 md:text-3xl">
              <Link href={`/news/${lead.slug}`}>{t(lead.title)}</Link>
            </h2>
            <p className="mt-3 text-base leading-relaxed text-ink-2">{t(lead.excerpt)}</p>
            <div className="mt-6 flex flex-wrap items-center gap-4 text-xs text-ink-2">
              {lead.published_at && <span>{formatDate(lead.published_at, locale)}</span>}
              <span>·</span>
              <span>
                {lead.reading_time_minutes} {t("min read", "دقائق قراءة")}
              </span>
            </div>
            <Link
              href={`/news/${lead.slug}`}
              className="mt-6 inline-flex h-11 w-fit items-center gap-2 rounded-full bg-nile px-6 text-sm font-semibold text-white transition hover:bg-gold hover:text-nile"
            >
              {t("Read lead story", "اقرأ القصة الكاملة")}
              <ArrowRight aria-hidden className="rtl-flip size-4" />
            </Link>
          </div>
        </article>
      )}

      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <FilterPills
          options={options}
          value={filter}
          onChange={setFilter}
          label={t("Filter news stories", "تصفية الأخبار")}
        />
        <Link
          href="/news/newsletter"
          className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-full border border-gold bg-gold-100 px-5 text-sm font-semibold text-nile transition hover:bg-gold"
        >
          {t("Newsletter Hub & Archive", "النشرة البريدية والأرشيف")}
          <ArrowRight aria-hidden className="rtl-flip size-4" />
        </Link>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((item) =>
          item.kind === "sponsor" ? (
            <SponsorSlot key={item.key} zone="newsroom_native_card" variant="card" />
          ) : (
            <article key={item.article.id} className="card card-lift group flex flex-col overflow-hidden">
              <Link
                href={`/news/${item.article.slug}`}
                className="relative block aspect-[16/10] overflow-hidden bg-sand-50"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.article.featured_image_url}
                  alt={t(item.article.title)}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </Link>
              <div className="flex flex-1 flex-col p-6">
                <p className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-gold-600">
                  {t(NEWS_CATEGORY_LABELS[item.article.category])} ·{" "}
                  {item.article.published_at
                    ? formatDate(item.article.published_at, locale, { month: "short", day: "numeric" })
                    : ""}
                </p>
                <h3 className="mt-2 font-display text-xl font-bold leading-snug text-nile group-hover:text-gold-600">
                  <Link href={`/news/${item.article.slug}`}>{t(item.article.title)}</Link>
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-2">{t(item.article.excerpt)}</p>
                <Link
                  href={`/news/${item.article.slug}`}
                  className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-emerald hover:text-nile"
                >
                  {t("Read story", "اقرأ الخبر")}
                  <ArrowRight aria-hidden className="rtl-flip size-4" />
                </Link>
              </div>
            </article>
          ),
        )}
      </div>
    </div>
  );
}
