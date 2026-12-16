"use client";

import { Clock } from "lucide-react";
import { siteConfig, type TokenKey } from "@/config/siteConfig";
import { useBrandLibrary } from "@/context/BrandLibraryContext";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import type { BrandLibraryConfig } from "@/types/bcea";

/**
 * Renders a configurable academy token.
 * Reads live edits from BrandLibraryContext first (editable in `/admin/brand-library`),
 * falling back to `siteConfig.tokens` · never fabricates unconfirmed institutional facts.
 */
export function TokenText({
  k,
  fallback,
  className = "",
}: {
  k: TokenKey;
  fallback?: { en: string; ar: string };
  className?: string;
}) {
  const { t } = useLocale();
  const { brand } = useBrandLibrary();
  const tokenVal = siteConfig.tokens[k];
  const liveOverride =
    k in brand.siteTokens
      ? brand.siteTokens[k as keyof BrandLibraryConfig["siteTokens"]]
      : "";
  const resolved = liveOverride?.trim() || tokenVal.value;

  if (resolved) return <span className={className}>{resolved}</span>;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border border-dashed border-gold/50 bg-gold-100/60 px-2 py-0.5 text-[0.8em] font-medium text-gold-600 ${className}`}
      title={tokenVal.token}
    >
      <Clock aria-hidden className="size-3" />
      {t(fallback ?? { en: "To be confirmed", ar: "سيُعلن قريباً" })}
    </span>
  );
}
