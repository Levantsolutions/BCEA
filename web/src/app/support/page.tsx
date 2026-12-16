import type { Metadata } from "next";
import { PageHero, Section } from "@/components/ui/Section";
import { EthicalCharterBadge } from "@/components/sponsors/EthicalCharterBadge";
import { SadaqahSection } from "@/components/sponsors/SadaqahSection";

export const metadata: Metadata = {
  title: "Sadaqah Jariyah — Sponsor a Student & Library",
  description:
    "Support tuition bursaries, Quran Competition awards, and Arabic classroom libraries at BC Egyptian Academy in Surrey, BC.",
};

export default function SupportPage() {
  return (
    <>
      <PageHero
        eyebrow={{ en: "Sadaqah Jariyah Endowment", ar: "صندوق الصدقة الجارية" }}
        title={{ en: "Sponsor a Student & Classroom Library", ar: "اكفل طالباً وادعم مكتبة الفصل" }}
        lead={{
          en: "Invest in beneficial knowledge (Ilm) and mutual support (Takaful) so every child in Surrey can learn Arabic and Quran with dignity.",
          ar: "استثمر في العلم النافع والتكافل المجتمعي حتى يتمكن كل طفل في سري من تعلّم العربية والقرآن بكرامة.",
        }}
        crumbs={[{ label: { en: "Support BCEA", ar: "دعم الأكاديمية" } }]}
      />
      <Section tone="surface">
        <div className="space-y-8">
          <EthicalCharterBadge />
          <SadaqahSection />
        </div>
      </Section>
    </>
  );
}
