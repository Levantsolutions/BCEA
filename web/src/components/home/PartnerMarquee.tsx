"use client";

import Link from "next/link";
import type { CSSProperties } from "react";
import { ArrowUpRight, Award, Handshake, ShieldCheck } from "lucide-react";
import type { MarqueeDisplayConfig } from "@/types/bcea";
import { useBrandLibrary } from "@/context/BrandLibraryContext";
import { usePlatformData } from "@/context/PlatformDataContext";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { trackClick } from "@/lib/analytics";

const PRESET_HEIGHT_CLASS: Record<MarqueeDisplayConfig["heightPreset"], string> = {
  compact: "min-h-[56px] py-3",
  standard: "min-h-[80px] py-5",
  showcase: "min-h-[112px] py-7",
  large: "min-h-[140px] py-9",
};

export function PartnerMarquee({
  overrideConfig,
  previewMode = false,
}: {
  overrideConfig?: MarqueeDisplayConfig;
  previewMode?: boolean;
}) {
  const { t } = useLocale();
  const { brand } = useBrandLibrary();
  const { sponsors, recordTelemetry } = usePlatformData();

  const cfg = overrideConfig ?? brand.marquee;
  if (!cfg.enabled && !previewMode) return null;

  const ribbonSponsors = sponsors.filter(
    (s) => s.status === "published" && (s.tier === "gold" || s.tier === "silver"),
  );

  const items = [
    ...ribbonSponsors.map((s) => ({
      id: s.id,
      title: s.business_name,
      sub: `${s.tier.toUpperCase()} · ${s.category}`,
      href: s.destination_url,
      logo: s.logo_url,
      isSponsor: true,
    })),
    {
      id: "acc-1",
      title: t("BC Ministry Accredited Arabic Credit", "معتمد من وزارة التعليم في BC"),
      sub: t("Grade 11 Second-Language Equivalency", "معادلة الصف الحادي عشر"),
      href: "/programs#bc_high_school_credit",
      logo: null,
      isSponsor: false,
    },
    {
      id: "acc-2",
      title: t("Surrey Community Hub Since 1976", "مركز مجتمع سري منذ ١٩٧٦"),
      sub: t("Invergarry Adult Education Centre", "مركز إنفرغاري للتعليم"),
      href: "/about",
      logo: null,
      isSponsor: false,
    },
    {
      id: "acc-3",
      title: t("BC PIPA Privacy-First Academy", "أكاديمية تحترم الخصوصية"),
      sub: t("Zero Behavioral Tracking", "بلا تتبع سلوكي"),
      href: "/about/confidentiality",
      logo: null,
      isSponsor: false,
    },
  ];

  const doubled = [...items, ...items];
  const logoPx = Math.max(24, Math.min(84, cfg.logoHeightPx));
  const scale = Math.max(0.75, Math.min(1.5, cfg.cardScale));
  const padX = Math.round(18 * scale);
  const padY = Math.round(10 * scale);
  const gapPx = Math.round(16 * scale);

  const trackStyle = {
    "--marquee-duration": `${Math.max(12, Math.min(80, cfg.speedSeconds))}s`,
    gap: `${gapPx}px`,
  } as CSSProperties;

  return (
    <section
      aria-label={t("Community Partners & Accreditation", "شركاؤنا المجتمعيون والاعتماد")}
      className={`w-full max-w-full overflow-hidden border-y border-sand bg-surface ${PRESET_HEIGHT_CLASS[cfg.heightPreset]} ${
        !cfg.enabled && previewMode ? "opacity-50" : ""
      }`}
    >
      <div className={previewMode ? "mb-3 flex flex-wrap items-center justify-between gap-2 px-4" : "container-x mb-3.5 flex flex-wrap items-center justify-between gap-2"}>
        <p className="eyebrow">
          <Handshake aria-hidden className="size-4" />
          {t("Proud Community Partners & Accreditations", "شركاؤنا المجتمعيون والاعتماد الأكاديمي")}
        </p>
        {!previewMode && (
          <Link
            href="/sponsors"
            className="inline-flex items-center gap-1 text-xs font-bold text-teal transition hover:text-gold-600 sm:text-sm"
          >
            {t("Partner With BCEA", "كن شريكاً للأكاديمية")}
            <ArrowUpRight aria-hidden className="rtl-flip size-4" />
          </Link>
        )}
      </div>

      <div className="marquee-edge-mask relative overflow-hidden">
        <div
          className="marquee-track flex items-center px-2"
          data-pause-hover={String(cfg.pauseOnHover)}
          style={trackStyle}
        >
          {doubled.map((item, i) => (
            <Link
              key={`${item.id}-${i}`}
              href={previewMode ? "#" : item.href}
              onClick={(e) => {
                if (previewMode) {
                  e.preventDefault();
                  return;
                }
                if (item.isSponsor) {
                  trackClick("homepage_partner_ribbon", item.id);
                  recordTelemetry("ad_click", { zone: "homepage_partner_ribbon", sponsor_id: item.id });
                }
              }}
              style={{ paddingLeft: `${padX}px`, paddingRight: `${padX}px`, paddingTop: `${padY}px`, paddingBottom: `${padY}px` }}
              className="group flex shrink-0 items-center gap-3.5 rounded-[18px] border border-sand bg-canvas/85 transition hover:border-gold hover:bg-surface hover:shadow-[var(--shadow-card)]"
            >
              {item.logo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={item.logo}
                  alt={item.title}
                  style={{ height: `${logoPx}px`, width: `${logoPx}px` }}
                  className="shrink-0 rounded-xl bg-white object-contain p-1 ring-1 ring-sand/70"
                />
              ) : (
                <span
                  style={{ height: `${logoPx}px`, width: `${logoPx}px` }}
                  className="grid shrink-0 place-items-center rounded-xl bg-nile text-gold"
                >
                  {item.id === "acc-3" ? (
                    <ShieldCheck style={{ width: `${Math.round(logoPx * 0.45)}px`, height: `${Math.round(logoPx * 0.45)}px` }} />
                  ) : (
                    <Award style={{ width: `${Math.round(logoPx * 0.45)}px`, height: `${Math.round(logoPx * 0.45)}px` }} />
                  )}
                </span>
              )}
              <div>
                <p
                  style={{ fontSize: `${Math.round(13.5 * Math.min(1.2, Math.max(0.9, scale)))}px` }}
                  className="font-display font-bold leading-snug text-nile group-hover:text-teal"
                >
                  {item.title}
                </p>
                <p className="text-[0.7rem] text-ink-2">{item.sub}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
