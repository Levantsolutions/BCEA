"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { NEWS_CATEGORY_LABELS } from "@/data/news";
import type { NewsCategory } from "@/lib/schemas";
import { usePlatformData } from "@/context/PlatformDataContext";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { formatDate } from "@/lib/i18n/locale";
import { Section, SectionHeader } from "@/components/ui/Section";
import { SponsorSlot } from "@/components/sponsors/SponsorSlot";
import { NewsletterCapture } from "@/components/newsletter/NewsletterCapture";

type Filter = NewsCategory | "all";

export function HomeNewsroomBento() {
  const { t, locale } = useLocale();
  const { articles } = usePlatformData();
  const [filter, setFilter] = useState<Filter>("all");

  const published = articles.filter((a) => a.status === "published");
  const filtered = filter === "all" ? published : published.filter((a) => a.category === filter);
  const lead = filtered.find((a) => a.is_featured) ?? filtered[0];
  const rest = filtered.filter((a) => a.id !== lead?.id).slice(0, 3);

  return (
    <Section tone="surface" labelledBy="home-newsroom">
      <SectionHeader
        id="home-newsroom"
        eyebrow={{ en: "04 · Academy Newsroom & Weekly Newsletter", ar: "٠٤ · غرفة الأخبار والنشرة الأسبوعية" }}
        title={{ en: "The Surrey Gazette: Stories, Milestones & Family Notices", ar: "أخبار الأكاديمية وإضاءات طلاب سري" }}
        lead={{
          en: "Editorial highlights published live from our newsroom, paired with dignified Community Partner spotlights and our weekly family digest.",
          ar: "أبرز القصص التعليمية والتكريمات المنشورة مباشرة من غرفة الأخبار مع النشرة الأسبوعية للأسر.",
        }}
        action={
          <Link
            href="/news"
            className="inline-flex h-11 items-center gap-2 rounded-full border border-nile/20 bg-surface px-5 text-sm font-semibold text-nile transition hover:border-gold"
          >
            {t("All newsroom stories", "جميع الأخبار")}
            <ArrowRight aria-hidden className="rtl-flip size-4" />
          </Link>
        }
      />

      {/* Category Filter Pills */}
      <div className="mb-7 flex flex-wrap gap-2">
        {(Object.keys(NEWS_CATEGORY_LABELS) as Filter[]).map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => setFilter(k)}
            className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
              filter === k
                ? "border-gold bg-gold-100 text-nile"
                : "border-sand bg-surface text-ink-2 hover:border-gold"
            }`}
          >
            {t(NEWS_CATEGORY_LABELS[k])}
          </button>
        ))}
      </div>

      {/* Asymmetric Editorial Bento: Left Lead Story | Right 3 Stacked + 1 Native Partner */}
      <div className="grid gap-5 lg:grid-cols-[1.15fr_1fr]">
        {lead && (
          <article className="card card-lift group flex min-w-0 flex-col overflow-hidden">
            <Link href={`/news/${lead.slug}`} className="relative block aspect-[16/10] overflow-hidden bg-nile">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={lead.featured_image_url}
                alt={t(lead.title)}
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <span className="absolute start-4 top-4 rounded-full bg-gold px-3 py-1 text-xs font-bold text-nile">
                {t("Featured Lead", "الخبر الرئيسي")}
              </span>
            </Link>
            <div className="flex flex-1 flex-col p-6 md:p-8">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-gold-600">
                {t(NEWS_CATEGORY_LABELS[lead.category])} ·{" "}
                {lead.published_at ? formatDate(lead.published_at, locale) : ""}
              </p>
              <h3 className="mt-2 font-display text-2xl font-extrabold leading-tight text-nile group-hover:text-gold-600 md:text-3xl">
                <Link href={`/news/${lead.slug}`}>{t(lead.title)}</Link>
              </h3>
              <p className="mt-3 flex-1 text-base leading-relaxed text-ink-2">{t(lead.excerpt)}</p>
              <Link
                href={`/news/${lead.slug}`}
                className="mt-6 inline-flex items-center gap-1.5 text-sm font-bold text-emerald hover:text-nile"
              >
                {t("Read lead story", "اقرأ القصة الكاملة")}
                <ArrowRight aria-hidden className="rtl-flip size-4" />
              </Link>
            </div>
          </article>
        )}

        <div className="grid min-w-0 gap-4">
          {rest.map((a) => (
            <Link
              key={a.id}
              href={`/news/${a.slug}`}
              className="card card-lift group flex items-center gap-4 overflow-hidden p-4"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={a.featured_image_url}
                alt={t(a.title)}
                className="size-20 shrink-0 rounded-xl object-cover sm:size-24"
              />
              <div className="min-w-0 flex-1">
                <p className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-gold-600">
                  {t(NEWS_CATEGORY_LABELS[a.category])}
                </p>
                <h3 className="mt-1 line-clamp-2 font-display text-base font-bold text-nile group-hover:text-gold-600">
                  {t(a.title)}
                </h3>
                <p className="mt-1 line-clamp-1 text-xs text-ink-2">{t(a.excerpt)}</p>
              </div>
            </Link>
          ))}

          {/* Native Community Partner Card */}
          <SponsorSlot zone="newsroom_native_card" variant="spotlight" />
        </div>
      </div>

      {/* Segmented Newsletter Box */}
      <div className="geo-pattern-dark mt-7 rounded-[18px] border border-gold/40 p-6 text-white md:p-8">
        <div className="grid gap-6 lg:grid-cols-[0.85fr_1.3fr] lg:items-center">
          <div>
            <p className="eyebrow !text-gold">{t("Segmented Family Digest", "النشرة المخصصة")}</p>
            <h3 className="mt-2 font-display text-2xl font-bold">
              {t("Never miss an exam date or Eid event", "لا تفوّت موعد امتحان أو احتفالية عيد")}
            </h3>
            <p className="mt-2 text-sm text-white/75">
              {t(
                "Pick your track below for tailored Surrey updates and Arabic learning tools.",
                "اختر اهتمامك أدناه لتصلك أحدث أخبار سري ومواد التعلّم.",
              )}
            </p>
          </div>
          <NewsletterCapture source="home_newsroom_segmented" variant="card" invert />
        </div>
      </div>
    </Section>
  );
}
