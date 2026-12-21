"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { ArrowUpRight, Handshake, Sparkles } from "lucide-react";
import type { AdZone, SponsorTier } from "@/lib/schemas";
import type { CmsSponsorCampaign } from "@/types/bcea";
import { usePlatformData } from "@/context/PlatformDataContext";
import { trackClick, trackImpression } from "@/lib/analytics";
import { useLocale } from "@/lib/i18n/LocaleProvider";

function useImpression(zone: AdZone, sponsor?: CmsSponsorCampaign) {
  const ref = useRef<HTMLDivElement>(null);
  const { recordTelemetry } = usePlatformData();
  useEffect(() => {
    const el = ref.current;
    if (!el || !sponsor) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          timer = setTimeout(() => {
            trackImpression(zone, sponsor.id);
            recordTelemetry("ad_impression", { zone, sponsor_id: sponsor.id });
          }, 1000);
        } else if (timer) {
          clearTimeout(timer);
        }
      },
      { threshold: 0.5 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      if (timer) clearTimeout(timer);
    };
  }, [zone, sponsor, recordTelemetry]);
  return ref;
}

export function PartnerLabel({ invert = false }: { invert?: boolean }) {
  const { t } = useLocale();
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-[0.7rem] font-semibold uppercase tracking-[0.14em] ${invert ? "text-gold" : "text-ink-2"}`}
    >
      <Handshake aria-hidden className="size-3.5" />
      {t("Community Partner", "شريك مجتمعي")}
    </span>
  );
}

type Variant = "card" | "spotlight" | "micro" | "credit";

/**
 * Native sponsor surface powered dynamically by published CMS sponsors in `PlatformDataContext`.
 */
export function SponsorSlot({
  zone,
  variant = "card",
  sponsorId,
  tier,
  className = "",
}: {
  zone: AdZone;
  variant?: Variant;
  sponsorId?: string | null;
  tier?: SponsorTier;
  className?: string;
}) {
  const { t } = useLocale();
  const { sponsors, recordTelemetry } = usePlatformData();

  const liveSponsors = sponsors.filter(
    (s) => s.status === "published" && s.allowed_zones.includes(zone) && (!tier || s.tier === tier),
  );
  const sponsor =
    (sponsorId ? liveSponsors.find((s) => s.id === sponsorId) : undefined) ?? liveSponsors[0];

  const ref = useImpression(zone, sponsor);
  const onClick = () => {
    if (!sponsor) return;
    trackClick(zone, sponsor.id);
    recordTelemetry("ad_click", { zone, sponsor_id: sponsor.id });
  };

  const dest = sponsor ? sponsor.destination_url : "/sponsors";
  const isExternal = /^https?:/.test(dest);
  const link = (cls: string, children: React.ReactNode) =>
    isExternal ? (
      <a href={dest} target="_blank" rel="sponsored noopener noreferrer" onClick={onClick} className={cls}>
        {children}
      </a>
    ) : (
      <Link href={dest} onClick={onClick} className={cls}>
        {children}
      </Link>
    );

  if (variant === "credit") {
    return (
      <div ref={ref} className={`flex items-center gap-2 text-xs text-ink-2 ${className}`}>
        <PartnerLabel />
        <span aria-hidden>·</span>
        {link(
          "font-semibold text-nile underline-offset-4 hover:text-gold-600 hover:underline",
          <>{sponsor ? sponsor.business_name : t("Sponsor this daily feature", "ارعَ هذه الفقرة اليومية")}</>,
        )}
      </div>
    );
  }

  if (variant === "micro") {
    return (
      <div
        ref={ref}
        className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gold/30 bg-gold-100/50 px-5 py-3 ${className}`}
      >
        <div className="flex items-center gap-3">
          <PartnerLabel />
          <span className="text-sm text-nile">
            {sponsor
              ? `${t("Featured Partner:", "الشريك المميز:")} ${sponsor.business_name}`
              : t("Sponsor our Eid & Graduation showcases", "ارعَ احتفالات العيد والتخرّج")}
          </span>
        </div>
        {link(
          "inline-flex items-center gap-1 text-sm font-semibold text-gold-600 hover:text-nile",
          <>
            {sponsor ? t(sponsor.cta_label) : t("Learn more", "اعرف المزيد")}
            <ArrowUpRight aria-hidden className="rtl-flip size-4" />
          </>,
        )}
      </div>
    );
  }

  if (variant === "spotlight") {
    return (
      <div
        ref={ref}
        className={`relative overflow-hidden rounded-2xl border border-gold/40 bg-gradient-to-br from-nile to-nile-700 p-6 text-white ${className}`}
      >
        <div aria-hidden className="absolute -end-10 -top-10 size-40 rounded-full bg-gold/25 blur-2xl" />
        <PartnerLabel invert />
        <div className="relative mt-3 flex items-center gap-4">
          {sponsor ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={sponsor.logo_url} alt={sponsor.business_name} className="size-14 rounded-xl bg-white object-contain p-2" />
          ) : (
            <span className="grid size-14 place-items-center rounded-xl bg-white/10">
              <Sparkles aria-hidden className="size-6 text-gold" />
            </span>
          )}
          <div className="flex-1">
            <p className="font-display text-lg font-bold">
              {sponsor ? sponsor.business_name : t("Your business could celebrate every milestone", "يمكن لعملك أن يحتفل بكل إنجاز")}
            </p>
            <p className="text-sm text-white/75">
              {sponsor ? t(sponsor.tagline) : t("Reach engaged Surrey families at their proudest moment.", "تواصل مع أسر سري في لحظة فخرهم.")}
            </p>
          </div>
        </div>
        {link(
          "relative mt-5 inline-flex items-center gap-1.5 rounded-full bg-gold px-4 py-2 text-sm font-semibold text-nile transition hover:bg-white",
          <>
            {sponsor ? t(sponsor.cta_label) : t("Become a Community Partner", "كن شريكاً مجتمعياً")}
            <ArrowUpRight aria-hidden className="rtl-flip size-4" />
          </>,
        )}
      </div>
    );
  }

  return (
    <div ref={ref} className={`card card-lift group flex h-full flex-col overflow-hidden ${className}`}>
      <div className="mashrabiya relative flex aspect-[16/10] items-center justify-center bg-gradient-to-br from-sand-50 to-gold-100">
        {sponsor ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={sponsor.logo_url} alt={sponsor.business_name} className="max-h-20 max-w-[60%] object-contain" />
        ) : (
          <Handshake aria-hidden className="size-14 text-gold" strokeWidth={1.25} />
        )}
      </div>
      <div className="flex flex-1 flex-col p-6">
        <PartnerLabel />
        <h3 className="mt-2 font-display text-xl font-bold text-nile">
          {sponsor ? sponsor.business_name : t("Partner with Surrey\u2019s Arabic learning community", "كن شريكاً لمجتمع تعلّم العربية في سري")}
        </h3>
        <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-2">
          {sponsor
            ? t(sponsor.tagline)
            : t(
                "Place your business beside the stories families read regularly: tasteful, clearly labelled, and community-first.",
                "ضع علامتك التجارية بجانب أخبار المدرسة التي تقرأها الأسر بانتظام، بأسلوب راقٍ وواضح ومجتمعي.",
              )}
        </p>
        {link(
          "mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-gold-600 transition group-hover:text-nile",
          <>
            {sponsor ? t(sponsor.cta_label) : t("View the media kit", "اطّلع على الملف الإعلامي")}
            <ArrowUpRight aria-hidden className="rtl-flip size-4" />
          </>,
        )}
      </div>
    </div>
  );
}
