import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHero, Section } from "@/components/ui/Section";
import { RegistrationWizard } from "./RegistrationWizard";

export const metadata: Metadata = {
  title: "Apply / Register",
  description:
    "Unified 4-step family registration for K–12 Arabic, Grade 11 BC High School Credit Arabic, Quran & Islamic Studies, and Adult Arabic at BC Egyptian Academy in Surrey, BC.",
};

export default function RegisterPage() {
  return (
    <>
      <PageHero
        eyebrow={{ en: "Admissions · 2026–2027", ar: "القبول والتسجيل · ٢٠٢٦–٢٠٢٧" }}
        title={{ en: "Family & Student Registration", ar: "تسجيل الأسرة والطلاب" }}
        lead={{
          en: "Register one or more children in a calm 4-step family application with medical safety notes, authorized pick-up contacts, explicit photo consent, and instant confirmation receipt.",
          ar: "سجّل طفلاً واحداً أو أكثر في نموذج أسري ميسّر من ٤ خطوات يشمل الملاحظات الصحية وأشخاص الاستلام المخوّلين وموافقة التصوير الصريحة وإيصال تأكيد فوري.",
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
