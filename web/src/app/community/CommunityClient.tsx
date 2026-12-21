"use client";

import Link from "next/link";
import { ArrowRight, Calendar, Handshake } from "lucide-react";
import { useLocale } from "@/lib/i18n/LocaleProvider";

export function CommunityClient() {
  const { t } = useLocale();

  return (
    <div className="card mx-auto max-w-2xl p-8 text-center md:p-10">
      <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-gold-100 text-nile">
        <Handshake aria-hidden className="size-7 text-gold-600" />
      </span>
      <h2 className="mt-5 font-display text-2xl font-bold text-nile">
        {t("Looking for BCEA Sponsors or School Events?", "هل تبحث عن الرعاية المجتمعية أو فعاليات المدرسة؟")}
      </h2>
      <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-ink-2">
        {t(
          "BCEA has consolidated local partnerships onto our Community Sponsors & School Support page and moved all school gatherings into the Academic Calendar.",
          "جمعت الأكاديمية برامج الرعاية المجتمعية في صفحة رعاة المجتمع ودعم الأكاديمية، كما تتوفر جميع الفعاليات في صفحة التقويم الدراسي.",
        )}
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/sponsors"
          className="inline-flex h-11 items-center gap-2 rounded-full bg-gold px-6 text-sm font-bold text-nile shadow-[var(--shadow-gold)] transition hover:bg-nile hover:text-white"
        >
          <Handshake aria-hidden className="size-4" />
          {t("Visit Community Sponsors", "صفحة رعاة المجتمع")}
          <ArrowRight aria-hidden className="rtl-flip size-4" />
        </Link>
        <Link
          href="/about/calendar"
          className="inline-flex h-11 items-center gap-2 rounded-full border border-sand bg-canvas px-5 text-sm font-semibold text-nile transition hover:border-gold"
        >
          <Calendar aria-hidden className="size-4 text-teal" />
          {t("View School Calendar", "التقويم الدراسي")}
        </Link>
      </div>
    </div>
  );
}
