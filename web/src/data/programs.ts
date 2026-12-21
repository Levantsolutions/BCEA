import type { BilingualText } from "@/lib/i18n/locale";
import type { ProgramTrack } from "@/lib/schemas";
import type { TokenKey } from "@/config/siteConfig";

export type ProgramInfo = {
  id: ProgramTrack;
  badge: BilingualText;
  title: BilingualText;
  shortTitle: BilingualText;
  summary: BilingualText;
  ageOrGrade: BilingualText;
  focusAreas: BilingualText[];
  credential: BilingualText;
  tuitionToken: TokenKey;
  curriculumTab: "k12_elementary" | "k12_middle" | "bc_high_school_credit" | "islamic_studies" | "adult_arabic";
  image: string;
};

export const PROGRAMS: ProgramInfo[] = [
  {
    id: "k12_arabic",
    badge: { en: "Track 01 · K–12", ar: "المسار ١ · روضة–١٢" },
    title: {
      en: "Multi-Level Arabic Language Instruction (K–12)",
      ar: "تعليم اللغة العربية متعدد المستويات (روضة – ١٢)",
    },
    shortTitle: { en: "K–12 Arabic", ar: "العربية (روضة–١٢)" },
    summary: {
      en: "Structured weekend instruction offered in both First-Language (Arabic-immersion, KG1–Level 11) and Second-Language (bilingual Arabic/English, Levels 1–12) streams so every student learns at the right pace.",
      ar: "تدريس أسبوعي منظم يُقدّم عبر مسارين: العربية كلغة أولى (KG1 – المستوى ١١) والعربية كلغة ثانية (المستويات ١–١٢) بشرح ثنائي اللغة يناسب كل طالب.",
    },
    ageOrGrade: { en: "Pre-K / KG1 – Grade 12", ar: "التمهيدي / الروضة – الصف ١٢" },
    focusAreas: [
      { en: "Arabic phonics, reading & handwriting", ar: "الصوتيات والقراءة والكتابة" },
      { en: "Grammar, comprehension & composition", ar: "النحو والفهم والتعبير" },
      { en: "Everyday conversation & cultural heritage", ar: "المحادثة اليومية والتراث الثقافي" },
    ],
    credential: {
      en: "Annual level progression certificate",
      ar: "شهادة اجتياز سنوية لكل مستوى",
    },
    tuitionToken: "TUITION_K12_ANNUAL",
    curriculumTab: "k12_elementary",
    image: "/assets/bcea/events/arabic-heritage-pennants.jpg",
  },
  {
    id: "bc_high_school_credit",
    badge: { en: "Track 02 · Grade 11 BC Credit", ar: "المسار ٢ · معادلة الصف ١١ في BC" },
    title: {
      en: "Accredited Arabic-as-a-Second-Language (Grade 11 BC Ministry Credit)",
      ar: "العربية كلغة ثانية معتمدة (معادلة الصف الحادي عشر في BC)",
    },
    shortTitle: { en: "Grade 11 BC Arabic Credit", ar: "معادلة الصف ١١ في BC" },
    summary: {
      en: "Approved by the BC Ministry of Education, our credit course prepares Grades 9–12 students for Grade 11 Arabic second-language equivalency accepted by British Columbia school boards and post-secondary institutions.",
      ar: "دورة معتمدة من وزارة التعليم في كولومبيا البريطانية تؤهل طلاب الصفوف ٩–١٢ للحصول على معادلة اللغة الثانية للصف الحادي عشر المقبولة لدى المدارس والجامعات.",
    },
    ageOrGrade: { en: "Grades 9 – 12 (Grade 11 Credit)", ar: "الصفوف ٩ – ١٢ (معادلة الصف ١١)" },
    focusAreas: [
      { en: "Ministry-aligned proficiency milestones", ar: "مؤشرات كفاءة متوافقة مع الوزارة" },
      { en: "Exam readiness & oral assessments", ar: "الاستعداد للامتحان والتقييم الشفهي" },
      { en: "Real-world Arabic media & writing", ar: "القراءة والكتابة في سياقات واقعية" },
    ],
    credential: {
      en: "BC Ministry-approved Grade 11 Arabic credit certificate",
      ar: "شهادة لغة ثانية معادلة للصف ١١ معتمدة من الوزارة",
    },
    tuitionToken: "TUITION_BC_CREDIT",
    curriculumTab: "bc_high_school_credit",
    image: "/assets/bcea/events/graduation-certificate.jpg",
  },
  {
    id: "islamic_studies",
    badge: { en: "Track 03 · Values & Quran", ar: "المسار ٣ · القرآن والقيم" },
    title: {
      en: "Quranic & Islamic Studies",
      ar: "القرآن الكريم والدراسات الإسلامية",
    },
    shortTitle: { en: "Quran & Islamic Studies", ar: "القرآن والدراسات الإسلامية" },
    summary: {
      en: "Offered in Arabic or English, guiding learners from early Quran reading and Tajweed rules through Seerah, Islamic character, and balanced Canadian citizenship.",
      ar: "يُدرّس بالعربية أو الإنجليزية، ويقود الطلاب من قراءة القرآن وقواعد التجويد إلى السيرة النبوية والأخلاق الحميدة والمواطنة الكندية المتوازنة.",
    },
    ageOrGrade: { en: "KG1 – Grade 12", ar: "الروضة – الصف ١٢" },
    focusAreas: [
      { en: "Quran reading, memorization & Tajweed", ar: "تلاوة القرآن وحفظه والتجويد" },
      { en: "Seerah, character & ethical leadership", ar: "السيرة والأخلاق والقيادة القيمية" },
      { en: "Annual Quran & Character Competitions", ar: "مسابقة القرآن والأخلاق السنوية" },
    ],
    credential: {
      en: "Competition awards & completion certificate",
      ar: "جوائز المسابقات وشهادة إتمام",
    },
    tuitionToken: "TUITION_ISLAMIC",
    curriculumTab: "islamic_studies",
    image: "/assets/bcea/events/quran-competition-winners.webp",
  },
  {
    id: "adult_arabic",
    badge: { en: "Track 04 · Adults", ar: "المسار ٤ · الكبار" },
    title: {
      en: "Adult Arabic Language & Cultural Heritage Program",
      ar: "برنامج العربية للكبار والتراث الثقافي",
    },
    shortTitle: { en: "Adult Arabic", ar: "العربية للكبار" },
    summary: {
      en: "A customized welcoming track for adults with little or no prior Arabic background, combining conversational foundations, Modern Standard Arabic, and Quranic reading.",
      ar: "مسار مرن ومخصص للكبار ذوي الخلفية المحدودة أو المبتدئين، يجمع بين المحادثة اليومية والعربية الفصحى وقراءة القرآن الكريم.",
    },
    ageOrGrade: { en: "Adult Learners", ar: "الكبار" },
    focusAreas: [
      { en: "Script literacy & proper pronunciation", ar: "الحروف والنطق السليم" },
      { en: "Quranic Arabic & reading fluency", ar: "العربية القرآنية وطلاقة القراءة" },
      { en: "Everyday dialogue & cultural context", ar: "الحوار اليومي والسياق الثقافي" },
    ],
    credential: {
      en: "Academy certificate of participation",
      ar: "شهادة مشاركة من الأكاديمية",
    },
    tuitionToken: "TUITION_ADULT",
    curriculumTab: "adult_arabic",
    image: "/assets/bcea/events/community-food-drive.jpg",
  },
];

export const STUDENT_LIFE_ITEMS: { title: BilingualText; description: BilingualText }[] = [
  {
    title: { en: "Annual Quran Competition", ar: "مسابقة القرآن الكريم السنوية" },
    description: {
      en: "First, second and third place prizes awarded across KG through Grade 12, celebrating memorization, eloquence and Tajweed at every level.",
      ar: "جوائز للمراكز الثلاثة الأولى من الروضة حتى الصف الثاني عشر احتفاءً بالحفظ وحسن التلاوة والتجويد في كل مستوى.",
    },
  },
  {
    title: { en: "Islamic Character Project", ar: "مشروع الشخصية الإسلامية" },
    description: {
      en: "Students research inspiring Islamic figures, reflect on lessons learned, and deliver presentations that build confidence and research skills.",
      ar: "يبحث الطلاب في شخصيات إسلامية ملهمة ويستخلصون الدروس ويقدمون عروضاً تنمّي مهارات البحث والثقة بالنفس.",
    },
  },
  {
    title: { en: "Teamwork & Video Projects", ar: "مشاريع العمل الجماعي والفيديو" },
    description: {
      en: "Younger learners collaborate on thematic posters while older students produce educational videos on topics of faith, ethics and heritage.",
      ar: "يتعاون الطلاب الأصغر على ملصقات موضوعية، بينما ينتج الكبار مقاطع فيديو تعليمية حول القيم والتراث.",
    },
  },
  {
    title: { en: "Field Trips Across the Lower Mainland", ar: "رحلات ميدانية في منطقة فانكوفر الكبرى" },
    description: {
      en: "Supervised excursions connect students with the broader Surrey and BC community while building friendships outside the classroom.",
      ar: "رحلات بإشراف المعلمين وأولياء الأمور تعزّز التواصل مع المجتمع وتبني الصداقات خارج الصف.",
    },
  },
  {
    title: { en: "Hot Lunch & Bake Sales", ar: "الغداء الساخن ومبيعات المخبوزات" },
    description: {
      en: "Community-run lunches and seasonal bake sales fund student competitions, awards and special school events throughout the year.",
      ar: "فعاليات مجتمعية وموسمية يدعم ريعها المسابقات الطلابية والجوائز والأنشطة المدرسية.",
    },
  },
  {
    title: { en: "End-of-School-Year Showcase", ar: "حفل ختام العام الدراسي" },
    description: {
      en: "Families gather each May to celebrate student work, oral presentations, cultural performances and academic milestones.",
      ar: "تجتمع الأسر في ختام العام للاحتفاء بإنجازات الطلاب وعروضهم الشفهية والفقرات الثقافية.",
    },
  },
];
