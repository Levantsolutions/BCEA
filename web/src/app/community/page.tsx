import type { Metadata } from "next";
import { PageHero, Section } from "@/components/ui/Section";
import { CommunityClient } from "./CommunityClient";

export const metadata: Metadata = {
  title: "Community Page Moved",
  description: "Community sponsorships and school events have moved to our updated Community Sponsors and Calendar pages.",
  robots: { index: false, follow: false },
};

export default function CommunityPage() {
  return (
    <>
      <PageHero
        eyebrow={{ en: "Notice", ar: "تنويه" }}
        title={{ en: "Community Sponsorships & Events Have Moved", ar: "تم نقل الرعاية المجتمعية والفعاليات" }}
        lead={{
          en: "The former community listing board has been retired. Visit our Community Sponsors page for local partnerships or our Academic Calendar for school events.",
          ar: "تم إيقاف لوحة الإعلانات السابقة. يمكنكم زيارة صفحة رعاة المجتمع للشراكات أو صفحة التقويم الدراسي لمتابعة الفعاليات.",
        }}
        crumbs={[{ label: { en: "Community Notice", ar: "تنويه مجتمعي" } }]}
      />
      <Section tone="surface">
        <CommunityClient />
      </Section>
    </>
  );
}
