import type { BilingualText } from "@/lib/i18n/locale";

export type NavLink = {
  href: string;
  label: BilingualText;
  description?: BilingualText;
  external?: boolean;
};

export type NavGroup = {
  id: string;
  label: BilingualText;
  href?: string;
  children?: NavLink[];
  mega?: boolean;
};

export const mainNav: NavGroup[] = [
  { id: "home", label: { en: "Home", ar: "الرئيسية" }, href: "/" },
  {
    id: "about",
    label: { en: "About", ar: "عن الأكاديمية" },
    mega: true,
    children: [
      {
        href: "/about",
        label: { en: "About the Academy", ar: "عن الأكاديمية" },
        description: { en: "Our mission, heritage & Surrey campus since 1976.", ar: "رسالتنا وتراثنا وحرمنا في سري منذ ١٩٧٦." },
      },
      {
        href: "/about/team",
        label: { en: "School Team & Leadership", ar: "فريق المدرسة والقيادة" },
        description: { en: "Meet our Board of Directors & educators.", ar: "تعرّف على مجلس الإدارة والمعلمين." },
      },
      {
        href: "/about/curriculum",
        label: { en: "Curriculum & BC Credit", ar: "المنهج وساعات الثانوية" },
        description: { en: "Milestones from Pre-K to Grade 12 & Adult Program.", ar: "معايير التعلّم من الروضة حتى الصف ١٢ وبرنامج الكبار." },
      },
      {
        href: "/about/gallery",
        label: { en: "Campus & Event Gallery", ar: "معرض الصور والفعاليات" },
        description: { en: "Real student milestones, Quran awards & graduations.", ar: "إنجازات الطلاب ومسابقات القرآن والتخرّج." },
      },
      {
        href: "/about/calendar",
        label: { en: "Academic Calendar", ar: "التقويم الدراسي" },
        description: { en: "Term dates, exams & community events.", ar: "مواعيد الفصول والامتحانات والفعاليات." },
      },
      {
        href: "/about/confidentiality",
        label: { en: "Confidentiality & Privacy", ar: "السرية والخصوصية" },
        description: { en: "BC PIPA alignment & photo consent policy.", ar: "الالتزام بقانون الخصوصية وموافقة التصوير." },
      },
    ],
  },
  {
    id: "programs",
    label: { en: "Programs", ar: "البرامج" },
    children: [
      {
        href: "/programs",
        label: { en: "All Academic Programs", ar: "جميع البرامج الأكاديمية" },
        description: { en: "K–12 Arabic, BC High School Credit, Quran & Adult Program.", ar: "العربية للروضة–١٢ وساعات الثانوية والقرآن وبرنامج الكبار." },
      },
      {
        href: "/about/curriculum",
        label: { en: "Grades & BC Ministry Credit", ar: "الصفوف وساعات الثانوية المعتمدة" },
        description: { en: "Detailed grade-by-grade milestones & equivalency.", ar: "معايير كل صف دراسي ومعادلة الوزارة." },
      },
      {
        href: "/resources",
        label: { en: "Digital Study Packs", ar: "حزم الدراسة الرقمية" },
        description: { en: "BC Credit prep, Tajweed guides & Arabic phrasebooks.", ar: "التحضير للامتحانات وأدلة التجويد والكتيبات." },
      },
      {
        href: "/games",
        label: { en: "Student Learning Hub & Games", ar: "أنشطة التعلّم والألعاب الطلابية" },
        description: { en: "Modest, ad-free Arabic, Islamic & Math practice.", ar: "أنشطة وألعاب تعليمية آمنة خالية من الإعلانات." },
      },
    ],
  },
  {
    id: "news",
    label: { en: "News & Newsletter", ar: "الأخبار والنشرة" },
    children: [
      {
        href: "/news",
        label: { en: "Academy Newsroom", ar: "غرفة الأخبار" },
        description: { en: "Stories, student spotlights & BC Credit updates.", ar: "أخبار الأكاديمية وإضاءات الطلاب." },
      },
      {
        href: "/news/newsletter",
        label: { en: "Weekly Newsletter & Archive", ar: "النشرة الأسبوعية والأرشيف" },
        description: { en: "Segmented family digest & past issues.", ar: "النشرة الأسبوعية والأعداد السابقة." },
      },
      {
        href: "/learn",
        label: { en: "Daily Arabic & Track Matcher", ar: "كلمة اليوم ومستشار البرامج" },
        description: { en: "Daily Arabic Word, 60-Second Matcher & Trivia.", ar: "كلمة اليوم ومستشار المسار والمسابقة." },
      },
    ],
  },
  {
    id: "sponsors",
    label: { en: "Sponsors", ar: "الرعاة" },
    children: [
      {
        href: "/sponsors",
        label: { en: "Community Partners & Tiers", ar: "شركاء المجتمع والباقات" },
        description: { en: "Ethical Partner Charter, Bronze/Silver/Gold tiers.", ar: "الميثاق الأخلاقي وباقات الرعاية المجتمعية." },
      },
      {
        href: "/support",
        label: { en: "Sadaqah Jariyah & Bursaries", ar: "صدقة جارية والمنح الطلابية" },
        description: { en: "Sponsor a student, Quran prizes & classroom books.", ar: "كفالة طالب وجوائز القرآن ومكتبة الفصل." },
      },
      {
        href: "/community",
        label: { en: "Surrey Family Bulletin & Bazaar", ar: "لوحة الأسر وبازار العيد" },
        description: { en: "Vetted halal services, workshops & vendor tables.", ar: "خدمات معتمدة وورش وبازار العيد." },
      },
    ],
  },
  {
    id: "contact",
    label: { en: "Contact", ar: "تواصل" },
    children: [
      {
        href: "/contact",
        label: { en: "Contact the Office", ar: "اتصل بالإدارة" },
        description: { en: "Smart topic router, Surrey campus map & FAQs.", ar: "توجيه الاستفسارات وخريطة سري والأسئلة الشائعة." },
      },
      {
        href: "/careers",
        label: { en: "Careers & Teaching", ar: "الوظائف والتدريس" },
        description: { en: "Join our Sunday faculty & volunteer educators.", ar: "انضم إلى فريق المعلمين والمتطوعين." },
      },
    ],
  },
];

export const registerCta: NavLink = { href: "/register", label: { en: "Apply / Register", ar: "قدّم / سجّل" } };
