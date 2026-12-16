import type { AdZone, SponsorCampaign, SponsorTier } from "@/lib/schemas";
import type { BilingualText } from "@/lib/i18n/locale";

/**
 * LIVE sponsor campaigns.
 * ---------------------------------------------------------------------------
 * Add signed partners here (or load from the Python CMS via BACKEND_API_URL).
 * Empty by design: the academy has not signed partners yet, and we never
 * invent businesses. Every sponsor surface gracefully renders an elegant
 * "Community Partner slot available" house card while this list is empty.
 */
export const SPONSORS: SponsorCampaign[] = [];

export const TIER_RANK: Record<SponsorTier, number> = { gold: 3, silver: 2, bronze: 1 };

export function isLive(s: SponsorCampaign, today = new Date().toISOString().slice(0, 10)): boolean {
  return s.is_active && s.start_date <= today && s.end_date >= today;
}

export function sponsorsForZone(zone: AdZone): SponsorCampaign[] {
  return SPONSORS.filter((s) => isLive(s) && s.allowed_zones.includes(zone)).sort(
    (a, b) => TIER_RANK[b.tier] - TIER_RANK[a.tier],
  );
}

export function sponsorById(id: string | null | undefined): SponsorCampaign | undefined {
  return id ? SPONSORS.find((s) => s.sponsor_id === id && isLive(s)) : undefined;
}

/** Deterministic rotation so a zone fairly cycles partners per day. */
export function rotateSponsor(zone: AdZone, seed: number): SponsorCampaign | undefined {
  const list = sponsorsForZone(zone);
  return list.length ? list[seed % list.length] : undefined;
}

export type SponsorPackage = {
  tier: SponsorTier;
  priceCad: number;
  name: BilingualText;
  zones: AdZone[];
  features: BilingualText[];
  highlight?: boolean;
};

export const SPONSOR_PACKAGES: SponsorPackage[] = [
  {
    tier: "bronze",
    priceCad: 75,
    name: { en: "Bronze Partner", ar: "شريك برونزي" },
    zones: ["partner_directory"],
    features: [
      { en: "Surrey Community Business Directory listing", ar: "إدراج في دليل أعمال مجتمع سري" },
      { en: "1 monthly newsletter mention", ar: "إشارة واحدة شهرياً في النشرة البريدية" },
      { en: "\u201CCommunity Partner\u201D badge for your storefront", ar: "شارة «شريك مجتمعي» لواجهة متجرك" },
    ],
  },
  {
    tier: "silver",
    priceCad: 150,
    name: { en: "Silver Partner", ar: "شريك فضي" },
    zones: ["partner_directory", "newsroom_native_card", "interactive_result_spotlight", "calendar_event_spotlight"],
    features: [
      { en: "Everything in Bronze", ar: "كل مزايا الباقة البرونزية" },
      { en: "Native Newsroom partner spotlight card", ar: "بطاقة شريك مدمجة في غرفة الأخبار" },
      { en: "Weekly Quiz result spotlight (peak attention)", ar: "ظهور في نتيجة المسابقة الأسبوعية (ذروة الانتباه)" },
      { en: "Bi-weekly newsletter placement", ar: "ظهور في النشرة كل أسبوعين" },
    ],
    highlight: true,
  },
  {
    tier: "gold",
    priceCad: 300,
    name: { en: "Gold Partner", ar: "شريك ذهبي" },
    zones: [
      "partner_directory",
      "newsroom_native_card",
      "interactive_result_spotlight",
      "calendar_event_spotlight",
      "homepage_partner_ribbon",
      "newsletter_presented_by",
    ],
    features: [
      { en: "Everything in Silver", ar: "كل مزايا الباقة الفضية" },
      { en: "Homepage \u201CProud Community Partners\u201D ribbon", ar: "شريط «شركاؤنا المجتمعيون» في الصفحة الرئيسية" },
      { en: "\u201CPresented by\u201D newsletter header", ar: "ترويسة «برعاية» في النشرة البريدية" },
      { en: "1 quarterly featured partner article", ar: "مقال شريك مميز كل ربع سنة" },
    ],
  },
];

export const ZONE_LABELS: Record<AdZone, BilingualText> = {
  homepage_partner_ribbon: { en: "Homepage Partner Ribbon", ar: "شريط الشركاء في الرئيسية" },
  newsroom_native_card: { en: "Newsroom Native Card", ar: "بطاقة غرفة الأخبار" },
  interactive_result_spotlight: { en: "Quiz Result Spotlight", ar: "ظهور في نتيجة المسابقة" },
  newsletter_presented_by: { en: "Newsletter \u201CPresented by\u201D", ar: "«برعاية» في النشرة" },
  calendar_event_spotlight: { en: "Calendar Event Spotlight", ar: "ظهور في فعاليات التقويم" },
  partner_directory: { en: "Partner Directory", ar: "دليل الشركاء" },
};
