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
          {t("BCEA Ethical Partner Charter", "ميثاق الشراكة الأخلاقية للأكاديمية المصرية")}
        </p>
        <p className="mt-1 text-sm leading-relaxed text-nile">
          {t(
            "Every sponsor, community listing, and bazaar vendor is vetted by BCEA administration to uphold Islamic values of modesty, family dignity, and community tolerance, with strictly zero interest/riba lending, alcohol, gambling, immodest media, or behavioral tracking cookies.",
            "يخضع كل راعٍ وإعلان مجتمعي وطاولة بازار لمراجعة إدارة الأكاديمية حفاظاً على القيم الإسلامية والاحتشام وكرامة الأسرة والتسامح، مع منع كامل للربا والكحول والمقامرة وأي أدوات تتبع سلوكية.",
          )}
        </p>
      </div>
    </div>
  );
}
