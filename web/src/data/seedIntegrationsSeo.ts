import type {
  FooterCreditConfig,
  GranularPermissionKey,
  IntegrationsConfig,
  Role,
  SeoMetaConfig,
  SiteFooterConfig,
  SiteHeaderConfig,
} from "@/types/bcea";
import { DEFAULT_VISUAL_WORKFLOWS } from "./visualWorkflowCatalog";

export const ALL_GRANULAR_PERMISSIONS: Array<{
  key: GranularPermissionKey;
  label: string;
  group: "Content & Site" | "Operations & Community" | "Brand & Growth" | "Governance & APIs";
}> = [
  { key: "homepage_layout", label: "Homepage & page layout", group: "Content & Site" },
  { key: "pages_menus", label: "Pages & menus", group: "Content & Site" },
  { key: "programs_grades", label: "Academic programs & grades", group: "Content & Site" },
  { key: "newsroom_newsletter", label: "Newsroom & newsletter", group: "Content & Site" },
  { key: "events_calendar", label: "School events & calendar", group: "Operations & Community" },
  { key: "sponsors_support", label: "Sponsors & ethical support", group: "Operations & Community" },
  { key: "tickets_inbox", label: "Visitor tickets inbox", group: "Operations & Community" },
  { key: "board_portal", label: "Board portal & minutes", group: "Operations & Community" },
  { key: "brand_media", label: "Brand Hub & media library", group: "Brand & Growth" },
  { key: "theme_colors", label: "Theme & colours", group: "Brand & Growth" },
  { key: "seo_meta", label: "SEO & meta", group: "Brand & Growth" },
  { key: "site_text_faq", label: "Site text & FAQ", group: "Brand & Growth" },
  { key: "publishing", label: "Publishing (save, schedule, publish)", group: "Governance & APIs" },
  { key: "integrations_workflows", label: "Integrations & workflows", group: "Governance & APIs" },
  { key: "ai_connectors", label: "AI connectors & API keys", group: "Governance & APIs" },
  { key: "analytics_reports", label: "Analytics & reports (CSV export)", group: "Governance & APIs" },
  { key: "users_access", label: "Users & access", group: "Governance & APIs" },
  { key: "audit_log", label: "Audit log", group: "Governance & APIs" },
];

export const ROLE_GRANULAR_PRESETS: Record<Role, GranularPermissionKey[]> = {
  super_admin: ALL_GRANULAR_PERMISSIONS.map((p) => p.key),
  website_manager: [
    "homepage_layout",
    "pages_menus",
    "programs_grades",
    "newsroom_newsletter",
    "sponsors_support",
    "tickets_inbox",
    "brand_media",
    "seo_meta",
    "site_text_faq",
    "publishing",
    "analytics_reports",
  ],
  events_coordinator: [
    "events_calendar",
    "tickets_inbox",
    "newsroom_newsletter",
    "analytics_reports",
  ],
  board_member: ["board_portal", "analytics_reports"],
  custom: ["homepage_layout", "newsroom_newsletter"],
};

export const DEFAULT_FOOTER_CREDIT: FooterCreditConfig = {
  enabled: true,
  labelEn: "Developed & designed by",
  labelAr: "تم التصميم والتطوير بواسطة",
  agencyName: "Levant Digital Solutions",
  agencyUrl: "https://ldsolutions.ai",
};

export const DEFAULT_HEADER_CONFIG: SiteHeaderConfig = {
  campusBadgeEn: "12772 88 Ave, Surrey, BC",
  campusBadgeAr: "١٢٧٧٢ شارع ٨٨، سري، كولومبيا البريطانية",
  termStatusEn: "Registration open · 2026–27",
  termStatusAr: "التسجيل مفتوح ٢٠٢٦–٢٠٢٧",
  sponsorLinkLabelEn: "Become a Sponsor",
  sponsorLinkLabelAr: "كن راعياً",
  sponsorLinkUrl: "/sponsors",
  showSponsorLink: true,
  loginLabelEn: "Login",
  loginLabelAr: "دخول",
  primaryCtaLabelEn: "Apply / Register",
  primaryCtaLabelAr: "قدّم / سجّل",
  primaryCtaUrl: "/register",
  navItems: [
    { id: "home", labelEn: "Home", labelAr: "الرئيسية", href: "/", visible: true, order: 1 },
    { id: "about", labelEn: "About", labelAr: "عن الأكاديمية", href: "/about", visible: true, order: 2 },
    { id: "programs", labelEn: "Programs", labelAr: "البرامج", href: "/programs", visible: true, order: 3 },
    { id: "news", labelEn: "News & Newsletter", labelAr: "الأخبار والنشرة", href: "/news", visible: true, order: 4 },
    { id: "sponsors", labelEn: "Sponsors", labelAr: "الرعاة", href: "/sponsors", visible: true, order: 5 },
    { id: "contact", labelEn: "Contact", labelAr: "تواصل", href: "/contact", visible: true, order: 6 },
  ],
};

export const DEFAULT_FOOTER_CONFIG: SiteFooterConfig = {
  missionEn:
    "A multicultural weekend academy in Surrey, BC dedicated to Arabic language, Quranic & Islamic studies, and accredited BC High School Credit, serving families since 1976.",
  missionAr:
    "أكاديمية أسبوعية متعددة الثقافات في سري، كولومبيا البريطانية، متخصصة في اللغة العربية والقرآن والدراسات الإسلامية وساعات الثانوية المعتمدة، نخدم الأسر منذ ١٩٧٦.",
  addressEn: "Invergarry Adult Education Centre, 12772 88 Ave, Surrey, BC V3W 3J9, Canada",
  addressAr: "مركز إنفرغاري لتعليم الكبار، ١٢٧٧٢ شارع ٨٨، سري، كولومبيا البريطانية V3W 3J9، كندا",
  contactEmail: "administration@bcegyptianacademy.org",
  contactPhone: "+1 778-879-4362",
  socialHeadingEn: "Connect With BCEA",
  socialHeadingAr: "تابع الأكاديمية",
  columns: [
    {
      id: "academy",
      titleEn: "Academy",
      titleAr: "الأكاديمية",
      links: [
        { id: "f-home", href: "/", labelEn: "Home", labelAr: "الرئيسية" },
        { id: "f-about", href: "/about", labelEn: "About Us", labelAr: "عن الأكاديمية" },
        { id: "f-team", href: "/about/team", labelEn: "School Team", labelAr: "فريق المدرسة" },
        { id: "f-curr", href: "/about/curriculum", labelEn: "Curriculum", labelAr: "المنهج الدراسي" },
        { id: "f-gal", href: "/about/gallery", labelEn: "Gallery", labelAr: "معرض الصور" },
        { id: "f-cal", href: "/about/calendar", labelEn: "Calendar", labelAr: "التقويم الدراسي" },
        { id: "f-conf", href: "/about/confidentiality", labelEn: "Confidentiality", labelAr: "السرية والخصوصية" },
      ],
    },
    {
      id: "programs",
      titleEn: "Programs & Community",
      titleAr: "البرامج والمجتمع",
      links: [
        { id: "f-prog", href: "/programs", labelEn: "Programs", labelAr: "البرامج" },
        { id: "f-games", href: "/games", labelEn: "Games", labelAr: "الألعاب" },
        { id: "f-learn", href: "/learn", labelEn: "Interactive Learning Hub", labelAr: "المركز التفاعلي" },
        { id: "f-news", href: "/news", labelEn: "News & Newsletter", labelAr: "الأخبار والنشرة" },
        { id: "f-res", href: "/resources", labelEn: "Digital Study Packs", labelAr: "حزم الدراسة الرقمية" },
        { id: "f-comm", href: "/community", labelEn: "Surrey Family Bulletin", labelAr: "لوحة الأسر وورش العمل" },
        { id: "f-spon", href: "/sponsors", labelEn: "Become a Sponsor", labelAr: "كن راعياً" },
        { id: "f-supp", href: "/support", labelEn: "Sadaqah Jariyah Fund", labelAr: "صندوق الصدقة الجارية" },
      ],
    },
    {
      id: "actions",
      titleEn: "Actions & Portals",
      titleAr: "الإجراءات والبوابات",
      links: [
        { id: "f-car", href: "/careers", labelEn: "Careers & Teaching", labelAr: "الوظائف والتدريس" },
        { id: "f-con", href: "/contact", labelEn: "Contact Us", labelAr: "اتصل بنا" },
        {
          id: "f-login",
          href: "/login",
          labelEn: "Portal & Staff Login",
          labelAr: "دخول البوابة وبريد الموظفين",
          accent: true,
        },
      ],
    },
  ],
  copyrightEn: "© 2026–2027 BC Egyptian Academy for Arabic and Islamic Studies. All rights reserved.",
  copyrightAr: "© ٢٠٢٦–٢٠٢٧ الأكاديمية المصرية للغة العربية والدراسات الإسلامية في كولومبيا البريطانية. جميع الحقوق محفوظة.",
  confidentialityLabelEn: "Confidentiality Policy",
  confidentialityLabelAr: "سياسة السرية",
  confidentialityUrl: "/about/confidentiality",
  privacyNoticeEn: "Privacy-first, cookie-free analytics · No behavioral tracking",
  privacyNoticeAr: "تحليلات بلا ملفات تعريف ارتباط · بلا تتبع سلوكي",
};

export const DEFAULT_SEO_META: SeoMetaConfig = {
  titleTemplateEn: "%s | BC Egyptian Academy · Surrey, BC",
  titleTemplateAr: "%s | الأكاديمية المصرية في كولومبيا البريطانية",
  defaultDescriptionEn:
    "BC Egyptian Academy in Surrey, BC (Est. 1976): Accredited K–12 Arabic, BC High School Credit Arabic, Quran & Islamic Studies, and Adult Program.",
  defaultDescriptionAr:
    "الأكاديمية المصرية في سري (منذ ١٩٧٦): برامج معتمدة للغة العربية وساعات الثانوية المعتمدة والقرآن الكريم والدراسات الإسلامية وبرنامج الكبار.",
  focusKeywords: [
    "Arabic classes Surrey BC",
    "BC high school credit Arabic",
    "Islamic weekend school Surrey",
    "Quran classes Surrey BC",
    "Adult Arabic Greater Vancouver",
    "BC Egyptian Academy",
  ],
  canonicalBaseUrl: "https://bcegyptianacademy.org",
  ogImageUrl: "/assets/bcea/events/community-food-drive.jpg",
  pageOverrides: {
    "/": {
      titleEn: "BC Egyptian Academy | Arabic, Islamic Studies & BC High School Credit in Surrey",
      titleAr: "الأكاديمية المصرية في كولومبيا البريطانية | العربية وساعات الثانوية المعتمدة",
      descriptionEn:
        "Serving Surrey families since 1976 with structured K–12 Arabic, accredited BC High School Credit, Quranic Studies, and our Adult Program.",
      descriptionAr:
        "نخدم أسر سري منذ ١٩٧٦ ببرامج معتمدة في اللغة العربية وساعات الثانوية والقرآن الكريم وبرنامج الكبار.",
      noindex: false,
    },
    "/about": {
      titleEn: "About BC Egyptian Academy · Heritage Since 1976",
      titleAr: "عن الأكاديمية المصرية · إرث تعليمي منذ ١٩٧٦",
      descriptionEn: "Discover our Surrey campus at Invergarry Adult Education Centre, governance, and 50-year educational legacy.",
      descriptionAr: "تعرّف على حرمنا الدراسي في مركز إنفرغاري بسري وإرثنا التعليمي منذ ١٩٧٦.",
      noindex: false,
    },
    "/programs": {
      titleEn: "Academic Programs · K–12 Arabic, BC Credit, Quran & Adult Program",
      titleAr: "البرامج الأكاديمية · العربية وساعات الثانوية والقرآن وبرنامج الكبار",
      descriptionEn: "Explore BCEA's four core academic pillars taught Sundays in Surrey, BC.",
      descriptionAr: "استكشف ركائز الأكاديمية الأربع كل يوم أحد في سري.",
      noindex: false,
    },
    "/about/curriculum": {
      titleEn: "Curriculum & BC Ministry High School Credit Equivalency",
      titleAr: "الإطار المنهجي ومعادلة ساعات الثانوية المعتمدة",
      descriptionEn: "Grade-by-grade learning milestones from Pre-K through Grade 12 BC Credit and Adult Arabic.",
      descriptionAr: "معايير التعلّم المتدرجة من الروضة حتى الصف الثاني عشر وبرنامج الكبار.",
      noindex: false,
    },
    "/about/calendar": {
      titleEn: "2026–2027 Academic Calendar & Surrey School Events",
      titleAr: "التقويم الأكاديمي ٢٠٢٦–٢٠٢٧ وفعاليات المدرسة",
      descriptionEn: "Term dates, BC Credit exam dates, Annual Quran Competition, Ramadan & Eid Bazaar schedule.",
      descriptionAr: "مواعيد الفصول والامتحانات ومسابقة القرآن وبازار رمضان والعيد.",
      noindex: false,
    },
    "/news": {
      titleEn: "Academy Newsroom & Weekly Surrey Family Bulletin",
      titleAr: "غرفة الأخبار والنشرة الأسبوعية للأكاديمية",
      descriptionEn: "Student milestones, Quran competition stories, and BC High School Credit updates.",
      descriptionAr: "قصص الطلاب ومسابقات القرآن وتحديثات ساعات الثانوية المعتمدة.",
      noindex: false,
    },
    "/sponsors": {
      titleEn: "Community Partners & Ethical Patronage Media Kit",
      titleAr: "شركاء المجتمع والملف الإعلامي للرعاة",
      descriptionEn: "Partner ethically with Surrey's oldest Arabic & Islamic academy under the BCEA Ethical Partner Charter.",
      descriptionAr: "شراكة مجتمعية أخلاقية تدعم الطلاب وفق الميثاق الأخلاقي للأكاديمية.",
      noindex: false,
    },
    "/register": {
      titleEn: "Online Student Registration · 2026–2027 Academic Year",
      titleAr: "التسجيل الإلكتروني للطلاب · العام الدراسي ٢٠٢٦–٢٠٢٧",
      descriptionEn: "Guided 4-step enrollment for Pre-K–Grade 12 Arabic, BC High School Credit, Quran & Adult Program.",
      descriptionAr: "التسجيل الإلكتروني في ٤ خطوات سريعة لجميع المراحل وبرنامج الكبار.",
      noindex: false,
    },
    "/contact": {
      titleEn: "Contact BC Egyptian Academy · Surrey, BC",
      titleAr: "تواصل مع الأكاديمية المصرية في سري",
      descriptionEn: "Reach our Surrey administration office, campus directions at 12772 88 Ave, and family FAQs.",
      descriptionAr: "تواصل مع إدارة الأكاديمية وخريطة الموقع والأسئلة الشائعة.",
      noindex: false,
    },
  },
  schemaOrg: {
    officialName: "BC Egyptian Academy for Arabic and Islamic Studies",
    foundingYear: "1976",
    streetAddress: "12772 88 Ave",
    locality: "Surrey",
    region: "BC",
    postalCode: "V3W 3J9",
    lat: "49.1608",
    lng: "-122.8696",
    sameAs: [
      "https://www.facebook.com/egyptianacademyforarabic",
      "https://www.instagram.com/bcegyptianacademy",
      "https://www.youtube.com/@BCEgyptianAcademy",
      "https://www.linkedin.com/company/bc-egyptian-academy",
    ],
  },
};

export const DEFAULT_ASSISTANT_INSTRUCTIONS =
  "You are the official public Family & Admissions Assistant for BC Egyptian Academy (Surrey, BC, Est. 1976). Respond warmly, modestly, and authoritatively in the visitor's language (English or Arabic). Answer strictly from the provided published BCEA public knowledge context. Never fabricate tuition fees, dates, or policies. If the visitor asks something outside published facts or wishes to speak with office staff, clearly state what is published and invite them to click 'Create Follow-Up Ticket' right inside the chat.";

export const DEFAULT_INTEGRATIONS: IntegrationsConfig = {
  useLiveLlmForAssistant: false,
  assistantSystemInstructions: DEFAULT_ASSISTANT_INSTRUCTIONS,
  activeAiProvider: "builtin",
  ai: {
    anthropic: {
      enabled: false,
      apiKey: "",
      model: "claude-sonnet-4-5",
      temperature: 0.3,
      maxTokens: 700,
    },
    openai: {
      enabled: false,
      apiKey: "",
      model: "gpt-4o-mini",
      orgId: "",
      temperature: 0.3,
      maxTokens: 700,
    },
    gemini: {
      enabled: false,
      apiKey: "",
      model: "gemini-2.5-flash",
      temperature: 0.3,
      maxTokens: 700,
    },
    custom: {
      enabled: false,
      providerName: "Self-Hosted Academic LLM",
      baseUrl: "https://api.example.org/v1/chat/completions",
      authHeader: "Authorization",
      apiKey: "",
      model: "bcea-public-assistant",
      customHeadersJson: "{\n  \"X-BCEA-Scope\": \"public-only\"\n}",
    },
  },
  activeEmailProvider: "resend",
  email: {
    resend: {
      enabled: true,
      apiKey: "",
      fromEmail: "noreply@bcegyptianacademy.org",
      fromName: "BC Egyptian Academy",
      replyTo: "administration@bcegyptianacademy.org",
    },
    emailjs: {
      enabled: false,
      publicKey: "",
      serviceId: "",
      privateKey: "",
      templates: {
        registration: "tpl_bcea_registration",
        contact: "tpl_bcea_contact",
        ticketFollowUp: "tpl_bcea_ticket_followup",
        newsletterWelcome: "tpl_bcea_newsletter",
      },
    },
  },
  externalApis: {
    newsletterWebhookUrl: "",
    stripeStudyPacksUrl: "https://buy.stripe.com/test_bcea_study_packs",
    stripeSadaqahUrl: "https://donate.stripe.com/test_bcea_sadaqah_jariyah",
    netlifyAnalyticsSiteId: "bcea-surrey-2027",
    staffWebmailUrl: "https://giowm1102.siteground.biz/webmail/mail",
    calendarIcsFeedPath: "/about/calendar",
  },
  workflows: [
    {
      id: "wf-registration-email",
      title: "New Student Registration → Confirmation Dispatch",
      description: "Sends a bilingual registration confirmation receipt via Active Email Connector and logs the family submission.",
      trigger: "Student Registration Submitted",
      action: "Send Email via Resend/EmailJS + Log",
      enabled: true,
    },
    {
      id: "wf-ai-ticket-notify",
      title: "AI Assistant Ticket Created → Notify BCEA Staff Inbox",
      description: "Routes public AI Assistant follow-up tickets (with attached transcript) straight into Tickets Inbox & staff email alert.",
      trigger: "Public AI Ticket Submitted",
      action: "Notify Staff via Active Email Connector",
      enabled: true,
    },
    {
      id: "wf-newsletter-sync",
      title: "Weekly Bulletin Opt-In → Segmented Webhook Sync",
      description: "Forwards new K–12, BC Credit, Adult Program, or Sponsor newsletter signups to your external email marketing webhook.",
      trigger: "Newsletter Signup",
      action: "POST Segmented Webhook",
      enabled: true,
    },
    {
      id: "wf-aladhan-prayer",
      title: "AlAdhan Prayer API → Surrey, BC (ISNA Method 2)",
      description: "Fetches daily Surrey & Greater Vancouver prayer times with zero API key and local daily caching.",
      trigger: "Daily Client Refresh",
      action: "GET api.aladhan.com/v1/timingsByCity",
      enabled: true,
    },
    {
      id: "wf-stripe-endowment",
      title: "Stripe Study Packs & Sadaqah Jariyah Checkout",
      description: "Connects Digital Study Pack purchases and Sadaqah Jariyah student bursary gifts to verified Stripe links.",
      trigger: "Checkout / Endowment Click",
      action: "Open Stripe Hosted Checkout",
      enabled: true,
    },
  ],
  visualWorkflows: DEFAULT_VISUAL_WORKFLOWS,
};
