import type { Metadata } from "next";
import { PageHero, Section } from "@/components/ui/Section";
import { SponsorsClient } from "./SponsorsClient";

export const metadata: Metadata = {
  title: "Community Sponsors & School Support",
  description:
    "Partner with BC Egyptian Academy to reach Surrey & Greater Vancouver families through family-friendly Bronze, Silver, and Gold sponsorships and support our school.",
};

export default function SponsorsPage() {
  return (
    <>
      {/* 1. Header */}
      <PageHero
        eyebrow={{ en: "Sponsorship & School Support", ar: "الرعاية المجتمعية ودعم المدرسة" }}
        title={{ en: "Community Sponsors & School Support", ar: "رعاية المجتمع ودعم الأكاديمية" }}
        lead={{
          en: "Support Arabic & Islamic education while introducing your business to Surrey families in clearly labelled, privacy-respecting spaces.",
          ar: "ادعم التعليم العربي والإسلامي وقدّم خدماتك لأسر سري في مساحات واضحة التسمية وتحترم الخصوصية.",
        }}
        crumbs={[{ label: { en: "Community Sponsors & School Support", ar: "رعاية المجتمع ودعم الأكاديمية" } }]}
      />

      <Section tone="canvas" texture>
        <SponsorsClient />
      </Section>
    </>
  );
}
