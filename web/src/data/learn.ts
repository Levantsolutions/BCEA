import type { DailyArabicWord, ProgramTrack } from "@/lib/schemas";
import type { BilingualText } from "@/lib/i18n/locale";

export const DAILY_WORDS: DailyArabicWord[] = [
  {
    publish_date: "2026-12-14",
    arabic_voweled: "عِلْمٌ",
    transliteration: "ʿIlm",
    english_meaning: "Knowledge / Learning",
    example_sentence: {
      en: "Seeking knowledge lights the path for the whole community.",
      ar: "طَلَبُ الْعِلْمِ يُنِيرُ الطَّرِيقَ لِلْمُجْتَمَعِ كُلِّهِ.",
    },
    cultural_note: {
      en: "From the root ع-ل-م (to know), ʿilm is one of the most celebrated words in both classical Arabic poetry and Islamic heritage.",
      ar: "من الجذر (ع ل م)، وتُعد كلمة «علم» من أعظم الكلمات منزلة في التراث العربي والإسلامي.",
    },
  },
  {
    publish_date: "2026-12-15",
    arabic_voweled: "رَحْمَةٌ",
    transliteration: "Raḥmah",
    english_meaning: "Mercy / Compassion",
    example_sentence: {
      en: "Kindness and mercy turn every classroom into a welcoming home.",
      ar: "اللُّطْفُ وَالرَّحْمَةُ يَجْعَلَانِ كُلَّ فَصْلٍ بَيْتاً دَافِئاً.",
    },
    cultural_note: {
      en: "Sharing its root with raḥim (womb), raḥmah reflects deep nurturing care and unconditional warmth.",
      ar: "تشترك في جذرها مع «الرحم»، فتعبّر عن الرعاية العميقة والعطف الصادق.",
    },
  },
  {
    publish_date: "2026-12-16",
    arabic_voweled: "إِتْقَانٌ",
    transliteration: "Itqān",
    english_meaning: "Excellence / Craftsmanship",
    example_sentence: {
      en: "We encourage every student to approach reading and projects with itqān.",
      ar: "نُشَجِّعُ كُلَّ طَالِبٍ عَلَى القِرَاءَةِ وَالعَمَلِ بِإِتْقَانٍ.",
    },
    cultural_note: {
      en: "Itqān describes doing work with care, beauty and precision — the foundation of traditional calligraphy and academic excellence alike.",
      ar: "يعبّر الإتقان عن إنجاز العمل بدقة وجمال — أساس الخط العربي والتفوق الأكاديمي.",
    },
  },
  {
    publish_date: "2026-12-17",
    arabic_voweled: "أُسْرَةٌ",
    transliteration: "Usrah",
    english_meaning: "Family",
    example_sentence: {
      en: "Since 1976, Surrey families have been at the heart of our academy.",
      ar: "مُنْذُ عَامِ ١٩٧٦، تَقِفُ الأُسْرَةُ فِي قَلْبِ أَكَادِيمِيَّتِنَا.",
    },
    cultural_note: {
      en: "Rooted in the idea of strong bonds and shelter, usrah speaks to the close partnership between home and school.",
      ar: "تشتق من معنى الترابط والقوة، وتجسّد الشراكة الوثيقة بين البيت والمدرسة.",
    },
  },
  {
    publish_date: "2026-12-18",
    arabic_voweled: "حِوَارٌ",
    transliteration: "Ḥiwār",
    english_meaning: "Dialogue / Conversation",
    example_sentence: {
      en: "Respectful dialogue helps us understand neighbours from every culture.",
      ar: "الحِوَارُ الهَادِفُ يُسَاعِدُنَا عَلَى فَهْمِ الجَمِيعِ مِنْ كُلِّ ثَقَافَةٍ.",
    },
    cultural_note: {
      en: "From returning ideas back and forth, ḥiwār captures listening as much as speaking.",
      ar: "من الجذر (ح و ر) بمعنى تبادل الأفكار، فهو يجمع بين حُسن الاستماع وحُسن الحديث.",
    },
  },
  {
    publish_date: "2026-12-19",
    arabic_voweled: "مِنَارَةٌ",
    transliteration: "Manārah",
    english_meaning: "Lighthouse / Beacon",
    example_sentence: {
      en: "Alexandria's ancient lighthouse inspired generations of scholars.",
      ar: "أَلْهَمَتْ مَنَارَةُ الإِسْكَنْدَرِيَّةِ أَجْيَالاً مِنَ العُلَمَاءِ.",
    },
    cultural_note: {
      en: "From nūr (light), manārah honours the Egyptian heritage of curiosity, navigation and scholarship that inspires our design.",
      ar: "من كلمة «نور»، وتستحضر إرث الإسكندرية في المعرفة والاستنارة الذي يلهم هويتنا.",
    },
  },
  {
    publish_date: "2026-12-20",
    arabic_voweled: "تَكَافُلٌ",
    transliteration: "Takāful",
    english_meaning: "Mutual Support / Solidarity",
    example_sentence: {
      en: "Community solidarity keeps our scholarships and events thriving.",
      ar: "التَّكَافُلُ المُجْتَمَعِيُّ يَدْعَمُ بَرَامِجَنَا وَفَعَالِيَّاتِنَا.",
    },
    cultural_note: {
      en: "Takāful means standing shoulder-to-shoulder so no family walks alone.",
      ar: "يعني وقوف أفراد المجتمع كتفاً بكتف حتى لا تمشي أي أسرة وحدها.",
    },
  },
];

// ---------------------------------------------------------------------------
// 60-Second Program & BC Credit Placement Matcher
// ---------------------------------------------------------------------------
export type MatcherQuestion = {
  id: string;
  prompt: BilingualText;
  options: { value: string; label: BilingualText }[];
};

export const MATCHER_QUESTIONS: MatcherQuestion[] = [
  {
    id: "age",
    prompt: { en: "Who is enrolling?", ar: "مَن الطالب المستهدف؟" },
    options: [
      { value: "k5", label: { en: "Young learner (Pre-K to Grade 5)", ar: "طالب صغير (التمهيدي – الصف ٥)" } },
      { value: "g68", label: { en: "Middle school student (Grades 6–8)", ar: "المرحلة المتوسطة (الصفوف ٦–٨)" } },
      { value: "g912", label: { en: "High school student (Grades 9–12)", ar: "طالب ثانوية (الصفوف ٩–١٢)" } },
      { value: "adult", label: { en: "Adult Learner", ar: "متعلّم بالغ" } },
    ],
  },
  {
    id: "goal",
    prompt: { en: "What is your main goal this year?", ar: "ما هدفكم الرئيسي هذا العام؟" },
    options: [
      { value: "arabic", label: { en: "Build Arabic reading, writing & speaking", ar: "إتقان القراءة والكتابة والمحادثة بالعربية" } },
      { value: "credit", label: { en: "Earn BC High School second-language credit", ar: "الحصول على ساعات اللغة الثانية المعتمدة بالثانوية" } },
      { value: "quran", label: { en: "Focus on Quran, Tajweed & Islamic values", ar: "التركيز على القرآن والتجويد والقيم الإسلامية" } },
      { value: "heritage", label: { en: "Reconnect with heritage & conversational Arabic", ar: "التواصل مع التراث والمحادثة اليومية" } },
    ],
  },
  {
    id: "level",
    prompt: { en: "Current Arabic comfort level?", ar: "مستوى الإلمام الحالي باللغة العربية؟" },
    options: [
      { value: "beginner", label: { en: "Starting fresh / knows a few letters", ar: "مبتدئ / يعرف بعض الحروف" } },
      { value: "developing", label: { en: "Understands spoken Arabic, building reading", ar: "يفهم المسموع ويطوّر القراءة" } },
      { value: "intermediate", label: { en: "Reads short texts and writes simple sentences", ar: "يقرأ نصوصاً قصيرة ويكتب جملاً بسيطة" } },
      { value: "advanced", label: { en: "Fluent / heritage speaker", ar: "يتحدث بطلاقة / لغة أم" } },
    ],
  },
  {
    id: "instruction",
    prompt: { en: "Preferred classroom language?", ar: "لغة الشرح المفضلة في الصف؟" },
    options: [
      { value: "bilingual", label: { en: "Bilingual (Arabic + English support)", ar: "ثنائي اللغة (دعم بالعربية والإنجليزية)" } },
      { value: "immersion", label: { en: "Full Arabic immersion", ar: "انغماس كامل باللغة العربية" } },
      { value: "english_islamic", label: { en: "English-friendly Islamic Studies", ar: "دراسات إسلامية بشرح إنجليزي داعم" } },
    ],
  },
  {
    id: "timeline",
    prompt: { en: "When are you hoping to start?", ar: "متى ترغبون في البدء؟" },
    options: [
      { value: "now", label: { en: "Upcoming term / next intake", ar: "الفصل القادم مباشرة" } },
      { value: "exploring", label: { en: "Just exploring options for now", ar: "نستكشف الخيارات حالياً" } },
    ],
  },
];

export type MatcherResult = {
  track: ProgramTrack;
  trackLabel: BilingualText;
  streamNote: BilingualText;
  nextStep: BilingualText;
};

export function matchProgram(answers: Record<string, string>): MatcherResult {
  if (answers.age === "adult") {
    return {
      track: "adult_arabic",
      trackLabel: { en: "Adult Arabic Language & Heritage", ar: "برنامج العربية للكبار والتراث" },
      streamNote: {
        en: "Start in our welcoming Adult track tailored for conversational fluency and Quranic reading.",
        ar: "ابدأ في مسار الكبار المرن المصمم للمحادثة اليومية وقراءة القرآن الكريم.",
      },
      nextStep: {
        en: "Reserve your seat and we will confirm the best group pace before orientation.",
        ar: "احجز مقعدك وسنؤكد المجموعة الأنسب لمستواك قبل بدء الدراسة.",
      },
    };
  }
  if (answers.goal === "credit" || (answers.age === "g912" && answers.goal !== "quran")) {
    return {
      track: "bc_high_school_credit",
      trackLabel: { en: "BC High School Credit Arabic (Grades 9–12)", ar: "العربية المعتمدة لساعات الثانوية (٩–١٢)" },
      streamNote: {
        en: "Aligned with the BC Ministry of Education for Grade 11 second-language equivalency accepted by BC post-secondary institutes.",
        ar: "متوافق مع وزارة التعليم في كولومبيا البريطانية لمعادلة اللغة الثانية للصف الحادي عشر.",
      },
      nextStep: {
        en: "Register with your student's current school name so our credit specialist can prepare your roadmap.",
        ar: "سجّل مع اسم المدرسة الثانوية ليُعدّ لك المختص خطة المعادلة المعتمدة.",
      },
    };
  }
  if (answers.goal === "quran" || answers.instruction === "english_islamic") {
    return {
      track: "islamic_studies",
      trackLabel: { en: "Quranic & Islamic Studies", ar: "القرآن الكريم والدراسات الإسلامية" },
      streamNote: {
        en: "Combines Quran reading, Tajweed rules, Seerah and character building — taught in Arabic or English.",
        ar: "يجمع بين قراءة القرآن والتجويد والسيرة وبناء الشخصية — بالعربية أو الإنجليزية.",
      },
      nextStep: {
        en: "Choose your preferred instruction language on the registration form.",
        ar: "اختر لغة الشرح المفضلة لديك في نموذج التسجيل.",
      },
    };
  }
  const immersion = answers.instruction === "immersion" || answers.level === "advanced";
  return {
    track: "k12_arabic",
    trackLabel: { en: "Multi-Level K–12 Arabic Program", ar: "برنامج اللغة العربية (روضة – ١٢)" },
    streamNote: immersion
      ? {
          en: "Recommended stream: Program #1 — First-Language Arabic immersion (KG1–Level 11).",
          ar: "المسار المقترح: البرنامج ١ — العربية كلغة أولى (KG1 – المستوى ١١).",
        }
      : {
          en: "Recommended stream: Program #2 — Second-Language bilingual Arabic/English (Levels 1–12).",
          ar: "المسار المقترح: البرنامج ٢ — العربية كلغة ثانية بشرح ثنائي اللغة (المستويات ١–١٢).",
        },
    nextStep: {
      en: "Complete the 4-step form and our team will finalize exact level placement on orientation Sunday.",
      ar: "أكمل نموذج التسجيل من ٤ خطوات وسنؤكد المستوى الدقيق يوم الأحد التعريفي.",
    },
  };
}

// ---------------------------------------------------------------------------
// Weekly 5-Question Arabic & Cultural Trivia Challenge
// ---------------------------------------------------------------------------
export type TriviaQuestion = {
  id: string;
  question: BilingualText;
  options: BilingualText[];
  correctIndex: number;
  explanation: BilingualText;
};

export const WEEKLY_TRIVIA: TriviaQuestion[] = [
  {
    id: "q1",
    question: {
      en: "How many letters are in the Arabic alphabet?",
      ar: "كم عدد حروف اللغة العربية؟",
    },
    options: [
      { en: "26 letters", ar: "٢٦ حرفاً" },
      { en: "28 letters", ar: "٢٨ حرفاً" },
      { en: "30 letters", ar: "٣٠ حرفاً" },
      { en: "24 letters", ar: "٢٤ حرفاً" },
    ],
    correctIndex: 1,
    explanation: {
      en: "The Arabic alphabet has 28 consonant letters, written from right to left.",
      ar: "تتكوّن الأبجدية العربية من ٢٨ حرفاً تُكتب من اليمين إلى اليسار.",
    },
  },
  {
    id: "q2",
    question: {
      en: "What year did BC Egyptian Academy begin serving families?",
      ar: "في أي عام بدأت الأكاديمية المصرية خدمة الأسر؟",
    },
    options: [
      { en: "1998", ar: "١٩٩٨" },
      { en: "2005", ar: "٢٠٠٥" },
      { en: "1976", ar: "١٩٧٦" },
      { en: "2012", ar: "٢٠١٢" },
    ],
    correctIndex: 2,
    explanation: {
      en: "As celebrated on our academy heritage banner: “Part of the family since 1976.”",
      ar: "كما يخلّد شعارنا العريق: «جزء من العائلة منذ عام ١٩٧٦».",
    },
  },
  {
    id: "q3",
    question: {
      en: "What does the Arabic greeting “أَهْلاً وَسَهْلاً” warmly convey?",
      ar: "ما المعنى الجميل للترحيب العربي «أهلاً وسهلاً»؟",
    },
    options: [
      { en: "See you tomorrow", ar: "أراك غداً" },
      { en: "You are among family and on easy ground (Welcome)", ar: "أنت بين أهلك وفي طريق سهل (مرحباً)" },
      { en: "Good morning", ar: "صباح الخير" },
      { en: "Thank you very much", ar: "شكراً جزيلاً" },
    ],
    correctIndex: 1,
    explanation: {
      en: "It literally welcomes guests as if they are among family (ahl) and on a smooth path (sahl).",
      ar: "تعني حرفياً أنك حللت بين أهلك ونزلت سهلاً مريحاً.",
    },
  },
  {
    id: "q4",
    question: {
      en: "Which ancient Egyptian city was famed for its historic library and lighthouse?",
      ar: "أي مدينة مصرية قديمة اشتهرت بمكتبتها ومنارتها التاريخية؟",
    },
    options: [
      { en: "Aswan", ar: "أسوان" },
      { en: "Luxor", ar: "الأقصر" },
      { en: "Alexandria", ar: "الإسكندرية" },
      { en: "Giza", ar: "الجيزة" },
    ],
    correctIndex: 2,
    explanation: {
      en: "Alexandria (الإسكندرية) inspired centuries of scholarship and continues to shape our editorial aesthetic.",
      ar: "الإسكندرية ألهمت قروناً من العلم والمعرفة وتستمد منها منصتنا هويتها البصرية.",
    },
  },
  {
    id: "q5",
    question: {
      en: "Which grade-level second-language requirement does our accredited BC Credit course satisfy?",
      ar: "ما المعادلة الدراسية التي يحققها مسار اللغة العربية المعتمد في BC؟",
    },
    options: [
      { en: "Grade 8 elective", ar: "مادة اختيارية للصف الثامن" },
      { en: "Grade 11 second-language credit equivalent", ar: "معادل للغة الثانية للصف الحادي عشر" },
      { en: "Grade 5 language badge", ar: "شارة لغة للصف الخامس" },
      { en: "University Master's credit", ar: "ساعة دراسات عليا" },
    ],
    correctIndex: 1,
    explanation: {
      en: "Students who pass the final exam receive a certificate approved by BC school boards as equivalent to Grade 11 second language.",
      ar: "يحصل الناجحون في الاختبار النهائي على شهادة معتمدة تعادل اللغة الثانية للصف الحادي عشر.",
    },
  },
];
