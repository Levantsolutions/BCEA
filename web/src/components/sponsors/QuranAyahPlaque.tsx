"use client";

import { useLocale } from "@/lib/i18n/LocaleProvider";

/**
 * Placeholder Arabic & English Hadith plaque for Support Our School sections.
 * Explicitly marked pending Dina's confirmation.
 */
export function QuranAyahPlaque({ className = "" }: { className?: string }) {
  const { t } = useLocale();

  return (
    <aside
      aria-label={t("Hadith Placeholder (Pending Confirmation)", "موضع الحديث الشريف (بانتظار الاعتماد)")}
      className={`rounded-[16px] border border-sand border-s-[3px] border-s-gold bg-surface px-5 py-4 shadow-[var(--shadow-card)] ${className}`}
    >
      <div className="space-y-2">
        <p className="text-[0.68rem] font-bold uppercase tracking-[0.14em] text-gold-600">
          {t("[Pending Dina's confirmation]", "[بانتظار اعتماد أ. دينا]")}
        </p>
        <p lang="ar" dir="rtl" className="font-ar text-right text-base font-semibold leading-relaxed text-nile">
          حديث نبوي شريف عن فضل تعليم العلم ودعم المدرسة: سيتم إدراج النص العربي المعتمد بعد مراجعة واعتماد أ. دينا.
        </p>
        <p lang="en" dir="ltr" className="text-xs leading-relaxed text-ink-2">
          Prophetic Hadith on beneficial knowledge and supporting student learning: final verified Arabic and English text will be placed here upon Mrs. Dina&rsquo;s confirmation.
        </p>
      </div>
    </aside>
  );
}
