"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, CalendarDays, ExternalLink, Mail, Sparkles } from "lucide-react";
import { fetchMailerLiteCampaigns, type MailerLiteCampaignItem } from "@/data/news";
import { formatDate } from "@/lib/i18n/locale";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { usePlatformData } from "@/context/PlatformDataContext";
import { PageHero, Section, SectionHeader } from "@/components/ui/Section";
import { NewsletterCapture } from "@/components/newsletter/NewsletterCapture";

export function NewsletterClient() {
  const { locale, t } = useLocale();
  const { sponsors } = usePlatformData();
  const [state, setState] = useState<{
    loading: boolean;
    mode: "live" | "preview" | "unavailable";
    campaigns: MailerLiteCampaignItem[];
  }>({ loading: true, mode: "preview", campaigns: [] });

  useEffect(() => {
    const controller = new AbortController();
    fetchMailerLiteCampaigns(controller.signal)
      .then((res) =>
        setState({ loading: false, mode: res.mode, campaigns: res.campaigns }),
      )
      .catch((err) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setState({ loading: false, mode: "preview", campaigns: [] });
      });
    return () => controller.abort();
  }, []);

  const goldSponsor = sponsors.find(
    (s) => s.status === "published" && s.tier === "gold",
  );
  const [latest, ...past] = state.campaigns;

  return (
    <>
      <PageHero
        eyebrow={{ en: "Monthly School Newsletter", ar: "النشرة المدرسية الشهرية" }}
        title={{ en: "School Newsletter & Archive", ar: "النشرة المدرسية والأرشيف" }}
        lead={{
          en: "Receive monthly updates on term dates, campus events, Grade 11 BC Arabic Credit milestones, and trivia inside each newsletter edition.",
          ar: "استقبل تحديثات شهرية حول مواعيد الفصول وفعاليات الأكاديمية ومسار معادلة العربية للصف الحادي عشر وفقرات المسابقات داخل النشرة.",
        }}
        crumbs={[
          { href: "/news", label: { en: "News & Newsletter", ar: "الأخبار والنشرة" } },
          { label: { en: "School Newsletter", ar: "النشرة المدرسية" } },
        ]}
      />

      <Section tone="surface">
        <div className="mx-auto max-w-3xl space-y-6">
          {goldSponsor && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gold/40 bg-gold-100/50 px-5 py-3 text-sm">
              <div className="flex flex-wrap items-center gap-2">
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
                className="font-semibold text-nile hover:text-gold-600"
              >
                {t(goldSponsor.cta_label)}
              </a>
            </div>
          )}

          <div className="card border-gold/40 p-6 md:p-10">
            <div className="mb-6 flex items-center gap-3">
              <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-nile text-gold">
                <Mail aria-hidden className="size-6" />
              </span>
              <div className="min-w-0">
                <h2 className="font-display text-2xl font-bold text-nile">
                  {t("Subscribe to the School Newsletter", "اشترك في النشرة المدرسية")}
                </h2>
                <p className="text-sm text-ink-2">
                  {t(
                    "Sent monthly via MailerLite to Surrey parents, students, and community supporters.",
                    "تُرسل شهرياً عبر MailerLite إلى أولياء الأمور والطلاب وداعمي المجتمع في سري.",
                  )}
                </p>
              </div>
            </div>
            <NewsletterCapture source="newsletter_hub" variant="card" />
          </div>
        </div>
      </Section>

      <Section tone="canvas" texture>
        <SectionHeader
          eyebrow={{ en: "MailerLite Archive", ar: "الأرشيف البريدي" }}
          title={{ en: "Past Newsletter Issues", ar: "الأعداد السابقة من النشرة" }}
          lead={{
            en: "Browse the latest edition at the top followed by past School Newsletter issues newest-first.",
            ar: "تصفّح أحدث عدد في الأعلى تليه الأعداد السابقة من النشرة المدرسية من الأحدث إلى الأقدم.",
          }}
          action={
            <Link
              href="/news"
              className="inline-flex h-10 items-center gap-2 rounded-full border border-nile/20 bg-surface px-5 text-sm font-semibold text-nile transition hover:border-gold"
            >
              {t("Back to News & Newsletter", "العودة إلى الأخبار والنشرة")}
              <ArrowRight aria-hidden className="rtl-flip size-4" />
            </Link>
          }
        />

        {state.loading ? (
          <div className="card p-6 md:p-8">
            <div className="h-4 w-36 animate-pulse rounded bg-sand" />
            <div className="mt-3 h-7 w-2/3 animate-pulse rounded bg-sand" />
          </div>
        ) : latest ? (
          <div className="space-y-6">
            <article className="card border-gold/40 bg-surface p-6 md:p-8">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-nile px-3 py-1 text-xs font-bold text-gold">
                  <Sparkles aria-hidden className="size-3.5" />
                  {t("Latest Issue", "أحدث عدد")}
                </span>
                {latest.sent_at && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-2">
                    <CalendarDays aria-hidden className="size-3.5 text-gold-600" />
                    {formatDate(latest.sent_at, locale)}
                  </span>
                )}
                {latest.is_sponsored && (
                  <span className="rounded-full bg-gold px-2.5 py-0.5 text-[0.68rem] font-bold uppercase tracking-wider text-nile">
                    {t("Sponsored", "برعاية")}
                  </span>
                )}
              </div>
              <h3 className="mt-4 break-words font-display text-2xl font-extrabold text-nile">
                {latest.subject}
              </h3>
              {(latest.web_url || latest.preview_url) && (
                <a
                  href={latest.web_url ?? latest.preview_url ?? "#"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 inline-flex h-11 items-center gap-2 rounded-full bg-nile px-6 text-sm font-semibold text-white transition hover:bg-gold hover:text-nile"
                >
                  {t("Read full newsletter", "اقرأ النشرة كاملة")}
                  <ExternalLink aria-hidden className="size-4" />
                </a>
              )}
            </article>

            {past.length > 0 && (
              <div className="grid gap-5 md:grid-cols-2">
                {past.map((issue) => {
                  const url = issue.web_url ?? issue.preview_url;
                  return (
                    <article key={issue.id} className="card flex min-w-0 flex-col justify-between p-6">
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-2">
                          <span className="font-bold text-gold-600">
                            {issue.sent_at
                              ? formatDate(issue.sent_at, locale)
                              : t("Sent edition", "عدد مرسل")}
                          </span>
                          {issue.is_sponsored && (
                            <span className="rounded-full bg-gold-100 px-3 py-0.5 text-[0.7rem] font-bold uppercase tracking-wider text-nile">
                              {t("Sponsored", "برعاية")}
                            </span>
                          )}
                        </div>
                        <h3 className="mt-3 break-words font-display text-xl font-bold text-nile">
                          {issue.subject}
                        </h3>
                      </div>
                      {url && (
                        <a
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-4 inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-emerald hover:text-nile"
                        >
                          {t("Open issue", "فتح العدد")}
                          <ExternalLink aria-hidden className="size-4" />
                        </a>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          <div className="card p-6 md:p-8">
            <p className="font-display text-lg font-bold text-nile">
              {state.mode === "live"
                ? t("No sent issues in the archive yet", "لا توجد أعداد مرسلة في الأرشيف بعد")
                : t("MailerLite Archive Ready", "أرشيف MailerLite جاهز للتشغيل")}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-ink-2">
              {state.mode === "live"
                ? t(
                    "Sent monthly School Newsletter editions will appear here automatically.",
                    "ستظهر أعداد النشرة المدرسية الشهرية المرسلة هنا تلقائياً.",
                  )
                : t(
                    "School Newsletter archive connects automatically to MailerLite once MAILERLITE_API_KEY is configured in Netlify.",
                    "يرتبط أرشيف النشرة المدرسية تلقائياً بخدمة MailerLite فور إعداد MAILERLITE_API_KEY في Netlify.",
                  )}
            </p>
          </div>
        )}
      </Section>
    </>
  );
}
