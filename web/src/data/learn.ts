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
      en: "Itqān describes doing work with care, beauty, and precision, the foundation of traditional calligraphy and academic excellence alike.",
      ar: "يعبّر الإتقان عن إنجاز العمل بدقة وجمال، وهو أساس الخط العربي والتفوق الأكاديمي.",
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
    arabic_voweled: "تَعَاوُنٌ",
    transliteration: "Taʿāwun",
    english_meaning: "Cooperation / Mutual Help",
    example_sentence: {
      en: "Kind cooperation helps our students and families thrive together.",
      ar: "التَّعَاوُنُ البَنَّاءُ يُسَاعِدُ طُلَّابَنَا وَأُسَرَنَا عَلَى النَّجَاحِ مَعاً.",
    },
    cultural_note: {
      en: "Taʿāwun means working together in goodness and shared responsibility.",
      ar: "يعني العمل المشترك في الخير وروح الفريق الواحد داخل المدرسة والمجتمع.",
    },
  },
];

export type MatcherQuestion = {
  id: string;
  prompt: BilingualText;
  options: { value: string; label: BilingualText }[];
};

export const MATCHER_QUESTIONS: MatcherQuestion[] = [];

export type MatcherResult = {
  track: ProgramTrack;
  trackLabel: BilingualText;
  streamNote: BilingualText;
  nextStep: BilingualText;
};

export function matchProgram(answers: Record<string, string>): MatcherResult {
  void answers;
  return {
    track: "k12_arabic",
    trackLabel: { en: "Multi-Level K–12 Arabic Program", ar: "برنامج اللغة العربية (روضة – ١٢)" },
    streamNote: {
      en: "Not sure which level? Our teachers assess new students on the first day and place them in the right class.",
      ar: "هل أنت غير متأكد من المستوى المناسب؟ يقيّم معلمونا الطلاب الجدد في اليوم الأول ويضعونهم في الفصل المناسب.",
    },
    nextStep: {
      en: "Complete the online registration form and our teachers will place your child on the first day.",
      ar: "أكمل نموذج التسجيل الإلكتروني وسيحدد المعلمون الفصل المناسب في اليوم الأول.",
    },
  };
}

// Newsletter Trivia Data (stays inside School Newsletter editions, retired from public website)
export type TriviaQuestion = {
  id: string;
  question: BilingualText;
  options: BilingualText[];
  correctIndex: number;
  explanation: BilingualText;
};

export const WEEKLY_TRIVIA: TriviaQuestion[] = [];
