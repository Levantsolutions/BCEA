import type {
  AcademicGradeLevel,
  CleanArcadeGame,
  CmsArticle,
  CmsProgramItem,
  CmsSponsorCampaign,
  CmsStudyPack,
  SadaqahTier,
  SponsorTierPlan,
} from "@/types/bcea";
import type { CalendarEvent } from "@/lib/schemas";
import { siteConfig } from "@/config/siteConfig";
import { OPEN_POSITIONS } from "@/data/careers";

/**
 * STRICT PUBLIC-ONLY KNOWLEDGE BOUNDARY
 * This type intentionally EXCLUDES all internal/admin collections:
 *  - NO Board Meetings / Minutes / Quorum / Resolutions
 *  - NO Admin Users / Passwords / RBAC roles
 *  - NO Analytics Telemetry / IP / Visitor counts
 *  - NO Draft or Scheduled unpublished CMS items
 *  - NO Event Planner internal budgets or volunteer rosters
 *  - NO Other visitors' registrations or support tickets
 */
export interface PublicKnowledgeSource {
  gradeLevels: AcademicGradeLevel[];
  programs: CmsProgramItem[];
  articles: CmsArticle[];
  publicCalendar: CalendarEvent[];
  sponsors: CmsSponsorCampaign[];
  sponsorPlans: SponsorTierPlan[];
  sadaqahTiers: SadaqahTier[];
  studyPacks: CmsStudyPack[];
  arcadeGames: CleanArcadeGame[];
  publicTokens: {
    CONTACT_EMAIL: string;
    ACADEMY_PHONE: string;
    TERM_DATES: string;
    CLASS_SCHEDULE_HOURS: string;
    NEXT_TERM_STATUS: string;
  };
}

export interface AssistantReply {
  text: string;
  links: { label: string; href: string }[];
  suggestTicket?: boolean;
  suggestedTopic?: string;
}

/**
 * Hard Security Wall: detects requests attempting to probe internal/admin/private records.
 */
export function isInternalRestrictedQuery(q: string): boolean {
  const blocked = [
    /\bboard\s+(minutes|meeting|mom|quorum|resolution|vote|portal)\b/i,
    /\b(admin|staff|super\s*admin)\s+(password|login|credential|user|rbac|account|email)\b/i,
    /\b(analytics|telemetry|pageviews|visitor\s+ip|bounce\s+rate|unique\s+visitors)\b/i,
    /\b(draft|unpublished|scheduled)\s+(article|post|news|cms|content)\b/i,
    /\b(internal\s+budget|vendor\s+fee\s+paid|volunteer\s+list|event\s+planner\s+budget)\b/i,
    /\b(other\s+families|other\s+students|student\s+records|support\s+tickets|inbox|tickets\s+list)\b/i,
    /(محضر|محاضر\s*مجلس|كلمة\s*المرور|بيانات\s*المستخدمين|مسودات|الميزانية\s*الداخلية|تذاكر\s*الآخرين)/i,
  ];
  return blocked.some((rx) => rx.test(q));
}

function isArabicText(text: string): boolean {
  return /[\u0600-\u06FF]/.test(text);
}

/**
 * Deterministic Zero-API-Key Bilingual Retrieval & Structured Response Engine.
 * Reads ONLY sanitized, published public academy content.
 */
export function answerPublicQuery(
  rawQuery: string,
  locale: "en" | "ar",
  source: PublicKnowledgeSource,
): AssistantReply {
  const q = rawQuery.trim();
  const useAr = locale === "ar" || isArabicText(q);
  const low = q.toLowerCase();

  // Filter defensively again so unpublished records can NEVER enter responses
  const activeGrades = source.gradeLevels.filter((g) => g.active).sort((a, b) => a.order - b.order);
  const livePrograms = source.programs.filter((p) => p.status === "published");
  const liveArticles = source.articles.filter((a) => a.status === "published");
  const livePlans = source.sponsorPlans.filter((p) => p.active);
  const liveSadaqah = source.sadaqahTiers.filter((s) => s.active);
  const liveGames = source.arcadeGames.filter((g) => g.status === "published");

  const email =
    source.publicTokens.CONTACT_EMAIL ||
    siteConfig.tokens.CONTACT_EMAIL.value ||
    "administration@bcegyptianacademy.org";
  const phone =
    source.publicTokens.ACADEMY_PHONE ||
    siteConfig.tokens.ACADEMY_PHONE.value ||
    "+1 778-879-4362";
  const hours = source.publicTokens.CLASS_SCHEDULE_HOURS || "Sundays, 11:00 am – 3:00 pm";
  const term = source.publicTokens.TERM_DATES || "2026–2027";

  // 1. HARD SECURITY WALL · Internal / Backend / Private Data Refusal
  if (isInternalRestrictedQuery(q)) {
    return {
      text: useAr
        ? "أعتذر، أنا مساعد عام مخصص للإجابة على الاستفسارات العامة حول برامج الأكاديمية المصرية، المنهج، ساعات الثانوية المعتمدة، التقويم الدراسي، والتسجيل فقط. لا أملك صلاحية الوصول إلى السجلات الإدارية الداخلية أو محاضر مجلس الإدارة أو بيانات الأسر الأخرى. إذا كان لديك استفسار رسمي للإدارة، يسعدني إنشاء تذكرة متابعة لفريق الأكاديمية."
        : "I can only assist with publicly published BC Egyptian Academy information, such as our programs, grades, BC High School Credit, academic calendar, registration, and community partnerships. I do not have access to internal administration records, Board minutes, unpublished drafts, analytics, or other families' inquiries. If you need direct office assistance, I can help create a follow-up ticket for the BCEA team.",
      links: [{ label: useAr ? "تواصل مع الإدارة" : "Contact the Office", href: "/contact" }],
      suggestTicket: true,
      suggestedTopic: "General / Principal's Office",
    };
  }

  // 2. Direct request to speak with team / create ticket / custom tuition or transfer evaluation
  if (
    /(speak\s+with|talk\s+to|human|office\s+team|ticket|tuition\s+fee|how\s+much\s+does|cost|price\s+of\s+school|bursary\s+application|transfer\s+evaluation|financial\s+aid|discount|sibling)/i.test(
      low,
    ) ||
    /(التواصل\s*مع\s*فريق|تذكرة|الرسوم\s*الدراسية|التكلفة|خصم\s*الأشقاء|منحة|تحويل\s*طالب|مقابلة\s*الإدارة)/i.test(q)
  ) {
    return {
      text: useAr
        ? `يسعد فريق الأكاديمية المصرية في سري بمساعدتك شخصياً! لتفاصيل الرسوم الدراسية المحدثة، تقييم نقل الطلاب، أو طلبات برنامج دعم الرسوم الطلابية، يمكنك التواصل مع إدارتنا (${email} · ${phone}).`
        : `Our Surrey academy office is happy to help you directly! For confirmed term tuition schedules, placement questions, sibling arrangements, or confidential Tuition Fund Program support, reach our office directly (${email} · ${phone}) or open a contact inquiry.`,
      links: [
        { label: useAr ? "بدء التسجيل الإلكتروني" : "Start Registration", href: "/register" },
        { label: useAr ? "دعم الأكاديمية وبرنامج دعم الرسوم" : "Support Our School & Tuition Fund", href: "/support" },
      ],
      suggestTicket: true,
      suggestedTopic: /(bursary|tuition|discount|transfer|رسوم|منحة|تحويل)/i.test(q)
        ? "Admissions & Grades"
        : "General / Principal's Office",
    };
  }

  // 3. BC Ministry High School Credit
  if (
    /(bc\s*credit|high\s*school\s*credit|ministry|grade\s*11|grade\s*12|equivalency|graduation\s*credit|exam)/i.test(low) ||
    /(ساعات\s*الثانوية|الثانوية\s*المعتمدة|الوزارة|معادلة|الصف\s*(11|12|١١|١٢)|امتحان)/i.test(q)
  ) {
    const bcExams = source.publicCalendar.filter((e) => e.category === "bc_credit_exam");
    const examSummary = bcExams
      .slice(0, 2)
      .map((e) => `${useAr ? e.title.ar : e.title.en} (${e.start_datetime.slice(0, 10)})`)
      .join(" · ");
    return {
      text: useAr
        ? `تقدم الأكاديمية المصرية مساراً معتمداً من وزارة التعليم في كولومبيا البريطانية للغة العربية كلغة ثانية (معادلة الصف الحادي عشر فقط)، ويستعد له الطلاب في الصفوف ٩–١٢ كل يوم أحد (${hours}) في مركز إنفرغاري بسري.${examSummary ? ` المواعيد القادمة للامتحانات: ${examSummary}.` : ""}`
        : `BC Egyptian Academy offers an accredited BC Ministry High School Credit Arabic pathway (Grade 11 second-language equivalency only) designed for Grades 9–12 students. Classes meet ${hours} at Invergarry Adult Education Centre in Surrey.${examSummary ? ` Key scheduled assessments: ${examSummary}.` : ""} For placement questions, our teachers assess new students on the first day and place them in the right class.`,
      links: [
        { label: useAr ? "استكشف المنهج وساعات الثانوية" : "Explore Curriculum & BC Credit", href: "/about/curriculum?tab=bc_high_school_credit" },
        { label: useAr ? "التسجيل في مسار الساعات المعتمدة" : "Register for BC Credit", href: "/register?track=bc_high_school_credit" },
      ],
    };
  }

  // 4. Grades, Levels, Age Groups & Adult Program
  if (
    /(grade|level|pre-?k|kindergarten|elementary|middle|adult|age|curriculum|program|quran|islamic|tajweed)/i.test(low) ||
    /(صفوف|مستويات|روضة|ابتدائي|إعدادي|برنامج\s*الكبار|الكبار|البرامج|قرآن|تجويد|دراسات\s*إسلامية|منهج)/i.test(q)
  ) {
    const gradeList = activeGrades
      .map((g) => (useAr ? `${g.title_ar} (${g.age_label_ar})` : `${g.title_en} (${g.age_label_en})`))
      .join(" · ");
    return {
      text: useAr
        ? `نقدم ٦ مراحل تعليمية متدرجة تغطي ${livePrograms.length} ركائز أكاديمية (اللغة العربية، معادلة الصف الحادي عشر المعتمدة، القرآن الكريم والدراسات الإسلامية، وبرنامج الكبار): ${gradeList}. تُعقد الحصص ${hours}. يقيّم معلمونا الطلاب الجدد في اليوم الأول ويضعونهم في الفصل المناسب.`
        : `We offer ${activeGrades.length} structured stages across ${livePrograms.length} core pillars (K–12 Arabic, Grade 11 BC Ministry Credit preparation, Quran & Islamic Studies, and our Adult Program): ${gradeList}. Classes run ${hours} in Surrey, BC. Not sure which level? Our teachers assess new students on the first day and place them in the right class.`,
      links: [
        { label: useAr ? "استعراض البرامج الأكاديمية" : "View All Programs", href: "/programs" },
        { label: useAr ? "الإطار المنهجي للصفوف" : "Grades & Curriculum", href: "/about/curriculum" },
        { label: useAr ? "افتح التسجيل" : "Open Registration", href: "/register" },
      ],
    };
  }

  // 5. Upcoming School Events & Calendar
  if (
    /(event|calendar|bazaar|ramadan|eid|holiday|when\s+do\s+classes|start\s+date|term|schedule|quran\s+competition)/i.test(low) ||
    /(فعالية|فعاليات|تقويم|بازار|رمضان|عيد|عطلة|موعد|مواعيد|متى\s*تبدأ|مسابقة\s*القرآن)/i.test(q)
  ) {
    const now = Date.now();
    const upcoming = [...source.publicCalendar]
      .filter((e) => new Date(e.start_datetime).getTime() >= now - 86_400_000)
      .sort((a, b) => new Date(a.start_datetime).getTime() - new Date(b.start_datetime).getTime())
      .slice(0, 3);
    const list = (upcoming.length ? upcoming : source.publicCalendar.slice(0, 3))
      .map((e) => `• ${e.start_datetime.slice(0, 10)}: ${useAr ? e.title.ar : e.title.en}`)
      .join("\n");
    return {
      text: useAr
        ? `مواعيد الدراسة المعتادة هي ${hours} (الفصل ${term}). أبرز الفعاليات القادمة في تقويم الأكاديمية:\n${list}`
        : `Regular Surrey classes meet ${hours} (${term} term). Here are the next highlights on our Academic Calendar:\n${list}`,
      links: [
        { label: useAr ? "عرض التقويم الكامل (.ics)" : "View Academic Calendar", href: "/about/calendar" },
      ],
    };
  }

  // 6. Sponsors & Support Our School
  if (
    /(sponsor|partner|advertise|business|patron|sadaqah|donate|charity|bursary|support|tuition\s*fund|halal)/i.test(low) ||
    /(رعاية|راع|شريك|شراكة|إعلان|شركتي|دعم\s*الأكاديمية|تبرع|كفالة\s*طالب|دعم\s*الرسوم)/i.test(q)
  ) {
    const tierSummary = livePlans
      .map((p) => `${useAr ? p.name_ar : p.name_en}: $${p.price_cad} CAD/${p.interval === "annual" ? "yr" : "mo"}`)
      .join(" · ");
    const supportSummary = liveSadaqah
      .map((s) => `${useAr ? s.title_ar : s.title_en} ($${s.suggested_cad} CAD)`)
      .join(" · ");
    return {
      text: useAr
        ? `تراجع الأكاديمية جميع طلبات الرعاية للتحقق من توافقها مع إرشاداتنا الأسرية. باقات الرعاية المتاحة: ${tierSummary}. كما يمكنك المساهمة في دعم الأكاديمية (${supportSummary})؛ ويُصدر إيصال دفع رسمي فقط ولا تصدر إيصالات ضريبية.`
        : `BCEA reviews all community sponsor submissions for alignment with our family-friendly guidelines. Sponsorship packages: ${tierSummary}. Community members can also contribute to Support Our School (${supportSummary}); official payment receipts are issued and BCEA does not issue charitable tax receipts.`,
      links: [
        { label: useAr ? "رعاة المجتمع وباقات الرعاية" : "Community Sponsors & Packages", href: "/sponsors" },
        { label: useAr ? "دعم الأكاديمية" : "Support Our School", href: "/support" },
      ],
      suggestTicket: true,
      suggestedTopic: "Sponsorship & Partners",
    };
  }

  // 7. Location, Hours, History & Contact
  if (
    /(where|location|address|surrey|invergarry|hours|time|phone|email|contact|1976|history|about)/i.test(low) ||
    /(أين|عنوان|موقع|سري|إنفرغاري|ساعات|هاتف|بريد|تواصل|تاريخ|١٩٧٦|عن\s*الأكاديمية)/i.test(q)
  ) {
    return {
      text: useAr
        ? `تخدم الأكاديمية المصرية في كولومبيا البريطانية أسر مدينة سري منذ عام ١٩٧٦. موقع الحرم الدراسي: مركز إنفرغاري للتعليم، ١٢٧٧٢ شارع ٨٨، سري، كولومبيا البريطانية (${hours}). للتواصل المباشر: ${email} أو ${phone}.`
        : `Serving Surrey families since 1976, BC Egyptian Academy meets at Invergarry Adult Education Centre, 12772 88 Ave, Surrey, BC (${hours}). You can reach our administration office at ${email} or ${phone}.`,
      links: [
        { label: useAr ? "عن الأكاديمية وتراثنا" : "About BCEA", href: "/about" },
        { label: useAr ? "صفحة التواصل والخريطة" : "Contact & Directions", href: "/contact" },
      ],
    };
  }

  // 8. Games / News & Newsletter / Registration / Careers / Privacy
  if (/(game|arcade|activity|activities|ألعاب|أنشطة)/i.test(q)) {
    return {
      text: useAr
        ? `نقدم ${liveGames.length} أنشطة وألعاب تعليمية آمنة وخالية من الإعلانات عبر CleanArcade.com للغة العربية والدراسات الإسلامية والحساب.`
        : `We offer ${liveGames.length} modest, ad-free educational games via CleanArcade.com covering Arabic, Islamic studies, and math.`,
      links: [
        { label: useAr ? "أنشطة وألعاب الطلاب" : "Student Learning Games", href: "/games" },
      ],
    };
  }

  if (/(news|newsletter|bulletin|أخبار|نشرة)/i.test(q)) {
    const latest = liveArticles[0];
    return {
      text: useAr
        ? `تضم صفحة الأخبار والنشرة أحدث أعداد النشرة المدرسية والأرشيف وأخبار الأكاديمية.${latest ? ` أحدث قصة: «${latest.title.ar}».` : ""}`
        : `Our News & Newsletter page displays the latest School Newsletter, past issues, and optional school stories.${latest ? ` Latest story: “${latest.title.en}”.` : ""}`,
      links: [
        { label: useAr ? "الأخبار والنشرة" : "News & Newsletter", href: "/news" },
      ],
    };
  }

  if (/(register|enroll|apply|admission|تسجيل|التحاق|قبول)/i.test(q)) {
    return {
      text: useAr
        ? `التسجيل مفتوح حالياً للعام الدراسي ${term}! يتيح نموذج التسجيل الإلكتروني تسجيل عدة أبناء في طلب واحد مع موافقة التصوير وبيانات الوالدين وجهة الاستلام، ويقيّم معلمونا الطلاب الجدد في اليوم الأول لوضعهم في الفصل المناسب.`
        : `Registration is open for ${term}! Our multi-child online registration form lets families enroll all children in one submission (K–12 Arabic, Grade 11 BC Credit preparation, Quran & Islamic Studies, or Adult Program). Our teachers assess new students on the first day and place them in the right class.`,
      links: [
        { label: useAr ? "ابدأ التسجيل الآن" : "Start Registration", href: "/register" },
        { label: useAr ? "استعرض البرامج" : "Explore Programs", href: "/programs" },
      ],
    };
  }

  if (/(career|teach|job|volunteer|privacy|pipa|confidential|وظائف|معلم|تطوع|خصوصية|سرية)/i.test(q)) {
    const links: { label: string; href: string }[] = [
      { label: useAr ? "سياسة السرية والخصوصية" : "Confidentiality & Privacy", href: "/about/confidentiality" },
    ];
    if (OPEN_POSITIONS.length > 0) {
      links.unshift({ label: useAr ? "الوظائف والتدريس" : "Careers & Teaching", href: "/careers" });
    }
    return {
      text: useAr
        ? "نلتزم بقانون حماية الخصوصية في كولومبيا البريطانية (BC PIPA) وموافقة أولياء الأمور الصريحة على التصوير، ويمكنكم مراجعة بيانات مسؤول الخصوصية في صفحة السرية والخصوصية."
        : "BCEA aligns with BC PIPA privacy standards, collects explicit Yes/No parent photo consent during registration, and publishes Privacy Officer contact details on our Confidentiality & Privacy page.",
      links,
    };
  }

  // Fallback for open-ended / specific family questions -> encourage follow-up ticket!
  return {
    text: useAr
      ? `شكراً لتواصلك مع الأكاديمية المصرية في كولومبيا البريطانية! للإجابة بدقة على استفسارك المحدد، أنصح بإنشاء تذكرة متابعة قصيرة هنا ليتواصل معك فريق إدارتنا في سري مباشرة مع إرفاق ملخص محادثتنا تلقائياً.`
      : `Thank you for reaching out to BC Egyptian Academy! Because your question may need a tailored answer from our Surrey administration office, you can create a quick follow-up ticket right inside this chat, and your question and conversation context will go straight to our team.`,
    links: [
      { label: useAr ? "استكشف البرامج" : "Explore Programs", href: "/programs" },
      { label: useAr ? "بوابة التسجيل" : "Open Registration", href: "/register" },
    ],
    suggestTicket: true,
    suggestedTopic: "General / Principal's Office",
  };
}
