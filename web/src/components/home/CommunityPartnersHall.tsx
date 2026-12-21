"use client";

import Link from "next/link";
import { ArrowRight, CheckCircle2, HandHeart, Handshake, ReceiptText, ShieldCheck } from "lucide-react";
import { usePlatformData } from "@/context/PlatformDataContext";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { Section } from "@/components/ui/Section";
import { QuranAyahPlaque } from "@/components/sponsors/QuranAyahPlaque";

/**
 * 04 · COMMUNITY SPONSORS & SCHOOL SUPPORT
 * Aligned with the 8-part Sponsors & Support redesign:
 *  - Clean title ("Community Sponsors & School Support") + Placeholder Hadith plaque
 *  - Softer Sponsor Guidelines strip (uses "reviews" wording)
 *  - Equal-height Bronze / Silver / Gold sponsorship packages
 *  - Support Our School cards (General Giving & Tuition Fund Program, payment receipts only)
 */
export function CommunityPartnersHall() {
  const { t, locale } = useLocale();
  const { sponsorPlans, sadaqahTiers } = usePlatformData();

  const activePlans = sponsorPlans.filter((p) => p.active);
  const activeSupport = sadaqahTiers.filter((s) => s.active).slice(0, 2);

  return (
    <Section id="community-support" tone="canvas" texture labelledBy="community-support-heading">
      {/* Header Row: Section Title + Placeholder Hadith Plaque */}
      <div className="mb-7 flex flex-col gap-5 md:mb-9 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-2xl">
          <p className="eyebrow">
            <span aria-hidden className="h-px w-6 bg-current" />
            {t("04 · Community Sponsors & School Support", "٠٤ · رعاية المجتمع ودعم الأكاديمية")}
          </p>
          <h2
            id="community-support-heading"
            className="mt-3 text-3xl font-bold text-nile md:text-[2.45rem] md:leading-[1.12]"
          >
            {t("Community Sponsors & School Support", "رعاية المجتمع ودعم الأكاديمية")}
          </h2>
          <p className="mt-3.5 text-base leading-relaxed text-ink-2 md:text-lg">
            {t(
              "Local business sponsorships and community contributions directly sustain Arabic classrooms, Quran competition awards, and our Tuition Fund Program.",
              "تساهم رعايات الأعمال المحلية ومساهمات المجتمع مباشرة في دعم الفصول العربية وجوائز مسابقة القرآن وبرنامج دعم الرسوم الطلابية.",
            )}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Link
              href="/sponsors"
              className="inline-flex h-10 items-center gap-1.5 rounded-full bg-nile px-5 text-sm font-semibold text-white transition hover:bg-gold hover:text-nile"
            >
              <Handshake aria-hidden className="size-4 text-gold" />
              {t("View Sponsors & Packages", "استعرض باقات الرعاية")}
            </Link>
            <Link
              href="/support"
              className="inline-flex h-10 items-center gap-1.5 rounded-full border border-sand bg-surface px-4 text-sm font-semibold text-nile transition hover:border-gold"
            >
              <HandHeart aria-hidden className="size-4 text-emerald" />
              {t("Support Our School", "دعم الأكاديمية")}
            </Link>
          </div>
        </div>

        <QuranAyahPlaque className="w-full lg:w-auto lg:max-w-[460px] lg:shrink-0" />
      </div>

      {/* Our Sponsor Guidelines Strip */}
      <div className="geo-pattern-dark mb-6 flex flex-wrap items-center justify-between gap-4 rounded-[18px] border border-gold/30 px-6 py-4 text-white">
        <div className="flex items-center gap-3.5">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-gold/20 text-gold">
            <ShieldCheck aria-hidden className="size-5" />
          </span>
          <div>
            <p className="text-[0.68rem] font-bold uppercase tracking-[0.15em] text-gold">
              {t("Our Sponsor Guidelines", "إرشادات الرعاية المجتمعية")}
            </p>
            <p className="text-xs text-white/85 sm:text-sm">
              {t(
                "BCEA reviews all partner submissions for alignment with our family-friendly community guidelines and avoids interest-based lending, alcohol, gambling, and behavioral ad tracking.",
                "تراجع الأكاديمية جميع طلبات الشراكة لضمان توافقها مع إرشاداتنا الأسرية والمجتمعية وتجنّب الفوائد الربوية والكحول والمقامرة والتتبع السلوكي.",
              )}
            </p>
          </div>
        </div>
        <Link
          href="/sponsors#reserve-slot"
          className="inline-flex h-9 items-center gap-1.5 rounded-full border border-gold/50 bg-gold/15 px-4 text-xs font-bold text-gold transition hover:bg-gold hover:text-nile"
        >
          <Handshake aria-hidden className="size-3.5" />
          {t("Become a Sponsor", "كن راعياً")}
        </Link>
      </div>

      {/* Equal-Height Sponsorship Tier Cards (Synced Live to CMS Sponsor Plans) */}
      <div className="grid grid-cols-1 items-stretch gap-5 md:grid-cols-3">
        {activePlans.map((plan) => (
          <article
            key={plan.id}
            className="card flex h-full flex-col border-sand bg-surface p-6 transition"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-full bg-canvas px-3 py-0.5 text-[0.68rem] font-bold uppercase tracking-wider text-teal ring-1 ring-sand">
                {plan.tier_key}
              </span>
              <span className="text-[0.7rem] font-semibold text-ink-2">
                {t(`Up to ${plan.max_slots} slots`, `حتى ${plan.max_slots} مقاعد`)}
              </span>
            </div>

            <h3 className="mt-3 font-display text-xl font-extrabold text-nile">
              {locale === "ar" ? plan.name_ar : plan.name_en}
            </h3>

            <p className="tabular mt-2 flex items-baseline gap-1">
              <span className="font-display text-3xl font-extrabold text-nile">
                ${plan.price_cad}
              </span>
              <span className="text-xs font-semibold text-ink-2">
                CAD / {plan.interval === "annual" ? t("year", "سنة") : t("month", "شهر")}
              </span>
            </p>

            <ul className="mt-4 space-y-2 border-t border-sand pt-4 text-xs text-ink">
              {plan.features.slice(0, 3).map((feat, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <CheckCircle2 aria-hidden className="mt-0.5 size-3.5 shrink-0 text-emerald" />
                  <span>{t(feat)}</span>
                </li>
              ))}
            </ul>

            <div className="mt-auto pt-5">
              <Link
                href="/sponsors#reserve-slot"
                className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-full border border-sand bg-canvas text-xs font-bold text-nile transition hover:border-gold hover:bg-nile hover:text-white"
              >
                {locale === "ar" ? plan.cta_label_ar : plan.cta_label_en}
                <ArrowRight aria-hidden className="rtl-flip size-3.5" />
              </Link>
            </div>
          </article>
        ))}
      </div>

      {/* Support Our School Equal-Height Strip (General Giving & Tuition Fund Program) */}
      <div className="mt-6 grid grid-cols-1 items-stretch gap-4 lg:grid-cols-3">
        {activeSupport.map((tier) => (
          <Link
            key={tier.id}
            href="/support"
            className="card card-lift group flex h-full flex-col p-5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 text-[0.68rem] font-bold uppercase tracking-wider text-emerald">
                <HandHeart aria-hidden className="size-3.5" />
                {t("Support Our School", "دعم الأكاديمية")}
              </span>
              <span className="tabular rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-extrabold text-emerald">
                ${tier.suggested_cad} CAD
              </span>
            </div>
            <h4 className="mt-2.5 font-display text-base font-bold text-nile group-hover:text-teal">
              {locale === "ar" ? tier.title_ar : tier.title_en}
            </h4>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-2">
              {locale === "ar" ? tier.description_ar : tier.description_en}
            </p>
            <span className="mt-auto inline-flex items-center gap-1 pt-4 text-xs font-bold text-emerald">
              {t("Support Our School", "ساهم معنا")}
              <ArrowRight aria-hidden className="rtl-flip size-3.5" />
            </span>
          </Link>
        ))}

        {/* Official Receipt Policy Summary Card */}
        <div className="card flex h-full flex-col justify-between border-gold/35 bg-gold-100/40 p-5">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[0.68rem] font-bold uppercase tracking-wider text-gold-600">
              <ReceiptText aria-hidden className="size-3.5" />
              {t("Receipt Information", "معلومات الإيصالات")}
            </span>
            <h4 className="mt-2.5 font-display text-base font-bold text-nile">
              {t("Payment Receipts Only", "إيصالات دفع رسمية فقط")}
            </h4>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-2">
              {t(
                "Official payment receipts are issued for all contributions; BCEA does not issue charitable tax receipts. Suggested sponsorship tiers are pending Board approval.",
                "يُصدر إيصال دفع رسمي فقط لجميع المساهمات، ولا تصدر الأكاديمية إيصالات ضريبية. باقات الرعاية المقترحة بانتظار اعتماد مجلس الإدارة.",
              )}
            </p>
          </div>
          <Link
            href="/sponsors#reserve-slot"
            className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-nile hover:text-teal"
          >
            {t("Contact Administration", "تواصل مع الإدارة")}
            <ArrowRight aria-hidden className="rtl-flip size-3.5" />
          </Link>
        </div>
      </div>
    </Section>
  );
}
