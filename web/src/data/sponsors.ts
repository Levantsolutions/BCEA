import type { AdZone, SponsorCampaign, SponsorTier } from "@/lib/schemas";
import type { BilingualText } from "@/lib/i18n/locale";

/**
 * LIVE sponsor campaigns.
 * Empty by design: we never invent businesses.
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

export function rotateSponsor(zone: AdZone, seed: number): SponsorCampaign | undefined {
  const list = sponsorsForZone(zone);
  return list.length ? list[seed % list.length] : undefined;
}

export type SponsorPackage = {
  tier: SponsorTier;
  priceCad: number;
  maxSlots: number;
  name: BilingualText;
  zones: AdZone[];
  features: BilingualText[];
  highlight?: boolean;
};

export const SPONSOR_PACKAGES: SponsorPackage[] = [
  {
    tier: "bronze",
    priceCad: 75,
    maxSlots: 12,
    name: { en: "Bronze Community Sponsor", ar: "راعٍ مجتمعي برونزي" },
    zones: ["partner_directory"],
    features: [
      { en: "Logo & link in the Our Sponsors section", ar: "إدراج الشعار والرابط في قسم رعاتنا" },
      { en: "Monthly School Newsletter mention (labelled Sponsored)", ar: "ذكر شهري في النشرة المدرسية (بعبارة برعاية)" },
      { en: "Aligned with BCEA Community Sponsor Guidelines", ar: "متوافق مع إرشادات الرعاية المجتمعية للأكاديمية" },
    ],
  },
  {
    tier: "silver",
    priceCad: 150,
    maxSlots: 6,
    name: { en: "Silver Community Sponsor", ar: "راعٍ مجتمعي فضي" },
    zones: ["partner_directory", "newsroom_native_card", "calendar_event_spotlight"],
    features: [
      { en: "Everything in Bronze Community Sponsor", ar: "كل مزايا الباقة البرونزية" },
      { en: "Featured placement on the News & Newsletter page", ar: "ظهور مميز في صفحة الأخبار والنشرة" },
      { en: "School Calendar event spotlight recognition", ar: "ظهور تعريفي في بطاقة فعاليات التقويم" },
      { en: "School Newsletter card placement (labelled Sponsored)", ar: "بطاقة في النشرة المدرسية (بعبارة برعاية)" },
    ],
    highlight: false,
  },
  {
    tier: "gold",
    priceCad: 300,
    maxSlots: 3,
    name: { en: "Gold Community Sponsor", ar: "راعٍ مجتمعي ذهبي" },
    zones: [
      "partner_directory",
      "newsroom_native_card",
      "interactive_result_spotlight",
      "calendar_event_spotlight",
      "homepage_partner_ribbon",
      "newsletter_presented_by",
    ],
    features: [
      { en: "Everything in Silver Community Sponsor", ar: "كل مزايا الباقة الفضية" },
      { en: "Homepage Partner Ribbon & Games Hub top Gold slot", ar: "شريط الشركاء في الرئيسية وأعلى ركن الألعاب" },
      { en: "\u201CPresented by\u201D School Newsletter header (labelled Sponsored)", ar: "ترويسة «برعاية» في النشرة المدرسية" },
      { en: "Priority recognition at annual school showcases", ar: "تقدير أولوي في الفعاليات المدرسية السنوية" },
    ],
  },
];

export const ZONE_LABELS: Record<AdZone, BilingualText> = {
  homepage_partner_ribbon: { en: "Homepage Partner Ribbon", ar: "شريط الشركاء في الرئيسية" },
  newsroom_native_card: { en: "News & Newsletter Card", ar: "بطاقة الأخبار والنشرة" },
  interactive_result_spotlight: { en: "Games Hub Top Gold Slot", ar: "الموضع الذهبي بأعلى الألعاب" },
  newsletter_presented_by: { en: "School Newsletter \u201CPresented by\u201D", ar: "«برعاية» في النشرة المدرسية" },
  calendar_event_spotlight: { en: "Calendar Event Spotlight", ar: "ظهور في فعاليات التقويم" },
  partner_directory: { en: "Our Sponsors Showcase", ar: "قسم رعاتنا" },
};
