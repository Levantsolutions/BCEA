import type { Metadata } from "next";
import { LAUNCH_FLAGS } from "@/config/siteConfig";
import { PageHero, Section } from "@/components/ui/Section";
import { ResourcesClient } from "./ResourcesClient";

export const metadata: Metadata = LAUNCH_FLAGS.studyPacksEnabled
  ? {
      title: "Digital Study Packs Store",
      description:
        "Free parent printables and $7–$25 CAD digital Arabic study packs: Grade 11 BC Credit exam prep, vocabulary flashcards, Ramadan workbooks and adult phrasebooks.",
    }
  : {
      title: "Digital Study Packs · Launching Later",
      description: "Digital Study Packs are currently paused and launching at a later phase.",
      robots: { index: false, follow: false },
    };

export default function ResourcesPage() {
  return (
    <>
      <PageHero
        eyebrow={{
          en: LAUNCH_FLAGS.studyPacksEnabled ? "Learning Storefront" : "Coming Later",
          ar: LAUNCH_FLAGS.studyPacksEnabled ? "المتجر التعليمي" : "قريباً في مرحلة قادمة",
        }}
        title={{
          en: LAUNCH_FLAGS.studyPacksEnabled ? "Digital Study Packs & Free Printables" : "Digital Study Packs Launching Later",
          ar: LAUNCH_FLAGS.studyPacksEnabled ? "حزم الدراسة الرقمية والمطبوعات المجانية" : "حزم الدراسة الرقمية ستنطلق لاحقاً",
        }}
        lead={{
          en: LAUNCH_FLAGS.studyPacksEnabled
            ? "Thoughtfully designed Arabic & Islamic learning resources crafted to reinforce Sunday classes at home."
            : "This digital storefront is paused for our initial launch while our teachers focus on classroom instruction.",
          ar: LAUNCH_FLAGS.studyPacksEnabled
            ? "موارد تعليمية مصممة بعناية لتعزيز دروس الأحد في المنزل."
            : "تم تأجيل إطلاق المتجر التعليمي الرقمي لمرحلة لاحقة مع التركيز الكامل على الدروس الصفية.",
        }}
        crumbs={[{ label: { en: "Digital Resources", ar: "الموارد الرقمية" } }]}
      />
      <Section tone="surface">
        <ResourcesClient />
      </Section>
    </>
  );
}
