"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { CheckCircle2, Clock, Loader2, Mail, MapPin, Phone } from "lucide-react";
import { siteConfig, telHref } from "@/config/siteConfig";
import { ContactSubmissionSchema, type ContactTopic } from "@/lib/schemas";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { Accordion } from "@/components/ui/Accordion";
import {
  FormAlert,
  Honeypot,
  NETWORK_ERROR,
  SelectField,
  TextArea,
  TextField,
  postJson,
  validate,
  type FieldErrors,
} from "@/components/ui/Form";
import { TokenText } from "@/components/ui/TokenText";

const TOPIC_OPTIONS: { value: ContactTopic; label: { en: string; ar: string } }[] = [
  { value: "admissions", label: { en: "Admissions & Registration", ar: "القبول والتسجيل" } },
  { value: "bc_high_school_credit", label: { en: "BC High School Credit Inquiry", ar: "استفسار ساعات الثانوية المعتمدة" } },
  { value: "sponsorship_advertising", label: { en: "Community Sponsorship & Advertising", ar: "الرعاية المجتمعية والإعلانات" } },
  { value: "careers_volunteering", label: { en: "Careers & Volunteering", ar: "الوظائف والتطوع" } },
  { value: "general_office", label: { en: "General / Principal\u2019s Office", ar: "عام / مكتب الإدارة" } },
];

const FAQS = [
  {
    id: "f1",
    q: { en: "When and where do classes take place?", ar: "متى وأين تُعقد الحصص؟" },
    a: {
      en: "Classes run on Sundays from 11:00 am to 3:00 pm at Invergarry Adult Education Centre, 12772 88 Ave, Surrey, BC V3W 3J9.",
      ar: "تُعقد الحصص أيام الأحد من ١١:٠٠ صباحاً حتى ٣:٠٠ عصراً في مركز إنفرغاري، ١٢٧٧٢ شارع ٨٨، سري.",
    },
  },
  {
    id: "f2",
    q: { en: "How does BC High School Credit Arabic work?", ar: "كيف يعمل مسار ساعات الثانوية المعتمدة؟" },
    a: {
      en: "Approved by the BC Ministry of Education, students who pass our final exam earn a certificate recognized by BC school boards as equivalent to Grade 11 second-language credit.",
      ar: "يحصل الطلاب الناجحون في الاختبار النهائي على شهادة معتمدة تعادل اللغة الثانية للصف الحادي عشر لدى مجالس المدارس في كولومبيا البريطانية.",
    },
  },
  {
    id: "f3",
    q: { en: "Which Arabic stream should my child join?", ar: "أي مسار لغة عربية يناسب طفلي؟" },
    a: {
      en: "Choose Program #1 (Arabic-only immersion) for fluent speakers or Program #2 (bilingual Arabic/English support) for learners building vocabulary. You can also try our 60-Second Matcher in the Interactive Hub.",
      ar: "اختر البرنامج ١ (انغماس كامل) للمتحدثين بطلاقة أو البرنامج ٢ (ثنائي اللغة) لبناء المفردات. كما يمكنك تجربة مستشار الاختيار خلال ٦٠ ثانية.",
    },
  },
  {
    id: "f4",
    q: { en: "Do you offer a sibling discount?", ar: "هل يتوفر خصم للإخوة؟" },
    a: {
      en: "Yes, indicate enrolled siblings on Step 3 of the registration form so the school office can confirm sibling discount eligibility.",
      ar: "نعم، حدّد خيار الإخوة في الخطوة الثالثة من نموذج التسجيل ليؤكد المكتب قيمة الخصم.",
    },
  },
  {
    id: "f5",
    q: { en: "What if my child has never learned Arabic before?", ar: "ماذا لو لم يتعلم طفلي العربية من قبل؟" },
    a: {
      en: "Beginners are warmly welcomed at every age — including KG1, elementary Second-Language classes and our Adult Arabic track.",
      ar: "نرحّب بالمبتدئين في جميع الأعمار بما في ذلك الروضة ومسار اللغة الثانية وبرنامج الكبار.",
    },
  },
  {
    id: "f6",
    q: { en: "How can my local business sponsor the academy?", ar: "كيف يمكن لنشاطي التجاري رعاية الأكاديمية؟" },
    a: {
      en: "Visit our Sponsors & Media Kit page to view Bronze ($75), Silver ($150) and Gold ($300 CAD/mo) tiers, preview placements and reserve a slot.",
      ar: "زر صفحة الرعاة والملف الإعلامي لاستعراض الباقات البرونزية والفضية والذهبية ومعاينة مواضع الظهور.",
    },
  },
];

export function ContactClient() {
  const { t, locale } = useLocale();
  const params = useSearchParams();
  const initialTopic = params.get("topic") ?? undefined;
  const validTopic = TOPIC_OPTIONS.some((o) => o.value === initialTopic)
    ? (initialTopic as ContactTopic)
    : "admissions";

  const [topic, setTopic] = useState<ContactTopic>(validTopic);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [hp, setHp] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [refId, setRefId] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const v = validate(ContactSubmissionSchema, {
      topic,
      full_name: name,
      email,
      phone_number: phone.trim() || null,
      message,
      preferred_locale: locale,
    });
    if (!v.ok) {
      setErrors(v.errors);
      return;
    }
    setErrors({});
    setStatus("sending");
    const r = await postJson<{ inquiry_id: string }>("/api/contact", {
      ...v.data,
      company_website: hp,
    });
    if (!r.ok) {
      setStatus("error");
      return;
    }
    setRefId(r.data.inquiry_id);
    setStatus("done");
  };

  return (
    <div className="space-y-14">
      <div className="grid gap-8 lg:grid-cols-[1.25fr_0.9fr]">
        {/* Topic-Routed Contact Form */}
        <div>
          {status === "done" ? (
            <div className="card p-8 text-center">
              <CheckCircle2 aria-hidden className="mx-auto size-12 text-emerald" />
              <h2 className="mt-4 font-display text-2xl font-bold text-nile">
                {t("Message Sent — Thank You!", "تم إرسال رسالتك — شكراً لك!")}
              </h2>
              <p className="mt-2 text-sm text-ink-2">
                {t(
                  "Your inquiry has been routed to the appropriate academy team. We will reply shortly.",
                  "تم توجيه استفسارك إلى الفريق المختص بالأكاديمية وسنرد عليك قريباً.",
                )}
              </p>
              <p className="mt-4 font-mono text-sm font-bold text-nile">
                {t("Reference:", "المرجع:")} {refId}
              </p>
            </div>
          ) : (
            <form onSubmit={submit} noValidate className="card relative space-y-5 p-6 md:p-8">
              <Honeypot value={hp} onChange={setHp} />
              <div>
                <p className="eyebrow">
                  <span aria-hidden className="h-px w-5 bg-current" />
                  {t("Smart Topic Router", "توجيه ذكي للاستفسار")}
                </p>
                <h2 className="mt-2 font-display text-2xl font-bold text-nile">
                  {t("Send Us a Message", "أرسل لنا رسالة")}
                </h2>
              </div>

              {status === "error" && <FormAlert tone="error">{t(NETWORK_ERROR)}</FormAlert>}

              <SelectField
                required
                label={{ en: "What can we help you with?", ar: "كيف يمكننا مساعدتك؟" }}
                value={topic}
                onChange={(e) => setTopic(e.target.value as ContactTopic)}
                options={TOPIC_OPTIONS}
              />

              <div className="grid gap-5 sm:grid-cols-2">
                <TextField
                  required
                  label={{ en: "Your Full Name", ar: "الاسم الكامل" }}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  error={errors.full_name}
                />
                <TextField
                  required
                  type="email"
                  label={{ en: "Email Address", ar: "البريد الإلكتروني" }}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  error={errors.email}
                />
              </div>

              <TextField
                type="tel"
                label={{ en: "Phone Number (optional)", ar: "رقم الهاتف (اختياري)" }}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                error={errors.phone_number}
              />

              <TextArea
                required
                label={{ en: "Message", ar: "الرسالة" }}
                placeholder={{
                  en: "Tell us about your child's age, question or sponsorship idea.",
                  ar: "اكتب استفسارك أو تفاصيل طلبك وسنسعد بمساعدتك.",
                }}
                maxLength={4000}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                error={errors.message}
              />

              <button
                type="submit"
                disabled={status === "sending"}
                className="inline-flex h-12 items-center gap-2 rounded-full bg-gold px-7 text-sm font-semibold text-nile shadow-[var(--shadow-gold)] transition hover:-translate-y-0.5 hover:bg-gold-600 hover:text-white disabled:opacity-60"
              >
                {status === "sending" && <Loader2 aria-hidden className="size-4 animate-spin" />}
                {t("Send Message", "إرسال الرسالة")}
              </button>
            </form>
          )}
        </div>

        {/* Interactive Campus Info Card */}
        <aside className="space-y-5">
          <div className="card overflow-hidden">
            <div className="aspect-[16/10] w-full bg-sand-50">
              <iframe
                title="Invergarry Adult Education Centre Map"
                src={siteConfig.campus.mapsEmbedUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-full w-full border-0"
              />
            </div>
            <div className="space-y-4 p-6 text-sm">
              <div className="flex items-start gap-3">
                <MapPin aria-hidden className="mt-0.5 size-5 shrink-0 text-gold" />
                <div>
                  <p className="font-bold text-nile">{t(siteConfig.campus.name)}</p>
                  <p className="text-ink-2">
                    {siteConfig.campus.streetAddress}, {siteConfig.campus.locality}, {siteConfig.campus.region}{" "}
                    {siteConfig.campus.postalCode}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock aria-hidden className="mt-0.5 size-5 shrink-0 text-gold" />
                <div>
                  <p className="font-bold text-nile">{t("Class Hours", "أوقات الدوام")}</p>
                  <p className="text-ink-2">
                    <TokenText k="CLASS_SCHEDULE_HOURS" />
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail aria-hidden className="mt-0.5 size-5 shrink-0 text-gold" />
                <div>
                  <p className="font-bold text-nile">{t("General Email", "البريد العام")}</p>
                  <a
                    href={`mailto:${siteConfig.tokens.CONTACT_EMAIL.value ?? "administration@bcegyptianacademy.org"}`}
                    className="break-all text-emerald hover:underline"
                  >
                    {siteConfig.tokens.CONTACT_EMAIL.value}
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone aria-hidden className="mt-0.5 size-5 shrink-0 text-gold" />
                <div className="space-y-1">
                  <p className="font-bold text-nile">{t("Academy Office Contacts", "أرقام التواصل")}</p>
                  {siteConfig.officeContacts.map((c) => (
                    <p key={c.phone} className="text-ink-2">
                      <span className="font-medium text-ink">{c.name}:</span>{" "}
                      <a href={telHref(c.phone)} className="hover:text-gold-600">
                        {c.phone}
                      </a>
                    </p>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* Quick Accordion FAQ */}
      <div id="faq" className="scroll-mt-28">
        <p className="eyebrow">
          <span aria-hidden className="h-px w-5 bg-current" />
          {t("Quick Answers", "إجابات سريعة")}
        </p>
        <h2 className="mt-2 mb-6 font-display text-3xl font-bold text-nile">
          {t("Frequently Asked Questions", "الأسئلة الشائعة")}
        </h2>
        <Accordion
          items={FAQS.map((f) => ({
            id: f.id,
            title: t(f.q),
            content: <p>{t(f.a)}</p>,
          }))}
        />
      </div>
    </div>
  );
}
