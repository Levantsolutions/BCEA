import type { NewsArticle } from "@/lib/schemas";
import type { BilingualText } from "@/lib/i18n/locale";

export const NEWS_CATEGORY_LABELS: Record<NewsArticle["category"] | "all", BilingualText> = {
  all: { en: "All Stories", ar: "جميع الأخبار" },
  academy_news: { en: "Academy News", ar: "أخبار الأكاديمية" },
  student_spotlight: { en: "Student Spotlights", ar: "إضاءات طلابية" },
  bc_credit_updates: { en: "BC Credit Updates", ar: "تحديثات الساعات المعتمدة" },
  community_events: { en: "Surrey Community Events", ar: "فعاليات مجتمع سري" },
};

export const NEWS_ARTICLES: NewsArticle[] = [
  {
    slug: "2026-27-registration-guide-surrey-families",
    title: {
      en: "2026–27 Registration Now Open: A Calm Guide for Surrey Families",
      ar: "فتح باب التسجيل لعام ٢٠٢٦–٢٠٢٧: دليل مبسّط لأسر سري",
    },
    excerpt: {
      en: "Everything parents need to know about choosing between First-Language Arabic, Second-Language Arabic, Islamic Studies and BC High School Credit.",
      ar: "كل ما يحتاجه أولياء الأمور لاختيار المسار الأنسب بين العربية كلغة أولى أو ثانية والدراسات الإسلامية وساعات الثانوية.",
    },
    body_markdown: {
      en: `Welcoming a new school year at Invergarry Adult Education Centre is always one of our favourite traditions. Whether your child is stepping into KG1 for the very first time or preparing to earn accredited Grade 11 Arabic credit, our Sunday classes are built around clarity, warmth and measurable growth.

This year, we replaced our old disconnected forms with a unified four-step online registration flow. Families can auto-save their progress, indicate siblings for discount eligibility, and choose media-consent preferences right at intake.

Not sure which Arabic stream fits best? Our new 60-Second Program Matcher in the Interactive Hub asks five quick questions and suggests either the Arabic-immersion First-Language stream (Program #1) or our bilingual Second-Language stream (Program #2).

On orientation Sunday, teachers will warmly greet every student and confirm exact classroom placement so children feel confident from day one. Please bring a pencil case, notebook and water bottle — and join fellow parents for morning tea!`,
      ar: `استقبال عام دراسي جديد في مركز إنفرغاري لتعليم الكبار من أحب التقاليد إلى قلوبنا. سواء كان طفلك يدخل الروضة لأول مرة أو يستعد لاكتساب ساعات معتمدة للصف الحادي عشر، صُمّمت فصولنا الأسبوعية لتجمع بين الوضوح والدفء والتطور الملموس.

هذا العام استبدلنا النماذج القديمة المنفصلة بتسجيل إلكتروني موحّد من أربع خطوات، مع حفظ تلقائي للبيانات وخيار تحديد الإخوة المسجلين واختيار موافقة التصوير بوضوح تام.

إن لم تكن متأكداً من المسار الأنسب، جرّب «مستشار اختيار البرنامج خلال ٦٠ ثانية» في المركز التفاعلي ليقترح لك إما مسار اللغة الأولى (البرنامج ١) أو المسار ثنائي اللغة (البرنامج ٢).

في يوم الأحد التعريفي، سيستقبل المعلمون كل طالب بترحيب دافئ لتأكيد الفصل المناسب من اليوم الأول. نتطلع لرؤية أسر سري في بداية فصل مليء بالعلم والبركة.`,
    },
    category: "academy_news",
    published_at: "2026-09-01T10:00:00-07:00",
    reading_time_minutes: 3,
    featured_image_url: "/assets/bcea/events/community-food-drive.jpg",
    is_featured: true,
  },
  {
    slug: "how-bc-high-school-arabic-credit-supports-university-admissions",
    title: {
      en: "How Accredited BC High School Arabic Credit Opens University Doors",
      ar: "كيف تفتح ساعات العربية المعتمدة أبواب الجامعات في كولومبيا البريطانية",
    },
    excerpt: {
      en: "Many BC post-secondary programs expect a Grade 11 second language. Here is how our Ministry-approved Arabic track works for teens.",
      ar: "تشترط العديد من جامعات كولومبيا البريطانية لغة ثانية للصف الحادي عشر. هكذا يعمل مسارنا المعتمد لطلاب الثانوية.",
    },
    body_markdown: {
      en: `For high school families in Surrey, Delta, Langley and across Greater Vancouver, completing a second language at the Grade 11 level is a key milestone toward graduation flexibility and university admissions.

BC Egyptian Academy is proud to be approved by the BC Ministry of Education to offer Arabic as a second language for high school credit. Students strengthen all four skills — listening, speaking, reading and writing — using authentic texts and real-world themes.

Throughout the year, our credit specialists run diagnostic mock assessments so teens understand exact grading rubrics well before the final exam. Written feedback gives both students and parents clear next steps.

Students who pass the final examination receive an approved certificate equivalent to Grade 11 second-language credit, ready to share with their home high school counsellor.`,
      ar: `بالنسبة لأسر طلاب الثانوية في سري ودلتا ولانغلي وفانكوفر الكبرى، يُعد إتمام لغة ثانية بمستوى الصف الحادي عشر خطوة مهمة نحو القبول الجامعي.

تفخر الأكاديمية المصرية باعتماد وزارة التعليم في كولومبيا البريطانية لتقديم اللغة العربية كلغة ثانية لساعات الثانوية المعتمدة، حيث يتقن الطلاب المهارات الأربع عبر نصوص أصيلة وموضوعات واقعية.

يقدّم مختصو المسار اختبارات تجريبية منتظمة خلال العام ليألف الطلاب معايير التقييم قبل الامتحان النهائي، مع ملاحظات مكتوبة واضحة للطلاب وأولياء الأمور.

يحصل الناجحون في الاختبار النهائي على شهادة معتمدة معادلة للغة الثانية للصف الحادي عشر لتقديمها إلى مستشار المدرسة الثانوية.`,
    },
    category: "bc_credit_updates",
    published_at: "2026-08-22T10:00:00-07:00",
    reading_time_minutes: 4,
    featured_image_url: "/assets/bcea/events/graduation-certificate.jpg",
    is_featured: false,
  },
  {
    slug: "preparing-for-annual-quran-and-character-competition",
    title: {
      en: "Inside Our Annual Quran & Islamic Character Competition",
      ar: "في كواليس مسابقة القرآن الكريم والشخصية الإسلامية السنوية",
    },
    excerpt: {
      en: "From Kindergarten reciters to Grade 12 presenters, friendly competition builds poise, teamwork and love for the Quran.",
      ar: "من طلاب الروضة حتى الصف الثاني عشر، تصنع المنافسة الودية الثقة بالنفس والعمل الجماعي وحب القرآن.",
    },
    body_markdown: {
      en: `Every winter, our classrooms buzz with quiet preparation for one of our academy's signature moments: the annual Quran and Islamic Character Competition.

Rather than pitting students against unrealistic expectations, every age group from KG through Grade 12 participates at its own level. Judges look for clarity, Tajweed accuracy, confidence and heartfelt delivery.

Alongside recitation, older students present Islamic Character projects and short team videos, practicing research, public speaking and slide design — lifelong skills that serve them in Canadian high schools and beyond.

Families, grandparents and local community partners gather to cheer on first-, second- and third-place winners and celebrate the courage of every single participant.`,
      ar: `في كل شتاء تمتلئ فصولنا بروح الاستعداد الهادئ لإحدى أبرز فعاليات الأكاديمية: مسابقة القرآن الكريم والشخصية الإسلامية السنوية.

يشارك كل طالب من الروضة حتى الصف الثاني عشر ضمن مستواه العمري، حيث يُقيّم الحكّام الوضوح وصحة التجويد والثقة وحسن الإلقاء.

وبجانب التلاوة، يقدّم الطلاب الأكبر عروضاً حول الشخصيات الإسلامية ومقاطع فيديو جماعية تنمّي مهارات البحث والخطابة والعمل الجماعي.

تجتمع الأسر والأجداد وشركاء المجتمع لتشجيع الفائزين بالمراكز الثلاثة الأولى والاحتفاء بشجاعة كل مشارك.`,
    },
    category: "student_spotlight",
    published_at: "2026-08-10T10:00:00-07:00",
    reading_time_minutes: 3,
    featured_image_url: "/assets/bcea/events/quran-competition-winners.webp",
    is_featured: false,
  },
  {
    slug: "surrey-community-spring-planting-and-stewardship",
    title: {
      en: "Hands in the Soil: Teaching Environmental Stewardship on Sundays",
      ar: "غرس القيم في الأرض: درس في العناية بالبيئة يوم الأحد",
    },
    excerpt: {
      en: "Our elementary students connected Arabic nature vocabulary with real-world care for creation on the Invergarry lawn.",
      ar: "ربط طلاب المرحلة الابتدائية مفردات الطبيعة العربية بالعمل الواقعي للعناية بالبيئة في ساحة إنفرغاري.",
    },
    body_markdown: {
      en: `Language comes alive when children touch, plant and describe the world around them. On a bright Sunday morning at Invergarry Adult Education Centre, elementary classes stepped outside for a hands-on gardening lesson.

Students learned Arabic words for soil, seed, sunlight and growth while potting seedlings to carry home to their families — linking classroom phonics directly to everyday joy.

In Islamic tradition, planting a tree or caring for the earth is an act of lasting charity and gratitude. Teachers wove short reflections on stewardship into the morning activity.

Watch our campus gallery for more seasonal snapshots as we continue blending strong academics with joyful outdoor learning.`,
      ar: `تنبض اللغة بالحياة حين يلمس الأطفال الطبيعة ويصفونها بأيديهم. في صباح أحد مشرق بمركز إنفرغاري، خرج طلاب الابتدائي في درس عملي للزراعة.

تعلّم الطلاب مفردات التربة والبذور والشمس والنمو أثناء تجهيز الشتلات لأخذها إلى منازلهم، مما ربط دروس القراءة ببهجة الحياة اليومية.

وفي تراثنا الإسلامي يُعد الغرس والعناية بالأرض عملاً طيباً وشكراً للنعمة، وقد دمج المعلمون تأملات قصيرة في النشاط الصباحي.

تابعوا معرض الصور لمزيد من اللقطات الموسمية التي تجمع بين التميز الأكاديمي والتعلّم الممتع.`,
    },
    category: "community_events",
    published_at: "2026-07-28T10:00:00-07:00",
    reading_time_minutes: 2,
    featured_image_url: "/assets/bcea/campus/outdoor-planting-1.jpg",
    is_featured: false,
  },
  {
    slug: "introducing-our-daily-arabic-word-and-weekly-trivia",
    title: {
      en: "New Interactive Hub: Daily Arabic Word & Weekly Heritage Trivia",
      ar: "المركز التفاعلي الجديد: كلمة عربية يومية ومسابقة تراثية أسبوعية",
    },
    excerpt: {
      en: "Build a gentle 2-minute Arabic habit at home with pronunciation audio, shareable WhatsApp cards and our family trivia streak.",
      ar: "ابنِ عادة عربية لطيفة لدقيقتين في المنزل مع النطق الصوتي وبطاقات المشاركة السريعة ومسابقة الأسرة الأسبوعية.",
    },
    body_markdown: {
      en: `Learning a heritage language thrives on small, consistent moments between Sundays. That is why we built the Interactive Hub right into our redesigned platform.

Every morning, families can explore a voweled Arabic word with transliteration, an English meaning, a cultural note and built-in pronunciation audio powered directly by your browser.

On Fridays, gather the family for our 5-question Arabic & Cultural Trivia Challenge. Instant feedback, streak badges and one-click sharing make practice light-hearted and memorable.

Local Surrey businesses can also sponsor these high-attention moments through our transparent Community Partner tiers — helping fund academy programs while reaching local families respectfully.`,
      ar: `ينمو تعلّم اللغة الأم باللحظات الصغيرة المستمرة بين أيام الأحد؛ ولهذا أضفنا المركز التفاعلي في قلب منصتنا الجديدة.

يمكن للأسر يومياً اكتشاف كلمة عربية مشكولة مع نطقها الصوتي ومعناها وملاحظة ثقافية قصيرة وبطاقة سهلة المشاركة عبر واتساب.

وفي نهاية الأسبوع، اجمع العائلة حول مسابقة التراث العربي من ٥ أسئلة مع شرح فوري وشارة الاستمرارية.

كما يمكن لأصحاب الأعمال في سري رعاية هذه المساحات الراقية عبر باقات الشريك المجتمعي الشفافة دعماً لبرامج الأكاديمية.`,
    },
    category: "academy_news",
    published_at: "2026-07-15T10:00:00-07:00",
    reading_time_minutes: 2,
    featured_image_url: "/assets/bcea/campus/eid-butterflies-class.jpg",
    is_featured: false,
  },
  {
    slug: "welcoming-local-surrey-sponsors-for-2026-27",
    title: {
      en: "Partner With Purpose: 2026–27 Community Sponsorship Slots Now Open",
      ar: "شراكة هادفة: فتح باقات الرعاية المجتمعية لعام ٢٠٢٦–٢٠٢٧",
    },
    excerpt: {
      en: "Our transparent Bronze, Silver and Gold tiers connect ethical local businesses with Surrey families — zero intrusive ads, cookie-free reporting.",
      ar: "تربط باقاتنا الشفافة البرونزية والفضية والذهبية الأعمال المحلية بأسر سري بأسلوب راقٍ وتقارير خالية من التتبع.",
    },
    body_markdown: {
      en: `For half a century, community generosity has kept BC Egyptian Academy accessible and vibrant. Our new Community Partner program replaces ad-network clutter with dignified, clearly labelled placements designed specifically for Surrey businesses.

Partners choose from three transparent monthly tiers — Bronze ($75 CAD/mo), Silver ($150 CAD/mo) and Gold ($300 CAD/mo) — spanning our business directory, newsroom native cards, quiz result spotlights and weekly newsletter.

Every campaign uses cookie-free aggregate counting so partners receive an honest monthly ROI summary showing impressions, clicks and CTR% without ever tracking individual parents or children.

Explore our live Ad Placement Previewer on the Sponsors page to see exactly how your brand will appear on desktop, mobile and newsletter editions.`,
      ar: `على مدى نصف قرن أسهم دعم المجتمع في استمرار الأكاديمية المصرية وإثراء برامجها. واليوم يقدّم برنامج الشركاء المجتمعيين ظهوراً راقياً وواضح التسمية بدلاً من الإعلانات المزعجة.

تختار الشركات من ثلاث باقات شهرية شفافة: البرونزية (٧٥ دولاراً كندياً)، الفضية (١٥٠ دولاراً)، والذهبية (٣٠٠ دولار)، تشمل الدليل وبطاقات الأخبار ومسابقة الأسبوع والنشرة البريدية.

تعتمد كل حملة على عدّ إحصائي مجهول دون ملفات تعريف ارتباط لتصل للشركاء تقارير شهرية واضحة حول المشاهدات والنقرات ونسبة التفاعل مع حماية تامة لخصوصية الأسر.

جرّب معاينة مواضع الظهور التفاعلية في صفحة الرعاة لترى شكل ظهور علامتك التجارية بدقة.`,
    },
    category: "community_events",
    published_at: "2026-07-02T10:00:00-07:00",
    reading_time_minutes: 3,
    featured_image_url: "/assets/bcea/events/community-charity-outdoors.webp",
    is_featured: false,
  },
];

export type NewsletterIssue = {
  issue_number: number;
  date: string;
  subject: BilingualText;
  summary: BilingualText;
  highlights: BilingualText[];
  sponsor_credit: BilingualText;
};

export const NEWSLETTER_ARCHIVE: NewsletterIssue[] = [
  {
    issue_number: 104,
    date: "2026-09-06",
    subject: {
      en: "Issue #104: Welcome Back Checklist & Orientation Sunday",
      ar: "العدد ١٠٤: قائمة الاستعداد للعام الجديد والأحد التعريفي",
    },
    summary: {
      en: "Class start times, sibling registration reminders, and our 60-second Arabic placement matcher.",
      ar: "مواعيد الحصص وتذكير خصم الإخوة ومستشار اختيار البرنامج خلال ٦٠ ثانية.",
    },
    highlights: [
      { en: "Doors open Sunday 11:00 am at Invergarry Centre", ar: "تفتح الأبواب الأحد ١١:٠٠ صباحاً في إنفرغاري" },
      { en: "BC Credit info sheet for Grade 9–12 parents", ar: "دليل الساعات المعتمدة لأولياء أمور الثانوية" },
    ],
    sponsor_credit: { en: "Presenting Sponsor Slot Open", ar: "مساحة الراعي الرئيسي متاحة" },
  },
  {
    issue_number: 103,
    date: "2026-08-23",
    subject: {
      en: "Issue #103: BC Credit Exam Timeline & University Planning",
      ar: "العدد ١٠٣: جدول امتحانات الساعات المعتمدة والتخطيط الجامعي",
    },
    summary: {
      en: "Key fall mock-exam dates and tips for keeping Arabic reading strong over late summer.",
      ar: "مواعيد الاختبارات التجريبية ونصائح لتنشيط القراءة العربية قبل بدء الدراسة.",
    },
    highlights: [
      { en: "Grade 11 second-language equivalency explained", ar: "شرح معادلة اللغة الثانية للصف الحادي عشر" },
      { en: "Free printable alphabet review cards", ar: "بطاقات مجانية لمراجعة الحروف العربية" },
    ],
    sponsor_credit: { en: "Presenting Sponsor Slot Open", ar: "مساحة الراعي الرئيسي متاحة" },
  },
  {
    issue_number: 102,
    date: "2026-08-09",
    subject: {
      en: "Issue #102: Summer Arabic Habits in 5 Minutes a Day",
      ar: "العدد ١٠٢: عادات عربية يومية في ٥ دقائق خلال الصيف",
    },
    summary: {
      en: "Simple kitchen-table games, storytime prompts and our featured Daily Arabic Word series.",
      ar: "ألعاب منزلية بسيطة وأفكار للقصص وسلسلة الكلمة العربية اليومية.",
    },
    highlights: [
      { en: "Top 3 Arabic words to practice with kids", ar: "أفضل ٣ كلمات عربية للممارسة مع الأطفال" },
      { en: "Eid Bazaar vendor interest now open", ar: "فتح باب الاهتمام لطاولات بازار العيد" },
    ],
    sponsor_credit: { en: "Presenting Sponsor Slot Open", ar: "مساحة الراعي الرئيسي متاحة" },
  },
  {
    issue_number: 101,
    date: "2026-05-31",
    subject: {
      en: "Issue #101: Celebrating Our 2025–26 Graduates & Competition Winners",
      ar: "العدد ١٠١: الاحتفاء بخريجي ٢٠٢٥–٢٠٢٦ والفائزين في المسابقات",
    },
    summary: {
      en: "Highlights from our year-end showcase, Quran Competition awards and parent thank-you note.",
      ar: "أبرز لقطات حفل الختام وجوائز مسابقة القرآن ورسالة شكر لأولياء الأمور.",
    },
    highlights: [
      { en: "Thank you to all volunteer parents and bake-sale helpers", ar: "شكراً لكل أولياء الأمور المتطوعين" },
      { en: "Early notice for September 2026 reopening", ar: "تنويه مبكر بافتتاح سبتمبر ٢٠٢٦" },
    ],
    sponsor_credit: { en: "Presenting Sponsor Slot Open", ar: "مساحة الراعي الرئيسي متاحة" },
  },
];
