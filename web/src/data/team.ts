import type { FacultyMember } from "@/lib/schemas";
import type { BilingualText } from "@/lib/i18n/locale";

/**
 * School Team & Governance data.
 * Board of Directors names are carried over verbatim from the academy's
 * published School Team page. Unverified individual educator profiles use
 * structured role placeholders ready for immediate CMS entry · zero fabricated names.
 */

export const BOARD_MEMBERS: { name: string; role: BilingualText }[] = [
  { name: "Eng. Mervat Kharsa", role: { en: "Board Member", ar: "عضو مجلس الإدارة" } },
  { name: "Mrs. Nagat Elesseily", role: { en: "Board Member", ar: "عضو مجلس الإدارة" } },
  { name: "Mrs. Mona Malash", role: { en: "Board Member", ar: "عضو مجلس الإدارة" } },
  { name: "Dr. Hala Ahmed", role: { en: "Board Member", ar: "عضو مجلس الإدارة" } },
  { name: "Dr. Taher Morsi", role: { en: "Board Member", ar: "عضو مجلس الإدارة" } },
  {
    name: "Dr. Fatma Taha",
    role: { en: "Board Member & School Supervisor", ar: "عضو مجلس الإدارة والمشرفة المدرسية" },
  },
  { name: "Mr. Gihad Nassar", role: { en: "Board Member", ar: "عضو مجلس الإدارة" } },
];

export const FACULTY_MEMBERS: FacultyMember[] = [
  {
    member_id: "fac-lead-01",
    full_name: "Dr. Fatma Taha",
    role_title: { en: "Board Member & School Supervisor", ar: "عضو مجلس الإدارة والمشرفة المدرسية" },
    department: "leadership",
    bio: {
      en: "Guides academic governance, community partnerships and family relations across all academy programs at our Surrey campus.",
      ar: "تقود الحوكمة الأكاديمية والشراكات المجتمعية وعلاقات الأسر عبر جميع برامج الأكاديمية في سري.",
    },
    credentials: ["School Supervision", "Legacy Leadership Contact"],
    languages: ["English", "Arabic"],
    photo_url: null,
    display_order: 1,
  },
  {
    member_id: "fac-lead-02",
    full_name: "{{PRINCIPAL_NAME}}",
    role_title: { en: "School Principal", ar: "مدير / مديرة المدرسة" },
    department: "leadership",
    bio: {
      en: "Oversees curriculum delivery, faculty mentorship and student wellbeing. Profile details ready for academy CMS confirmation.",
      ar: "يشرف على تنفيذ المنهج ودعم المعلمين ورعاية الطلاب. جاهز لإضافة البيانات الرسمية من إدارة الأكاديمية.",
    },
    credentials: ["Academic Leadership"],
    languages: ["English", "Arabic"],
    photo_url: null,
    display_order: 2,
  },
  {
    member_id: "fac-k12-01",
    full_name: "K–12 Arabic Lead Instructor",
    role_title: { en: "First-Language Arabic Stream (KG1–11)", ar: "منسق مسار العربية كلغة أولى (KG1–11)" },
    department: "k12_arabic",
    bio: {
      en: "Leads our Arabic-immersion classes with structured reading, writing and oral fluency milestones. Ready for staff profile entry.",
      ar: "يقود فصول اللغة العربية كلغة أولى بمؤشرات واضحة للقراءة والكتابة والطلاقة الشفهية. جاهز لإدخال بيانات المعلم.",
    },
    credentials: ["Arabic Language Pedagogy", "CMS Profile Slot"],
    languages: ["Arabic", "English"],
    photo_url: null,
    display_order: 3,
  },
  {
    member_id: "fac-k12-02",
    full_name: "Arabic-as-a-Second-Language Instructor",
    role_title: { en: "Bilingual Arabic Stream (Levels 1–12)", ar: "معلم العربية كلغة ثانية (المستويات ١–١٢)" },
    department: "k12_arabic",
    bio: {
      en: "Supports heritage and beginner learners using clear English/Arabic scaffolding and interactive classroom activities.",
      ar: "يدعم الطلاب المبتدئين وأبناء الجالية بأسلوب تفاعلي ثنائي اللغة يجمع بين العربية والإنجليزية.",
    },
    credentials: ["Bilingual Instruction", "CMS Profile Slot"],
    languages: ["English", "Arabic"],
    photo_url: null,
    display_order: 4,
  },
  {
    member_id: "fac-credit-01",
    full_name: "BC Credit Program Specialist",
    role_title: { en: "BC Ministry Accredited Arabic Credit Lead", ar: "أخصائي برنامج الساعات المعتمدة في كولومبيا البريطانية" },
    department: "bc_credit",
    bio: {
      en: "Prepares high school students for accredited Grade 11 second-language proficiency exams and post-secondary credit transfer.",
      ar: "يُعدّ طلاب الثانوية لامتحانات الكفاءة المعتمدة لمعادلة الصف الحادي عشر ونقل الساعات للجامعات.",
    },
    credentials: ["BC Curriculum Alignment", "CMS Profile Slot"],
    languages: ["English", "Arabic"],
    photo_url: null,
    display_order: 5,
  },
  {
    member_id: "fac-islamic-01",
    full_name: "Quran & Tajweed Educator",
    role_title: { en: "Quranic Recitation & Memorization Lead", ar: "معلم القرآن الكريم والتجويد" },
    department: "islamic_studies",
    bio: {
      en: "Teaches foundational Quran reading, applied Tajweed rules and prepares students for the annual Quran Competition.",
      ar: "يدرّس أساسيات قراءة القرآن وقواعد التجويد التطبيقية ويؤهل الطلاب لمسابقة القرآن السنوية.",
    },
    credentials: ["Tajweed Instruction", "CMS Profile Slot"],
    languages: ["Arabic", "English"],
    photo_url: null,
    display_order: 6,
  },
  {
    member_id: "fac-islamic-02",
    full_name: "Islamic Studies & Character Educator",
    role_title: { en: "Seerah, Values & Youth Projects", ar: "معلم الدراسات الإسلامية والسيرة والقيم" },
    department: "islamic_studies",
    bio: {
      en: "Facilitates bilingual Islamic Studies lessons, character projects and inclusive discussions grounded in compassion and respect.",
      ar: "يقدّم دروس الدراسات الإسلامية ومشاريع القيم وحوارات تربوية قائمة على الرحمة والاحترام المتبادل.",
    },
    credentials: ["Youth Character Education", "CMS Profile Slot"],
    languages: ["English", "Arabic"],
    photo_url: null,
    display_order: 7,
  },
  {
    member_id: "fac-adult-01",
    full_name: "Adult Arabic Program Instructor",
    role_title: { en: "Adult Heritage & Quranic Arabic", ar: "معلم برنامج العربية للكبار" },
    department: "adult_arabic",
    bio: {
      en: "Guides adult learners with little or no prior Arabic through practical dialogue, reading fluency and Quranic vocabulary.",
      ar: "يرافق المتعلمين الكبار من البداية نحو الحوار العملي وطلاقة القراءة وفهم المفردات القرآنية.",
    },
    credentials: ["Adult Language Instruction", "CMS Profile Slot"],
    languages: ["English", "Arabic"],
    photo_url: null,
    display_order: 8,
  },
];

export const DEPARTMENT_LABELS: Record<FacultyMember["department"] | "all", BilingualText> = {
  all: { en: "All Team", ar: "جميع الأعضاء" },
  leadership: { en: "Leadership", ar: "القيادة" },
  k12_arabic: { en: "K–12 Arabic", ar: "العربية (روضة–١٢)" },
  bc_credit: { en: "BC Credit", ar: "الساعات المعتمدة" },
  islamic_studies: { en: "Quran & Islamic Studies", ar: "القرآن والدراسات الإسلامية" },
  adult_arabic: { en: "Adult Arabic", ar: "العربية للكبار" },
};
