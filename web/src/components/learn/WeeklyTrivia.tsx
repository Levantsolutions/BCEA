"use client";

import { useState } from "react";
import { Award, CheckCircle2, Flame, RotateCcw, Share2, XCircle } from "lucide-react";
import { WEEKLY_TRIVIA } from "@/data/learn";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { trackEngagement } from "@/lib/analytics";
import { SponsorSlot } from "@/components/sponsors/SponsorSlot";

const STREAK_KEY = "bcea_trivia_streak";

export function WeeklyTrivia() {
  const { t } = useLocale();
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [finished, setFinished] = useState(false);

  const q = WEEKLY_TRIVIA[idx];

  const pickOption = (optIndex: number) => {
    if (selected !== null) return;
    setSelected(optIndex);
    if (optIndex === q.correctIndex) setScore((s) => s + 1);
  };

  const next = () => {
    if (idx + 1 >= WEEKLY_TRIVIA.length) {
      let nextStreak = 1;
      try {
        const raw = localStorage.getItem(STREAK_KEY);
        const prev = raw ? (JSON.parse(raw) as { week: number; count: number }) : null;
        const week = Math.floor(Date.now() / (7 * 86400000));
        nextStreak = prev && prev.week === week ? prev.count : prev && prev.week === week - 1 ? prev.count + 1 : 1;
        localStorage.setItem(STREAK_KEY, JSON.stringify({ week, count: nextStreak }));
      } catch {
        /* ignore storage errors */
      }
      setStreak(nextStreak);
      setFinished(true);
      trackEngagement("weekly_trivia_complete");
    } else {
      setIdx((i) => i + 1);
      setSelected(null);
    }
  };

  const restart = () => {
    setIdx(0);
    setSelected(null);
    setScore(0);
    setFinished(false);
  };

  const shareResult = () => {
    const text = `I scored ${score}/${WEEKLY_TRIVIA.length} on the BC Egyptian Academy Weekly Arabic & Heritage Trivia! Try it: https://bcegyptianacademy.org/learn`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
    trackEngagement("weekly_trivia_share");
  };

  return (
    <div className="card overflow-hidden p-6 md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="eyebrow">
            <span aria-hidden className="h-px w-5 bg-current" />
            {t("Weekly Challenge", "التحدي الأسبوعي")}
          </p>
          <h3 className="mt-2 font-display text-2xl font-bold text-nile">
            {t("5-Question Arabic & Heritage Trivia", "مسابقة التراث واللغة العربية (٥ أسئلة)")}
          </h3>
        </div>
        {!finished && (
          <span className="rounded-full bg-gold-100 px-3.5 py-1 text-xs font-bold text-gold-600">
            {t(`Question ${idx + 1} of ${WEEKLY_TRIVIA.length}`, `السؤال ${idx + 1} من ${WEEKLY_TRIVIA.length}`)}
          </span>
        )}
      </div>

      {!finished ? (
        <div key={q.id} className="mt-6 animate-fade-up">
          <p className="text-lg font-semibold text-nile md:text-xl">{t(q.question)}</p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {q.options.map((opt, i) => {
              const answered = selected !== null;
              const isCorrect = i === q.correctIndex;
              const isMine = i === selected;
              let cls = "border-sand bg-canvas/50 text-nile hover:border-gold";
              if (answered && isCorrect) cls = "border-emerald bg-emerald-50 text-emerald";
              else if (answered && isMine && !isCorrect) cls = "border-danger bg-danger-50 text-danger";

              return (
                <button
                  key={i}
                  type="button"
                  disabled={answered}
                  onClick={() => pickOption(i)}
                  className={`flex items-center justify-between gap-3 rounded-2xl border p-4 text-start font-semibold transition ${cls} disabled:cursor-default`}
                >
                  <span>{t(opt)}</span>
                  {answered && isCorrect && <CheckCircle2 aria-hidden className="size-5 shrink-0 text-emerald" />}
                  {answered && isMine && !isCorrect && <XCircle aria-hidden className="size-5 shrink-0 text-danger" />}
                </button>
              );
            })}
          </div>

          {selected !== null && (
            <div className="mt-5 flex flex-col gap-4 rounded-2xl border border-sand bg-sand-50/70 p-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-ink">{t(q.explanation)}</p>
              <button
                type="button"
                onClick={next}
                className="inline-flex h-10 shrink-0 items-center justify-center rounded-full bg-nile px-5 text-sm font-semibold text-white transition hover:bg-nile-700"
              >
                {idx + 1 >= WEEKLY_TRIVIA.length
                  ? t("See my score", "عرض النتيجة")
                  : t("Next question", "السؤال التالي")}
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="mt-6 animate-fade-up space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-emerald/30 bg-emerald-50/60 p-6 text-center">
              <Award aria-hidden className="mx-auto size-9 text-emerald" />
              <p className="mt-2 font-display text-4xl font-extrabold text-nile">
                {score} / {WEEKLY_TRIVIA.length}
              </p>
              <p className="mt-1 text-sm font-medium text-emerald">
                {score === WEEKLY_TRIVIA.length
                  ? t("Perfect score — Mubarak!", "درجة كاملة — مبارك!")
                  : score >= 3
                    ? t("Great work — keep going!", "أداء رائع — استمر!")
                    : t("Warm start — try again anytime!", "بداية جميلة — جرّب مرة أخرى!")}
              </p>
            </div>
            <div className="flex flex-col items-center justify-center rounded-2xl border border-gold/30 bg-gold-100/50 p-6 text-center">
              <Flame aria-hidden className="size-9 text-gold-600" />
              <p className="mt-2 font-display text-3xl font-extrabold text-nile">
                {streak || 1} {t("week streak", "أسبوع متواصل")}
              </p>
              <p className="mt-1 text-xs text-ink-2">
                {t("Come back next Friday for a fresh challenge.", "عد الجمعة القادمة لتحدٍّ جديد.")}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={shareResult}
              className="inline-flex h-11 items-center gap-2 rounded-full bg-emerald px-5 text-sm font-semibold text-white transition hover:bg-emerald-600"
            >
              <Share2 aria-hidden className="size-4" />
              {t("Share score on WhatsApp", "شارك النتيجة على واتساب")}
            </button>
            <button
              type="button"
              onClick={restart}
              className="inline-flex h-11 items-center gap-2 rounded-full border border-sand px-5 text-sm font-semibold text-nile transition hover:border-gold"
            >
              <RotateCcw aria-hidden className="size-4" />
              {t("Play again", "العب مجدداً")}
            </button>
          </div>

          {/* High-attention native Sponsor Spotlight */}
          <SponsorSlot zone="interactive_result_spotlight" variant="spotlight" />
        </div>
      )}
    </div>
  );
}
