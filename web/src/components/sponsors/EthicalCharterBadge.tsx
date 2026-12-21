"use client";

import { ShieldCheck } from "lucide-react";
import { useLocale } from "@/lib/i18n/LocaleProvider";

export function EthicalCharterBadge({ className = "" }: { className?: string }) {
  const { t } = useLocale();
  return (
    <div
      className={`flex flex-wrap items-start gap-4 rounded-2xl border border-emerald/30 bg-emerald-50/75 p-5 ${className}`}
    >
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-emerald text-white">
        <ShieldCheck aria-hidden className="size-5" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-emerald">
          {t("Our Sponsor Guidelines", "إرشادات الرعاية المجتمعية")}
        </p>
        <p className="mt-1 text-sm leading-relaxed text-nile">
          {t(
            "BCEA reviews all partner submissions for alignment with our family-friendly community guidelines and avoids interest-based lending, alcohol, gambling, immodest media, and behavioral ad tracking.",
            "تراجع إدارة الأكاديمية جميع طلبات الشراكة لضمان توافقها مع إرشاداتنا الأسرية والمجتمعية، مع تجنّب الإعلانات المرتبطة بالفوائد الربوية أو الكحول أو المقامرة أو المحتوى غير اللائق أو التتبع السلوكي.",
          )}
        </p>
      </div>
    </div>
  );
}
