import type { Metadata } from "next";
import { Calendar, HeartHandshake, Sparkles } from "lucide-react";
import { OPEN_POSITIONS } from "@/data/careers";
import { jobPostingJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { T } from "@/lib/i18n/LocaleProvider";
import { PageHero, Section } from "@/components/ui/Section";
import { CareersClient } from "./CareersClient";

export const metadata: Metadata = {
  title: "Careers & Teaching Opportunities",
  description:
    "Teaching and volunteer opportunities at BC Egyptian Academy in Surrey, BC. Sunday Arabic, Grade 11 BC Credit and Quranic Studies.",
  robots: OPEN_POSITIONS.length === 0 ? { index: false, follow: false } : undefined,
};

export default function CareersPage() {
  const schema = OPEN_POSITIONS.map((p) =>
    jobPostingJsonLd({
      title: p.title.en,
      description: p.summary.en,
      datePosted: p.datePosted,
      employmentType: p.employmentType,
    }),
  );

  return (
    <>
      {schema.length > 0 && <JsonLd data={schema} />}
      <PageHero
        eyebrow={{ en: "Join Our Mission", ar: "انضم إلى رسالتنا" }}
        title={{ en: "Careers & Teaching Opportunities", ar: "الوظائف وفرص التدريس" }}
        lead={{
          en: "Help shape the next generation of confident Arabic speakers and compassionate Canadian leaders in Surrey.",
          ar: "ساهم في إعداد جيل واثق من المتحدثين بالعربية والقادة الكنديين أصحاب القيم.",
        }}
        crumbs={[{ label: { en: "Careers", ar: "الوظائف" } }]}
      />

      {/* Why Teach Here */}
      <Section tone="canvas" texture>
        <div className="grid gap-5 md:grid-cols-3">
          {[
            {
              icon: <HeartHandshake aria-hidden className="size-6 text-gold" />,
              title: { en: "Meaningful Community Impact", ar: "أثر مجتمعي ملموس" },
              body: {
                en: "Partner with supportive parents who deeply value Arabic heritage, Quran and academic growth.",
                ar: "اعمل مع أسر داعمة تقدّر التراث العربي والقرآن والتفوق الأكاديمي.",
              },
            },
            {
              icon: <Calendar aria-hidden className="size-6 text-gold" />,
              title: { en: "Weekend / Flexible Schedule", ar: "دوام مرن في نهاية الأسبوع" },
              body: {
                en: "Classes meet Sundays (11:00 am – 3:00 pm), ideal alongside weekday teaching or graduate studies.",
                ar: "تُعقد الحصص أيام الأحد (١١ صباحاً – ٣ عصراً)، مناسب بجانب العمل أو الدراسة.",
              },
            },
            {
              icon: <Sparkles aria-hidden className="size-6 text-gold" />,
              title: { en: "Professional Growth", ar: "نمو وتطوير مهني" },
              body: {
                en: "Collaborate with experienced BC Credit specialists, supervisors and fellow heritage educators.",
                ar: "تعاون مع مختصي الساعات المعتمدة والمشرفين وزملاء المهنة.",
              },
            },
          ].map((c) => (
            <div key={c.title.en} className="card p-6">
              {c.icon}
              <h2 className="mt-3 font-display text-lg font-bold text-nile">
                <T t={c.title} />
              </h2>
              <p className="mt-1.5 text-sm text-ink-2">
                <T t={c.body} />
              </p>
            </div>
          ))}
        </div>
      </Section>

      <Section tone="surface">
        <CareersClient />
      </Section>
    </>
  );
}
