import type {
  AcademicGradeLevel,
  CleanArcadeGame,
  CmsArticle,
  CmsProgramItem,
  CmsSponsorCampaign,
  CmsStudyPack,
  PublicCalendarEvent,
  SadaqahTier,
} from "@/types/bcea";
import { CURRICULUM_MODULES, CURRICULUM_TRACK_LABELS } from "@/data/curriculum";
import { OPEN_POSITIONS } from "@/data/careers";
import { LAUNCH_FLAGS } from "@/config/siteConfig";
import { BOARD_MEMBERS, FACULTY_MEMBERS } from "@/data/team";

export type PublicSearchCategory =
  | "Program"
  | "Curriculum"
  | "Event"
  | "News"
  | "Resource"
  | "Partner"
  | "FAQ";

export const CATEGORY_LABELS: Record<PublicSearchCategory, { en: string; ar: string }> = {
  Program: { en: "Program", ar: "برنامج" },
  Curriculum: { en: "Curriculum", ar: "منهج" },
  Event: { en: "Event", ar: "فعالية" },
  News: { en: "News", ar: "أخبار" },
  Resource: { en: "Resource", ar: "مورد" },
  Partner: { en: "Partner", ar: "شريك" },
  FAQ: { en: "FAQ & Policy", ar: "أسئلة وسياسات" },
};

export interface PublicSearchItem {
  id: string;
  category: PublicSearchCategory;
  titleEn: string;
  titleAr: string;
  snippetEn: string;
  snippetAr: string;
  href: string;
  keywords: string;
}

export interface PublicSearchSources {
  gradeLevels: AcademicGradeLevel[];
  programs: CmsProgramItem[];
  articles: CmsArticle[];
  publicCalendar: PublicCalendarEvent[];
  sponsors: CmsSponsorCampaign[];
  sadaqahTiers: SadaqahTier[];
  studyPacks: CmsStudyPack[];
  arcadeGames: CleanArcadeGame[];
}

const STATIC_PUBLIC_FAQS_AND_POLICIES: PublicSearchItem[] = [
  {
    id: "pub-faq-campus",
    category: "FAQ",
    titleEn: "Campus Location & Sunday Schedule (Surrey, BC)",
    titleAr: "موقع الحرم الدراسي وجدول يوم الأحد في سري",
    snippetEn: "Invergarry Adult Education Centre, 12772 88 Ave, Surrey, BC V3W 3J9. Classes run Sundays, 11:00 am – 3:00 pm.",
    snippetAr: "مركز إنفرغاري لتعليم الكبار، ١٢٧٧٢ شارع ٨٨، سري. الدوام أيام الأحد من ١١:٠٠ صباحاً حتى ٣:٠٠ عصراً.",
    href: "/contact",
    keywords: "address location surrey invergarry sunday hours schedule parking directions map phone email",
  },
  {
    id: "pub-faq-bc-credit",
    category: "Curriculum",
    titleEn: "Grade 11 BC Ministry Accredited Arabic Credit",
    titleAr: "معادلة الصف الحادي عشر المعتمدة للغة العربية في كولومبيا البريطانية",
    snippetEn: "Students in Grades 9–12 prepare for official BC Ministry of Education Grade 11 Arabic second-language equivalency credit recognized by BC school boards and universities.",
    snippetAr: "يستعد طلاب الصفوف ٩–١٢ لاجتياز معادلة اللغة الثانية للصف الحادي عشر المعتمدة من وزارة التعليم في كولومبيا البريطانية.",
    href: "/about/curriculum",
    keywords: "bc credit high school ministry transcript grade 11 equivalency accreditation arabic",
  },
  {
    id: "pub-faq-register",
    category: "FAQ",
    titleEn: "Online Student Registration · 2026–2027 Academic Year",
    titleAr: "التسجيل الإلكتروني للطلاب للعام الدراسي ٢٠٢٦–٢٠٢٧",
    snippetEn: "Enroll multiple children in K–12 Arabic, Grade 11 BC Credit preparation, Quran & Islamic Studies, or our Adult Program with explicit photo consent and emergency contacts.",
    snippetAr: "سجّل أبناءك في برامج اللغة العربية أو مسار الساعات المعتمدة أو القرآن أو برنامج الكبار مع موافقة التصوير وبيانات الطوارئ.",
    href: "/register",
    keywords: "register apply enrollment registration tuition fee sibling placement 2026 2027 multi child",
  },
  {
    id: "pub-policy-conf",
    category: "FAQ",
    titleEn: "Confidentiality, BC PIPA Privacy & Media Consent Policy",
    titleAr: "سياسة السرية والخصوصية وموافقة التصوير",
    snippetEn: "BC PIPA aligned family privacy, explicit Yes/No student photo consent, and Privacy Officer contact details.",
    snippetAr: "الالتزام بقانون الخصوصية في كولومبيا البريطانية وموافقة التصوير وبيانات مسؤول الخصوصية.",
    href: "/about/confidentiality",
    keywords: "privacy confidentiality pipa consent policy officer attendance code of conduct",
  },
  ...(OPEN_POSITIONS.length > 0
    ? [
        {
          id: "pub-careers",
          category: "FAQ" as const,
          titleEn: "Careers, Sunday Faculty & Volunteer Teaching",
          titleAr: "الوظائف والتدريس والتطوع في الأكاديمية",
          snippetEn: "Apply to teach Arabic, Quran & Tajweed, or Islamic Studies on Sundays in Surrey, BC.",
          snippetAr: "تقدّم للتدريس أو التطوع في اللغة العربية والقرآن والدراسات الإسلامية في سري.",
          href: "/careers",
          keywords: "careers jobs teacher educator volunteer hiring apply teach arabic quran",
        },
      ]
    : []),
  {
    id: "pub-support-school",
    category: "Partner",
    titleEn: "Support Our School · General Giving & Tuition Fund Program",
    titleAr: "دعم الأكاديمية · الدعم العام وبرنامج دعم الرسوم",
    snippetEn: "Contribute toward General Giving or the confidential Tuition Fund Program. Official payment receipts are issued; BCEA does not issue charitable tax receipts.",
    snippetAr: "ساهم في الدعم العام للأكاديمية أو برنامج دعم الرسوم الطلابية. يُصدر إيصال دفع رسمي فقط ولا تصدر إيصالات ضريبية.",
    href: "/support",
    keywords: "support school donate general giving tuition fund bursary scholarship sponsor student",
  },
  {
    id: "pub-news-newsletter",
    category: "News",
    titleEn: "News & Newsletter · School Newsletter Archive",
    titleAr: "الأخبار والنشرة · أرشيف النشرة المدرسية",
    snippetEn: "Read the latest School Newsletter, browse past issues, and read optional school stories from BC Egyptian Academy.",
    snippetAr: "اقرأ أحدث أعداد النشرة المدرسية وتصفح الأرشيف وأخبار الأكاديمية المصرية.",
    href: "/news",
    keywords: "news newsletter school newsletter archive stories updates subscribe",
  },
];

/**
 * STRICT PUBLIC-ONLY SEARCH INDEXER
 * Indexes ONLY published/active public academy content.
 * Never touches draft/scheduled CMS items, Board Minutes, Admin Users, Analytics, API keys, or Tickets.
 */
export function buildPublicSearchIndex(sources: PublicSearchSources): PublicSearchItem[] {
  const index: PublicSearchItem[] = [...STATIC_PUBLIC_FAQS_AND_POLICIES];

  // Active Academic Grade Levels
  sources.gradeLevels
    .filter((g) => g.active)
    .forEach((g) => {
      index.push({
        id: `grade-${g.id}`,
        category: "Program",
        titleEn: `${g.title_en} (${g.age_label_en})`,
        titleAr: `${g.title_ar} (${g.age_label_ar})`,
        snippetEn: g.summary_en,
        snippetAr: g.summary_ar,
        href: `/register?track=${g.target_track}`,
        keywords: `${g.title_en} ${g.title_ar} ${g.age_label_en} ${g.summary_en} ${g.target_track}`,
      });
    });

  // Published Academic Programs ONLY
  sources.programs
    .filter((p) => p.status === "published")
    .forEach((p) => {
      index.push({
        id: `prog-${p.id}`,
        category: "Program",
        titleEn: p.title.en,
        titleAr: p.title.ar,
        snippetEn: p.summary.en,
        snippetAr: p.summary.ar,
        href: "/programs",
        keywords: `${p.title.en} ${p.title.ar} ${p.ageOrGrade.en} ${p.summary.en}`,
      });
    });

  // Curriculum Modules
  CURRICULUM_MODULES.forEach((m) => {
    const trackLabel = CURRICULUM_TRACK_LABELS[m.track];
    index.push({
      id: `cur-${m.module_id}`,
      category: "Curriculum",
      titleEn: m.title.en,
      titleAr: m.title.ar,
      snippetEn: `${trackLabel.en} · ${m.recommended_age_or_grade} · ${m.summary.en}`,
      snippetAr: `${trackLabel.ar} · ${m.recommended_age_or_grade} · ${m.summary.ar}`,
      href: "/about/curriculum",
      keywords: `${m.title.en} ${m.title.ar} ${trackLabel.en} ${trackLabel.ar} ${m.recommended_age_or_grade} ${m.summary.en}`,
    });
  });

  // Published Public Calendar Events ONLY
  sources.publicCalendar.forEach((ev) => {
    const dateStr = ev.start_datetime.slice(0, 10);
    index.push({
      id: `evt-${ev.event_id}`,
      category: "Event",
      titleEn: ev.title.en,
      titleAr: ev.title.ar,
      snippetEn: `${dateStr} · ${ev.description.en}`,
      snippetAr: `${dateStr} · ${ev.description.ar}`,
      href: "/about/calendar",
      keywords: `${ev.title.en} ${ev.title.ar} ${dateStr} ${ev.category} ${ev.location} ${ev.description.en}`,
    });
  });

  // Published Newsroom Articles ONLY
  sources.articles
    .filter((a) => a.status === "published")
    .forEach((a) => {
      index.push({
        id: `news-${a.id}`,
        category: "News",
        titleEn: a.title.en,
        titleAr: a.title.ar,
        snippetEn: a.excerpt.en,
        snippetAr: a.excerpt.ar,
        href: `/news/${a.slug}`,
        keywords: `${a.title.en} ${a.title.ar} ${a.excerpt.en} ${a.category} ${a.slug}`,
      });
    });

  // Published Digital Study Packs ONLY (when enabled)
  if (LAUNCH_FLAGS.studyPacksEnabled) {
    sources.studyPacks
      .filter((pk) => pk.status === "published")
      .forEach((pk) => {
        index.push({
          id: `pack-${pk.id}`,
          category: "Resource",
          titleEn: pk.title.en,
          titleAr: pk.title.ar,
          snippetEn: `${pk.price_cad > 0 ? `$${pk.price_cad} CAD` : "Free Printable"} · ${pk.description.en}`,
          snippetAr: `${pk.price_cad > 0 ? `$${pk.price_cad} كندي` : "مجاني"} · ${pk.description.ar}`,
          href: "/resources",
          keywords: `${pk.title.en} ${pk.title.ar} ${pk.description.en} study pack pdf tajweed exam`,
        });
      });
  }

  // Published Student Learning Activities / Games ONLY
  sources.arcadeGames
    .filter((g) => g.status === "published")
    .forEach((g) => {
      index.push({
        id: `act-${g.id}`,
        category: "Resource",
        titleEn: g.title_en,
        titleAr: g.title_ar,
        snippetEn: `${g.age_range} · ${g.description_en}`,
        snippetAr: `${g.age_range} · ${g.description_ar}`,
        href: "/games",
        keywords: `${g.title_en} ${g.title_ar} ${g.description_en} ${g.category} ${g.age_range}`,
      });
    });

  // Published Community Sponsors & Sadaqah Tiers ONLY
  sources.sponsors
    .filter((s) => s.status === "published")
    .forEach((s) => {
      index.push({
        id: `spon-${s.id}`,
        category: "Partner",
        titleEn: s.business_name,
        titleAr: s.business_name,
        snippetEn: `${s.category} · ${s.tagline.en}`,
        snippetAr: `${s.category} · ${s.tagline.ar}`,
        href: "/sponsors",
        keywords: `${s.business_name} ${s.category} ${s.tier} ${s.tagline.en} sponsor partner`,
      });
    });

  sources.sadaqahTiers
    .filter((t) => t.active)
    .forEach((t) => {
      index.push({
        id: `sad-${t.id}`,
        category: "Partner",
        titleEn: t.title_en,
        titleAr: t.title_ar,
        snippetEn: `$${t.suggested_cad} CAD · ${t.description_en}`,
        snippetAr: `$${t.suggested_cad} كندي · ${t.description_ar}`,
        href: "/support",
        keywords: `${t.title_en} ${t.title_ar} ${t.description_en} support school general giving tuition fund`,
      });
    });

  // Public School Team & Board Members (names published on /about/team)
  FACULTY_MEMBERS.forEach((f) => {
    index.push({
      id: `team-${f.member_id}`,
      category: "FAQ",
      titleEn: `${f.full_name} · ${f.role_title.en}`,
      titleAr: `${f.full_name} · ${f.role_title.ar}`,
      snippetEn: f.bio.en,
      snippetAr: f.bio.ar,
      href: "/about/team",
      keywords: `${f.full_name} ${f.role_title.en} ${f.role_title.ar} team faculty leadership supervisor`,
    });
  });

  BOARD_MEMBERS.forEach((b, i) => {
    index.push({
      id: `board-pub-${i}`,
      category: "FAQ",
      titleEn: `${b.name} (${b.role.en})`,
      titleAr: `${b.name} (${b.role.ar})`,
      snippetEn: "BC Egyptian Academy Board of Directors & School Governance.",
      snippetAr: "مجلس إدارة الأكاديمية المصرية في كولومبيا البريطانية.",
      href: "/about/team",
      keywords: `${b.name} board directors governance school team`,
    });
  });

  return index;
}

export function searchPublicIndex(
  index: PublicSearchItem[],
  rawQuery: string,
  limit = 10,
): PublicSearchItem[] {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return [];
  const terms = q.split(/\s+/).filter(Boolean);

  const scored: Array<{ item: PublicSearchItem; score: number }> = [];
  for (const item of index) {
    const titleHay = `${item.titleEn} ${item.titleAr}`.toLowerCase();
    const fullHay = `${titleHay} ${item.snippetEn} ${item.snippetAr} ${item.keywords}`.toLowerCase();

    let score = 0;
    let allTermsPresent = true;
    for (const term of terms) {
      if (titleHay.includes(term)) {
        score += 12;
      } else if (fullHay.includes(term)) {
        score += 4;
      } else {
        allTermsPresent = false;
      }
    }
    if (allTermsPresent && score > 0) {
      if (titleHay.startsWith(q)) score += 10;
      scored.push({ item, score });
    }
  }

  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((s) => s.item);
}
