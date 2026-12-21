import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, CheckCircle2, GraduationCap, Sparkles } from "lucide-react";
import { PROGRAMS, STUDENT_LIFE_ITEMS } from "@/data/programs";
import { courseJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { T } from "@/lib/i18n/LocaleProvider";
import { PageHero, Section, SectionHeader } from "@/components/ui/Section";
import { TokenText } from "@/components/ui/TokenText";

export const metadata: Metadata = {
  title: "Programs & Grade 11 BC Arabic Credit",
  description:
    "Compare BC Egyptian Academy programs: K–12 Arabic, Grade 11 BC Ministry Arabic Credit equivalency, Quranic & Islamic Studies, and Adult Arabic in Surrey, BC.",
};

export default function ProgramsPage() {
  const courses = PROGRAMS.map((p) =>
    courseJsonLd({
      name: p.title.en,
      description: p.summary.en,
      path: `/programs#${p.id}`,
      educationalLevel: p.ageOrGrade.en,
      credential: p.credential.en,
    }),
  );

  return (
    <>
      <JsonLd data={courses} />
      <PageHero
        eyebrow={{ en: "Programs Hub", ar: "دليل البرامج" }}
        title={{ en: "Programs built around every learner.", ar: "برامج مصممة لكل متعلّم." }}
        lead={{
          en: "Compare all four tracks side by side (schedule, focus areas, Grade 11 BC Arabic Credit equivalency, and tuition tokens).",
          ar: "قارن جميع المسارات الأربعة جنباً إلى جنب (الموعد ومجالات التركيز ومعادلة اللغة العربية للصف الحادي عشر والرسوم).",
        }}
        crumbs={[{ label: { en: "Programs", ar: "البرامج" } }]}
      />

      {/* Side-by-Side Comparison Table */}
      <Section tone="surface">
        <SectionHeader
          eyebrow={{ en: "At a Glance", ar: "مقارنة سريعة" }}
          title={{ en: "Program Comparison Table", ar: "جدول مقارنة البرامج" }}
          lead={{
            en: "Exact tuition fees are managed via site configuration tokens and confirmed with the office prior to enrollment.",
            ar: "تُدار الرسوم الدراسية عبر إعدادات الأكاديمية وتؤكّد من المكتب قبل التسجيل.",
          }}
        />
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-start text-sm">
            <thead>
              <tr className="border-b border-sand bg-nile text-white">
                <th className="p-4 text-start font-display font-bold"><T en="Track" ar="المسار" /></th>
                <th className="p-4 text-start font-display font-bold"><T en="Age / Grade" ar="العمر / الصف" /></th>
                <th className="p-4 text-start font-display font-bold"><T en="Focus Areas" ar="مجالات التركيز" /></th>
                <th className="p-4 text-start font-display font-bold"><T en="Accreditation / Certificate" ar="الاعتماد / الشهادة" /></th>
                <th className="p-4 text-start font-display font-bold"><T en="Schedule" ar="الموعد" /></th>
                <th className="p-4 text-start font-display font-bold"><T en="Tuition" ar="الرسوم" /></th>
                <th className="p-4 text-end font-display font-bold"><T en="Action" ar="الإجراء" /></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sand">
              {PROGRAMS.map((p) => (
                <tr key={p.id} id={p.id} className="align-top transition hover:bg-canvas/60">
                  <td className="p-4">
                    <p className="text-[0.68rem] font-semibold uppercase tracking-wider text-gold-600">
                      <T t={p.badge} />
                    </p>
                    <p className="mt-1 font-display font-bold text-nile">
                      <T t={p.shortTitle} />
                    </p>
                  </td>
                  <td className="p-4 text-ink-2">
                    <T t={p.ageOrGrade} />
                  </td>
                  <td className="p-4">
                    <ul className="space-y-1 text-xs text-ink-2">
                      {p.focusAreas.map((f, i) => (
                        <li key={i} className="flex items-start gap-1.5">
                          <CheckCircle2 aria-hidden className="mt-0.5 size-3.5 shrink-0 text-emerald" />
                          <T t={f} />
                        </li>
                      ))}
                    </ul>
                  </td>
                  <td className="p-4 text-xs text-ink">
                    <T t={p.credential} />
                  </td>
                  <td className="p-4 text-xs text-ink-2">
                    <TokenText k="CLASS_SCHEDULE_HOURS" />
                  </td>
                  <td className="p-4 text-xs">
                    <TokenText k={p.tuitionToken} />
                  </td>
                  <td className="p-4 text-end">
                    <div className="flex flex-col items-end gap-2">
                      <Link
                        href={`/register?track=${p.id}`}
                        className="inline-flex h-9 items-center gap-1 rounded-full bg-gold px-4 text-xs font-semibold whitespace-nowrap text-nile hover:bg-nile hover:text-white"
                      >
                        <T en="Register" ar="سجّل" />
                        <ArrowRight aria-hidden className="rtl-flip size-3.5" />
                      </Link>
                      <Link
                        href={`/about/curriculum?tab=${p.curriculumTab}`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-emerald hover:underline"
                      >
                        <BookOpen aria-hidden className="size-3" />
                        <T en="Curriculum" ar="المنهج" />
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      {/* First-Day Teacher Assessment & Level Placement */}
      <Section tone="canvas" texture>
        <div className="card mx-auto max-w-4xl border-gold/40 bg-surface p-7 shadow-[var(--shadow-card)] md:p-10">
          <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div className="flex items-start gap-4">
              <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-teal-50 text-teal">
                <GraduationCap aria-hidden className="size-6" />
              </span>
              <div className="space-y-2">
                <p className="eyebrow">
                  <span aria-hidden className="h-px w-5 bg-current" />
                  <T en="First-Day Placement" ar="تحديد المستوى في اليوم الأول" />
                </p>
                <h2 className="font-display text-xl font-extrabold text-nile md:text-2xl">
                  <T
                    en="Not sure which level? Our teachers assess new students on the first day and place them in the right class."
                    ar="هل أنت غير متأكد من المستوى المناسب؟ يقيّم معلمونا الطلاب الجدد في اليوم الأول ويضعونهم في الفصل المناسب."
                  />
                </h2>
                <p className="text-sm leading-relaxed text-ink-2">
                  <T
                    en="Simply complete the online registration form with your child's current grade and Arabic background, and our teachers handle class placement warmly on opening day."
                    ar="أكمل نموذج التسجيل الإلكتروني ببيانات الصف الدراسي وخلفية الطالب في العربية، وسيتولى معلمونا تحديد الفصل الأنسب في اليوم الدراسي الأول."
                  />
                </p>
              </div>
            </div>
            <div className="flex shrink-0 flex-wrap gap-3">
              <Link
                href="/register"
                className="inline-flex h-11 items-center gap-2 rounded-full bg-gold px-6 text-sm font-bold text-nile shadow-[var(--shadow-gold)] transition hover:bg-nile hover:text-white"
              >
                <T en="Start Registration" ar="ابدأ التسجيل" />
                <ArrowRight aria-hidden className="rtl-flip size-4" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex h-11 items-center justify-center rounded-full border border-sand bg-canvas px-5 text-sm font-semibold text-nile transition hover:border-gold"
              >
                <T en="Ask the Office" ar="اسأل الإدارة" />
              </Link>
            </div>
          </div>
        </div>
      </Section>

      {/* Legacy Student Projects & School Life */}
      <Section tone="surface">
        <SectionHeader
          eyebrow={{ en: "Beyond the Textbook", ar: "ما وراء الكتب" }}
          title={{ en: "Competitions, Projects & Community Life", ar: "المسابقات والمشاريع والحياة المدرسية" }}
          lead={{
            en: "Every Sunday balances structured literacy with joyful events that build leadership, friendships and confidence.",
            ar: "كل أحد يجمع بين الدراسة المنظمة والأنشطة المبهجة التي تبني القيادة والصداقة والثقة بالنفس.",
          }}
        />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {STUDENT_LIFE_ITEMS.map((item) => (
            <div key={item.title.en} className="card p-6">
              <Sparkles aria-hidden className="size-5 text-gold" />
              <h3 className="mt-3 font-display text-lg font-bold text-nile">
                <T t={item.title} />
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-2">
                <T t={item.description} />
              </p>
            </div>
          ))}
        </div>
      </Section>
    </>
  );
}
