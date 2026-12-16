import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHero, Section } from "@/components/ui/Section";
import { RegistrationWizard } from "./RegistrationWizard";

export const metadata: Metadata = {
  title: "Apply / Register",
  description:
    "Unified 4-step online registration for K–12 Arabic, BC High School Credit Arabic, Quranic & Islamic Studies, and Adult Arabic at BC Egyptian Academy in Surrey, BC.",
};

export default function RegisterPage() {
  return (
    <>
      <PageHero
        eyebrow={{ en: "Admissions · 2026–2027", ar: "القبول والتسجيل · ٢٠٢٦–٢٠٢٧" }}
        title={{ en: "Student Registration & Application", ar: "التسجيل وطلب الالتحاق" }}
        lead={{
          en: "A calm, 4-step guided application with local auto-save, sibling discount review and instant confirmation receipt.",
          ar: "نموذج ميسّر من ٤ خطوات مع حفظ تلقائي وإمكانية طلب خصم الإخوة وإيصال تأكيد فوري.",
        }}
        crumbs={[{ label: { en: "Register", ar: "التسجيل" } }]}
      />
      <Section tone="canvas" texture>
        <Suspense fallback={<div className="skeleton mx-auto h-96 max-w-3xl" />}>
          <RegistrationWizard />
        </Suspense>
      </Section>
    </>
  );
}
