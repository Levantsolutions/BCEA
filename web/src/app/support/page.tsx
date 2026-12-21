import type { Metadata } from "next";
import { PageHero, Section } from "@/components/ui/Section";
import { EthicalCharterBadge } from "@/components/sponsors/EthicalCharterBadge";
import { SadaqahSection } from "@/components/sponsors/SadaqahSection";

export const metadata: Metadata = {
  title: "Support Our School · General Giving & Tuition Fund Program",
  description:
    "Support classroom resources, Quran competition awards, and the confidential Tuition Fund Program at BC Egyptian Academy in Surrey, BC.",
};

export default function SupportPage() {
  return (
    <>
      <PageHero
        eyebrow={{ en: "Support Our School", ar: "دعم الأكاديمية" }}
        title={{ en: "Support Our School & Student Learning", ar: "ادعم مدرستنا وبرامجنا الطلابية" }}
        lead={{
          en: "Contribute to General Giving or our confidential Tuition Fund Program so every child in Surrey can learn Arabic and Quran with dignity. Official payment receipts are issued; BCEA does not issue charitable tax receipts.",
          ar: "ساهم في الدعم العام للأكاديمية أو برنامج دعم الرسوم الطلابية السري ليواصل كل طفل في سري تعلّم العربية والقرآن بكرامة. يُصدر إيصال دفع رسمي فقط ولا تصدر الأكاديمية إيصالات ضريبية.",
        }}
        crumbs={[{ label: { en: "Support Our School", ar: "دعم الأكاديمية" } }]}
      />
      <Section tone="surface">
        <div className="space-y-8">
          <SadaqahSection />
          <EthicalCharterBadge />
        </div>
      </Section>
    </>
  );
}
