import type { Metadata } from "next";
import { PageHero, Section } from "@/components/ui/Section";
import { ResourcesClient } from "./ResourcesClient";

export const metadata: Metadata = {
  title: "Digital Study Packs Store",
  description:
    "Free parent printables and $7–$25 CAD digital Arabic study packs — BC Credit exam prep, vocabulary flashcards, Ramadan workbooks and adult phrasebooks.",
};

export default function ResourcesPage() {
  return (
    <>
      <PageHero
        eyebrow={{ en: "Learning Storefront", ar: "المتجر التعليمي" }}
        title={{ en: "Digital Study Packs & Free Printables", ar: "حزم الدراسة الرقمية والمطبوعات المجانية" }}
        lead={{
          en: "Thoughtfully designed Arabic & Islamic learning resources crafted to reinforce Sunday classes at home.",
          ar: "موارد تعليمية مصممة بعناية لتعزيز دروس الأحد في المنزل.",
        }}
        crumbs={[{ label: { en: "Digital Resources", ar: "الموارد الرقمية" } }]}
      />
      <Section tone="surface">
        <ResourcesClient />
      </Section>
    </>
  );
}
