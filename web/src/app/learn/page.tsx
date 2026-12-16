import type { Metadata } from "next";
import { PageHero, Section } from "@/components/ui/Section";
import { DailyWordWidget } from "@/components/learn/DailyWordWidget";
import { ProgramMatcher } from "@/components/learn/ProgramMatcher";
import { WeeklyTrivia } from "@/components/learn/WeeklyTrivia";

export const metadata: Metadata = {
  title: "Interactive Learning Hub",
  description:
    "Daily Arabic Word with pronunciation audio, 60-Second Program & BC High School Credit Matcher, and Weekly Arabic & Heritage Trivia Challenge.",
};

export default function LearnPage() {
  return (
    <>
      <PageHero
        eyebrow={{ en: "Interactive Hub", ar: "المركز التفاعلي" }}
        title={{ en: "Learn, match & play every week.", ar: "تعلّم واكتشف والعب كل أسبوع." }}
        lead={{
          en: "Short, joyful Arabic experiences designed to keep students and parents connected between Sundays.",
          ar: "تجارب عربية قصيرة وممتعة تُبقي الطلاب وأولياء الأمور متصلين باللغة بين أيام الأحد.",
        }}
        crumbs={[{ label: { en: "Interactive Hub", ar: "المركز التفاعلي" } }]}
      />

      <Section tone="canvas" texture>
        <div className="space-y-12">
          <DailyWordWidget />
          <ProgramMatcher id="matcher" />
          <WeeklyTrivia />
        </div>
      </Section>
    </>
  );
}
