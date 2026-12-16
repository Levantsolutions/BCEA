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

export const OPEN_POSITIONS: OpenPosition[] = [
  {
    id: "arabic-k12-instructor",
    title: { en: "Arabic Language Instructor (K–12)", ar: "معلم / معلمة لغة عربية (روضة – ١٢)" },
    type: { en: "Part-Time · Sundays", ar: "دوام جزئي · أيام الأحد" },
    employmentType: "PART_TIME",
    department: { en: "K–12 Arabic", ar: "العربية (روضة–١٢)" },
    summary: {
      en: "Deliver engaging Sunday lessons in either First-Language Arabic immersion or bilingual Second-Language Arabic for elementary and middle-grade students.",
      ar: "تقديم دروس تفاعلية يوم الأحد في مسار العربية كلغة أولى أو كلغة ثانية لطلاب الابتدائي والمتوسط.",
    },
    responsibilities: [
      { en: "Prepare weekly lesson plans aligned with academy outcomes", ar: "إعداد خطط دروس أسبوعية متوافقة مع مخرجات الأكاديمية" },
      { en: "Track student reading and speaking progress warmly", ar: "متابعة تقدم الطلاب في القراءة والمحادثة بدفء ووضوح" },
      { en: "Communicate constructively with parents at check-ins", ar: "التواصل البنّاء مع أولياء الأمور في اللقاءات الدورية" },
    ],
    qualifications: [
      { en: "Fluency in Modern Standard Arabic and English", ar: "إتقان العربية الفصحى والإنجليزية" },
      { en: "Prior classroom or tutoring experience with children", ar: "خبرة سابقة في التدريس أو دعم الأطفال" },
      { en: "BC Teaching Certificate considered an asset", ar: "شهادة التدريس في كولومبيا البريطانية ميزة إضافية" },
    ],
    datePosted: "2026-08-15",
  },
  {
    id: "bc-credit-teacher",
    title: { en: "BC High School Credit Arabic Teacher", ar: "معلم / معلمة ساعات الثانوية المعتمدة (العربية)" },
    type: { en: "Part-Time · Sundays", ar: "دوام جزئي · أيام الأحد" },
    employmentType: "PART_TIME",
    department: { en: "BC Credit Track", ar: "مسار الساعات المعتمدة" },
    summary: {
      en: "Guide Grade 9–12 students through Ministry-aligned proficiency milestones, mock assessments and oral examinations.",
      ar: "إعداد طلاب الصفوف ٩–١٢ لاجتياز معايير الوزارة والاختبارات التجريبية والشفهية المعتمدة.",
    },
    responsibilities: [
      { en: "Deliver structured high-school level Arabic reading, writing & dialogue", ar: "تدريس القراءة والكتابة والمحادثة بمستوى الثانوية" },
      { en: "Administer diagnostic mock exams and rubric-based feedback", ar: "إجراء اختبارات تجريبية وتقديم ملاحظات دقيقة وفق المعايير" },
    ],
    qualifications: [
      { en: "BC Teaching Certificate or equivalent secondary credential", ar: "شهادة تدريس في BC أو مؤهل معادل للمرحلة الثانوية" },
      { en: "Experience with competency-based language assessment", ar: "خبرة في التقييم اللغوي القائم على الكفاءة" },
    ],
    datePosted: "2026-08-15",
  },
  {
    id: "quran-islamic-educator",
    title: { en: "Quran & Islamic Studies Educator", ar: "معلم / معلمة القرآن الكريم والدراسات الإسلامية" },
    type: { en: "Part-Time · Sundays", ar: "دوام جزئي · أيام الأحد" },
    employmentType: "PART_TIME",
    department: { en: "Islamic Studies", ar: "الدراسات الإسلامية" },
    summary: {
      en: "Teach Quran reading, applied Tajweed rules, Seerah and inclusive character education in Arabic or English.",
      ar: "تدريس تلاوة القرآن والتجويد التطبيقي والسيرة النبوية والأخلاق الحميدة بالعربية أو الإنجليزية.",
    },
    responsibilities: [
      { en: "Foster a joyful, respectful classroom atmosphere", ar: "بناء بيئة صفية مبهجة قائمة على الاحترام" },
      { en: "Mentor students for the annual Quran & Character Competition", ar: "توجيه الطلاب للاستعداد للمسابقة السنوية للقرآن والشخصية" },
    ],
    qualifications: [
      { en: "Strong Tajweed proficiency and warm communication with youth", ar: "إتقان أحكام التجويد وأسلوب تواصل دافئ مع النشء" },
      { en: "Commitment to balanced, inclusive values in Canada", ar: "الالتزام بالقيم المتوازنة والمواطنة الإيجابية في كندا" },
    ],
    datePosted: "2026-08-15",
  },
  {
    id: "classroom-assistant-volunteer",
    title: { en: "Classroom Assistant / Community Volunteer", ar: "مساعد فصل / متطوع مجتمعي" },
    type: { en: "Volunteer / Flexible", ar: "تطوع / مرن" },
    employmentType: "VOLUNTEER",
    department: { en: "Campus Operations", ar: "عمليات الحرم" },
    summary: {
      en: "Support teachers during Sunday reading circles, student projects, hot-lunch fundraisers and seasonal Eid celebrations.",
      ar: "مساندة المعلمين في حلقات القراءة ومشاريع الطلاب وفعاليات الغداء الساخن واحتفالات العيد.",
    },
    responsibilities: [
      { en: "Assist small student groups with reading and crafts", ar: "مساعدة المجموعات الصغيرة في القراءة والأنشطة" },
      { en: "Help coordinate event check-ins and family hospitality", ar: "المشاركة في تنظيم الفعاليات واستقبال الأسر" },
    ],
    qualifications: [
      { en: "Welcoming attitude and reliability on Sundays (11 am – 3 pm)", ar: "روح ترحيبية والتزام بأيام الأحد (١١ صباحاً – ٣ عصراً)" },
      { en: "Ideal for university students seeking community service hours", ar: "مناسب لطلاب الجامعات الراغبين في ساعات خدمة مجتمعية" },
    ],
    datePosted: "2026-08-15",
  },
];
