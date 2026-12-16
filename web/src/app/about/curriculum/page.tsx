import type { Metadata } from "next";
import { Suspense } from "react";
import { T } from "@/lib/i18n/LocaleProvider";
import { PageHero, Section } from "@/components/ui/Section";
import { CurriculumExplorer } from "./CurriculumExplorer";

export const metadata: Metadata = {
  title: "Curriculum Framework",
  description:
    "Explore BC Egyptian Academy's Arabic, BC High School Credit, Quranic & Islamic Studies, and Adult Arabic curriculum milestones from Pre-K through Grade 12.",
};

export default function CurriculumPage() {
  return (
    <>
      <PageHero
        eyebrow={{ en: "Academics", ar: "المناهج الأكاديمية" }}
        title={{ en: "Curriculum Framework", ar: "الإطار المنهجي" }}
        lead={{
          en: "Structured learning outcomes designed for the whole child — uniting literacy, cultural pride, ethics and BC Ministry-aligned proficiency.",
          ar: "نواتج تعلّم منظمة تنمّي شخصية الطالب بالكامل — وتجمع بين إتقان اللغة والفخر بالتراث والأخلاق ومعايير الوزارة.",
        }}
        crumbs={[
          { href: "/about", label: { en: "About", ar: "عن الأكاديمية" } },
          { label: { en: "Curriculum", ar: "المنهج الدراسي" } },
        ]}
      />
      <Section tone="surface">
        <Suspense fallback={<div className="skeleton h-64 w-full" />}>
          <CurriculumExplorer />
        </Suspense>
        <p className="mt-8 text-xs text-ink-2">
          <T
            en="Questions about level placement? Visit our Interactive Hub matcher or contact the school office."
            ar="هل لديك استفسار عن تحديد المستوى؟ جرّب مستشار اختيار البرنامج أو تواصل مع إدارة المدرسة."
          />
        </p>
      </Section>
    </>
  );
}
