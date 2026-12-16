"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookMarked,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  Copy,
  RotateCcw,
  Share2,
  Volume2,
} from "lucide-react";
import { DAILY_WORDS, MATCHER_QUESTIONS, matchProgram } from "@/data/learn";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { trackEngagement } from "@/lib/analytics";
import { Section, SectionHeader } from "@/components/ui/Section";
import { SponsorSlot } from "@/components/sponsors/SponsorSlot";
import { AdhanWidget } from "@/components/adhan/AdhanWidget";

function initialWordIndex() {
  const day = Math.floor(Date.now() / 86400000);
  return ((day % DAILY_WORDS.length) + DAILY_WORDS.length) % DAILY_WORDS.length;
}

/**
 * 02 · DAILY FAMILY COMPANION
 * Asymmetric 12-Col Editorial Studio (ZERO dead white space):
 *  - Left (7 cols): Tabbed Interactive Study Desk ([Arabic Word of the Day] | [60-Second Program Matcher])
 *  - Right (5 cols): Serene Surrey Prayer & Adhan Companion (equal height)
 */
export function DailyFamilyCompanion() {
  const { t, locale } = useLocale();
  const [activeTab, setActiveTab] = useState<"word" | "matcher">("word");

  // Arabic Word of the Day state (deterministic initial index avoids SSR hydration mismatch)
  const [wordIdx, setWordIdx] = useState(0);
  const [speaking, setSpeaking] = useState(false);
  const [copied, setCopied] = useState(false);
  const word = DAILY_WORDS[wordIdx];

  useEffect(() => {
    const id = window.setTimeout(() => setWordIdx(initialWordIndex()), 0);
    return () => window.clearTimeout(id);
  }, []);

  // 60-Second Matcher state
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const matcherDone = step >= MATCHER_QUESTIONS.length;
  const currentQ = MATCHER_QUESTIONS[step];
  const progress = Math.min(100, Math.round((step / MATCHER_QUESTIONS.length) * 100));
  const result = matcherDone ? matchProgram(answers) : null;

  const speak = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(word.arabic_voweled);
    u.lang = "ar-EG";
    u.rate = 0.85;
    u.onstart = () => setSpeaking(true);
    u.onend = () => setSpeaking(false);
    u.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(u);
    trackEngagement("daily_word_audio");
  };

  const shareText = `${word.arabic_voweled} (${word.transliteration}) · ${word.english_meaning}\n“${word.example_sentence.ar}”\n· BC Egyptian Academy (https://bcegyptianacademy.org/learn)`;

  const copyCard = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      trackEngagement("daily_word_copy");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* ignore */
    }
  };

  const chooseOption = (val: string) => {
    const next = { ...answers, [currentQ.id]: val };
    setAnswers(next);
    if (step + 1 === MATCHER_QUESTIONS.length) trackEngagement("program_matcher_complete");
    setStep((s) => s + 1);
  };

  const resetMatcher = () => {
    setAnswers({});
    setStep(0);
  };

  return (
    <Section id="daily-companion" tone="surface" labelledBy="daily-companion-heading">
      <SectionHeader
        id="daily-companion-heading"
        eyebrow={{ en: "02 · Daily Family Companion", ar: "٠٢ · رفيق الأسرة اليومي" }}
        title={{
          en: "Learn Arabic Together, Match Your Track & Follow Surrey Prayer Times",
          ar: "تعلّم العربية يومياً، اختر مسارك الأكاديمي، وتابع مواقيت الصلاة في سري",
        }}
        lead={{
          en: "A calm everyday desk built for Surrey households, switching effortlessly between our Arabic Word Studio, 60-Second Track Matcher, and live ISNA prayer times.",
          ar: "مساحة يومية هادئة لأسر سري تجمع بين كلمة اليوم العربية ومستشار البرامج ومواقيت الصلاة.",
        }}
      />

      <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
        {/* LEFT 7 COLUMNS: Interactive Tabbed Study Desk */}
        <div className="card flex h-full min-w-0 flex-col overflow-hidden lg:col-span-7">
          {/* Studio Tab Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sand bg-canvas/85 px-4 pt-3 sm:px-6">
            <div
              role="tablist"
              aria-label={t("Interactive study tools", "أدوات التعلّم التفاعلية")}
              className="flex items-center gap-1"
            >
              <button
                id="companion-tab-word"
                type="button"
                role="tab"
                aria-selected={activeTab === "word"}
                onClick={() => setActiveTab("word")}
                className={`relative inline-flex items-center gap-2 px-4 pb-3 pt-1.5 text-sm font-bold transition ${
                  activeTab === "word"
                    ? "text-nile"
                    : "text-ink-2 hover:text-nile"
                }`}
              >
                <BookMarked aria-hidden className={`size-4 ${activeTab === "word" ? "text-teal" : "text-ink-2"}`} />
                {t("Arabic Word of the Day", "كلمة اليوم العربية")}
                {activeTab === "word" && (
                  <span aria-hidden className="absolute inset-x-0 bottom-0 h-[3px] rounded-t-full bg-gold" />
                )}
              </button>

              <button
                id="companion-tab-matcher"
                type="button"
                role="tab"
                aria-selected={activeTab === "matcher"}
                onClick={() => setActiveTab("matcher")}
                className={`relative inline-flex items-center gap-2 px-4 pb-3 pt-1.5 text-sm font-bold transition ${
                  activeTab === "matcher"
                    ? "text-nile"
                    : "text-ink-2 hover:text-nile"
                }`}
              >
                <Compass aria-hidden className={`size-4 ${activeTab === "matcher" ? "text-gold-600" : "text-ink-2"}`} />
                {t("60-Second Program Matcher", "مستشار البرامج (٦٠ ثانية)")}
                {activeTab === "matcher" && (
                  <span aria-hidden className="absolute inset-x-0 bottom-0 h-[3px] rounded-t-full bg-gold" />
                )}
              </button>
            </div>

            {activeTab === "word" ? (
              <div className="mb-2 flex items-center gap-1.5">
                <span className="tabular me-1 text-[0.72rem] font-semibold text-ink-2">
                  {wordIdx + 1} / {DAILY_WORDS.length}
                </span>
                <button
                  type="button"
                  onClick={() => setWordIdx((i) => (i - 1 + DAILY_WORDS.length) % DAILY_WORDS.length)}
                  aria-label={t("Previous word", "الكلمة السابقة")}
                  className="grid size-8 place-items-center rounded-full border border-sand bg-surface text-nile transition hover:border-gold"
                >
                  <ChevronLeft aria-hidden className="rtl-flip size-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setWordIdx((i) => (i + 1) % DAILY_WORDS.length)}
                  aria-label={t("Next word", "الكلمة التالية")}
                  className="grid size-8 place-items-center rounded-full border border-sand bg-surface text-nile transition hover:border-gold"
                >
                  <ChevronRight aria-hidden className="rtl-flip size-4" />
                </button>
              </div>
            ) : (
              <span className="tabular mb-2 rounded-full bg-nile px-3 py-1 text-[0.7rem] font-bold text-gold">
                {matcherDone
                  ? t("Complete", "مكتمل")
                  : `${t("Step", "خطوة")} ${step + 1} / ${MATCHER_QUESTIONS.length}`}
              </span>
            )}
          </div>

          {/* TAB PANEL 1: Arabic Word of the Day */}
          {activeTab === "word" && (
            <div
              role="tabpanel"
              aria-labelledby="companion-tab-word"
              className="flex flex-1 flex-col justify-between p-5 md:p-6"
            >
              <div className="grid flex-1 gap-5 md:grid-cols-[0.92fr_1.15fr] md:items-stretch">
                {/* Calligraphic Midnight Navy Stage */}
                <div className="geo-pattern-dark flex flex-col items-center justify-center rounded-2xl border border-gold/30 px-6 py-7 text-center text-white">
                  <span className="rounded-full border border-gold/40 bg-gold/15 px-3 py-0.5 text-[0.66rem] font-bold uppercase tracking-[0.15em] text-gold">
                    {t("Voweled Arabic · Tashkeel", "كلمة مشكولة")}
                  </span>
                  <p
                    lang="ar"
                    dir="rtl"
                    className="font-ar mt-4 text-5xl font-bold leading-snug text-white md:text-[3.4rem]"
                  >
                    {word.arabic_voweled}
                  </p>
                  <p className="mt-2 text-sm font-semibold tracking-wide text-gold">
                    {word.transliteration}
                  </p>
                  <button
                    type="button"
                    onClick={speak}
                    aria-label={t("Listen to pronunciation", "استمع إلى النطق")}
                    className={`mt-5 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-semibold text-white transition hover:bg-gold hover:text-nile ${
                      speaking ? "animate-pulse-ring border-gold" : ""
                    }`}
                  >
                    <Volume2 aria-hidden className="size-4" />
                    {speaking ? t("Playing…", "جارٍ النطق…") : t("Listen Pronunciation", "استمع للنطق")}
                  </button>
                </div>

                {/* Meaning, Example & Heritage Context */}
                <div className="flex flex-col justify-between space-y-4">
                  <div>
                    <p className="text-[0.7rem] font-bold uppercase tracking-[0.15em] text-teal">
                      {t("Meaning", "المعنى")}
                    </p>
                    <h3 className="mt-1 font-display text-2xl font-extrabold text-nile">
                      {word.english_meaning}
                    </h3>
                  </div>

                  <div className="rounded-2xl border border-sand bg-canvas p-4">
                    <p className="text-[0.66rem] font-bold uppercase tracking-[0.14em] text-ink-2">
                      {t("In a Sentence", "في جملة")}
                    </p>
                    <p lang="ar" dir="rtl" className="font-ar mt-1.5 text-lg font-semibold text-nile">
                      {word.example_sentence.ar}
                    </p>
                    <p className="mt-1 text-sm text-ink-2">{word.example_sentence.en}</p>
                  </div>

                  <div className="rounded-xl border border-sand/80 bg-surface p-3.5 text-sm leading-relaxed text-ink-2">
                    <strong className="text-nile">{t("Heritage note: ", "ملاحظة تراثية: ")}</strong>
                    {t(word.cultural_note)}
                  </div>
                </div>
              </div>

              {/* Pinned Action & Partner Footer */}
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-sand pt-4">
                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackEngagement("daily_word_whatsapp")}
                    className="inline-flex h-9 items-center gap-1.5 rounded-full bg-emerald px-4 text-xs font-semibold text-white transition hover:bg-nile"
                  >
                    <Share2 aria-hidden className="size-3.5" />
                    {t("Share on WhatsApp", "شارك على واتساب")}
                  </a>
                  <button
                    type="button"
                    onClick={copyCard}
                    className="inline-flex h-9 items-center gap-1.5 rounded-full border border-sand bg-surface px-4 text-xs font-semibold text-nile transition hover:border-gold"
                  >
                    {copied ? <Check aria-hidden className="size-3.5 text-emerald" /> : <Copy aria-hidden className="size-3.5" />}
                    {copied ? t("Copied!", "تم النسخ!") : locale === "ar" ? "نسخ البطاقة" : "Copy card"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("matcher")}
                    className="inline-flex h-9 items-center gap-1.5 rounded-full border border-teal/30 bg-teal-50 px-3.5 text-xs font-bold text-teal transition hover:bg-teal hover:text-white"
                  >
                    <Compass aria-hidden className="size-3.5" />
                    {t("Try Track Matcher", "جرّب مستشار المسار")}
                  </button>
                </div>

                <SponsorSlot zone="interactive_result_spotlight" variant="credit" />
              </div>
            </div>
          )}

          {/* TAB PANEL 2: 60-Second Program & BC Credit Matcher */}
          {activeTab === "matcher" && (
            <div
              id="matcher"
              role="tabpanel"
              aria-labelledby="companion-tab-matcher"
              className="flex flex-1 flex-col justify-between p-5 md:p-6"
            >
              <div>
                {/* Sleek Progress Strip */}
                <div className="mb-5">
                  <div className="flex items-center justify-between text-xs font-semibold text-ink-2">
                    <span>
                      {t("Personalize your recommended BCEA academic track", "تحديد المسار الأكاديمي الأنسب للطالب")}
                    </span>
                    <span className="tabular font-bold text-teal">{matcherDone ? "100%" : `${progress}%`}</span>
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-sand-50">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-teal to-gold transition-all duration-500"
                      style={{ width: `${matcherDone ? 100 : Math.max(12, progress)}%` }}
                    />
                  </div>
                </div>

                {!matcherDone ? (
                  <div key={currentQ.id} className="animate-fade-up">
                    <h3 className="font-display text-xl font-extrabold text-nile md:text-2xl">
                      {t(currentQ.prompt)}
                    </h3>
                    <div className="mt-5 grid gap-3 sm:grid-cols-2">
                      {currentQ.options.map((opt) => {
                        const selected = answers[currentQ.id] === opt.value;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => chooseOption(opt.value)}
                            className={`flex min-h-[72px] items-center justify-between gap-3 rounded-2xl border px-5 py-4 text-start text-sm font-semibold transition-all hover:-translate-y-0.5 hover:border-gold hover:shadow-[var(--shadow-card)] ${
                              selected
                                ? "border-emerald bg-emerald-50 text-emerald"
                                : "border-sand bg-canvas/70 text-nile"
                            }`}
                          >
                            <span className="leading-snug">{t(opt.label)}</span>
                            <ArrowRight aria-hidden className="rtl-flip size-4 shrink-0 text-gold-600" />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ) : result ? (
                  <div className="animate-fade-up space-y-5">
                    <div className="flex items-start gap-4 rounded-2xl border border-emerald/30 bg-emerald-50/75 p-5">
                      <CheckCircle2 aria-hidden className="mt-0.5 size-7 shrink-0 text-emerald" />
                      <div>
                        <p className="text-xs font-bold uppercase tracking-[0.14em] text-emerald">
                          {t("Recommended Track", "المسار الأنسب لك")}
                        </p>
                        <h3 className="mt-1 font-display text-2xl font-extrabold text-nile">
                          {t(result.trackLabel)}
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-ink">
                          {t(result.streamNote)}
                        </p>
                        <p className="mt-1 text-xs font-medium text-ink-2">{t(result.nextStep)}</p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <Link
                        href={`/register?track=${result.track}`}
                        className="inline-flex h-11 items-center gap-2 rounded-full bg-gold px-6 text-sm font-bold text-nile shadow-[var(--shadow-gold)] transition hover:bg-nile hover:text-white"
                      >
                        {t("Pre-Fill Registration", "متابعة التسجيل بهذا المسار")}
                        <ArrowRight aria-hidden className="rtl-flip size-4" />
                      </Link>
                      <button
                        type="button"
                        onClick={resetMatcher}
                        className="inline-flex h-11 items-center gap-2 rounded-full border border-sand bg-surface px-5 text-sm font-semibold text-nile transition hover:border-gold"
                      >
                        <RotateCcw aria-hidden className="size-4" />
                        {t("Retake Matcher", "إعادة التقييم")}
                      </button>
                    </div>
                  </div>
                ) : null}
              </div>

              {/* Pinned Matcher Footer */}
              <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-sand pt-4 text-xs text-ink-2">
                {!matcherDone && step > 0 ? (
                  <button
                    type="button"
                    onClick={() => setStep((s) => s - 1)}
                    className="inline-flex items-center gap-1.5 font-semibold text-nile hover:text-teal"
                  >
                    <ArrowLeft aria-hidden className="rtl-flip size-3.5" />
                    {t("Previous question", "السؤال السابق")}
                  </button>
                ) : (
                  <span>
                    {t(
                      "Zero account required · Instant track recommendation for K–12, BC Credit & Adult Program.",
                      "لا يتطلب حساباً · توصية فورية للروضة–١٢ والساعات المعتمدة وبرنامج الكبار.",
                    )}
                  </span>
                )}
                <Link href="/learn" className="font-bold text-teal hover:text-gold-600">
                  {t("Open Full Learning Hub →", "المركز التفاعلي الكامل ←")}
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT 5 COLUMNS: Serene Surrey Prayer & Adhan Companion */}
        <div className="lg:col-span-5">
          <AdhanWidget />
        </div>
      </div>
    </Section>
  );
}
