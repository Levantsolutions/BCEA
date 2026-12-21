import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  ImageIcon,
  MapPin,
  ShieldCheck,
  Users,
} from "lucide-react";
import { siteConfig } from "@/config/siteConfig";
import { T } from "@/lib/i18n/LocaleProvider";
import { PageHero, Section, SectionHeader } from "@/components/ui/Section";
import { ButtonLink } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "About the Academy",
  description:
    "Discover BC Egyptian Academy's mission, Egyptian-Canadian heritage since 1976, Surrey campus at Invergarry Adult Education Centre, and Grade 11 BC Ministry Arabic Credit equivalency.",
};

const QUICK_LINKS = [
  {
    href: "/about/team",
    icon: <Users aria-hidden className="size-6 text-gold" />,
    title: { en: "School Team & Leadership", ar: "فريق المدرسة والقيادة" },
    body: { en: "Meet our Board of Directors, Principal welcome and faculty directory.", ar: "تعرّف على مجلس الإدارة ورسالة القيادة ودليل المعلمين." },
  },
  {
    href: "/about/curriculum",
    icon: <BookOpen aria-hidden className="size-6 text-gold" />,
    title: { en: "Curriculum Framework", ar: "الإطار المنهجي" },
    body: { en: "Explore milestones from Kindergarten to Grade 12, Islamic Studies and Adult tracks.", ar: "استكشف المعايير من الروضة حتى الصف ١٢ والدراسات الإسلامية والكبار." },
  },
  {
    href: "/about/gallery",
    icon: <ImageIcon aria-hidden className="size-6 text-gold" />,
    title: { en: "Campus & Event Gallery", ar: "معرض الصور والفعاليات" },
    body: { en: "Moments from graduations, classroom projects, Eid and student art.", ar: "لقطات من التخرّج والمشاريع والأعياد وفنون الطلاب." },
  },
  {
    href: "/about/calendar",
    icon: <Calendar aria-hidden className="size-6 text-gold" />,
    title: { en: "Academic Calendar", ar: "التقويم الدراسي" },
    body: { en: "Term dates, BC credit exams, holidays and 1-click calendar sync.", ar: "مواعيد الفصول والامتحانات والعطلات ومزامنة التقويم." },
  },
  {
    href: "/about/confidentiality",
    icon: <ShieldCheck aria-hidden className="size-6 text-gold" />,
    title: { en: "Confidentiality & Privacy", ar: "السرية والخصوصية" },
    body: { en: "BC PIPA alignment, photo consent policies and privacy-first analytics.", ar: "الالتزام بقانون الخصوصية وموافقة التصوير والتحليلات الآمنة." },
  },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow={{ en: "About the Academy", ar: "عن الأكاديمية" }}
        title={{
          en: "Part of the family since 1976.",
          ar: "جزء من العائلة منذ عام ١٩٧٦.",
        }}
        lead={{
          en: "BC Egyptian Academy for Arabic and Islamic Studies unites Egyptian-Canadian cultural pride with rigorous academic standards inside a welcoming Surrey weekend school.",
          ar: "تجمع الأكاديمية المصرية في كولومبيا البريطانية بين الاعتزاز بالتراث المصري العربي والتميز الأكاديمي الكندي في بيئة أسبوعية دافئة.",
        }}
        crumbs={[{ label: { en: "About Us", ar: "عن الأكاديمية" } }]}
        actions={
          <>
            <ButtonLink href="/register" variant="gold">
              <T en="Apply / Register" ar="قدّم / سجّل" />
              <ArrowRight aria-hidden className="rtl-flip size-4" />
            </ButtonLink>
            <ButtonLink href="/programs" variant="light">
              <T en="Explore Programs" ar="استكشف البرامج" />
            </ButtonLink>
          </>
        }
      />

      <Section tone="surface">
        <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
          <div className="space-y-5">
            <p className="eyebrow">
              <span aria-hidden className="h-px w-6 bg-current" />
              <T en="Our Mission & Vision" ar="رسالتنا ورؤيتنا" />
            </p>
            <h2 className="text-3xl font-bold text-nile">
              <T
                en="Nurturing confident communicators and exemplary Canadian citizens."
                ar="تنشئة متحدثين واثقين ومواطنين كنديين متميزين."
              />
            </h2>
            <p className="leading-relaxed text-ink-2">
              <T
                en="Our mission is to cultivate, lead and inspire thoughtful, compassionate learners by promoting moral and academic excellence within a safe, nurturing and positive Islamic environment."
                ar="تتمثل رسالتنا في تنمية وإلهام متعلمين متميزين من خلال تعزيز التفوق الأخلاقي والأكاديمي في بيئة إسلامية آمنة وداعمة وإيجابية."
              />
            </p>
            <p className="leading-relaxed text-ink-2">
              <T
                en="We welcome families from every cultural background across Surrey, Delta, Langley, Burnaby and Greater Vancouver, fostering mutual respect, pride in heritage, and strong character."
                ar="نرحّب بالأسر من جميع الخلفيات الثقافية في سري ودلتا ولانغلي وبرنابي وفانكوفر الكبرى، لتعزيز الاحترام المتبادل والفخر بالتراث والشخصية المتزنة."
              />
            </p>
          </div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-sand shadow-[var(--shadow-lift)]">
            <Image
              src="/assets/bcea/events/community-food-drive.jpg"
              alt="Students and educators at BC Egyptian Academy in Surrey"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
        </div>
      </Section>

      <Section tone="canvas" texture>
        <div className="grid gap-6 md:grid-cols-2">
          <div className="card p-7">
            <MapPin aria-hidden className="size-7 text-gold" />
            <h3 className="mt-4 font-display text-2xl font-bold text-nile">
              <T en="Surrey Campus Overview" ar="حرمنا في سري" />
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-ink-2">
              {siteConfig.campus.full}
            </p>
            <p className="mt-2 text-sm text-ink-2">
              <strong className="text-nile"><T en="Hours: " ar="الأوقات: " /></strong>
              {siteConfig.tokens.CLASS_SCHEDULE_HOURS.value ?? "Sundays, 11:00 am – 3:00 pm"}
            </p>
            <a
              href={siteConfig.campus.mapsLinkUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald hover:text-nile"
            >
              <T en="Open in Google Maps" ar="افتح في خرائط جوجل" />
              <ArrowRight aria-hidden className="rtl-flip size-4" />
            </a>
          </div>

          <div className="card border-gold/40 bg-gradient-to-br from-nile to-nile-700 p-7 text-white">
            <Award aria-hidden className="size-7 text-gold" />
            <h3 className="mt-4 font-display text-2xl font-bold text-white">
              <T en="Grade 11 BC Ministry Arabic Credit" ar="معادلة الصف الحادي عشر المعتمدة في BC" />
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-white/80">
              <T
                en="Approved by the BC Ministry of Education, our Arabic-as-a-Second-Language course prepares Grades 9–12 students for a final examination whose certificate is accepted by BC school boards as equivalent to Grade 11 second-language credit, required by many post-secondary institutions."
                ar="دورتنا المعتمدة من وزارة التعليم في كولومبيا البريطانية تؤهل طلاب الصفوف ٩–١٢ لاختبار نهائي يمنح شهادة معادلة للصف الحادي عشر للغة الثانية المطلوبة للقبول في كثير من الجامعات."
              />
            </p>
            <Link
              href="/about/curriculum?tab=bc_high_school_credit"
              className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-gold hover:text-white"
            >
              <T en="See credit milestones" ar="اطّلع على معايير الاعتماد" />
              <ArrowRight aria-hidden className="rtl-flip size-4" />
            </Link>
          </div>
        </div>
      </Section>

      <Section tone="surface">
        <SectionHeader
          eyebrow={{ en: "Explore Further", ar: "استكشف المزيد" }}
          title={{ en: "Everything inside our academy", ar: "كل ما يخص الأكاديمية" }}
        />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {QUICK_LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="card card-lift group flex flex-col p-6"
            >
              {l.icon}
              <h3 className="mt-4 font-display text-xl font-bold text-nile group-hover:text-gold-600">
                <T t={l.title} />
              </h3>
              <p className="mt-2 flex-1 text-sm text-ink-2">
                <T t={l.body} />
              </p>
              <span className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-emerald">
                <T en="Explore" ar="استكشف" />
                <ArrowRight aria-hidden className="rtl-flip size-4" />
              </span>
            </Link>
          ))}
        </div>
      </Section>
    </>
  );
}
