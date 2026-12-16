import type { Metadata } from "next";
import { PageHero, Section } from "@/components/ui/Section";
import { GalleryClient } from "./GalleryClient";

export const metadata: Metadata = {
  title: "Campus & Event Gallery",
  description:
    "Photos celebrating graduations, classroom projects, Ramadan & Eid gatherings, and cultural showcases at BC Egyptian Academy in Surrey, BC.",
};

export default function GalleryPage() {
  return (
    <>
      <PageHero
        eyebrow={{ en: "Campus Life", ar: "الحياة المدرسية" }}
        title={{ en: "Campus & Event Gallery", ar: "معرض الصور والفعاليات" }}
        lead={{
          en: "Real snapshots of our Surrey students, celebrations, art and year-end achievements.",
          ar: "لقطات حقيقية لطلابنا في سري واحتفالاتهم وفنونهم وإنجازاتهم السنوية.",
        }}
        crumbs={[
          { href: "/about", label: { en: "About", ar: "عن الأكاديمية" } },
          { label: { en: "Gallery", ar: "معرض الصور" } },
        ]}
      />
      <Section tone="surface">
        <GalleryClient />
      </Section>
    </>
  );
}
