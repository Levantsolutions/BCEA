import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { siteConfig } from "@/config/siteConfig";
import { T } from "@/lib/i18n/LocaleProvider";
import { PageHero, Section } from "@/components/ui/Section";
import { PrintButton } from "./PrintButton";

export const metadata: Metadata = {
  title: "Confidentiality & Privacy Policy",
  description:
    "How BC Egyptian Academy protects student and family records in alignment with BC PIPA, photo/video media consent, and cookie-free analytics.",
};

const SECTIONS = [
  {
    id: "student-records",
    title: { en: "1. Student & Family Record Confidentiality", ar: "١. سرية سجلات الطلاب والأسر" },
    body: {
      en: "All student registration records, attendance notes, academic assessments and emergency contact details are accessed exclusively by authorized academy leadership and assigned instructors on a strict need-to-know basis. Records are never sold, rented or disclosed to third parties without explicit guardian consent or legal obligation.",
      ar: "تُحفظ جميع سجلات تسجيل الطلاب والحضور والتقييمات الأكاديمية وبيانات الطوارئ بسرية تامة ولا يطّلع عليها سوى القيادة والمعلمون المخوّلون للضرورة التعليمية فقط. لا تُباع البيانات ولا تُشارك مع أي طرف ثالث إلا بموافقة خطية أو موجب قانوني.",
    },
  },
  {
    id: "bc-pipa",
    title: { en: "2. BC Personal Information Protection Act (PIPA) Alignment", ar: "٢. الالتزام بقانون حماية المعلومات الشخصية في كولومبيا البريطانية (PIPA)" },
    body: {
      en: "As an educational institution operating in Surrey, British Columbia, we collect only the personal information reasonably required to deliver instruction, safeguard students, manage BC High School Credit eligibility and communicate essential school updates — following the core principles of purpose limitation, reasonable security safeguards and accountability.",
      ar: "كمؤسسة تعليمية تعمل في سري، كولومبيا البريطانية، نجمع فقط الحد الأدنى اللازم من المعلومات لتقديم التعليم وحماية الطلاب وإدارة الساعات المعتمدة والتواصل المدرسي، التزاماً بمبادئ تحديد الغرض والأمن المعقول والمساءلة.",
    },
  },
  {
    id: "media-consent",
    title: { en: "3. Photo, Video & Gallery Media Consent Policy", ar: "٣. سياسة موافقة الصور والفيديو ومعرض المدرسة" },
    body: {
      en: "Every parent or guardian selects an explicit photo/media consent preference during registration. We never publish identifying student photos without consent verification. If you see a photo in our campus gallery that you would like blurred or removed, contact our Privacy Officer and it will be addressed promptly.",
      ar: "يختار كل ولي أمر تفضيله بشأن التصوير بوضوح أثناء التسجيل. لا ننشر صوراً تعريفية للطلاب دون تحقق من الموافقة. وفي حال رغبتم في طمس أو إزالة أي صورة من المعرض، يرجى مراسلة مسؤول الخصوصية ليتم ذلك فوراً.",
    },
  },
  {
    id: "analytics-privacy",
    title: { en: "4. Website, Newsletter & Sponsor Analytics Privacy", ar: "٤. خصوصية الموقع والنشرة وتحليلات الرعاة" },
    body: {
      en: "We do NOT use third-party behavioral ad trackers, tracking pixels or cross-site cookies. Community Partner impressions and clicks are counted as anonymous aggregate totals only. Newsletter subscriptions are strictly opt-in, segmented by your chosen interests, and offer one-click unsubscription at any time.",
      ar: "لا نستخدم أدوات تتبع إعلانية سلوكية أو ملفات تعريف ارتباط خارجية. تُحسب مشاهدات ونقرات شركاء المجتمع كإجماليات مجهولة تماماً. الاشتراك في النشرة البريدية اختياري بالكامل مع إمكانية الإلغاء بنقرة واحدة.",
    },
  },
  {
    id: "access-removal",
    title: { en: "5. Data Access, Correction & Removal Requests", ar: "٥. طلبات الوصول والتصحيح والحذف" },
    body: {
      en: "Families and adult learners may request access to, correction of, or deletion of personal information held by BC Egyptian Academy (subject to required academic record retention). Please contact our Privacy Officer directly using the contact details below.",
      ar: "يحق للأسر والطلاب الكبار طلب الاطلاع على بياناتهم الشخصية أو تصحيحها أو حذفها (مع مراعاة متطلبات حفظ السجلات الأكاديمية). يرجى التواصل مباشرة مع مسؤول الخصوصية عبر البريد أدناه.",
    },
  },
];

export default function ConfidentialityPage() {
  const privacyEmail = siteConfig.tokens.PRIVACY_OFFICER_EMAIL.value ?? "administration@bcegyptianacademy.org";

  return (
    <>
      <PageHero
        eyebrow={{ en: "Governance & Trust", ar: "الحوكمة والثقة" }}
        title={{ en: "Confidentiality & Privacy Policy", ar: "سياسة السرية والخصوصية" }}
        lead={{
          en: "Clear, parent-friendly standards explaining how BC Egyptian Academy safeguards every child, family record and community interaction.",
          ar: "معايير واضحة توضّح كيف تحمي الأكاديمية المصرية كل طالب وسجل أسري وتفاعل مجتمعي.",
        }}
        crumbs={[
          { href: "/about", label: { en: "About", ar: "عن الأكاديمية" } },
          { label: { en: "Confidentiality", ar: "السرية والخصوصية" } },
        ]}
        actions={<PrintButton />}
      />

      <Section tone="surface">
        <div className="grid gap-10 lg:grid-cols-[260px_1fr]">
          {/* Sticky Table of Contents */}
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <div className="card p-5">
              <p className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-gold-600">
                <ShieldCheck aria-hidden className="size-4" />
                <T en="Contents" ar="المحتويات" />
              </p>
              <nav aria-label="Policy sections" className="space-y-1.5 text-sm">
                {SECTIONS.map((s) => (
                  <a
                    key={s.id}
                    href={`#${s.id}`}
                    className="block rounded-lg px-2.5 py-1.5 text-ink-2 transition hover:bg-sand-50 hover:text-nile"
                  >
                    <T t={s.title} />
                  </a>
                ))}
              </nav>
            </div>
          </aside>

          <article className="space-y-10">
            {SECTIONS.map((s) => (
              <section key={s.id} id={s.id} className="scroll-mt-28 border-b border-sand pb-8 last:border-b-0">
                <h2 className="font-display text-2xl font-bold text-nile">
                  <T t={s.title} />
                </h2>
                <p className="mt-3 text-base leading-relaxed text-ink-2">
                  <T t={s.body} />
                </p>
              </section>
            ))}

            <div className="card border-gold/40 bg-sand-50 p-6">
              <h3 className="font-display text-lg font-bold text-nile">
                <T en="Privacy Officer Contact" ar="التواصل مع مسؤول الخصوصية" />
              </h3>
              <p className="mt-2 text-sm text-ink-2">
                <T
                  en="For record inquiries, photo removal requests, or privacy questions, email:"
                  ar="لاستفسارات السجلات أو طلبات إزالة الصور أو أسئلة الخصوصية، راسلنا على:"
                />{" "}
                <a
                  href={`mailto:${privacyEmail}`}
                  className="font-semibold text-emerald underline-offset-4 hover:underline"
                >
                  {privacyEmail}
                </a>
              </p>
              <div className="mt-4">
                <Link
                  href="/contact?topic=general_office"
                  className="text-sm font-semibold text-gold-600 hover:text-nile"
                >
                  <T en="Or send a message via Contact Us →" ar="أو أرسل رسالة عبر صفحة اتصل بنا ←" />
                </Link>
              </div>
            </div>
          </article>
        </div>
      </Section>
    </>
  );
}
