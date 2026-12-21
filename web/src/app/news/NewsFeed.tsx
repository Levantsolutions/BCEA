"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  ExternalLink,
  Mail,
  Sparkles,
} from "lucide-react";
import {
  NEWS_CATEGORY_LABELS,
  fetchMailerLiteCampaigns,
  type MailerLiteCampaignItem,
} from "@/data/news";
import { usePlatformData } from "@/context/PlatformDataContext";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { formatDate } from "@/lib/i18n/locale";

export function NewsFeed() {
  const { t, locale } = useLocale();
  const { articles, sponsors } = usePlatformData();
  const searchParams = useSearchParams();
  const activeStorySlug = searchParams.get("story")?.trim() ?? "";

  const [campaignState, setCampaignState] = useState<{
    loading: boolean;
    mode: "live" | "preview" | "unavailable";
    campaigns: MailerLiteCampaignItem[];
  }>({
    loading: true,
    mode: "preview",
    campaigns: [],
  });

  useEffect(() => {
    const controller = new AbortController();
    fetchMailerLiteCampaigns(controller.signal)
      .then((res) => {
        setCampaignState({
          loading: false,
          mode: res.mode,
          campaigns: res.campaigns,
        });
      })
      .catch((err) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setCampaignState({ loading: false, mode: "preview", campaigns: [] });
      });
    return () => controller.abort();
  }, []);

  const goldSponsor = sponsors.find(
    (s) => s.status === "published" && s.tier === "gold",
  );
  const publishedStories = articles.filter((a) => a.status === "published");
  const activeStory = activeStorySlug
    ? articles.find((a) => a.slug === activeStorySlug && a.status === "published") ??
      articles.find((a) => a.slug === activeStorySlug)
    : undefined;

  if (activeStorySlug) {
    if (!activeStory) {
      return (
        <div className="mx-auto max-w-2xl rounded-2xl border border-sand bg-canvas/70 p-8 text-center">
          <p className="eyebrow justify-center">
            <span aria-hidden className="h-px w-5 bg-current" />
            {t("School Stories", "قصص الأكاديمية")}
          </p>
          <h2 className="mt-3 font-display text-2xl font-bold text-nile">
            {t("Story unavailable", "القصة غير متاحة حالياً")}
          </h2>
          <p className="mt-2 text-sm text-ink-2">
            {t(
              "This story may have been moved or is not published yet. Return to News & Newsletter to view the latest School Newsletter and campus updates.",
              "ربما تم نقل هذه القصة أو لم تُنشر بعد. يمكنك العودة إلى صفحة الأخبار والنشرة للاطلاع على أحدث نشرات الأكاديمية.",
            )}
          </p>
          <Link
            href="/news"
            className="mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-nile px-6 text-sm font-semibold text-white transition hover:bg-gold hover:text-nile"
          >
            <ArrowLeft aria-hidden className="rtl-flip size-4" />
            {t("Back to News & Newsletter", "العودة إلى الأخبار والنشرة")}
          </Link>
        </div>
      );
    }

    const paras = (locale === "ar" ? activeStory.body_markdown.ar : activeStory.body_markdown.en)
      .split(/\n\n+/)
      .filter(Boolean);
    const storySponsor = activeStory.sponsor_override_id
      ? sponsors.find(
          (s) => s.status === "published" && s.id === activeStory.sponsor_override_id,
        )
      : undefined;

    return (
      <article className="mx-auto max-w-3xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/news"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald hover:underline"
          >
            <ArrowLeft aria-hidden className="rtl-flip size-4" />
            {t("Back to News & Newsletter", "العودة إلى الأخبار والنشرة")}
          </Link>
          <span className="rounded-full bg-gold-100 px-3 py-1 text-xs font-semibold text-nile">
            {t(NEWS_CATEGORY_LABELS[activeStory.category])}
          </span>
        </div>

        <header className="space-y-3">
          <h2 className="font-display text-3xl font-extrabold leading-tight text-nile md:text-4xl">
            {t(activeStory.title)}
          </h2>
          <p className="text-base leading-relaxed text-ink-2">{t(activeStory.excerpt)}</p>
          <div className="flex flex-wrap items-center gap-3 text-xs text-ink-2">
            {activeStory.published_at && (
              <span>{formatDate(activeStory.published_at, locale)}</span>
            )}
            <span>·</span>
            <span>
              {activeStory.reading_time_minutes} {t("min read", "دقائق قراءة")}
            </span>
          </div>
        </header>

        {activeStory.featured_image_url && (
          <div className="relative aspect-[16/9] overflow-hidden rounded-3xl border border-sand bg-sand-50 shadow-[var(--shadow-card)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={activeStory.featured_image_url}
              alt={t(activeStory.title)}
              className="h-full w-full object-cover"
            />
          </div>
        )}

        <div className="prose-editorial space-y-4">
          {paras.map((p, i) => (
            <p key={i} className="leading-relaxed text-ink">
              {p}
            </p>
          ))}
        </div>

        {storySponsor && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gold/30 bg-gold-100/50 px-5 py-3 text-sm">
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
      </article>
    );
  }

  const [latestCampaign, ...pastCampaigns] = campaignState.campaigns;

  return (
    <div className="space-y-12">
      {/* Optional single Gold Sponsor line when a published Gold sponsor exists */}
      {goldSponsor && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gold/40 bg-gold-100/50 px-5 py-3.5 text-sm">
          <div className="flex min-w-0 flex-wrap items-center gap-2.5">
            <span className="rounded-full bg-gold px-2.5 py-0.5 text-[0.68rem] font-bold uppercase tracking-wider text-nile">
              {t("Sponsored", "برعاية")}
            </span>
            <span className="font-bold text-nile">
              {t("Gold Sponsor:", "الراعي الذهبي:")} {goldSponsor.business_name}
            </span>
            <span className="text-ink-2">{t(goldSponsor.tagline)}</span>
          </div>
          <a
            href={goldSponsor.destination_url}
            target="_blank"
            rel="sponsored noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-1 font-semibold text-nile hover:text-gold-600"
          >
            {t(goldSponsor.cta_label)}
            <ArrowUpRight aria-hidden className="rtl-flip size-4" />
          </a>
        </div>
      )}

      {/* 1. Latest School Newsletter + Past Editions */}
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow">
              <span aria-hidden className="h-px w-5 bg-current" />
              {t("School Newsletter", "النشرة المدرسية")}
            </p>
            <h2 className="mt-2 font-display text-2xl font-extrabold text-nile md:text-3xl">
              {t("Latest & Past Newsletters", "أحدث النشرات والأعداد السابقة")}
            </h2>
          </div>
          <Link
            href="#subscribe"
            className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-full border border-gold bg-gold-100 px-5 text-sm font-semibold text-nile transition hover:bg-gold"
          >
            <Mail aria-hidden className="size-4" />
            {t("Subscribe to School Newsletter", "اشترك في النشرة المدرسية")}
          </Link>
        </div>

        {campaignState.loading ? (
          <div className="card p-6 md:p-8">
            <div className="h-4 w-40 animate-pulse rounded bg-sand" />
            <div className="mt-3 h-7 w-3/4 animate-pulse rounded bg-sand" />
            <div className="mt-3 h-4 w-56 animate-pulse rounded bg-sand" />
          </div>
        ) : latestCampaign ? (
          <>
            {/* Latest Newsletter Prominently at the Top */}
            <article className="card border-gold/45 bg-gradient-to-br from-surface to-sand-50/70 p-6 md:p-8">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-nile px-3 py-1 text-xs font-bold text-gold">
                  <Sparkles aria-hidden className="size-3.5" />
                  {t("Latest Issue", "أحدث عدد")}
                </span>
                {latestCampaign.sent_at && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-2">
                    <CalendarDays aria-hidden className="size-3.5 text-gold-600" />
                    {formatDate(latestCampaign.sent_at, locale)}
                  </span>
                )}
                {latestCampaign.is_sponsored && (
                  <span className="rounded-full bg-gold px-2.5 py-0.5 text-[0.68rem] font-bold uppercase tracking-wider text-nile">
                    {t("Sponsored", "برعاية")}
                  </span>
                )}
              </div>

              <h3 className="mt-4 break-words font-display text-2xl font-extrabold text-nile md:text-3xl">
                {latestCampaign.subject}
              </h3>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                {(latestCampaign.web_url || latestCampaign.preview_url) && (
                  <a
                    href={latestCampaign.web_url ?? latestCampaign.preview_url ?? "#"}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-11 items-center gap-2 rounded-full bg-nile px-6 text-sm font-semibold text-white transition hover:bg-gold hover:text-nile"
                  >
                    {t("Read full newsletter", "اقرأ النشرة كاملة")}
                    <ExternalLink aria-hidden className="size-4" />
                  </a>
                )}
              </div>
            </article>

            {/* Past Newsletters Newest-First */}
            {pastCampaigns.length > 0 && (
              <div className="space-y-4">
                <h3 className="font-display text-xl font-bold text-nile">
                  {t("Past Newsletters", "الأعداد السابقة")}
                </h3>
                <div className="grid gap-4 md:grid-cols-2">
                  {pastCampaigns.map((c) => {
                    const url = c.web_url ?? c.preview_url;
                    return (
                      <article
                        key={c.id}
                        className="card flex min-w-0 flex-col justify-between gap-4 p-5"
                      >
                        <div className="space-y-2">
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-2">
                            <span className="font-semibold text-gold-600">
                              {c.sent_at ? formatDate(c.sent_at, locale) : t("Sent edition", "عدد مرسل")}
                            </span>
                            {c.is_sponsored && (
                              <span className="rounded-full bg-gold-100 px-2.5 py-0.5 text-[0.68rem] font-bold uppercase tracking-wider text-nile">
                                {t("Sponsored", "برعاية")}
                              </span>
                            )}
                          </div>
                          <h4 className="break-words font-display text-lg font-bold text-nile">
                            {c.subject}
                          </h4>
                        </div>
                        {url && (
                          <a
                            href={url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-emerald hover:text-nile"
                          >
                            {t("Open issue", "فتح العدد")}
                            <ExternalLink aria-hidden className="size-3.5" />
                          </a>
                        )}
                      </article>
                    );
                  })}
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="rounded-2xl border border-sand bg-canvas/80 p-6 md:p-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1.5">
                <p className="font-display text-lg font-bold text-nile">
                  {campaignState.mode === "live"
                    ? t("No sent issues in the archive yet", "لا توجد أعداد مرسلة في الأرشيف بعد")
                    : t("Monthly School Newsletter Archive", "أرشيف النشرة المدرسية الشهرية")}
                </p>
                <p className="text-sm leading-relaxed text-ink-2">
                  {campaignState.mode === "live"
                    ? t(
                        "Monthly School Newsletter editions will appear here automatically as soon as they are sent.",
                        "ستظهر إصدارات النشرة المدرسية الشهرية هنا تلقائياً فور إرسالها.",
                      )
                    : t(
                        "School Newsletter archive connects automatically to MailerLite once MAILERLITE_API_KEY is configured in Netlify.",
                        "يرتبط أرشيف النشرة المدرسية تلقائياً بخدمة MailerLite فور إعداد MAILERLITE_API_KEY في Netlify.",
                      )}
                </p>
              </div>
              <Link
                href="/news/newsletter"
                className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-full border border-nile/20 bg-surface px-5 text-sm font-semibold text-nile transition hover:border-gold"
              >
                {t("Newsletter page", "صفحة النشرة")}
                <ArrowRight aria-hidden className="rtl-flip size-4" />
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* 2. Optional School Stories (CMS-driven) */}
      <div className="space-y-5 border-t border-sand pt-10">
        <div>
          <p className="eyebrow">
            <span aria-hidden className="h-px w-5 bg-current" />
            {t("Campus Highlights", "أخبار الحرم الدراسي")}
          </p>
          <h2 className="mt-2 font-display text-2xl font-extrabold text-nile">
            {t("School Stories", "قصص الأكاديمية")}
          </h2>
        </div>

        {publishedStories.length === 0 ? (
          <div className="flex items-start gap-3 rounded-2xl border border-sand bg-canvas/60 p-5 text-sm text-ink-2">
            <BookOpen aria-hidden className="mt-0.5 size-5 shrink-0 text-gold-600" />
            <p>
              {t(
                "School Stories are posted here when big campus events happen.",
                "تُنشر قصص الأكاديمية هنا عند إقامة الفعاليات الكبرى.",
              )}
            </p>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {publishedStories.map((story) => (
              <article
                key={story.id}
                className="card card-lift group flex min-w-0 flex-col overflow-hidden"
              >
                {story.featured_image_url && (
                  <Link
                    href={`/news?story=${encodeURIComponent(story.slug)}`}
                    className="relative block aspect-[16/10] overflow-hidden bg-sand-50"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={story.featured_image_url}
                      alt={t(story.title)}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </Link>
                )}
                <div className="flex flex-1 flex-col p-6">
                  <p className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-gold-600">
                    {t(NEWS_CATEGORY_LABELS[story.category])}
                    {story.published_at
                      ? ` · ${formatDate(story.published_at, locale, { month: "short", day: "numeric" })}`
                      : ""}
                  </p>
                  <h3 className="mt-2 font-display text-xl font-bold leading-snug text-nile group-hover:text-gold-600">
                    <Link href={`/news?story=${encodeURIComponent(story.slug)}`}>
                      {t(story.title)}
                    </Link>
                  </h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-2">
                    {t(story.excerpt)}
                  </p>
                  <Link
                    href={`/news?story=${encodeURIComponent(story.slug)}`}
                    className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-emerald hover:text-nile"
                  >
                    {t("Read story", "اقرأ القصة")}
                    <ArrowRight aria-hidden className="rtl-flip size-4" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
