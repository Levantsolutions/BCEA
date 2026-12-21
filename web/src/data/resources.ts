import type { DigitalResourceProduct } from "@/lib/schemas";
import type { BilingualText } from "@/lib/i18n/locale";

export const RESOURCE_TRACK_LABELS: Record<DigitalResourceProduct["target_track"] | "all", BilingualText> = {
  all: { en: "All Packs", ar: "جميع الحزم" },
  k12_arabic: { en: "K–12 Arabic", ar: "العربية (روضة–١٢)" },
  bc_credit: { en: "BC Credit Exam Prep", ar: "تحضير الساعات المعتمدة" },
  islamic_studies: { en: "Ramadan & Islamic Studies", ar: "رمضان والدراسات الإسلامية" },
  adult_arabic: { en: "Adult Arabic", ar: "العربية للكبار" },
};

export const DIGITAL_RESOURCES: DigitalResourceProduct[] = [
  {
    product_id: "res-free-alphabet",
    title: {
      en: "Starter Arabic Alphabet & Harakat Printable Pack",
      ar: "حزمة الحروف العربية والحركات (مجانية للطباعة)",
    },
    description: {
      en: "Clean, high-contrast tracing sheets and fridge-ready vowel posters designed for Pre-K through Grade 2 families.",
      ar: "أوراق تخطيط واضحة وملصقات للحركات القصيرة والطويلة مناسبة لأطفال الروضة حتى الصف الثاني.",
    },
    resource_type: "free_lead_magnet",
    price_cad: 0,
    target_track: "k12_arabic",
    stripe_checkout_url: null,
    preview_pdf_url: null,
  },
  {
    product_id: "res-free-bc-checklist",
    title: {
      en: "Grade 11 BC Arabic Credit Parent Roadmap",
      ar: "خارطة طريق معادلة العربية للصف الحادي عشر لأولياء الأمور",
    },
    description: {
      en: "A concise 4-page PDF guide explaining proficiency milestones, exam timing and counsellor credit transfer steps.",
      ar: "دليل موجز من ٤ صفحات يشرح معايير الكفاءة ومواعيد الامتحان وخطوات اعتماد الساعات مع المدرسة الثانوية.",
    },
    resource_type: "free_lead_magnet",
    price_cad: 0,
    target_track: "bc_credit",
    stripe_checkout_url: null,
    preview_pdf_url: null,
  },
  {
    product_id: "res-pack-bc-prep",
    title: {
      en: "Grade 11 BC Arabic Credit Exam Prep Guide",
      ar: "دليل التحضير لامتحان معادلة العربية للصف الحادي عشر",
    },
    description: {
      en: "Practice reading passages, structured writing prompts, oral interview cue cards and annotated sample rubrics.",
      ar: "نصوص قراءة تدريبية وتمارين كتابة وبطاقات للمقابلة الشفهية ونماذج تقييم مشروحة.",
    },
    resource_type: "paid_study_pack",
    price_cad: 25,
    target_track: "bc_credit",
    stripe_checkout_url: null,
    preview_pdf_url: null,
  },
  {
    product_id: "res-pack-flashcards",
    title: {
      en: "Printable Arabic Vocabulary Flashcard Deck (120 Cards)",
      ar: "بطاقات المفردات العربية للطباعة (١٢٠ بطاقة)",
    },
    description: {
      en: "Voweled Arabic, transliteration and English meanings organized by home, school, nature, food and community themes.",
      ar: "بطاقات مشكولة مع النطق الصوتي والمعنى الإنجليزي مصنفة حسب المنزل والمدرسة والطبيعة والمجتمع.",
    },
    resource_type: "paid_study_pack",
    price_cad: 12,
    target_track: "k12_arabic",
    stripe_checkout_url: null,
    preview_pdf_url: null,
  },
  {
    product_id: "res-pack-ramadan",
    title: {
      en: "Ramadan & Eid Children's Activity Workbook",
      ar: "دفتر أنشطة رمضان والعيد للأطفال",
    },
    description: {
      en: "30 days of gentle kindness prompts, Arabic word puzzles, gratitude journals and Eid greeting card templates.",
      ar: "٣٠ يوماً من أنشطة اللطف وألغاز الكلمات العربية ودفتر الامتنان وقوالب بطاقات معايدة للعيد.",
    },
    resource_type: "paid_study_pack",
    price_cad: 9,
    target_track: "islamic_studies",
    stripe_checkout_url: null,
    preview_pdf_url: null,
  },
  {
    product_id: "res-pack-adult-audio",
    title: {
      en: "Adult Everyday Arabic Phrasebook & Audio Companion",
      ar: "كتيب العبارات اليومية للكبار مع المرافق الصوتي",
    },
    description: {
      en: "Practical Modern Standard Arabic phrases for greetings, family gatherings, travel and Quranic root recognition.",
      ar: "عبارات عملية للفصحى المعاصرة للتحيات والمناسبات العائلية والسفر وتمييز الجذور القرآنية.",
    },
    resource_type: "paid_study_pack",
    price_cad: 18,
    target_track: "adult_arabic",
    stripe_checkout_url: null,
    preview_pdf_url: null,
  },
];
