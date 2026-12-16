"use client";

import { useBrandLibrary } from "@/context/BrandLibraryContext";
import { useLocale } from "@/lib/i18n/LocaleProvider";

/**
 * Official BC Egyptian Academy logo · dynamically sourced from `BrandLibraryContext`.
 * NEVER replaces the official logo with a generic SVG emblem.
 */
export function BrandLogo({
  tone = "dark",
  compact = false,
  className = "",
}: {
  /** "dark" = light background (uses main dark-text horizontal logo); "light" = dark background (uses inverse white-text logo) */
  tone?: "dark" | "light";
  compact?: boolean;
  className?: string;
}) {
  const { brand } = useBrandLibrary();
  const { locale } = useLocale();
  const src = compact
    ? brand.logos.crest
    : tone === "light"
      ? brand.logos.light
      : brand.logos.main;

  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={
          locale === "ar"
            ? "شعار الأكاديمية المصرية في كولومبيا البريطانية"
            : "BC Egyptian Academy for Arabic and Islamic Studies Official Logo"
        }
        className={
          compact
            ? "size-9 rounded-lg object-contain sm:size-10"
            : "h-7.5 w-auto max-w-[118px] object-contain min-[375px]:h-8 min-[375px]:max-w-[132px] sm:h-11 sm:max-w-[245px]"
        }
      />
    </span>
  );
}

/** Backwards-compatible alias */
export const BrandMark = BrandLogo;
