import { Suspense } from "react";
import type { Metadata } from "next";
import { PageHero, Section } from "@/components/ui/Section";
import { T } from "@/lib/i18n/LocaleProvider";
import { NewsletterCapture } from "@/components/newsletter/NewsletterCapture";
import { NewsFeed } from "./NewsFeed";

export const metadata: Metadata = {
  title: "News & Newsletter",
  description:
    "Read the monthly School Newsletter archive and School Stories from BC Egyptian Academy in Surrey, BC.",
};

export default function NewsPage() {
  return (
    <>
      <PageHero
        eyebrow={{ en: "School Newsletter & Campus Updates", ar: "النشرة المدرسية وأخبار الأكاديمية" }}
        title={{ en: "News & Newsletter", ar: "الأخبار والنشرة" }}
        lead={{
          en: "Read our latest monthly School Newsletter issues, browse past editions, and follow School Stories from campus events.",
          ar: "تصفّح أحدث أعداد النشرة المدرسية الشهرية والأعداد السابقة، وتابع قصص الفعاليات الكبرى في الأكاديمية.",
        }}
        crumbs={[{ label: { en: "News & Newsletter", ar: "الأخبار والنشرة" } }]}
      />

      <Section tone="surface">
        <Suspense
          fallback={
            <div className="card p-6 md:p-8">
              <div className="h-4 w-40 animate-pulse rounded bg-sand" />
              <div className="mt-3 h-7 w-2/3 animate-pulse rounded bg-sand" />
            </div>
          }
        >
          <NewsFeed />
        </Suspense>
      </Section>

      <Section id="subscribe" tone="nile" texture>
        <div className="mx-auto max-w-2xl text-center">
          <p className="eyebrow justify-center !text-gold">
            <span aria-hidden className="h-px w-5 bg-current" />
            <T en="School Newsletter" ar="النشرة المدرسية" />
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold text-white">
            <T
              en="Get monthly term dates & academy updates in your inbox"
              ar="استقبل مواعيد الفصول وأخبار الأكاديمية شهرياً في بريدك"
            />
          </h2>
          <div className="mt-6 text-start">
            <NewsletterCapture source="newsroom_footer" variant="card" invert />
          </div>
        </div>
      </Section>
    </>
  );
}
