import type { Metadata } from "next";
import { PageHero, Section } from "@/components/ui/Section";
import { NewsletterCapture } from "@/components/newsletter/NewsletterCapture";
import { NewsFeed } from "./NewsFeed";

export const metadata: Metadata = {
  title: "Newsroom & Newsletter",
  description:
    "Academy news, student spotlights, BC High School Credit updates, and Surrey community events from BC Egyptian Academy.",
};

export default function NewsPage() {
  return (
    <>
      <PageHero
        eyebrow={{ en: "Community Newsroom", ar: "غرفة أخبار المجتمع" }}
        title={{ en: "Stories, Milestones & Surrey Updates", ar: "أخبار وإنجازات ومستجدات سري" }}
        lead={{
          en: "Follow student achievements, exam timelines and community gatherings alongside our local partners.",
          ar: "تابع إنجازات طلابنا ومواعيد الامتحانات وفعاليات المجتمع بجانب شركائنا المحليين.",
        }}
        crumbs={[{ label: { en: "News & Newsletter", ar: "الأخبار والنشرة" } }]}
      />

      <Section tone="surface">
        <NewsFeed />
      </Section>

      <Section tone="nile" texture>
        <div className="mx-auto max-w-2xl text-center">
          <p className="eyebrow !text-gold justify-center">
            <span aria-hidden className="h-px w-5 bg-current" />
            Weekly Surrey Family Bulletin
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold text-white">
            Get term dates & Arabic learning gems in your inbox
          </h2>
          <div className="mt-6 text-start">
            <NewsletterCapture source="newsroom_footer" variant="card" invert />
          </div>
        </div>
      </Section>
    </>
  );
}
