"use client";

import { Printer } from "lucide-react";
import { useLocale } from "@/lib/i18n/LocaleProvider";

export function PrintButton() {
  const { t } = useLocale();
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="no-print inline-flex h-10 items-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 text-sm font-semibold text-white transition hover:bg-gold hover:text-nile"
    >
      <Printer aria-hidden className="size-4" />
      {t("Print / Save PDF", "طباعة / حفظ PDF")}
    </button>
  );
}
