import type { Metadata } from "next";
import { Suspense } from "react";
import { T } from "@/lib/i18n/LocaleProvider";
import { PageHero, Section } from "@/components/ui/Section";
import { CurriculumExplorer } from "./CurriculumExplorer";

export const metadata: Metadata = {
  title: "Curriculum Framework & Grade 11 BC Arabic Credit",
  description:
    "Explore BC Egyptian Academy's Arabic, Grade 11 BC Ministry Arabic Credit equivalency, Quranic & Islamic Studies, and Adult Arabic curriculum milestones from Pre-K through Grade 12.",
};

export default function CurriculumPage() {
  return (
    <>
      <PageHero
        eyebrow={{ en: "Academics", ar: "المناهج الأكاديمية" }}
        title={{ en: "Curriculum Framework", ar: "الإطار المنهجي" }}
        lead={{
          en: "Structured learning outcomes designed for the whole child, uniting literacy, cultural pride, ethics and BC Ministry-aligned proficiency.",
          ar: "نواتج تعلّم منظمة تنمّي شخصية الطالب بالكامل، وتجمع بين إتقان اللغة والفخر بالتراث والأخلاق ومعايير الوزارة.",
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
            en="Not sure which level? Our teachers assess new students on the first day and place them in the right class, or contact the school office with questions."
            ar="هل أنت غير متأكد من المستوى المناسب؟ يقيّم معلمونا الطلاب الجدد في اليوم الأول ويضعونهم في الفصل المناسب، أو تواصل مع إدارة المدرسة."
          />
        </p>
      </Section>
    </>
  );
}
