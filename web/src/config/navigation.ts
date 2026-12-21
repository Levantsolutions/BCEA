import type { BilingualText } from "@/lib/i18n/locale";
import { OPEN_POSITIONS } from "@/data/careers";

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

const contactChildren: NavLink[] = [
  {
    href: "/contact",
    label: { en: "Contact the Office", ar: "اتصل بالإدارة" },
    description: { en: "Inquiry form, Surrey campus map & FAQs.", ar: "نموذج التواصل وخريطة سري والأسئلة الشائعة." },
  },
  ...(OPEN_POSITIONS.length > 0
    ? [
        {
          href: "/careers",
          label: { en: "Careers & Teaching", ar: "الوظائف والتدريس" },
          description: { en: "Join our Sunday faculty & volunteer educators.", ar: "انضم إلى فريق المعلمين والمتطوعين." },
        },
      ]
    : []),
];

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
        description: { en: "Milestones from Pre-K to Grade 12 & Grade 11 BC Arabic Credit.", ar: "معايير التعلّم من الروضة حتى الصف ١٢ ومعادلة الصف ١١." },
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
        description: { en: "K–12 Arabic, Grade 11 BC Credit, Quran & Adult Program.", ar: "العربية للروضة–١٢ ومعادلة الصف ١١ والقرآن وبرنامج الكبار." },
      },
      {
        href: "/about/curriculum",
        label: { en: "Grades & BC Ministry Credit", ar: "الصفوف ومعادلة وزارة التعليم" },
        description: { en: "Detailed grade-by-grade milestones & Grade 11 equivalency.", ar: "معايير كل صف دراسي ومعادلة اللغة الثانية للصف ١١." },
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
    href: "/news",
  },
  {
    id: "sponsors",
    label: { en: "Sponsors", ar: "الرعاة" },
    children: [
      {
        href: "/sponsors",
        label: { en: "Community Sponsors & Tiers", ar: "رعاة المجتمع والباقات" },
        description: { en: "Bronze, Silver & Gold sponsorship packages & guidelines.", ar: "باقات الرعاية البرونزية والفضية والذهبية والإرشادات." },
      },
      {
        href: "/support",
        label: { en: "Support Our School", ar: "دعم الأكاديمية" },
        description: { en: "General Giving & Tuition Fund Program.", ar: "الدعم العام وبرنامج دعم الرسوم الطلابية." },
      },
    ],
  },
  {
    id: "contact",
    label: { en: "Contact", ar: "تواصل" },
    children: contactChildren,
  },
];

export const registerCta: NavLink = { href: "/register", label: { en: "Apply / Register", ar: "قدّم / سجّل" } };
