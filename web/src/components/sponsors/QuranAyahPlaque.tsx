"use client";

import { useLocale } from "@/lib/i18n/LocaleProvider";

/**
 * Dignified Uthmani Quranic Ayah plaque for Patronage & Sadaqah Jariyah sections.
 * CRITICAL RULE: Always displays the Arabic Ayah in Amiri Quran (Uthmani script)
 * across BOTH English (LTR) and Arabic (RTL) website modes with explicit lang="ar" dir="rtl".
 */
export function QuranAyahPlaque({ className = "" }: { className?: string }) {
  const { locale } = useLocale();

  return (
    <aside
      aria-label="Quranic verse from Surah Al-Ma'idah 5:32"
      className={`rounded-[16px] border border-sand border-r-[3px] border-r-gold bg-surface px-5 py-3.5 shadow-[var(--shadow-card)] ${className}`}
    >
      <div lang="ar" dir="rtl" className="text-right">
        <p className="font-quran py-1 text-xl leading-[2.15] text-nile md:text-2xl">
          ﴿وَمَنْ أَحْيَاهَا فَكَأَنَّمَا أَحْيَا النَّاسَ جَمِيعًا﴾
        </p>
        <div className="mt-1 flex flex-wrap items-center justify-between gap-2 border-t border-sand/70 pt-2">
          <span className="inline-flex items-center rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-bold text-teal">
            [المائدة: 32]
          </span>
          {locale === "en" && (
            <span dir="ltr" lang="en" className="text-[0.7rem] font-medium text-ink-2">
              Al-Ma&rsquo;idah 5:32
            </span>
          )}
        </div>
      </div>
    </aside>
  );
}
