"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { ArrowRight, CheckCircle2, Download, FileText, Loader2 } from "lucide-react";
import {
  CURRICULUM_MODULES,
  CURRICULUM_TRACK_LABELS,
  SCHOOL_POLICIES,
} from "@/data/curriculum";
import type { CurriculumModule } from "@/lib/schemas";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { Tabs } from "@/components/ui/Tabs";
import { Accordion } from "@/components/ui/Accordion";
import { postJson } from "@/components/ui/Form";

const TRACK_ORDER: CurriculumModule["track"][] = [
  "k12_elementary",
  "k12_middle",
  "bc_high_school_credit",
  "islamic_studies",
  "adult_arabic",
];

export function CurriculumExplorer() {
  const { t } = useLocale();
  const params = useSearchParams();
  const initialTab = params.get("tab") ?? undefined;
  const validInitial = TRACK_ORDER.includes(initialTab as CurriculumModule["track"])
    ? (initialTab as CurriculumModule["track"])
    : "k12_elementary";

  const [email, setEmail] = useState("");
  const [dlState, setDlState] = useState<"idle" | "sending" | "done" | "err">("idle");

  async function requestSyllabus(e: React.FormEvent) {
    e.preventDefault();
    if (!email.includes("@")) {
      setDlState("err");
      return;
    }
    setDlState("sending");
    const r = await postJson("/api/resources/lead", {
      product_id: "curriculum_overview_pdf",
      email: email.trim(),
      subscribe_newsletter: true,
    });
    setDlState(r.ok ? "done" : "err");
  }

  const tabs = TRACK_ORDER.map((track) => {
    const mods = CURRICULUM_MODULES.filter((m) => m.track === track);
    return {
      id: track,
      label: t(CURRICULUM_TRACK_LABELS[track]),
      content: (
        <div className="space-y-6">
          <Accordion
            allowMultiple
            defaultOpen={[mods[0]?.module_id]}
            items={mods.map((m) => ({
              id: m.module_id,
              title: t(m.title),
              meta: m.recommended_age_or_grade,
              content: (
                <div className="space-y-4">
                  <p>{t(m.summary)}</p>
                  <div>
                    <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-gold-600">
                      {t("Learning Outcomes", "نواتج التعلّم")}
                    </p>
                    <ul className="space-y-2">
                      {m.learning_outcomes.map((o, i) => (
                        <li key={i} className="flex items-start gap-2.5 text-sm text-ink">
                          <CheckCircle2 aria-hidden className="mt-0.5 size-4 shrink-0 text-emerald" />
                          <span>{t(o)}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ),
            }))}
          />
        </div>
      ),
    };
  });

  return (
    <div className="space-y-12">
      <Tabs
        items={tabs}
        defaultTab={validInitial}
        label={t("Curriculum levels", "مستويات المنهج")}
      />

      {/* Downloadable Overview + Cross-sell */}
      <div className="grid gap-6 md:grid-cols-2">
        <div className="card p-6 md:p-7">
          <FileText aria-hidden className="size-7 text-gold" />
          <h3 className="mt-3 font-display text-xl font-bold text-nile">
            {t("Request the Curriculum Overview PDF", "اطلب ملف ملخص المنهج (PDF)")}
          </h3>
          <p className="mt-2 text-sm text-ink-2">
            {t(
              "Enter your email and we will send the latest syllabus summary as soon as the 2026–27 booklet is finalized.",
              "أدخل بريدك الإلكتروني لنرسل لك أحدث ملخص للمنهج فور اعتماد كتيب ٢٠٢٦–٢٠٢٧.",
            )}
          </p>
          {dlState === "done" ? (
            <p role="status" className="mt-4 rounded-xl bg-emerald-50 p-3 text-sm font-semibold text-emerald">
              {t("Request received. Thank you! We will email you the PDF.", "تم استلام طلبك. شكراً لك! سنرسل الملف لبريدك.")}
            </p>
          ) : (
            <form onSubmit={requestSyllabus} className="mt-4 flex flex-col gap-2 sm:flex-row">
              <label htmlFor="curriculum-email" className="sr-only">
                {t("Email address", "البريد الإلكتروني")}
              </label>
              <input
                id="curriculum-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t("parent@example.com", "parent@example.com")}
                className="h-11 flex-1 rounded-full border border-sand bg-surface px-4 text-sm focus:border-gold focus:outline-none"
              />
              <button
                type="submit"
                disabled={dlState === "sending"}
                className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-nile px-5 text-sm font-semibold text-white transition hover:bg-gold hover:text-nile"
              >
                {dlState === "sending" ? (
                  <Loader2 aria-hidden className="size-4 animate-spin" />
                ) : (
                  <Download aria-hidden className="size-4" />
                )}
                {t("Send PDF", "إرسال الملف")}
              </button>
            </form>
          )}
          {dlState === "err" && (
            <p role="alert" className="mt-2 text-xs font-medium text-danger">
              {t("Please enter a valid email address.", "يرجى إدخال بريد إلكتروني صحيح.")}
            </p>
          )}
        </div>

        <div className="card flex flex-col justify-between border-gold/30 bg-gold-100/40 p-6 md:p-7">
          <div>
            <p className="eyebrow">{t("First-Day Placement", "تحديد المستوى في اليوم الأول")}</p>
            <h3 className="mt-2 font-display text-xl font-bold text-nile">
              {t("Teacher Assessment & Enrollment", "تقييم المعلمين والتسجيل")}
            </h3>
            <p className="mt-2 text-sm text-ink-2">
              {t(
                "Not sure which level? Our teachers assess new students on the first day and place them in the right class.",
                "هل أنت غير متأكد من المستوى المناسب؟ يقيّم معلمونا الطلاب الجدد في اليوم الأول ويضعونهم في الفصل المناسب.",
              )}
            </p>
          </div>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              href="/register"
              className="inline-flex h-11 w-fit items-center gap-2 rounded-full bg-gold px-5 text-sm font-semibold text-nile transition hover:bg-nile hover:text-white"
            >
              {t("Start Registration", "ابدأ التسجيل")}
              <ArrowRight aria-hidden className="rtl-flip size-4" />
            </Link>
            <Link
              href="/programs"
              className="inline-flex h-11 w-fit items-center gap-2 rounded-full border border-sand bg-surface px-5 text-sm font-semibold text-nile transition hover:border-gold"
            >
              {t("Compare Programs", "مقارنة البرامج")}
            </Link>
          </div>
        </div>
      </div>

      {/* Legacy Code of Conduct & School Policies */}
      <div className="pt-4">
        <p className="eyebrow">
          <span aria-hidden className="h-px w-5 bg-current" />
          {t("Guide to School", "دليل المدرسة")}
        </p>
        <h2 className="mt-2 mb-6 font-display text-2xl font-bold text-nile md:text-3xl">
          {t("Code of Conduct, Attendance & Family Policies", "ميثاق السلوك والحضور وسياسات الأسرة")}
        </h2>
        <Accordion
          items={SCHOOL_POLICIES.map((p) => ({
            id: p.id,
            title: t(p.title),
            content: <p>{t(p.body)}</p>,
          }))}
        />
      </div>
    </div>
  );
}
