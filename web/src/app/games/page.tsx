import type { Metadata } from "next";
import { PageHero, Section } from "@/components/ui/Section";
import { CleanArcadePreview } from "@/components/home/CleanArcadePreview";

export const metadata: Metadata = {
  title: "Games",
  description:
    "Safe, ad-free, chat-free Math, Arabic and Islamic educational games for BCEA students and families powered by CleanArcade.com.",
};

export default function GamesPage() {
  return (
    <>
      <PageHero
        eyebrow={{ en: "Educational Games", ar: "ألعاب تعليمية آمنة" }}
        title={{ en: "Games", ar: "الألعاب" }}
        lead={{
          en: "Curated, 100% ad-free and chat-free Arabic, Islamic knowledge and math challenges designed to keep young learners engaged all week long.",
          ar: "ألعاب تعليمية منتقاة في اللغة العربية والدراسات الإسلامية والرياضيات — خالية تماماً من الإعلانات والدردشة.",
        }}
        crumbs={[{ label: { en: "Games", ar: "الألعاب" } }]}
      />
      <Section tone="canvas" texture>
        <CleanArcadePreview fullPage />
      </Section>
    </>
  );
}
