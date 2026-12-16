"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, GraduationCap, Languages, UserRound } from "lucide-react";
import { DEPARTMENT_LABELS, FACULTY_MEMBERS } from "@/data/team";
import type { FacultyMember } from "@/lib/schemas";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { FilterPills } from "@/components/ui/Tabs";
import { TokenText } from "@/components/ui/TokenText";

type DeptFilter = FacultyMember["department"] | "all";

export function TeamGrid() {
  const { t } = useLocale();
  const [dept, setDept] = useState<DeptFilter>("all");

  const filtered =
    dept === "all"
      ? FACULTY_MEMBERS
      : FACULTY_MEMBERS.filter((m) => m.department === dept);

  const options = (Object.keys(DEPARTMENT_LABELS) as DeptFilter[]).map((key) => ({
    value: key,
    label: t(DEPARTMENT_LABELS[key]),
    count:
      key === "all"
        ? FACULTY_MEMBERS.length
        : FACULTY_MEMBERS.filter((m) => m.department === key).length,
  }));

  return (
    <div className="space-y-8">
      <FilterPills
        options={options}
        value={dept}
        onChange={setDept}
        label={t("Filter team by department", "تصفية الفريق حسب القسم")}
      />

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((m) => (
          <article key={m.member_id} className="card card-lift flex flex-col p-6">
            <div className="flex items-start gap-4">
              <div className="grid size-14 shrink-0 place-items-center rounded-2xl border border-gold/30 bg-sand-50 text-nile">
                <UserRound aria-hidden className="size-7 text-gold-600" strokeWidth={1.6} />
              </div>
              <div className="min-w-0">
                <p className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-gold-600">
                  {t(DEPARTMENT_LABELS[m.department])}
                </p>
                <h3 className="mt-1 font-display text-lg font-bold text-nile">
                  {m.full_name === "{{PRINCIPAL_NAME}}" ? (
                    <TokenText
                      k="PRINCIPAL_NAME"
                      fallback={{ en: "Principal (To be confirmed)", ar: "مدير المدرسة (سيُؤكد)" }}
                    />
                  ) : (
                    m.full_name
                  )}
                </h3>
                <p className="text-sm font-medium text-emerald">{t(m.role_title)}</p>
              </div>
            </div>

            <p className="mt-4 flex-1 text-sm leading-relaxed text-ink-2">{t(m.bio)}</p>

            <div className="mt-5 space-y-2 border-t border-sand pt-4 text-xs text-ink-2">
              <p className="flex items-center gap-2">
                <Languages aria-hidden className="size-3.5 shrink-0 text-gold" />
                <span>{m.languages.join(" · ")}</span>
              </p>
              {m.credentials.length > 0 && (
                <p className="flex items-center gap-2">
                  <GraduationCap aria-hidden className="size-3.5 shrink-0 text-gold" />
                  <span>{m.credentials.join(" · ")}</span>
                </p>
              )}
            </div>
          </article>
        ))}
      </div>

      <div className="flex flex-col items-start justify-between gap-4 rounded-3xl border border-gold/30 bg-nile p-8 text-white sm:flex-row sm:items-center">
        <div>
          <p className="eyebrow !text-gold">
            <span aria-hidden className="h-px w-5 bg-current" />
            {t("We\u2019re Growing", "نحن ننمو")}
          </p>
          <h3 className="mt-2 font-display text-2xl font-bold">
            {t("Join Our Teaching Team", "انضم إلى فريق التدريس")}
          </h3>
          <p className="mt-1 max-w-xl text-sm text-white/75">
            {t(
              "Passionate about Arabic, Quranic education or BC high school mentorship? Explore Sunday part-time and volunteer opportunities.",
              "شغوف بتعليم العربية أو القرآن أو إرشاد طلاب الثانوية؟ استكشف فرص التدريس والتطوع يوم الأحد.",
            )}
          </p>
        </div>
        <Link
          href="/careers"
          className="inline-flex h-12 shrink-0 items-center gap-2 rounded-full bg-gold px-6 text-sm font-semibold text-nile transition hover:bg-white"
        >
          {t("View Open Roles", "عرض الوظائف المتاحة")}
          <ArrowRight aria-hidden className="rtl-flip size-4" />
        </Link>
      </div>
    </div>
  );
}
