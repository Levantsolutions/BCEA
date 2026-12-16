"use client";

import Link from "next/link";
import { ArrowRight, HeartHandshake } from "lucide-react";
import { usePlatformData } from "@/context/PlatformDataContext";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { QuranAyahPlaque } from "@/components/sponsors/QuranAyahPlaque";

export function SadaqahSection({ showAyah = true }: { showAyah?: boolean }) {
  const { locale, t } = useLocale();
  const { sadaqahTiers } = usePlatformData();
  const active = sadaqahTiers.filter((s) => s.active);

  if (active.length === 0) return null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-2xl">
          <p className="eyebrow">
            <HeartHandshake aria-hidden className="size-4 text-emerald" />
            {t("Sadaqah Jariyah · Takaful & Ilm", "الصدقة الجارية · التكافل والعلم")}
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold text-nile">
            {t("Sponsor a Student & Classroom Library", "اكفل طالباً أو مكتبة صفية")}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-2">
            {t(
              "Dignified, confidential giving supporting tuition bursaries for Surrey families in need, Annual Quran Competition prizes, and classroom Arabic libraries.",
              "عطاء كريم وسري لدعم المنح الدراسية للأسر المحتاجة وجوائز مسابقة القرآن السنوية ومكتبات الفصول العربية.",
            )}
          </p>
        </div>
        {showAyah && <QuranAyahPlaque className="w-full lg:w-auto lg:max-w-[460px] lg:shrink-0" />}
      </div>

      <div className="grid gap-5 md:grid-cols-3 items-stretch">
        {active.map((tier) => {
          const external = /^https?:/.test(tier.payment_url);
          return (
            <article key={tier.id} className="card card-lift flex h-full flex-col justify-between p-6">
              <div>
                <span className="inline-flex rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald">
                  ${tier.suggested_cad} CAD ·{" "}
                  {tier.frequency === "monthly" ? t("Monthly", "شهرياً") : t("One-Time", "مرة واحدة")}
                </span>
                <h3 className="mt-3 font-display text-xl font-bold text-nile">
                  {locale === "ar" ? tier.title_ar : tier.title_en}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-2">
                  {locale === "ar" ? tier.description_ar : tier.description_en}
                </p>
              </div>
              <div className="mt-6">
                {external ? (
                  <a
                    href={tier.payment_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-emerald px-5 text-sm font-bold text-white transition hover:bg-nile"
                  >
                    {t("Contribute Now", "ساهم الآن")}
                    <ArrowRight aria-hidden className="rtl-flip size-4" />
                  </a>
                ) : (
                  <Link
                    href={tier.payment_url}
                    className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-emerald px-5 text-sm font-bold text-white transition hover:bg-nile"
                  >
                    {t("Contribute Now", "ساهم الآن")}
                    <ArrowRight aria-hidden className="rtl-flip size-4" />
                  </Link>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
