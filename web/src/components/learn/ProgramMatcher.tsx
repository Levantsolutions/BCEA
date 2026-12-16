"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Compass,
  RotateCcw,
} from "lucide-react";
import { MATCHER_QUESTIONS, matchProgram } from "@/data/learn";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { trackEngagement } from "@/lib/analytics";
import { NewsletterCapture } from "@/components/newsletter/NewsletterCapture";

export function ProgramMatcher({ id = "matcher" }: { id?: string }) {
  const { t } = useLocale();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});

  const done = step >= MATCHER_QUESTIONS.length;
  const current = MATCHER_QUESTIONS[step];
  const progress = Math.min(100, Math.round((step / MATCHER_QUESTIONS.length) * 100));
  const result = done ? matchProgram(answers) : null;

  const choose = (val: string) => {
    const next = { ...answers, [current.id]: val };
    setAnswers(next);
    if (step + 1 === MATCHER_QUESTIONS.length) trackEngagement("program_matcher_complete");
    setStep((s) => s + 1);
  };

  const reset = () => {
    setAnswers({});
    setStep(0);
  };

  return (
    <div id={id} className="card flex h-full flex-col overflow-hidden">
      <div className="bg-nile px-6 py-5 text-white md:px-8">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl bg-gold/20 text-gold">
              <Compass aria-hidden className="size-5" />
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-gold">
                {t("60-Second Diagnostic", "استشارة خلال ٦٠ ثانية")}
              </p>
              <h3 className="font-display text-lg font-bold">
                {t("Program & BC Credit Matcher", "مستشار اختيار البرنامج والساعات المعتمدة")}
              </h3>
            </div>
          </div>
          <span className="text-xs font-semibold text-white/70">
            {done
              ? t("Complete", "مكتمل")
              : `${step + 1} / ${MATCHER_QUESTIONS.length}`}
          </span>
        </div>
        <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-white/15">
          <div
            className="h-full rounded-full bg-gold transition-all duration-500 ease-[cubic-bezier(.22,1,.36,1)]"
            style={{ width: `${done ? 100 : progress}%` }}
          />
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between p-5 md:p-6">
        {!done ? (
          <div key={current.id} className="animate-fade-up">
            <h4 className="font-display text-xl font-bold text-nile md:text-2xl">
              {t(current.prompt)}
            </h4>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {current.options.map((opt) => {
                const selected = answers[current.id] === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => choose(opt.value)}
                    className={`flex items-center justify-between gap-3 rounded-2xl border p-4 text-start font-semibold transition-all duration-200 hover:-translate-y-0.5 hover:border-gold hover:shadow-[var(--shadow-card)] ${
                      selected
                        ? "border-emerald bg-emerald-50 text-emerald"
                        : "border-sand bg-canvas/50 text-nile"
                    }`}
                  >
                    <span>{t(opt.label)}</span>
                    <ArrowRight aria-hidden className="rtl-flip size-4 shrink-0 text-gold" />
                  </button>
                );
              })}
            </div>
            {step > 0 && (
              <button
                type="button"
                onClick={() => setStep((s) => s - 1)}
                className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-ink-2 hover:text-nile"
              >
                <ArrowLeft aria-hidden className="rtl-flip size-4" />
                {t("Previous question", "السؤال السابق")}
              </button>
            )}
          </div>
        ) : result ? (
          <div className="animate-fade-up space-y-6">
            <div className="flex items-start gap-4 rounded-2xl border border-emerald/30 bg-emerald-50/70 p-5">
              <CheckCircle2 aria-hidden className="mt-0.5 size-7 shrink-0 text-emerald" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-emerald">
                  {t("Recommended Track", "المسار الأنسب لك")}
                </p>
                <h4 className="mt-1 font-display text-2xl font-bold text-nile">
                  {t(result.trackLabel)}
                </h4>
                <p className="mt-2 text-sm leading-relaxed text-ink">
                  {t(result.streamNote)}
                </p>
                <p className="mt-1.5 text-sm text-ink-2">{t(result.nextStep)}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href={`/register?track=${result.track}`}
                className="inline-flex h-12 items-center gap-2 rounded-full bg-gold px-6 font-semibold text-nile shadow-[var(--shadow-gold)] transition hover:-translate-y-0.5 hover:bg-gold-600 hover:text-white"
              >
                {t("Continue to Registration", "انتقل إلى التسجيل بهذا المسار")}
                <ArrowRight aria-hidden className="rtl-flip size-4" />
              </Link>
              <button
                type="button"
                onClick={reset}
                className="inline-flex h-12 items-center gap-2 rounded-full border border-sand px-5 text-sm font-semibold text-nile transition hover:border-gold"
              >
                <RotateCcw aria-hidden className="size-4" />
                {t("Retake matcher", "إعادة الاختبار")}
              </button>
            </div>

            <div className="border-t border-sand pt-5">
              <p className="mb-3 text-sm font-semibold text-nile">
                {t(
                  "Optional: get our seasonal term updates & Arabic study tips by email",
                  "اختياري: احصل على مواعيد الفصول ونصائح تعلّم العربية عبر البريد",
                )}
              </p>
              <NewsletterCapture
                source="placement_matcher"
                defaultSegments={[
                  result.track === "bc_high_school_credit"
                    ? "hs_credit_student"
                    : result.track === "adult_arabic"
                      ? "adult_learner"
                      : "parent_k12",
                ]}
              />
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
