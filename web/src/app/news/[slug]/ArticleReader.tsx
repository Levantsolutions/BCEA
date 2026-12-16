"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { NEWS_CATEGORY_LABELS } from "@/data/news";
import type { CmsArticle } from "@/types/bcea";
import { usePlatformData } from "@/context/PlatformDataContext";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { formatDate } from "@/lib/i18n/locale";
import { PageHero, Section } from "@/components/ui/Section";
import { SponsorSlot } from "@/components/sponsors/SponsorSlot";

export function ArticleReader({ fallbackArticle }: { fallbackArticle: CmsArticle }) {
  const { locale, t } = useLocale();
  const { articles } = usePlatformData();
  const article = articles.find((a) => a.slug === fallbackArticle.slug) ?? fallbackArticle;

  const paras = (locale === "ar" ? article.body_markdown.ar : article.body_markdown.en).split(/\n\n+/);
  const related = articles
    .filter((a) => a.status === "published" && a.slug !== article.slug)
    .slice(0, 3);

  return (
    <>
      <PageHero
        eyebrow={NEWS_CATEGORY_LABELS[article.category]}
        title={article.title}
        lead={article.excerpt}
        crumbs={[
          { href: "/news", label: { en: "News", ar: "الأخبار" } },
          { label: { en: "Article", ar: "المقال" } },
        ]}
      />

      <Section tone="surface">
        <div className="mx-auto max-w-3xl">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 text-sm text-ink-2">
            <span>
              {article.published_at ? formatDate(article.published_at, locale) : ""} ·{" "}
              {article.reading_time_minutes} {t("min read", "دقائق قراءة")}
            </span>
            <Link href="/news" className="inline-flex items-center gap-1 font-semibold text-emerald hover:underline">
              <ArrowLeft aria-hidden className="rtl-flip size-4" />
              {t("Back to Newsroom", "العودة لغرفة الأخبار")}
            </Link>
          </div>

          <div className="relative mb-10 aspect-[16/9] overflow-hidden rounded-3xl border border-sand shadow-[var(--shadow-card)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={article.featured_image_url}
              alt={t(article.title)}
              className="h-full w-full object-cover"
            />
          </div>

          <div className="prose-editorial">
            {paras.map((p, i) => (
              <div key={i}>
                <p>{p}</p>
                {i === 2 && (
                  <div className="my-8">
                    <SponsorSlot
                      zone="newsroom_native_card"
                      variant="micro"
                      sponsorId={article.sponsor_override_id}
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </Section>

      <Section tone="canvas">
        <div className="mx-auto max-w-5xl">
          <h2 className="mb-6 font-display text-2xl font-bold text-nile">
            {t("More from the Newsroom", "المزيد من غرفة الأخبار")}
          </h2>
          <div className="grid gap-5 md:grid-cols-3">
            {related.map((r) => (
              <Link key={r.slug} href={`/news/${r.slug}`} className="card card-lift flex flex-col p-5">
                <p className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-gold-600">
                  {t(NEWS_CATEGORY_LABELS[r.category])}
                </p>
                <h3 className="mt-2 flex-1 font-display text-lg font-bold text-nile">{t(r.title)}</h3>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-emerald">
                  {t("Read story", "اقرأ")}
                  <ArrowRight aria-hidden className="rtl-flip size-4" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </Section>
    </>
  );
}
