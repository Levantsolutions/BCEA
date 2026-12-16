import type { Metadata } from "next";
import { ShieldCheck, UserRound } from "lucide-react";
import { BOARD_MEMBERS } from "@/data/team";
import { T } from "@/lib/i18n/LocaleProvider";
import { PageHero, Section, SectionHeader } from "@/components/ui/Section";
import { TokenText } from "@/components/ui/TokenText";
import { TeamGrid } from "./TeamGrid";

export const metadata: Metadata = {
  title: "School Team & Leadership",
  description:
    "Meet the Board of Directors, leadership and teaching team at BC Egyptian Academy in Surrey, BC.",
};

export default function TeamPage() {
  return (
    <>
      <PageHero
        eyebrow={{ en: "Leadership & Educators", ar: "القيادة والمعلمون" }}
        title={{ en: "School Team & Governance", ar: "فريق المدرسة والحوكمة" }}
        lead={{
          en: "Dedicated educators, board members and community stewards committed to academic rigour and heartfelt care.",
          ar: "معلمون وأعضاء مجلس إدارة ملتزمون بالتميز الأكاديمي والرعاية الصادقة لكل طالب.",
        }}
        crumbs={[
          { href: "/about", label: { en: "About", ar: "عن الأكاديمية" } },
          { label: { en: "School Team", ar: "فريق المدرسة" } },
        ]}
      />

      {/* Principal's Welcome Letter */}
      <Section tone="surface">
        <div className="card grid gap-8 p-7 md:grid-cols-[220px_1fr] md:p-10">
          <div className="flex flex-col items-center justify-center rounded-2xl border border-gold/30 bg-gradient-to-br from-sand-50 to-gold-100/60 p-6 text-center">
            <div className="grid size-24 place-items-center rounded-full border-2 border-gold bg-surface text-nile">
              <UserRound aria-hidden className="size-11 text-gold-600" strokeWidth={1.4} />
            </div>
            <p className="mt-4 text-sm font-bold text-nile">
              <TokenText
                k="PRINCIPAL_NAME"
                fallback={{ en: "School Principal", ar: "مدير / مديرة المدرسة" }}
              />
            </p>
            <p className="mt-1 text-xs text-ink-2">
              <T en="BC Egyptian Academy" ar="الأكاديمية المصرية" />
            </p>
          </div>

          <div className="space-y-4">
            <p className="eyebrow">
              <span aria-hidden className="h-px w-5 bg-current" />
              <T en="Welcome Message" ar="كلمة ترحيبية" />
            </p>
            <h2 className="font-display text-2xl font-bold text-nile md:text-3xl">
              <T
                en="Assalamu alaykum, and welcome to The Place To Be."
                ar="السلام عليكم ورحمة الله وبركاته، أهلاً بكم في بيتكم الثاني."
              />
            </h2>
            <p className="leading-relaxed text-ink-2">
              <T
                en="Choosing a school is one of the most meaningful investments a parent makes. Whether your child is beginning Kindergarten or earning BC High School Arabic credit, our academy weaves together physical, intellectual, cultural and spiritual growth."
                ar="اختيار المدرسة من أهم القرارات في حياة الأسرة. سواء بدأ طفلك في الروضة أو استعد لاكتساب ساعات العربية المعتمدة، تجمع أكاديميتنا بين النمو الفكري والثقافي والأخلاقي."
              />
            </p>
            <p className="leading-relaxed text-ink-2">
              <T
                en="Students stand at the heart of every decision we make. When children feel safe, respected and proud of their heritage, they are ready to lead with compassion and achieve their very best."
                ar="الطالب هو محور كل قرار نتخذه. عندما يشعر أبناؤنا بالأمان والاحترام والفخر بتراثهم، يصبحون مستعدين للقيادة بعطف وتحقيق أقصى إمكاناتهم."
              />
            </p>
          </div>
        </div>
      </Section>

      {/* Board of Directors */}
      <Section tone="canvas" texture>
        <SectionHeader
          eyebrow={{ en: "Governance", ar: "مجلس الإدارة" }}
          title={{ en: "Board of Directors", ar: "أعضاء مجلس الإدارة" }}
          lead={{
            en: "Published community leaders guiding the academy's stewardship and long-term academic standards.",
            ar: "قادة المجتمع الذين يشرفون على الحوكمة والمعايير الأكاديمية طويلة الأمد للأكاديمية.",
          }}
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {BOARD_MEMBERS.map((member) => (
            <div key={member.name} className="card p-5">
              <ShieldCheck aria-hidden className="size-5 text-gold" />
              <h3 className="mt-3 font-display text-lg font-bold text-nile">{member.name}</h3>
              <p className="mt-1 text-sm text-ink-2">
                <T t={member.role} />
              </p>
            </div>
          ))}
        </div>
      </Section>

      {/* Filterable Faculty Grid */}
      <Section tone="surface">
        <SectionHeader
          eyebrow={{ en: "Faculty & Departments", ar: "الهيئة التعليمية والأقسام" }}
          title={{ en: "Explore our teaching departments", ar: "تصفّح أقسامنا التعليمية" }}
          lead={{
            en: "Individual faculty cards are structured for immediate CMS updates, with zero fabricated names.",
            ar: "بطاقات المعلمين جاهزة للتحديث المباشر من إدارة المحتوى دون أسماء مختلقة.",
          }}
        />
        <TeamGrid />
      </Section>
    </>
  );
}
