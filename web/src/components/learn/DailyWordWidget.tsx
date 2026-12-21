"use client";

import { useState } from "react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Share2,
  Volume2,
} from "lucide-react";
import { LAUNCH_FLAGS } from "@/config/siteConfig";
import { DAILY_WORDS } from "@/data/learn";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { trackEngagement } from "@/lib/analytics";

function initialIndex() {
  const day = Math.floor(Date.now() / 86400000);
  return ((day % DAILY_WORDS.length) + DAILY_WORDS.length) % DAILY_WORDS.length;
}

/**
 * Dormant Arabic Word of the Day component retained for a future phase
 * (`LAUNCH_FLAGS.wordOfTheDayEnabled`).
 */
export function DailyWordWidget({ compact = false }: { compact?: boolean }) {
  const { t, locale } = useLocale();
  const [index, setIndex] = useState(initialIndex);
  const [speaking, setSpeaking] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!LAUNCH_FLAGS.wordOfTheDayEnabled || DAILY_WORDS.length === 0) {
    return null;
  }

  const word = DAILY_WORDS[index];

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

  const shareText = `${word.arabic_voweled} (${word.transliteration}) · ${word.english_meaning}\n"${word.example_sentence.ar}"\n· BC Egyptian Academy (https://bcegyptianacademy.org)`;

  const copyCard = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      trackEngagement("daily_word_copy");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* ignore clipboard denial */
    }
  };

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`;

  return (
    <div className="card mashrabiya relative flex h-full flex-col justify-between overflow-hidden p-5 md:p-6">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="eyebrow">
              <span aria-hidden className="h-px w-5 bg-current" />
              {t("Arabic Word of the Day", "كلمة اليوم العربية")}
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setIndex((i) => (i - 1 + DAILY_WORDS.length) % DAILY_WORDS.length)}
              aria-label={t("Previous word", "الكلمة السابقة")}
              className="grid size-8 place-items-center rounded-full border border-sand bg-surface text-nile transition hover:border-gold"
            >
              <ChevronLeft aria-hidden className="rtl-flip size-4" />
            </button>
            <button
              type="button"
              onClick={() => setIndex((i) => (i + 1) % DAILY_WORDS.length)}
              aria-label={t("Next word", "الكلمة التالية")}
              className="grid size-8 place-items-center rounded-full border border-sand bg-surface text-nile transition hover:border-gold"
            >
              <ChevronRight aria-hidden className="rtl-flip size-4" />
            </button>
          </div>
        </div>

        <div className={`mt-6 grid gap-6 ${compact ? "" : "md:grid-cols-[auto_1fr] md:items-center"}`}>
          <div className="flex flex-col items-center justify-center rounded-2xl border border-gold/30 bg-gradient-to-br from-nile to-nile-700 px-8 py-7 text-center text-white">
            <p lang="ar" dir="rtl" className="font-ar text-5xl font-bold leading-snug text-white md:text-6xl">
              {word.arabic_voweled}
            </p>
            <p className="mt-2 text-sm font-semibold tracking-wide text-gold">
              {word.transliteration}
            </p>
            <button
              type="button"
              onClick={speak}
              aria-label={t("Listen to pronunciation", "استمع إلى النطق")}
              className={`mt-4 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-gold hover:text-nile ${
                speaking ? "animate-pulse-ring border-gold" : ""
              }`}
            >
              <Volume2 aria-hidden className="size-4" />
              {speaking ? t("Playing…", "جارٍ النطق…") : t("Listen", "استمع")}
            </button>
          </div>

          <div className="space-y-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-2">
                {t("Meaning", "المعنى")}
              </p>
              <h3 className="mt-1 font-display text-2xl font-bold text-nile md:text-3xl">
                {word.english_meaning}
              </h3>
            </div>

            <div className="rounded-xl border border-sand bg-canvas/70 p-4">
              <p lang="ar" dir="rtl" className="font-ar text-lg font-semibold text-nile">
                {word.example_sentence.ar}
              </p>
              <p className="mt-1 text-sm text-ink-2">{word.example_sentence.en}</p>
            </div>

            <p className="text-sm leading-relaxed text-ink-2">
              <strong className="text-nile">{t("Heritage note: ", "ملاحظة تراثية: ")}</strong>
              {t(word.cultural_note)}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-sand pt-4">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackEngagement("daily_word_whatsapp")}
          className="inline-flex h-9 items-center gap-1.5 rounded-full bg-emerald px-4 text-xs font-semibold text-white transition hover:bg-emerald-600"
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
      </div>
    </div>
  );
}
