"use client";

import Link from "next/link";
import { ArrowRight, Lock, Mail, MapPin, ShieldCheck } from "lucide-react";
import type { SocialPlatform } from "@/types/bcea";
import { telHref, LAUNCH_FLAGS } from "@/config/siteConfig";
import { OPEN_POSITIONS } from "@/data/careers";
import { useBrandLibrary } from "@/context/BrandLibraryContext";
import { usePlatformData } from "@/context/PlatformDataContext";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { BrandLogo } from "./BrandMark";

function SocialIcon({ platform }: { platform: SocialPlatform }) {
  switch (platform) {
    case "facebook":
      return (
        <svg viewBox="0 0 24 24" className="size-4 fill-current" aria-hidden>
          <path d="M13.5 21v-8.2h2.8l.4-3.2h-3.2V7.5c0-.9.3-1.6 1.6-1.6h1.7V3.1c-.3 0-1.3-.1-2.5-.1-2.5 0-4.1 1.5-4.1 4.2v2.4H7.5v3.2h2.7V21h3.3z" />
        </svg>
      );
    case "instagram":
      return (
        <svg viewBox="0 0 24 24" className="size-4 fill-none stroke-current" strokeWidth="2" aria-hidden>
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
        </svg>
      );
    case "youtube":
      return (
        <svg viewBox="0 0 24 24" className="size-4 fill-current" aria-hidden>
          <path d="M21.6 7.2a2.8 2.8 0 0 0-2-2C17.8 4.7 12 4.7 12 4.7s-5.8 0-7.6.5a2.8 2.8 0 0 0-2 2C2 9 2 12 2 12s0 3 .4 4.8a2.8 2.8 0 0 0 2 2c1.8.5 7.6.5 7.6.5s5.8 0 7.6-.5a2.8 2.8 0 0 0 2-2c.4-1.8.4-4.8.4-4.8s0-3-.4-4.8zM10 15.2V8.8l5.3 3.2-5.3 3.2z" />
        </svg>
      );
    case "whatsapp":
      return (
        <svg viewBox="0 0 24 24" className="size-4 fill-current" aria-hidden>
          <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.2 14.2c-.2.6-1.3 1.2-1.8 1.3-.5.1-1.1.1-1.8-.1a14 14 0 0 1-5.8-3.7A11 11 0 0 1 6 10.1c-.1-.8.3-1.6.9-2.1.2-.2.5-.3.7-.3h.5c.2 0 .4 0 .6.4l.8 1.9c.1.2.1.4 0 .6l-.4.6c-.1.2-.2.3-.1.6.4.8 1.2 1.8 2.3 2.5.8.5 1.4.7 1.8.8.2.1.4 0 .6-.2l.7-.8c.2-.2.4-.3.7-.2l1.8.9c.2.1.4.2.4.4.1.2.1.9-.2 1.5z" />
        </svg>
      );
    case "linkedin":
      return (
        <svg viewBox="0 0 24 24" className="size-4 fill-current" aria-hidden>
          <path d="M6.5 8.5v11H3.2v-11h3.3zM4.8 3.5a1.9 1.9 0 1 1 0 3.8 1.9 1.9 0 0 1 0-3.8zm15.9 9.5v6.5h-3.3v-6c0-1.5-.5-2.5-1.9-2.5-1 0-1.6.7-1.9 1.4-.1.2-.1.6-.1.9v6.2h-3.3v-11h3.2v1.5c.5-.8 1.5-1.8 3.4-1.8 2.4 0 3.9 1.6 3.9 4.8z" />
        </svg>
      );
    case "x":
      return (
        <svg viewBox="0 0 24 24" className="size-4 fill-current" aria-hidden>
          <path d="M18.2 3h3l-6.6 7.5L22.3 21h-6.1l-4.8-6.2L6 21H3l7-8L2.7 3h6.2l4.3 5.7L18.2 3zm-1 16.2h1.7L7.9 4.7H6.1l11.1 14.5z" />
        </svg>
      );
  }
}

export function Footer() {
  const { locale, t } = useLocale();
  const { brand } = useBrandLibrary();
  const { socialLinks } = usePlatformData();
  const activeSocials = socialLinks.filter((s) => s.active && s.url.trim().length > 0);
  const fc = brand.footerConfig;
  const credit = brand.footerCredit;
  const filterFooterLinks = (links: typeof fc.columns[number]["links"] = []) =>
    links.filter((l) => {
      if (l.href === "/learn" || l.href === "/community") return false;
      if (l.href === "/resources" && !LAUNCH_FLAGS.studyPacksEnabled) return false;
      if (l.href === "/careers" && OPEN_POSITIONS.length === 0) return false;
      return true;
    });
  const academyCol = fc.columns[0] ? { ...fc.columns[0], links: filterFooterLinks(fc.columns[0].links) } : undefined;
  const programsCol = fc.columns[1] ? { ...fc.columns[1], links: filterFooterLinks(fc.columns[1].links) } : undefined;
  const actionsCol = fc.columns[2] ? { ...fc.columns[2], links: filterFooterLinks(fc.columns[2].links) } : undefined;

  return (
    <footer
      data-site-footer
      className="mashrabiya mashrabiya-light w-full max-w-full overflow-x-clip bg-nile text-white"
    >
      <div className="container-x py-12 md:py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.15fr]">
          {/* Col 1: Official Inverse Logo, Campus & Editable Social Media Bar */}
          <div className="min-w-0">
            <Link href="/" className="inline-block py-1">
              <BrandLogo tone="light" />
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/75">
              {locale === "ar" ? fc.missionAr : fc.missionEn}
            </p>
            <div className="mt-4 space-y-2 text-sm text-white/80">
              <p className="flex items-start gap-2.5">
                <MapPin aria-hidden className="mt-0.5 size-4 shrink-0 text-gold" />
                <span className="break-words">{locale === "ar" ? fc.addressAr : fc.addressEn}</span>
              </p>
              {fc.contactEmail && (
                <a
                  href={`mailto:${fc.contactEmail}`}
                  className="flex items-center gap-2.5 hover:text-gold"
                >
                  <Mail aria-hidden className="size-4 shrink-0 text-gold" />
                  <span className="break-all">{fc.contactEmail}</span>
                </a>
              )}
              {fc.contactPhone && (
                <a
                  href={telHref(fc.contactPhone)}
                  className="inline-block text-white/80 hover:text-gold"
                >
                  {fc.contactPhone}
                </a>
              )}
            </div>

            {/* Editable Social Media Accounts Bar */}
            {activeSocials.length > 0 && (
              <div className="mt-5">
                <p className="mb-2.5 text-[0.68rem] font-bold uppercase tracking-[0.14em] text-gold">
                  {locale === "ar" ? fc.socialHeadingAr : fc.socialHeadingEn}
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  {activeSocials.map((s) => (
                    <a
                      key={s.id}
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${s.label} (${s.handle})`}
                      title={`${s.label} · ${s.handle}`}
                      className="inline-flex size-9 items-center justify-center rounded-full border border-white/20 bg-white/8 text-white/90 transition hover:-translate-y-0.5 hover:border-gold hover:bg-gold hover:text-nile"
                    >
                      <SocialIcon platform={s.platform} />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Col 2: Academy */}
          {academyCol && (
            <div>
              <h3 className="font-display text-sm font-bold tracking-wider text-gold uppercase">
                {locale === "ar" ? academyCol.titleAr : academyCol.titleEn}
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-white/80">
                {academyCol.links.map((l) => (
                  <li key={l.id}>
                    <Link href={l.href} className="transition hover:text-gold">
                      {locale === "ar" ? l.labelAr : l.labelEn}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Col 3: Programs & Community */}
          {programsCol && (
            <div>
              <h3 className="font-display text-sm font-bold tracking-wider text-gold uppercase">
                {locale === "ar" ? programsCol.titleAr : programsCol.titleEn}
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-white/80">
                {programsCol.links.map((l) => (
                  <li key={l.id}>
                    <Link href={l.href} className="transition hover:text-gold">
                      {locale === "ar" ? l.labelAr : l.labelEn}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Col 4: Actions & Portals */}
          {actionsCol && (
            <div>
              <h3 className="font-display text-sm font-bold tracking-wider text-gold uppercase">
                {locale === "ar" ? actionsCol.titleAr : actionsCol.titleEn}
              </h3>
              <div className="mt-4 space-y-4">
                <Link
                  href={brand.headerConfig.primaryCtaUrl || "/register"}
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-gold px-5 text-sm font-semibold text-nile shadow-[var(--shadow-gold)] transition hover:-translate-y-0.5 hover:bg-white"
                >
                  {t("Start Registration", "ابدأ التسجيل")}
                  <ArrowRight aria-hidden className="rtl-flip size-4" />
                </Link>
                <ul className="space-y-2.5 text-sm text-white/80">
                  {actionsCol.links.map((l) => (
                    <li key={l.id}>
                      <Link
                        href={l.href}
                        className={
                          l.accent || l.href === "/login"
                            ? "inline-flex items-center gap-1.5 font-semibold text-gold transition hover:text-white"
                            : "transition hover:text-gold"
                        }
                      >
                        {(l.accent || l.href === "/login") && <Lock aria-hidden className="size-3.5" />}
                        {locale === "ar" ? l.labelAr : l.labelEn}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-white/15 pt-6 text-xs text-white/65 md:flex-row md:flex-wrap md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <p>{locale === "ar" ? fc.copyrightAr : fc.copyrightEn}</p>
            {credit.enabled && credit.agencyName.trim() && (
              <p className="text-white/75">
                <span className="me-1.5 text-white/35" aria-hidden>
                  ·
                </span>
                {locale === "ar" ? credit.labelAr : credit.labelEn}{" "}
                <a
                  href={credit.agencyUrl || "https://ldsolutions.ai"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-white underline-offset-4 transition hover:text-gold hover:underline"
                >
                  {credit.agencyName}
                </a>
              </p>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link href={fc.confidentialityUrl || "/about/confidentiality"} className="hover:text-gold">
              {locale === "ar" ? fc.confidentialityLabelAr : fc.confidentialityLabelEn}
            </Link>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck aria-hidden className="size-3.5 text-leaf" />
              {locale === "ar" ? fc.privacyNoticeAr : fc.privacyNoticeEn}
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
