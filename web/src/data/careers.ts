import type { BilingualText } from "@/lib/i18n/locale";

export type OpenPosition = {
  id: string;
  title: BilingualText;
  type: BilingualText;
  employmentType: string;
  department: BilingualText;
  summary: BilingualText;
  responsibilities: BilingualText[];
  qualifications: BilingualText[];
  datePosted: string;
};

/**
 * Current open positions.
 * When empty (`[]`), Careers links in navigation, footer, sitemap, and search
 * auto-hide automatically, and `/careers` displays a clean bilingual
 * "No open positions at this time" notice without an application form.
 *
 * To re-open hiring, add an OpenPosition object inside the array below:
 * {
 *   id: "arabic-k12-instructor",
 *   title: { en: "Arabic Language Instructor (K–12)", ar: "معلم / معلمة لغة عربية (روضة – ١٢)" },
 *   type: { en: "Part-Time · Sundays", ar: "دوام جزئي · أيام الأحد" },
 *   employmentType: "PART_TIME",
 *   department: { en: "K–12 Arabic", ar: "العربية (روضة–١٢)" },
 *   summary: {
 *     en: "Deliver engaging Sunday lessons in First-Language or Second-Language Arabic.",
 *     ar: "تقديم دروس تفاعلية يوم الأحد في مسار العربية كلغة أولى أو كلغة ثانية.",
 *   },
 *   responsibilities: [
 *     { en: "Prepare Sunday lesson plans aligned with academy outcomes", ar: "إعداد خطط دروس الأحد المتوافقة مع مخرجات الأكاديمية" },
 *   ],
 *   qualifications: [
 *     { en: "Fluency in Modern Standard Arabic and English", ar: "إتقان العربية الفصحى والإنجليزية" },
 *   ],
 *   datePosted: "2026-09-01",
 * }
 */
export const OPEN_POSITIONS: OpenPosition[] = [];
