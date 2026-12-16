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
 * Approved community bulletin listings. Starts empty so zero businesses
 * are ever fabricated; submitted listings appear after admin approval.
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

export const COMMUNITY_WORKSHOPS: CommunityWorkshop[] = [
  {
    workshop_id: "ws-calligraphy-2027",
    title: {
      en: "Family Arabic Calligraphy Morning",
      ar: "صباح الخط العربي للعائلة",
    },
    description: {
      en: "An inviting beginner-friendly introduction to geometric lettering and Naskh brush strokes for parents and students ages 8+.",
      ar: "ورشة تمهيدية دافئة لتعلّم أساسيات الخط العربي الهندسي وخط النسخ للأسر والطلاب من عمر ٨ سنوات فأكثر.",
    },
    dateLabel: { en: "Saturday · Date announced with term", ar: "السبت · يُعلن الموعد مع الفصل" },
    location: { en: "Invergarry Adult Education Centre, Surrey", ar: "مركز إنفرغاري، سري" },
    feeLabel: { en: "Free (Sponsor-underwritten slot open)", ar: "مجاني (مساحة الرعاية متاحة)" },
    spotsLabel: { en: "Limited to 30 attendees", ar: "العدد محدود لـ ٣٠ مشاركاً" },
  },
  {
    workshop_id: "ws-quran-parent-2027",
    title: {
      en: "Supporting Quran Reading at Home",
      ar: "كيف تدعم قراءة القرآن لأطفالك في المنزل",
    },
    description: {
      en: "Practical routines, Tajweed listening tips and gentle encouragement techniques led by our Islamic Studies educators.",
      ar: "روتين عملي ونصائح استماع للتجويد وأساليب تشجيع لطيفة يقدّمها معلمو الدراسات الإسلامية.",
    },
    dateLabel: { en: "Sunday · During class hours", ar: "الأحد · خلال ساعات الدوام" },
    location: { en: "Parent Lounge, Invergarry Centre", ar: "قاعة أولياء الأمور، إنفرغاري" },
    feeLabel: { en: "Complimentary for enrolled families", ar: "مجاناً لأسر الأكاديمية" },
    spotsLabel: { en: "Open RSVP", ar: "التسجيل مفتوح" },
  },
  {
    workshop_id: "ws-eid-bazaar-2027",
    title: {
      en: "Spring Eid Bazaar & Vendor Tables",
      ar: "بازار العيد الربيعي وطاولات العارضين",
    },
    description: {
      en: "Reserve a vetted family-friendly vendor table for handcrafted gifts, calligraphy art, books, pastries and local services.",
      ar: "احجز طاولة معتمدة لعرض الهدايا اليدوية ولوحات الخط والكتب والمخبوزات والخدمات المحلية.",
    },
    dateLabel: { en: "Spring 2027 (Prior to Eid al-Fitr)", ar: "ربيع ٢٠٢٧ (قبل عيد الفطر)" },
    location: { en: "Surrey Community Hall (TBC)", ar: "قاعة مجتمع سري (سيُؤكد)" },
    feeLabel: { en: "$25–$35 CAD vendor table", ar: "٢٥–٣٥ دولاراً كندياً للطاولة" },
    spotsLabel: { en: "20 vetted tables", ar: "٢٠ طاولة معتمدة" },
  },
];
