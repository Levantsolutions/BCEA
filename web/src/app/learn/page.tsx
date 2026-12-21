import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, Gamepad2, PauseCircle } from "lucide-react";
import { PageHero, Section } from "@/components/ui/Section";
import { T } from "@/lib/i18n/LocaleProvider";

export const metadata: Metadata = {
  title: "Interactive Hub (Paused)",
  description:
    "Interactive Hub and Arabic Word of the Day are paused for a future phase. Explore BC Egyptian Academy academic programs and Student Learning Activities.",
  robots: { index: false, follow: false },
};

export default function LearnPage() {
  return (
    <>
      <PageHero
        eyebrow={{ en: "Interactive Hub", ar: "المركز التفاعلي" }}
        title={{ en: "Paused for a Future Phase", ar: "متوقف مؤقتاً لمرحلة قادمة" }}
        lead={{
          en: "Our Interactive Hub and Arabic Word of the Day are currently paused while we focus on our core academic programs and Student Learning Activities.",
          ar: "تم إيقاف المركز التفاعلي وكلمة اليوم العربية مؤقتاً لمرحلة قادمة، مع استمرار التركيز على برامجنا الدراسية وأنشطة تعلّم الطلاب.",
        }}
        crumbs={[{ label: { en: "Interactive Hub", ar: "المركز التفاعلي" } }]}
      />

      <Section tone="canvas" texture>
        <div className="mx-auto max-w-2xl">
          <div className="card space-y-5 p-6 text-center md:p-10">
            <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-gold-100 text-gold-600">
              <PauseCircle aria-hidden className="size-7" />
            </span>
            <h2 className="font-display text-2xl font-bold text-nile md:text-3xl">
              <T
                en="Interactive Hub & Arabic Word of the Day are paused for a future phase"
                ar="المركز التفاعلي وكلمة اليوم العربية متوقفة مؤقتاً لمرحلة قادمة"
              />
            </h2>
            <p className="text-base leading-relaxed text-ink-2">
              <T
                en="Looking for the right class for your child? Our teachers assess new students on the first day and place them in the right class. You can also explore our curated Student Learning Activities."
                ar="هل تبحث عن المستوى المناسب لطفلك؟ يقيّم معلمونا الطلاب الجدد في اليوم الأول ويضعونهم في الفصل المناسب. كما يمكنك استكشاف أنشطة تعلّم الطلاب."
              />
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link
                href="/programs"
                className="inline-flex h-11 items-center gap-2 rounded-full bg-nile px-6 text-sm font-semibold text-white transition hover:bg-gold hover:text-nile"
              >
                <BookOpen aria-hidden className="size-4" />
                <T en="Explore Programs" ar="استكشف البرامج الدراسية" />
                <ArrowRight aria-hidden className="rtl-flip size-4" />
              </Link>
              <Link
                href="/games"
                className="inline-flex h-11 items-center gap-2 rounded-full border border-nile/20 bg-surface px-6 text-sm font-semibold text-nile transition hover:border-gold"
              >
                <Gamepad2 aria-hidden className="size-4 text-gold-600" />
                <T en="Student Learning Activities" ar="أنشطة تعلّم الطلاب" />
              </Link>
            </div>
          </div>
        </div>
      </Section>
    </>
  );
}
