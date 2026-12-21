"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, ArrowUpRight, BookOpen, CalendarDays, ExternalLink, Mail, Sparkles } from "lucide-react";
import {
  NEWS_CATEGORY_LABELS,
  fetchMailerLiteCampaigns,
  type MailerLiteCampaignItem,
} from "@/data/news";
import { usePlatformData } from "@/context/PlatformDataContext";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { formatDate } from "@/lib/i18n/locale";
import { Section, SectionHeader } from "@/components/ui/Section";
import { NewsletterCapture } from "@/components/newsletter/NewsletterCapture";

export function HomeNewsroomBento() {
  const { t, locale } = useLocale();
  const { articles, sponsors } = usePlatformData();
  const [campaignState, setCampaignState] = useState<{
    loading: boolean;
    mode: "live" | "preview" | "unavailable";
    latest: MailerLiteCampaignItem | null;
  }>({ loading: true, mode: "preview", latest: null });

  useEffect(() => {
    const controller = new AbortController();
    fetchMailerLiteCampaigns(controller.signal)
      .then((res) => {
        setCampaignState({
          loading: false,
          mode: res.mode,
          latest: res.campaigns[0] ?? null,
        });
      })
      .catch((err) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setCampaignState({ loading: false, mode: "preview", latest: null });
      });
    return () => controller.abort();
  }, []);

  const goldSponsor = sponsors.find(
    (s) => s.status === "published" && s.tier === "gold",
  );
  const publishedStories = articles.filter((a) => a.status === "published").slice(0, 3);
  const latest = campaignState.latest;

  return (
    <Section tone="surface" labelledBy="home-newsroom">
      <SectionHeader
        id="home-newsroom"
        eyebrow={{ en: "03 · News & School Newsletter", ar: "٠٣ · الأخبار والنشرة المدرسية" }}
        title={{
          en: "School Newsletter & Campus Stories",
          ar: "النشرة المدرسية وأخبار الأكاديمية",
        }}
        lead={{
          en: "Read our latest monthly School Newsletter, explore past editions, and catch optional School Stories from campus events.",
          ar: "اطّلع على أحدث أعداد النشرة المدرسية الشهرية والأرشيف، وتابع قصص الفعاليات المدرسية عند نشرها.",
        }}
        action={
          <Link
            href="/news"
            className="inline-flex h-11 items-center gap-2 rounded-full border border-nile/20 bg-surface px-5 text-sm font-semibold text-nile transition hover:border-gold"
          >
            {t("Open News & Newsletter", "عرض الأخبار والنشرة")}
            <ArrowRight aria-hidden className="rtl-flip size-4" />
          </Link>
        }
      />

      {goldSponsor && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gold/40 bg-gold-100/50 px-5 py-3 text-sm">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <span className="rounded-full bg-gold px-2.5 py-0.5 text-[0.68rem] font-bold uppercase tracking-wider text-nile">
              {t("Sponsored", "برعاية")}
            </span>
            <span className="font-bold text-nile">
              {t("Gold Sponsor:", "الراعي الذهبي:")} {goldSponsor.business_name}
            </span>
          </div>
          <a
            href={goldSponsor.destination_url}
            target="_blank"
            rel="sponsored noopener noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-nile hover:text-gold-600"
          >
            {t(goldSponsor.cta_label)}
            <ArrowUpRight aria-hidden className="rtl-flip size-4" />
          </a>
        </div>
      )}

      {/* Latest Newsletter Card + Optional School Stories */}
      <div className={`grid gap-5 ${publishedStories.length > 0 ? "lg:grid-cols-[1.15fr_1fr]" : ""}`}>
        <article className="card flex min-w-0 flex-col justify-between border-gold/40 bg-gradient-to-br from-surface to-sand-50/70 p-6 md:p-8">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-nile px-3 py-1 text-xs font-bold text-gold">
                <Mail aria-hidden className="size-3.5" />
                {t("School Newsletter", "النشرة المدرسية")}
              </span>
              {latest?.sent_at && (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-2">
                  <CalendarDays aria-hidden className="size-3.5 text-gold-600" />
                  {formatDate(latest.sent_at, locale)}
                </span>
              )}
              {latest?.is_sponsored && (
                <span className="rounded-full bg-gold px-2.5 py-0.5 text-[0.68rem] font-bold uppercase tracking-wider text-nile">
                  {t("Sponsored", "برعاية")}
                </span>
              )}
            </div>

            {campaignState.loading ? (
              <div className="mt-4 space-y-2">
                <div className="h-6 w-3/4 animate-pulse rounded bg-sand" />
                <div className="h-4 w-1/2 animate-pulse rounded bg-sand" />
              </div>
            ) : latest ? (
              <>
                <h3 className="mt-4 break-words font-display text-2xl font-extrabold leading-tight text-nile">
                  {latest.subject}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-2">
                  {t(
                    "Latest monthly issue sent to Surrey families, students, and community supporters.",
                    "أحدث إصدار شهري أُرسل إلى أسر سري والطلاب وداعمي المجتمع.",
                  )}
                </p>
              </>
            ) : (
              <>
                <h3 className="mt-4 font-display text-2xl font-extrabold leading-tight text-nile">
                  {t("Monthly School Newsletter", "النشرة المدرسية الشهرية")}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-2">
                  {campaignState.mode === "live"
                    ? t(
                        "Our next monthly School Newsletter edition will appear here as soon as it is sent.",
                        "سيظهر الإصدار الشهري القادم من النشرة المدرسية هنا فور إرساله.",
                      )
                    : t(
                        "School Newsletter archive connects automatically to MailerLite once MAILERLITE_API_KEY is configured in Netlify.",
                        "يرتبط أرشيف النشرة المدرسية تلقائياً بخدمة MailerLite فور إعداد MAILERLITE_API_KEY في Netlify.",
                      )}
                </p>
              </>
            )}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            {latest && (latest.web_url || latest.preview_url) && (
              <a
                href={latest.web_url ?? latest.preview_url ?? "#"}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center gap-2 rounded-full bg-nile px-6 text-sm font-semibold text-white transition hover:bg-gold hover:text-nile"
              >
                {t("Read latest newsletter", "اقرأ أحدث نشرة")}
                <ExternalLink aria-hidden className="size-4" />
              </a>
            )}
            <Link
              href="/news"
              className="inline-flex h-11 items-center gap-2 rounded-full border border-sand bg-surface px-5 text-sm font-semibold text-nile transition hover:border-gold"
            >
              <Sparkles aria-hidden className="size-4 text-gold-600" />
              {t("Browse newsletter archive", "تصفّح أرشيف النشرة")}
            </Link>
          </div>
        </article>

        {publishedStories.length > 0 && (
          <div className="grid min-w-0 gap-4">
            {publishedStories.map((story) => (
              <Link
                key={story.id}
                href={`/news?story=${encodeURIComponent(story.slug)}`}
                className="card card-lift group flex min-w-0 items-center gap-4 overflow-hidden p-4"
              >
                {story.featured_image_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={story.featured_image_url}
                    alt={t(story.title)}
                    className="size-20 shrink-0 rounded-xl object-cover sm:size-24"
                  />
                ) : (
                  <span className="grid size-20 shrink-0 place-items-center rounded-xl bg-sand-50 text-gold-600 sm:size-24">
                    <BookOpen aria-hidden className="size-6" />
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <p className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-gold-600">
                    {t(NEWS_CATEGORY_LABELS[story.category])}
                  </p>
                  <h3 className="mt-1 line-clamp-2 font-display text-base font-bold text-nile group-hover:text-gold-600">
                    {t(story.title)}
                  </h3>
                  <p className="mt-1 line-clamp-1 text-xs text-ink-2">{t(story.excerpt)}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Monthly School Newsletter Signup Box */}
      <div className="geo-pattern-dark mt-7 rounded-[18px] border border-gold/40 p-6 text-white md:p-8">
        <div className="grid gap-6 lg:grid-cols-[0.85fr_1.3fr] lg:items-center">
          <div className="min-w-0">
            <p className="eyebrow !text-gold">{t("School Newsletter", "النشرة المدرسية")}</p>
            <h3 className="mt-2 font-display text-2xl font-bold">
              {t("Never miss an exam date or Eid event", "لا تفوّت موعد امتحان أو احتفالية عيد")}
            </h3>
            <p className="mt-2 text-sm text-white/75">
              {t(
                "Subscribe for our monthly School Newsletter with Surrey term dates, campus updates, and Arabic heritage trivia.",
                "اشترك في النشرة المدرسية الشهرية لتصلك مواعيد الدراسة وأخبار سري وفقرات المسابقات.",
              )}
            </p>
          </div>
          <NewsletterCapture source="home_newsroom_segmented" variant="card" invert />
        </div>
      </div>
    </Section>
  );
}
