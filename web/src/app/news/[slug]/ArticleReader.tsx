"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight, BookOpen } from "lucide-react";
import { NEWS_CATEGORY_LABELS } from "@/data/news";
import type { CmsArticle } from "@/types/bcea";
import { usePlatformData } from "@/context/PlatformDataContext";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { formatDate } from "@/lib/i18n/locale";
import { PageHero, Section } from "@/components/ui/Section";

export function ArticleReader({
  fallbackArticle,
  slug,
}: {
  fallbackArticle: CmsArticle | null;
  slug?: string;
}) {
  const { locale, t } = useLocale();
  const { articles, sponsors } = usePlatformData();
  const targetSlug = slug ?? fallbackArticle?.slug ?? "";
  const article =
    (targetSlug
      ? articles.find((a) => a.slug === targetSlug && a.status === "published") ??
        articles.find((a) => a.slug === targetSlug)
      : undefined) ?? fallbackArticle;

  if (!article) {
    const publishedStories = articles
      .filter((a) => a.status === "published")
      .slice(0, 3);

    return (
      <>
        <PageHero
          eyebrow={{ en: "School Stories", ar: "قصص الأكاديمية" }}
          title={{ en: "School Stories & Campus Updates", ar: "قصص الأكاديمية وأخبار الحرم الدراسي" }}
          lead={{
            en: "School Stories are posted here when big campus events happen. Visit News & Newsletter for our latest monthly School Newsletter.",
            ar: "تُنشر قصص الأكاديمية هنا عند إقامة الفعاليات الكبرى. تصفّح صفحة الأخبار والنشرة للاطلاع على أحدث أعداد النشرة المدرسية الشهرية.",
          }}
          crumbs={[
            { href: "/news", label: { en: "News & Newsletter", ar: "الأخبار والنشرة" } },
            { label: { en: "School Stories", ar: "قصص الأكاديمية" } },
          ]}
        />

        <Section tone="surface">
          <div className="mx-auto max-w-3xl space-y-6">
            <div className="card p-6 md:p-8">
              <div className="flex items-start gap-3">
                <BookOpen aria-hidden className="mt-0.5 size-6 shrink-0 text-gold-600" />
                <div>
                  <h2 className="font-display text-xl font-bold text-nile">
                    {t("Browse News & Newsletter", "تصفّح الأخبار والنشرة")}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-ink-2">
                    {t(
                      "All monthly School Newsletter issues and published School Stories are organized together on the News & Newsletter page.",
                      "تُجمع جميع أعداد النشرة المدرسية الشهرية وقصص الأكاديمية المنشورة في صفحة الأخبار والنشرة.",
                    )}
                  </p>
                  <Link
                    href="/news"
                    className="mt-5 inline-flex h-11 items-center gap-2 rounded-full bg-nile px-6 text-sm font-semibold text-white transition hover:bg-gold hover:text-nile"
                  >
                    <ArrowLeft aria-hidden className="rtl-flip size-4" />
                    {t("Go to News & Newsletter", "الانتقال إلى الأخبار والنشرة")}
                  </Link>
                </div>
              </div>
            </div>

            {publishedStories.length > 0 && (
              <div className="grid gap-4 md:grid-cols-3">
                {publishedStories.map((story) => (
                  <Link
                    key={story.id}
                    href={`/news?story=${encodeURIComponent(story.slug)}`}
                    className="card card-lift flex flex-col p-5"
                  >
                    <p className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-gold-600">
                      {t(NEWS_CATEGORY_LABELS[story.category])}
                    </p>
                    <h3 className="mt-2 flex-1 font-display text-lg font-bold text-nile">
                      {t(story.title)}
                    </h3>
                    <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-emerald">
                      {t("Read story", "اقرأ القصة")}
                      <ArrowRight aria-hidden className="rtl-flip size-4" />
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </Section>
      </>
    );
  }

  const paras = (locale === "ar" ? article.body_markdown.ar : article.body_markdown.en).split(
    /\n\n+/,
  );
  const related = articles
    .filter((a) => a.status === "published" && a.slug !== article.slug)
    .slice(0, 3);
  const storySponsor = article.sponsor_override_id
    ? sponsors.find((s) => s.status === "published" && s.id === article.sponsor_override_id)
    : undefined;

  return (
    <>
      <PageHero
        eyebrow={NEWS_CATEGORY_LABELS[article.category]}
        title={article.title}
        lead={article.excerpt}
        crumbs={[
          { href: "/news", label: { en: "News & Newsletter", ar: "الأخبار والنشرة" } },
          { label: { en: "School Story", ar: "قصة الأكاديمية" } },
        ]}
      />

      <Section tone="surface">
        <div className="mx-auto max-w-3xl">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 text-sm text-ink-2">
            <span>
              {article.published_at ? formatDate(article.published_at, locale) : ""} ·{" "}
              {article.reading_time_minutes} {t("min read", "دقائق قراءة")}
            </span>
            <Link
              href="/news"
              className="inline-flex items-center gap-1 font-semibold text-emerald hover:underline"
            >
              <ArrowLeft aria-hidden className="rtl-flip size-4" />
              {t("Back to News & Newsletter", "العودة إلى الأخبار والنشرة")}
            </Link>
          </div>

          {article.featured_image_url && (
            <div className="relative mb-10 aspect-[16/9] overflow-hidden rounded-3xl border border-sand shadow-[var(--shadow-card)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={article.featured_image_url}
                alt={t(article.title)}
                className="h-full w-full object-cover"
              />
            </div>
          )}

          <div className="prose-editorial space-y-4">
            {paras.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>

          {storySponsor && (
            <div className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gold/30 bg-gold-100/50 px-5 py-3 text-sm">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-gold px-2.5 py-0.5 text-[0.68rem] font-bold uppercase tracking-wider text-nile">
                  {t("Sponsored", "برعاية")}
                </span>
                <span className="font-semibold text-nile">{storySponsor.business_name}</span>
              </div>
              <a
                href={storySponsor.destination_url}
                target="_blank"
                rel="sponsored noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-gold-600 hover:text-nile"
              >
                {t(storySponsor.cta_label)}
                <ArrowUpRight aria-hidden className="rtl-flip size-4" />
              </a>
            </div>
          )}
        </div>
      </Section>

      {related.length > 0 && (
        <Section tone="canvas">
          <div className="mx-auto max-w-5xl">
            <h2 className="mb-6 font-display text-2xl font-bold text-nile">
              {t("More School Stories", "المزيد من قصص الأكاديمية")}
            </h2>
            <div className="grid gap-5 md:grid-cols-3">
              {related.map((r) => (
                <Link
                  key={r.slug}
                  href={`/news?story=${encodeURIComponent(r.slug)}`}
                  className="card card-lift flex flex-col p-5"
                >
                  <p className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-gold-600">
                    {t(NEWS_CATEGORY_LABELS[r.category])}
                  </p>
                  <h3 className="mt-2 flex-1 font-display text-lg font-bold text-nile">
                    {t(r.title)}
                  </h3>
                  <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-emerald">
                    {t("Read story", "اقرأ")}
                    <ArrowRight aria-hidden className="rtl-flip size-4" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </Section>
      )}
    </>
  );
}
