import type { CurriculumModule } from "@/lib/schemas";
import type { BilingualText } from "@/lib/i18n/locale";

export const CURRICULUM_TRACK_LABELS: Record<CurriculumModule["track"], BilingualText> = {
  k12_elementary: { en: "Kindergarten & Elementary", ar: "الروضة والابتدائي" },
  k12_middle: { en: "Middle Grades", ar: "المرحلة المتوسطة" },
  bc_high_school_credit: { en: "Grade 11 BC Arabic Credit", ar: "معادلة الصف ١١ في BC" },
  islamic_studies: { en: "Quran & Islamic Studies", ar: "القرآن والدراسات الإسلامية" },
  adult_arabic: { en: "Adult Arabic", ar: "العربية للكبار" },
};

export const CURRICULUM_MODULES: CurriculumModule[] = [
  {
    module_id: "cur-elem-1",
    track: "k12_elementary",
    title: { en: "Alphabet, Phonics & Early Reading", ar: "الحروف والصوتيات والقراءة المبكرة" },
    summary: {
      en: "Introduces letter shapes (isolated and connected), short and long vowels (harakat), and confident sound blending through songs, stories and tactile practice.",
      ar: "يعرّف الطلاب على أشكال الحروف منفصلة ومتصلة والحركات القصيرة والطويلة والدمج الصوتي عبر القصص والأنشطة التفاعلية.",
    },
    learning_outcomes: [
      { en: "Recognize and write all 28 Arabic letters in initial, medial and final forms", ar: "تمييز وكتابة الحروف العربية الـ٢٨ بأشكالها المختلفة" },
      { en: "Decode voweled short words and classroom phrases accurately", ar: "قراءة الكلمات القصيرة المشكولة وعبارات الصف بدقة" },
      { en: "Participate in simple greetings and everyday conversation", ar: "المشاركة في التحيات والحوارات اليومية البسيطة" },
    ],
    recommended_age_or_grade: "Pre-K / KG1 – Grade 2",
  },
  {
    module_id: "cur-elem-2",
    track: "k12_elementary",
    title: { en: "Guided Reading, Vocabulary & Everyday Dialogue", ar: "القراءة الموجهة والمفردات والمحادثة اليومية" },
    summary: {
      en: "Builds reading fluency with illustrated Arabic readers, thematic vocabulary (family, seasons, community), and short structured sentences.",
      ar: "ينمّي طلاقة القراءة من خلال قصص مصورة ومفردات موضوعية (الأسرة، الفصول، المجتمع) وكتابة جمل منظمة.",
    },
    learning_outcomes: [
      { en: "Read short illustrated paragraphs aloud with clear pronunciation", ar: "قراءة فقرات قصيرة جهراً بنطق واضح" },
      { en: "Use core thematic vocabulary in speaking and writing", ar: "استخدام المفردات الأساسية في التحدث والكتابة" },
      { en: "Comprehend main ideas and answer who/what/where questions", ar: "فهم الفكرة الرئيسة والإجابة عن أسئلة النص" },
    ],
    recommended_age_or_grade: "Grades 3 – 5",
  },
  {
    module_id: "cur-mid-1",
    track: "k12_middle",
    title: { en: "Core Grammar, Reading Comprehension & Composition", ar: "القواعد الأساسية وفهم المقروء والتعبير الكتابي" },
    summary: {
      en: "Deepens mastery of nominal and verbal sentences, verb conjugation, paragraph cohesion and analytical reading across heritage and contemporary texts.",
      ar: "يعزّز إتقان الجملة الاسمية والفعلية وتصريف الأفعال وترابط الفقرات وقراءة نصوص تراثية ومعاصرة.",
    },
    learning_outcomes: [
      { en: "Apply foundational Arabic grammar in original paragraphs", ar: "تطبيق قواعد النحو الأساسية في فقرات مكتوبة" },
      { en: "Summarize informational and narrative passages", ar: "تلخيص النصوص المعلوماتية والسردية" },
      { en: "Deliver structured 3-minute oral presentations on cultural topics", ar: "تقديم عرض شفهي منظم لمدة ٣ دقائق حول موضوع ثقافي" },
    ],
    recommended_age_or_grade: "Grades 6 – 8",
  },
  {
    module_id: "cur-mid-2",
    track: "k12_middle",
    title: { en: "Heritage, Literature & Media Literacy", ar: "التراث والأدب والوعي الإعلامي" },
    summary: {
      en: "Connects Egyptian and broader Arabic literary heritage with modern Canadian life through projects, debate and guided multimedia creation.",
      ar: "يربط التراث الأدبي المصري والعربي بالحياة الكندية المعاصرة عبر المشاريع والمناظرة والإنتاج المرئي الموجه.",
    },
    learning_outcomes: [
      { en: "Explore classical and modern short stories from the Arab world", ar: "استكشاف قصص قصيرة كلاسيكية ومعاصرة من العالم العربي" },
      { en: "Collaborate on bilingual research and presentation projects", ar: "التعاون في مشاريع بحثية وعروض تقديمية" },
    ],
    recommended_age_or_grade: "Grades 7 – 9",
  },
  {
    module_id: "cur-bc-1",
    track: "bc_high_school_credit",
    title: { en: "BC Ministry-Aligned Proficiency Milestones", ar: "مؤشرات الكفاءة المتوافقة مع وزارة التعليم في BC" },
    summary: {
      en: "Focuses on interpretive listening/reading, interpersonal speaking and presentational writing calibrated to BC second-language curriculum expectations.",
      ar: "يركّز على الاستماع والقراءة الاستيعابية والمحادثة التفاعلية والكتابة العرضية وفق معايير اللغة الثانية في كولومبيا البريطانية.",
    },
    learning_outcomes: [
      { en: "Demonstrate intermediate-to-high proficiency across reading, writing, listening and speaking", ar: "إثبات كفاءة متوسطة إلى متقدمة في المهارات الأربع" },
      { en: "Analyze authentic articles, dialogues and short essays", ar: "تحليل مقالات وحوارات ونصوص عربية أصيلة" },
    ],
    recommended_age_or_grade: "Grades 9 – 12",
  },
  {
    module_id: "cur-bc-2",
    track: "bc_high_school_credit",
    title: { en: "Final Exam Readiness & Credit Transfer FAQ", ar: "الاستعداد للامتحان النهائي ونقل الساعات المعتمدة" },
    summary: {
      en: "Dedicated mock assessments, rubric walkthroughs and oral exam coaching. Students who pass the final exam receive a certificate approved by BC school boards as equivalent to Grade 11 second-language credit.",
      ar: "اختبارات تجريبية ومراجعة لمعايير التقييم وتدريب على الامتحان الشفهي. يحصل الناجحون على شهادة معادلة للصف الحادي عشر للغة الثانية معتمدة لدى مجالس المدارس.",
    },
    learning_outcomes: [
      { en: "Complete timed reading, writing and oral mock examinations", ar: "إتمام اختبارات تجريبية موقتة في القراءة والكتابة والشفهي" },
      { en: "Understand transcript submission steps with your home high school counsellor", ar: "معرفة خطوات تسليم الشهادة لمستشار المدرسة الثانوية" },
    ],
    recommended_age_or_grade: "Grades 9 – 12 (Grade 11 Equivalency)",
  },
  {
    module_id: "cur-isl-1",
    track: "islamic_studies",
    title: { en: "Quran Recitation, Memorization & Tajweed", ar: "تلاوة القرآن وحفظه وأحكام التجويد" },
    summary: {
      en: "Step-by-step fluency from Noorani/Qaida fundamentals to applied Tajweed rules and progressive memorization culminating in the annual Quran Competition.",
      ar: "تدرّج من أساسيات القراءة الصحيحة إلى أحكام التجويد التطبيقية والحفظ التدريجي وصولاً إلى مسابقة القرآن السنوية.",
    },
    learning_outcomes: [
      { en: "Recite selected Surahs accurately with proper articulation (makharij)", ar: "تلاوة السور المقررة بدقة مع صحة مخارج الحروف" },
      { en: "Apply core Tajweed rules in guided weekly practice", ar: "تطبيق قواعد التجويد الأساسية في الممارسة الأسبوعية" },
    ],
    recommended_age_or_grade: "KG1 – Grade 12",
  },
  {
    module_id: "cur-isl-2",
    track: "islamic_studies",
    title: { en: "Seerah, Character & Responsible Citizenship", ar: "السيرة النبوية والأخلاق والمواطنة المسؤولة" },
    summary: {
      en: "Taught in Arabic or English so every child connects deeply with Islamic ethics, respect for diversity, integrity and positive leadership in Canada.",
      ar: "يُقدّم بالعربية أو الإنجليزية ليرتبط كل طفل بالأخلاق الإسلامية واحترام التنوع والنزاهة والقيادة الإيجابية في كندا.",
    },
    learning_outcomes: [
      { en: "Reflect on stories from the Seerah and prophetic character", ar: "استخلاص الدروس من السيرة والأخلاق النبوية" },
      { en: "Practice empathy, honesty, teamwork and community service", ar: "ممارسة التعاطف والصدق والعمل الجماعي وخدمة المجتمع" },
    ],
    recommended_age_or_grade: "KG1 – Grade 12",
  },
  {
    module_id: "cur-ad-1",
    track: "adult_arabic",
    title: { en: "Foundational Script, Dialogue & Quranic Arabic", ar: "أساسيات الخط والمحادثة والعربية القرآنية" },
    summary: {
      en: "Tailored pace for busy adults starting from scratch or brushing up on rusty skills, balancing practical Modern Standard Arabic with Quranic reading.",
      ar: "وتيرة مرنة للكبار المبتدئين أو الراغبين في تطوير مستواهم، تجمع بين الفصحى العملية وقراءة القرآن.",
    },
    learning_outcomes: [
      { en: "Read connected Arabic script independently within the first term", ar: "قراءة النصوص العربية المتصلة باستقلالية خلال الفصل الأول" },
      { en: "Hold introductory conversations and recognize high-frequency Quranic words", ar: "إجراء محادثات تمهيدية وتمييز المفردات القرآنية الأكثر تكراراً" },
    ],
    recommended_age_or_grade: "Adult Learners",
  },
];

/** Legacy Code of Conduct & Governance guidelines carried over cleanly. */
export const SCHOOL_POLICIES: { id: string; title: BilingualText; body: BilingualText }[] = [
  {
    id: "conduct",
    title: { en: "Code of Conduct & Safe Environment", ar: "ميثاق السلوك والبيئة الآمنة" },
    body: {
      en: "BC Egyptian Academy premises are strictly free of bullying, hazing, discrimination, intimidation, hateful speech and physical violence. Students and staff model respect for human rights, social justice and responsible citizenship. Every incident is reported immediately to administration and documented with a strategy to protect students.",
      ar: "تلتزم الأكاديمية المصرية ببيئة خالية تماماً من التنمّر والتمييز والترهيب وخطاب الكراهية والعنف بجميع أشكاله. يجسّد الطلاب والمعلمون قيم احترام حقوق الإنسان والمواطنة المسؤولة، ويُبلّغ فوراً عن أي مخالفة للإدارة وتُوثّق مع خطة لحماية الطلاب.",
    },
  },
  {
    id: "attendance",
    title: { en: "Attendance & Preparedness Guidelines", ar: "إرشادات الحضور والانضباط" },
    body: {
      en: "If a student will be absent, parents must notify the academy secretary. Unexplained absences receive a follow-up call or email. Excused absences cover personal illness/injury or urgent family situations. Students arrive on time with books, binders and stationery, keep food and drinks for recess only, and keep personal phones switched off and stored during class.",
      ar: "عند غياب الطالب، يُرجى إبلاغ سكرتارية الأكاديمية مسبقاً، وسيتواصل المكتب في حال الغياب غير المبلّغ عنه. يُعذر الغياب بسبب المرض أو الظروف العائلية الطارئة. يُطلب حضور الطلاب في الموعد بأدواتهم الدراسية، وتناول الطعام خلال الاستراحة فقط، وإغلاق الهواتف أثناء الحصص.",
    },
  },
  {
    id: "resolution",
    title: { en: "Parent / Teacher Resolution Procedure", ar: "آلية حل الخلافات بين ولي الأمر والمعلم" },
    body: {
      en: "Step 1 (Direct Conversation): address the teacher directly; a meeting occurs within 7 calendar days. Step 2 (Facilitated Meeting): if unresolved, an informal meeting with the teacher, administrator and parent is arranged within 7 days. Step 3 (Formal Written Process): unresolved or repeat concerns may be submitted in writing to the School Supervisor, with a meeting within 10 calendar days and documentation shared with the Board.",
      ar: "الخطوة ١: الحوار المباشر مع المعلم خلال ٧ أيام. الخطوة ٢: اجتماع ودي بحضور الإدارة والمعلم وولي الأمر خلال ٧ أيام أخرى. الخطوة ٣: الإجراء الرسمي الكتابي للمشرف المدرسي مع اجتماع خلال ١٠ أيام ومشاركة الوثائق مع مجلس الإدارة.",
    },
  },
  {
    id: "values",
    title: { en: "Core Character Values", ar: "القيم الأساسية للشخصية" },
    body: {
      en: "Integrity, Excellence, Leadership, Responsiveness, Lifelong Learning and Fairness guide every classroom decision, helping students thrive as proud, ethical Canadian citizens.",
      ar: "النزاهة والتميز والقيادة والاستجابة والتعلّم المستمر والإنصاف؛ قيم تقود كل قرار في الفصل لمساعدة طلابنا على التميز كمواطنين كنديين فاعلين وأخلاقيين.",
    },
  },
];
