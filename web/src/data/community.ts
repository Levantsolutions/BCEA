import type { CommunityBulletinListing } from "@/lib/schemas";
import type { BilingualText } from "@/lib/i18n/locale";

export const BULLETIN_CATEGORY_LABELS: Record<CommunityBulletinListing["category"] | "all", BilingualText> = {
  all: { en: "All Listings", ar: "جميع الإعلانات" },
  tutoring: { en: "Tutoring", ar: "دروس خصوصية" },
  halal_food_catering: { en: "Halal Food & Catering", ar: "طعام حلال وضيافة" },
  family_services: { en: "Family Services", ar: "خدمات الأسر" },
  youth_sports: { en: "Youth Sports", ar: "رياضة الشباب" },
  bazaar_vendor: { en: "Eid Bazaar Vendors", ar: "عارضو بازار العيد" },
};

/**
 * Retired per Stage 1 review; Business Directory removed from site.
 */
export const BULLETIN_LISTINGS: CommunityBulletinListing[] = [];

export type CommunityWorkshop = {
  workshop_id: string;
  title: BilingualText;
  description: BilingualText;
  dateLabel: BilingualText;
  location: BilingualText;
  feeLabel: BilingualText;
  spotsLabel: BilingualText;
};

export const COMMUNITY_WORKSHOPS: CommunityWorkshop[] = [];
