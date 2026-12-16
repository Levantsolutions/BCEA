import type { Metadata } from "next";
import { CALENDAR_EVENTS } from "@/data/calendar";
import { eventJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { PageHero, Section } from "@/components/ui/Section";
import { CalendarClient } from "./CalendarClient";

export const metadata: Metadata = {
  title: "Academic Calendar",
  description:
    "2026–2027 academic calendar for BC Egyptian Academy in Surrey, BC — term dates, BC Credit exams, Eid & holidays, and 1-click calendar sync.",
};

export default function CalendarPage() {
  const schema = CALENDAR_EVENTS.map((e) =>
    eventJsonLd({
      name: e.title.en,
      description: e.description.en,
      start: e.start_datetime,
      end: e.end_datetime,
      location: e.location,
    }),
  );

  return (
    <>
      <JsonLd data={schema} />
      <PageHero
        eyebrow={{ en: "2026–2027 School Year", ar: "العام الدراسي ٢٠٢٦–٢٠٢٧" }}
        title={{ en: "Academic Calendar", ar: "التقويم الدراسي" }}
        lead={{
          en: "Term dates, BC Credit exam milestones, parent–teacher nights and community celebrations in one place.",
          ar: "مواعيد الفصول وامتحانات الساعات المعتمدة ولقاءات أولياء الأمور والفعاليات في مكان واحد.",
        }}
        crumbs={[
          { href: "/about", label: { en: "About", ar: "عن الأكاديمية" } },
          { label: { en: "Calendar", ar: "التقويم الدراسي" } },
        ]}
      />
      <Section tone="surface">
        <CalendarClient />
      </Section>
    </>
  );
}
