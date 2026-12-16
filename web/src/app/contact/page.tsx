import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHero, Section } from "@/components/ui/Section";
import { ContactClient } from "./ContactClient";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Contact BC Egyptian Academy in Surrey, BC for admissions, BC High School Credit inquiries, sponsorships, volunteering or general questions.",
};

export default function ContactPage() {
  return (
    <>
      <PageHero
        eyebrow={{ en: "Get in Touch", ar: "تواصل معنا" }}
        title={{ en: "Contact BC Egyptian Academy", ar: "اتصل بالأكاديمية المصرية" }}
        lead={{
          en: "We are here to support your family with registration, BC Credit questions, partnerships and campus directions.",
          ar: "نحن هنا لمساعدة أسرتك في التسجيل والساعات المعتمدة والشراكات ومعلومات الحرم المدرسي.",
        }}
        crumbs={[{ label: { en: "Contact Us", ar: "اتصل بنا" } }]}
      />
      <Section tone="surface">
        <Suspense fallback={<div className="skeleton h-96 w-full" />}>
          <ContactClient />
        </Suspense>
      </Section>
    </>
  );
}
