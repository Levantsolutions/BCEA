"use client";

import { Mail, Sparkles } from "lucide-react";
import { NEWSLETTER_ARCHIVE } from "@/data/news";
import { formatDate } from "@/lib/i18n/locale";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { PageHero, Section, SectionHeader } from "@/components/ui/Section";
import { NewsletterCapture } from "@/components/newsletter/NewsletterCapture";

export function NewsletterClient() {
  const { locale, t } = useLocale();
  return (
    <>
      <PageHero
        eyebrow={{ en: "Surrey Family Bulletin", ar: "النشرة الأسبوعية لأسر سري" }}
        title={{ en: "Newsletter Hub & Archive", ar: "مركز النشرة البريدية والأرشيف" }}
        lead={{
          en: "Receive the exact updates relevant to you — term dates, BC Credit exam alerts, daily Arabic words and community workshops.",
          ar: "استقبل التحديثات التي تهمك فقط: مواعيد الفصول وتنبيهات الساعات المعتمدة وكلمة اليوم والورش المجتمعية.",
        }}
        crumbs={[
          { href: "/news", label: { en: "News", ar: "الأخبار" } },
          { label: { en: "Newsletter", ar: "النشرة البريدية" } },
        ]}
      />

      <Section tone="surface">
        <div className="mx-auto max-w-3xl">
          <div className="card border-gold/40 p-7 md:p-10">
            <div className="mb-6 flex items-center gap-3">
              <span className="grid size-12 place-items-center rounded-2xl bg-nile text-gold">
                <Mail aria-hidden className="size-6" />
              </span>
              <div>
                <h2 className="font-display text-2xl font-bold text-nile">
                  {t("Choose Your Segmented Digest", "اختر النشرة المناسبة لاهتمامك")}
                </h2>
                <p className="text-sm text-ink-2">
                  {t("Webhook-ready for Brevo, Mailchimp or Beehiiv.", "جاهزة للربط مع Brevo أو Mailchimp أو Beehiiv.")}
                </p>
              </div>
            </div>
            <NewsletterCapture source="newsletter_hub" variant="card" />
          </div>
        </div>
      </Section>

      <Section tone="canvas" texture>
        <SectionHeader
          eyebrow={{ en: "SEO Archive", ar: "الأرشيف" }}
          title={{ en: "Past Newsletter Issues", ar: "الأعداد السابقة من النشرة" }}
          lead={{
            en: "Browseable web editions preserving community updates and permanent sponsor credits.",
            ar: "نسخ ويب قابلة للتصفح تحفظ مستجدات المجتمع وإشارات الشركاء الدائمة.",
          }}
        />
        <div className="grid gap-5 md:grid-cols-2">
          {NEWSLETTER_ARCHIVE.map((issue) => (
            <article key={issue.issue_number} className="card flex flex-col p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-2">
                <span className="font-bold text-gold-600">{formatDate(issue.date, locale)}</span>
                <span className="inline-flex items-center gap-1 rounded-full bg-sand-50 px-3 py-0.5 text-[0.7rem] font-semibold">
                  <Sparkles aria-hidden className="size-3 text-gold" />
                  {t(issue.sponsor_credit)}
                </span>
              </div>
              <h3 className="mt-3 font-display text-xl font-bold text-nile">{t(issue.subject)}</h3>
              <p className="mt-2 text-sm text-ink-2">{t(issue.summary)}</p>
              <ul className="mt-4 space-y-1.5 border-t border-sand pt-4 text-sm text-ink">
                {issue.highlights.map((h, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-emerald" />
                    {t(h)}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </Section>
    </>
  );
}
