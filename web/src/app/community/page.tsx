import type { Metadata } from "next";
import { PageHero, Section } from "@/components/ui/Section";
import { CommunityClient } from "./CommunityClient";

export const metadata: Metadata = {
  title: "Surrey Family Bulletin & Workshops",
  description:
    "Moderated local community board for Surrey tutoring, halal catering and family services, plus calligraphy workshops and Eid Bazaar vendor tables.",
};

export default function CommunityPage() {
  return (
    <>
      <PageHero
        eyebrow={{ en: "Community Hub", ar: "مركز المجتمع" }}
        title={{ en: "Surrey Family Bulletin & Workshops", ar: "لوحة أسر سري وورش العمل" }}
        lead={{
          en: "Connect with vetted local services and reserve seats for family calligraphy mornings, parent workshops and our Eid Bazaar.",
          ar: "تواصل مع الخدمات المحلية المعتمدة واحجز مقعدك في ورش الخط العربي ولقاءات الأسر وبازار العيد.",
        }}
        crumbs={[{ label: { en: "Community Bulletin", ar: "لوحة المجتمع" } }]}
      />
      <Section tone="surface">
        <CommunityClient />
      </Section>
    </>
  );
}
