"use client";

import Link from "next/link";
import { ArrowRight, BookMarked, CheckCircle2, HandHeart, Handshake, ShieldCheck } from "lucide-react";
import { usePlatformData } from "@/context/PlatformDataContext";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { Section } from "@/components/ui/Section";
import { QuranAyahPlaque } from "@/components/sponsors/QuranAyahPlaque";

/**
 * 05 · COMMUNITY PARTNERS & ETHICAL SUPPORT
 * Styled as an Academic Endowment & Patronage Hall:
 *  - BCEA Ethical Partner Charter crest
 *  - Equal-height Bronze / Silver / Gold Patronage Tiers (100% CMS-editable)
 *  - Dignified Sadaqah Jariyah student bursaries & Study Packs band
 */
export function CommunityPartnersHall() {
  const { t, locale } = useLocale();
  const { sponsorPlans, sadaqahTiers } = usePlatformData();

  const activePlans = sponsorPlans.filter((p) => p.active);
  const activeSadaqah = sadaqahTiers.filter((s) => s.active).slice(0, 3);

  return (
    <Section id="community-support" tone="canvas" texture labelledBy="community-support-heading">
      {/* Balanced 2-Column Header Row: Section Title + Uthmani Quranic Ayah Plaque */}
      <div className="mb-7 flex flex-col gap-5 md:mb-9 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-2xl">
          <p className="eyebrow">
            <span aria-hidden className="h-px w-6 bg-current" />
            {t("05 · Community Partners & Ethical Support", "٠٥ · الشركاء المجتمعيون والدعم الخيري")}
          </p>
          <h2
            id="community-support-heading"
            className="mt-3 text-3xl font-bold text-nile md:text-[2.45rem] md:leading-[1.12]"
          >
            {t(
              "Ethical Surrey Patronage & Sadaqah Jariyah Endowment",
              "الرعاية المجتمعية الأخلاقية وصندوق الصدقة الجارية",
            )}
          </h2>
          <p className="mt-3.5 text-base leading-relaxed text-ink-2 md:text-lg">
            {t(
              "Every partnership upholds our public BCEA Ethical Partner Charter — supporting scholarships, Quran competition awards, and classroom libraries with zero invasive tracking.",
              "كل شراكة تلتزم بالميثاق الأخلاقي للأكاديمية لدعم المنح الطلابية وجوائز القرآن والمكتبات الصفية بشفافية تامة.",
            )}
          </p>
          <div className="mt-4">
            <Link
              href="/sponsors"
              className="inline-flex h-10 items-center gap-1.5 rounded-full bg-nile px-5 text-sm font-semibold text-white transition hover:bg-gold hover:text-nile"
            >
              <Handshake aria-hidden className="size-4 text-gold" />
              {t("Open Partner Media Kit", "افتح ملف الرعاة")}
            </Link>
          </div>
        </div>

        <QuranAyahPlaque className="w-full lg:w-auto lg:max-w-[460px] lg:shrink-0" />
      </div>

      {/* BCEA Ethical Partner Charter Crest Strip */}
      <div className="geo-pattern-dark mb-6 flex flex-wrap items-center justify-between gap-4 rounded-[18px] border border-gold/30 px-6 py-4 text-white">
        <div className="flex items-center gap-3.5">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-gold/20 text-gold">
            <ShieldCheck aria-hidden className="size-5" />
          </span>
          <div>
            <p className="text-[0.68rem] font-bold uppercase tracking-[0.15em] text-gold">
              {t("BCEA Ethical Partner Charter", "الميثاق الأخلاقي لشركاء الأكاديمية")}
            </p>
            <p className="text-xs text-white/85 sm:text-sm">
              {t(
                "100% vetted Halal & family-aligned Surrey businesses · Zero interest/riba, zero third-party ad cookies.",
                "شركات محلية معتمدة متوافقة مع القيم الإسلامية والأسرية · بلا تتبع إعلاني أو ملفات تعريف ضارة.",
              )}
            </p>
          </div>
        </div>
        <Link
          href="/support"
          className="inline-flex h-9 items-center gap-1.5 rounded-full border border-gold/50 bg-gold/15 px-4 text-xs font-bold text-gold transition hover:bg-gold hover:text-nile"
        >
          <HandHeart aria-hidden className="size-3.5" />
          {t("Sponsor a Student", "اكفل طالباً")}
        </Link>
      </div>

      {/* Equal-Height Patronage Tier Cards (Synced Live to CMS Sponsor Plans) */}
      <div className="grid grid-cols-1 items-stretch gap-5 md:grid-cols-3">
        {activePlans.map((plan) => (
          <article
            key={plan.id}
            className={`card flex h-full flex-col p-6 transition ${
              plan.highlighted
                ? "border-gold bg-surface ring-1 ring-gold/40 shadow-[var(--shadow-lift)]"
                : "border-sand bg-surface"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span
                className={`rounded-full px-3 py-0.5 text-[0.68rem] font-bold uppercase tracking-wider ${
                  plan.highlighted ? "bg-gold text-nile" : "bg-canvas text-teal ring-1 ring-sand"
                }`}
              >
                {plan.tier_key}
              </span>
              <span className="text-[0.7rem] font-semibold text-ink-2">
                {plan.max_slots} {t("slots", "مقاعد")}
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
                className={`inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-full text-xs font-bold transition ${
                  plan.highlighted
                    ? "bg-gold text-nile hover:bg-nile hover:text-white"
                    : "border border-sand bg-canvas text-nile hover:border-gold hover:bg-nile hover:text-white"
                }`}
              >
                {locale === "ar" ? plan.cta_label_ar : plan.cta_label_en}
                <ArrowRight aria-hidden className="rtl-flip size-3.5" />
              </Link>
            </div>
          </article>
        ))}
      </div>

      {/* Sadaqah Jariyah Endowment & Study Packs Equal-Height Strip */}
      <div className="mt-6 grid grid-cols-1 items-stretch gap-4 lg:grid-cols-4">
        {activeSadaqah.map((tier) => (
          <Link
            key={tier.id}
            href="/support"
            className="card card-lift group flex h-full flex-col p-5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 text-[0.68rem] font-bold uppercase tracking-wider text-emerald">
                <HandHeart aria-hidden className="size-3.5" />
                {t("Sadaqah Jariyah", "صدقة جارية")}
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
              {t("Contribute with dignity", "ساهم معنا")}
              <ArrowRight aria-hidden className="rtl-flip size-3.5" />
            </span>
          </Link>
        ))}

        {/* Digital Study Packs Card */}
        <Link
          href="/resources"
          className="card card-lift group flex h-full flex-col border-teal/25 bg-gradient-to-br from-surface to-teal-50/40 p-5"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1 text-[0.68rem] font-bold uppercase tracking-wider text-teal">
              <BookMarked aria-hidden className="size-3.5" />
              {t("Study Storefront", "المتجر التعليمي")}
            </span>
            <span className="tabular rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-extrabold text-teal">
              $9–$25 CAD
            </span>
          </div>
          <h4 className="mt-2.5 font-display text-base font-bold text-nile group-hover:text-teal">
            {t("Arabic, Tajweed & BC Credit Study Packs", "حزم العربية والتجويد والساعات المعتمدة")}
          </h4>
          <p className="mt-1.5 text-xs leading-relaxed text-ink-2">
            {t(
              "Teacher-authored exam prep guides, illustrated Tajweed charts, and Ramadan family journals.",
              "أدلة امتحانات معتمدة وخرائط تجويد مصوّرة ودفاتر أنشطة أسرية من إعداد معلمينا.",
            )}
          </p>
          <span className="mt-auto inline-flex items-center gap-1 pt-4 text-xs font-bold text-teal">
            {t("Browse Study Packs", "تصفّح الحزم")}
            <ArrowRight aria-hidden className="rtl-flip size-3.5" />
          </span>
        </Link>
      </div>
    </Section>
  );
}
