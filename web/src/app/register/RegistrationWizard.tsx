"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Download,
  GraduationCap,
  HeartHandshake,
  Loader2,
  Printer,
  RotateCcw,
} from "lucide-react";
import { z } from "zod";
import { RegistrationSubmissionSchema, type ProgramTrack } from "@/lib/schemas";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import {
  Checkbox,
  FormAlert,
  Honeypot,
  NETWORK_ERROR,
  RadioCards,
  SelectField,
  TextField,
  postJson,
  validate,
  type FieldErrors,
} from "@/components/ui/Form";

const DRAFT_KEY = "bcea_registration_draft_v1";

type Draft = {
  program_track: ProgramTrack | "";
  student_full_name: string;
  student_dob: string;
  current_grade_or_level: string;
  arabic_proficiency: "beginner" | "developing" | "intermediate" | "advanced";
  school_attending: string;
  guardian_full_name: string;
  email: string;
  phone_number: string;
  emergency_contact_name: string;
  emergency_contact_phone: string;
  has_siblings_enrolled: boolean;
  sibling_names: string;
  confidentiality_policy_accepted: boolean;
  media_photo_consent: boolean;
  newsletter_opt_in: boolean;
};

const INITIAL: Draft = {
  program_track: "",
  student_full_name: "",
  student_dob: "",
  current_grade_or_level: "",
  arabic_proficiency: "beginner",
  school_attending: "",
  guardian_full_name: "",
  email: "",
  phone_number: "",
  emergency_contact_name: "",
  emergency_contact_phone: "",
  has_siblings_enrolled: false,
  sibling_names: "",
  confidentiality_policy_accepted: false,
  media_photo_consent: false,
  newsletter_opt_in: true,
};

const STEP1 = RegistrationSubmissionSchema.pick({ program_track: true });
const STEP2 = RegistrationSubmissionSchema.pick({
  student_full_name: true,
  student_dob: true,
  current_grade_or_level: true,
  arabic_proficiency: true,
});
const STEP3 = RegistrationSubmissionSchema.pick({
  guardian_full_name: true,
  email: true,
  phone_number: true,
  emergency_contact_name: true,
  emergency_contact_phone: true,
});
const STEP4 = z.object({ confidentiality_policy_accepted: z.literal(true) });

const STEPS = [
  { en: "Program", ar: "البرنامج" },
  { en: "Student", ar: "الطالب" },
  { en: "Parent / Contact", ar: "ولي الأمر" },
  { en: "Consent", ar: "الموافقات" },
];

export function RegistrationWizard() {
  const { t } = useLocale();
  const params = useSearchParams();
  const initialTrack = params.get("track") ?? undefined;
  const initialGrade = params.get("grade") ?? "";
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<Draft>(() => {
    const valid = ["k12_arabic", "bc_high_school_credit", "islamic_studies", "adult_arabic"].includes(
      initialTrack ?? "",
    );
    return {
      ...INITIAL,
      program_track: valid ? (initialTrack as ProgramTrack) : "",
      current_grade_or_level: initialGrade,
    };
  });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [hp, setHp] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [globalErr, setGlobalErr] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<{ application_id: string; submitted_at: string } | null>(null);

  // Restore saved draft asynchronously after hydration
  useEffect(() => {
    const id = window.setTimeout(() => {
      try {
        const saved = localStorage.getItem(DRAFT_KEY);
        if (saved) {
          const parsed = JSON.parse(saved) as Partial<Draft>;
          setForm((prev) => ({
            ...prev,
            ...parsed,
            program_track: initialTrack ? prev.program_track : (parsed.program_track ?? prev.program_track),
          }));
        }
      } catch {
        /* ignore storage errors */
      }
    }, 0);
    return () => window.clearTimeout(id);
  }, [initialTrack]);

  // Auto-save draft
  useEffect(() => {
    if (receipt) return;
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(form));
    } catch {
      /* ignore */
    }
  }, [form, receipt]);

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined as unknown as { en: string; ar: string } }));
  };

  const nextStep = () => {
    setGlobalErr(null);
    const schema = step === 0 ? STEP1 : step === 1 ? STEP2 : STEP3;
    const v = validate(schema, form);
    if (!v.ok) {
      setErrors(v.errors);
      return;
    }
    setErrors({});
    setStep((s) => s + 1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setGlobalErr(null);
    const s4 = validate(STEP4, form);
    if (!s4.ok) {
      setErrors(s4.errors);
      return;
    }
    const full = validate(RegistrationSubmissionSchema, {
      ...form,
      guardian_full_name: form.guardian_full_name.trim() || null,
      school_attending: form.school_attending.trim() || undefined,
      sibling_names: form.sibling_names.trim() || undefined,
    });
    if (!full.ok) {
      setErrors(full.errors);
      return;
    }
    setSubmitting(true);
    const res = await postJson<{ application_id: string; submitted_at: string }>("/api/register", {
      ...full.data,
      company_website: hp,
    });
    setSubmitting(false);
    if (!res.ok) {
      setGlobalErr(t(NETWORK_ERROR));
      return;
    }
    try {
      localStorage.removeItem(DRAFT_KEY);
    } catch {
      /* ignore */
    }
    setReceipt({ application_id: res.data.application_id, submitted_at: res.data.submitted_at });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const downloadReceipt = () => {
    if (!receipt) return;
    const txt = [
      "BC Egyptian Academy — Registration Confirmation",
      `Reference ID: ${receipt.application_id}`,
      `Submitted: ${new Date(receipt.submitted_at).toLocaleString("en-CA")}`,
      `Program Track: ${form.program_track}`,
      `Student: ${form.student_full_name} (DOB: ${form.student_dob})`,
      `Grade / Level: ${form.current_grade_or_level}`,
      `Proficiency: ${form.arabic_proficiency}`,
      `Contact Email: ${form.email}`,
      `Phone: ${form.phone_number}`,
      `Sibling Discount Requested: ${form.has_siblings_enrolled ? "Yes" : "No"}`,
      `Media Photo Consent: ${form.media_photo_consent ? "Opted In" : "Opted Out"}`,
      "",
      "Campus: Invergarry Adult Education Centre, 12772 88 Ave, Surrey, BC V3W 3J9",
    ].join("\n");
    const blob = new Blob([txt], { type: "text/plain" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${receipt.application_id}.txt`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  if (receipt) {
    return (
      <div className="card mx-auto max-w-2xl p-8 md:p-10">
        <div className="text-center">
          <span className="mx-auto grid size-16 place-items-center rounded-full bg-emerald-50 text-emerald">
            <CheckCircle2 aria-hidden className="size-9" />
          </span>
          <p className="mt-5 text-xs font-bold uppercase tracking-[0.14em] text-emerald">
            {t("Application Received", "تم استلام طلب التسجيل")}
          </p>
          <h2 className="mt-2 font-display text-3xl font-extrabold text-nile">
            {t("Welcome to BC Egyptian Academy!", "أهلاً بكم في الأكاديمية المصرية!")}
          </h2>
          <p className="mt-3 text-sm text-ink-2">
            {t(
              "Please save your reference number below. Our admissions team will follow up with orientation Sunday details and tuition confirmation.",
              "يرجى حفظ الرقم المرجعي أدناه. سيتواصل فريق القبول معكم لتأكيد يوم الأحد التعريفي وتفاصيل الرسوم.",
            )}
          </p>
        </div>

        <dl className="mt-8 grid gap-3 rounded-2xl border border-sand bg-canvas p-5 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs font-semibold text-ink-2">{t("Reference Number", "الرقم المرجعي")}</dt>
            <dd className="mt-0.5 font-mono text-base font-bold text-nile">{receipt.application_id}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold text-ink-2">{t("Student Name", "اسم الطالب")}</dt>
            <dd className="mt-0.5 font-semibold text-nile">{form.student_full_name}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold text-ink-2">{t("Program Track", "المسار")}</dt>
            <dd className="mt-0.5 font-semibold text-nile">{form.program_track}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold text-ink-2">{t("Confirmation Email", "البريد الإلكتروني")}</dt>
            <dd className="mt-0.5 break-all font-semibold text-nile">{form.email}</dd>
          </div>
        </dl>

        <div className="no-print mt-7 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={downloadReceipt}
            className="inline-flex h-11 items-center gap-2 rounded-full bg-gold px-6 text-sm font-semibold text-nile transition hover:bg-nile hover:text-white"
          >
            <Download aria-hidden className="size-4" />
            {t("Download Receipt", "تنزيل الإيصال")}
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex h-11 items-center gap-2 rounded-full border border-sand px-5 text-sm font-semibold text-nile hover:border-gold"
          >
            <Printer aria-hidden className="size-4" />
            {t("Print Summary", "طباعة الملخص")}
          </button>
          <button
            type="button"
            onClick={() => {
              setReceipt(null);
              setForm(INITIAL);
              setStep(0);
            }}
            className="inline-flex h-11 items-center gap-2 rounded-full border border-sand px-5 text-sm font-semibold text-ink-2 hover:text-nile"
          >
            <RotateCcw aria-hidden className="size-4" />
            {t("Register another student", "تسجيل طالب آخر")}
          </button>
        </div>
      </div>
    );
  }

  const pct = Math.round(((step + 1) / STEPS.length) * 100);

  return (
    <form onSubmit={submit} noValidate className="card relative mx-auto max-w-3xl overflow-hidden">
      <Honeypot value={hp} onChange={setHp} />

      {/* Progress Bar */}
      <div className="bg-nile px-6 py-5 text-white md:px-8">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
          <span className="text-gold">
            {t(`Step ${step + 1} of ${STEPS.length}`, `الخطوة ${step + 1} من ${STEPS.length}`)} — {t(STEPS[step])}
          </span>
          <span className="text-white/70">{t("Auto-saved locally", "حفظ تلقائي محلي")}</span>
        </div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/15">
          <div
            className="h-full rounded-full bg-gold transition-all duration-500 ease-[cubic-bezier(.22,1,.36,1)]"
            style={{ width: `${pct}%` }}
          />
        </div>
        <div className="mt-4 hidden grid-cols-4 gap-2 sm:grid">
          {STEPS.map((s, i) => (
            <button
              key={s.en}
              type="button"
              disabled={i > step}
              onClick={() => i < step && setStep(i)}
              className={`rounded-lg py-1.5 text-center text-xs font-semibold transition ${
                i === step
                  ? "bg-white/15 text-white"
                  : i < step
                    ? "text-emerald-50 hover:bg-white/10"
                    : "text-white/40"
              }`}
            >
              {i + 1}. {t(s)}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-6 p-6 md:p-8">
        {globalErr && <FormAlert tone="error">{globalErr}</FormAlert>}

        {step === 0 && (
          <div className="animate-fade-up space-y-5">
            <h2 className="font-display text-2xl font-bold text-nile">
              {t("Choose Your Program Track", "اختر مسار البرنامج")}
            </h2>
            <RadioCards<ProgramTrack>
              name="program_track"
              legend={{ en: "Which program are you applying for?", ar: "ما البرنامج الذي ترغب بالتسجيل فيه؟" }}
              value={form.program_track}
              onChange={(v) => set("program_track", v)}
              error={errors.program_track}
              options={[
                {
                  value: "k12_arabic",
                  label: { en: "K–12 Arabic Program", ar: "العربية (روضة – ١٢)" },
                  description: { en: "First- or Second-Language streams (KG1–Grade 12).", ar: "مسار اللغة الأولى أو الثانية." },
                  icon: <BookOpen aria-hidden className="size-4 text-gold" />,
                },
                {
                  value: "bc_high_school_credit",
                  label: { en: "BC High School Credit", ar: "ساعات الثانوية المعتمدة" },
                  description: { en: "Grades 9–12 Ministry-approved Arabic credit.", ar: "الصفوف ٩–١٢ معتمد في BC." },
                  icon: <Award aria-hidden className="size-4 text-gold" />,
                },
                {
                  value: "islamic_studies",
                  label: { en: "Quran & Islamic Studies", ar: "القرآن والدراسات الإسلامية" },
                  description: { en: "Recitation, Tajweed, Seerah & character values.", ar: "التلاوة والتجويد والسيرة والقيم." },
                  icon: <HeartHandshake aria-hidden className="size-4 text-gold" />,
                },
                {
                  value: "adult_arabic",
                  label: { en: "Adult Arabic Program", ar: "العربية للكبار" },
                  description: { en: "Conversational & Quranic Arabic for adult learners.", ar: "المحادثة والعربية القرآنية للكبار." },
                  icon: <GraduationCap aria-hidden className="size-4 text-gold" />,
                },
              ]}
            />
          </div>
        )}

        {step === 1 && (
          <div className="animate-fade-up grid gap-5 sm:grid-cols-2">
            <h2 className="font-display text-2xl font-bold text-nile sm:col-span-2">
              {t("Student Details", "بيانات الطالب")}
            </h2>
            <TextField
              className="sm:col-span-2"
              required
              label={{ en: "Student Full Name", ar: "الاسم الكامل للطالب" }}
              value={form.student_full_name}
              onChange={(e) => set("student_full_name", e.target.value)}
              error={errors.student_full_name}
            />
            <TextField
              required
              type="date"
              label={{ en: "Date of Birth", ar: "تاريخ الميلاد" }}
              value={form.student_dob}
              onChange={(e) => set("student_dob", e.target.value)}
              error={errors.student_dob}
            />
            <TextField
              required
              label={{ en: "Current Grade or Level", ar: "الصف الدراسي الحالي" }}
              placeholder={{ en: "e.g., Grade 4 or Adult Beginner", ar: "مثال: الصف الرابع أو بالغ مبتدئ" }}
              value={form.current_grade_or_level}
              onChange={(e) => set("current_grade_or_level", e.target.value)}
              error={errors.current_grade_or_level}
            />
            <SelectField
              required
              label={{ en: "Current Arabic Proficiency", ar: "مستوى اللغة العربية الحالي" }}
              value={form.arabic_proficiency}
              onChange={(e) => set("arabic_proficiency", e.target.value as Draft["arabic_proficiency"])}
              error={errors.arabic_proficiency}
              options={[
                { value: "beginner", label: { en: "Beginner (starting fresh)", ar: "مبتدئ" } },
                { value: "developing", label: { en: "Developing (basic listening/letters)", ar: "متطور (فهم بسيط / حروف)" } },
                { value: "intermediate", label: { en: "Intermediate (reads short texts)", ar: "متوسط (يقرأ نصوصاً قصيرة)" } },
                { value: "advanced", label: { en: "Advanced / Heritage speaker", ar: "متقدم / متحدث أصلي" } },
              ]}
            />
            <TextField
              label={{ en: "Day School Attending (optional)", ar: "المدرسة الصباحية (اختياري)" }}
              placeholder={{ en: "Helpful for BC Credit students", ar: "مهم لطلاب الساعات المعتمدة" }}
              value={form.school_attending}
              onChange={(e) => set("school_attending", e.target.value)}
            />
          </div>
        )}

        {step === 2 && (
          <div className="animate-fade-up grid gap-5 sm:grid-cols-2">
            <h2 className="font-display text-2xl font-bold text-nile sm:col-span-2">
              {t("Parent / Guardian & Emergency Contact", "ولي الأمر وجهة الاتصال للطوارئ")}
            </h2>
            <TextField
              className="sm:col-span-2"
              label={{ en: "Parent / Guardian Full Name", ar: "اسم ولي الأمر الكامل" }}
              hint={{ en: "Required for students under 18.", ar: "مطلوب للطلاب دون ١٨ عاماً." }}
              value={form.guardian_full_name}
              onChange={(e) => set("guardian_full_name", e.target.value)}
            />
            <TextField
              required
              type="email"
              label={{ en: "Email Address", ar: "البريد الإلكتروني" }}
              value={form.email}
              onChange={(e) => set("email", e.target.value)}
              error={errors.email}
            />
            <TextField
              required
              type="tel"
              label={{ en: "Phone Number", ar: "رقم الهاتف" }}
              placeholder={{ en: "+1 778-555-0123", ar: "+1 778-555-0123" }}
              value={form.phone_number}
              onChange={(e) => set("phone_number", e.target.value)}
              error={errors.phone_number}
            />
            <TextField
              required
              label={{ en: "Emergency Contact Name", ar: "اسم جهة الاتصال للطوارئ" }}
              value={form.emergency_contact_name}
              onChange={(e) => set("emergency_contact_name", e.target.value)}
              error={errors.emergency_contact_name}
            />
            <TextField
              required
              type="tel"
              label={{ en: "Emergency Contact Phone", ar: "هاتف الطوارئ" }}
              value={form.emergency_contact_phone}
              onChange={(e) => set("emergency_contact_phone", e.target.value)}
              error={errors.emergency_contact_phone}
            />
            <div className="sm:col-span-2 space-y-3">
              <Checkbox
                checked={form.has_siblings_enrolled}
                onChange={(e) => set("has_siblings_enrolled", e.target.checked)}
                label={t("Registering siblings? Request Sibling Discount review", "تسجيل أكثر من أخ؟ اطلب مراجعة خصم الإخوة")}
                description={t("Let our office know if another child in your household is enrolled.", "أبلغ المكتب إذا كان لديك أبناء آخرون مسجلون في الأكاديمية.")}
              />
              {form.has_siblings_enrolled && (
                <TextField
                  label={{ en: "Sibling name(s)", ar: "أسماء الإخوة المسجلين" }}
                  value={form.sibling_names}
                  onChange={(e) => set("sibling_names", e.target.value)}
                />
              )}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="animate-fade-up space-y-4">
            <h2 className="font-display text-2xl font-bold text-nile">
              {t("Consent & Confidentiality Acknowledgment", "الموافقات وسياسة السرية")}
            </h2>
            <Checkbox
              checked={form.confidentiality_policy_accepted}
              onChange={(e) => set("confidentiality_policy_accepted", e.target.checked)}
              error={errors.confidentiality_policy_accepted}
              label={
                <>
                  {t("I accept the ", "أوافق على ")}
                  <Link href="/about/confidentiality" target="_blank" className="text-emerald underline">
                    {t("Confidentiality & Privacy Policy", "سياسة السرية والخصوصية")}
                  </Link>{" "}
                  *
                </>
              }
              description={t(
                "Required to submit your application and keep student records protected under BC PIPA.",
                "مطلوب لإرسال الطلب وحماية سجلات الطلاب.",
              )}
            />
            <Checkbox
              checked={form.media_photo_consent}
              onChange={(e) => set("media_photo_consent", e.target.checked)}
              label={t("Photo & Event Gallery Consent (Optional)", "الموافقة على الصور ومعرض الفعاليات (اختياري)")}
              description={t(
                "Leave unchecked to opt out of academy event photos and gallery displays. You may update this preference anytime.",
                "اتركه غير محدد لعدم الظهور في صور المعرض. يمكنك تعديل قرارك في أي وقت.",
              )}
            />
            <Checkbox
              checked={form.newsletter_opt_in}
              onChange={(e) => set("newsletter_opt_in", e.target.checked)}
              label={t("Send me the weekly Surrey Family Bulletin", "أرسل لي النشرة الأسبوعية لأسر سري")}
              description={t("Term dates, exam reminders and Arabic learning words. Unsubscribe anytime.", "مواعيد الفصول وتذكيرات الامتحانات وكلمة اليوم العربية.")}
            />
          </div>
        )}

        {/* Navigation Footer */}
        <div className="flex items-center justify-between gap-3 border-t border-sand pt-6">
          {step > 0 ? (
            <button
              type="button"
              onClick={() => setStep((s) => s - 1)}
              className="inline-flex h-11 items-center gap-2 rounded-full border border-sand px-5 text-sm font-semibold text-nile transition hover:border-gold"
            >
              <ArrowLeft aria-hidden className="rtl-flip size-4" />
              {t("Back", "السابق")}
            </button>
          ) : (
            <span />
          )}

          {step < 3 ? (
            <button
              type="button"
              onClick={nextStep}
              className="inline-flex h-12 items-center gap-2 rounded-full bg-gold px-7 text-sm font-semibold text-nile shadow-[var(--shadow-gold)] transition hover:-translate-y-0.5 hover:bg-gold-600 hover:text-white"
            >
              {t("Continue", "متابعة")}
              <ArrowRight aria-hidden className="rtl-flip size-4" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex h-12 items-center gap-2 rounded-full bg-emerald px-7 text-sm font-semibold text-white transition hover:bg-emerald-600 disabled:opacity-60"
            >
              {submitting && <Loader2 aria-hidden className="size-4 animate-spin" />}
              {t("Submit Registration", "إرسال طلب التسجيل")}
              <CheckCircle2 aria-hidden className="size-4" />
            </button>
          )}
        </div>
      </div>
    </form>
  );
}
