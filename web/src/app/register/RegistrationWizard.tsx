"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  CreditCard,
  Download,
  Loader2,
  Plus,
  Printer,
  RotateCcw,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
} from "lucide-react";
import { z } from "zod";
import {
  MultiChildRegistrationSubmissionSchema,
  RegistrationAddressSchema,
  RegistrationChildSchema,
  RegistrationParentSchema,
  RegistrationPickupAdultSchema,
  type MultiChildRegistrationSubmission,
  type ProgramTrack,
} from "@/lib/schemas";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { siteConfig } from "@/config/siteConfig";
import { TokenText } from "@/components/ui/TokenText";
import {
  Checkbox,
  FormAlert,
  Honeypot,
  SelectField,
  TextArea,
  TextField,
  zodToFieldErrors,
  type FieldErrors,
} from "@/components/ui/Form";

const DRAFT_KEY = "bcea_registration_draft_v2";

type ParentDraft = {
  full_name: string;
  relationship: string;
  email: string;
  phone_number: string;
};

type PickupAdultDraft = {
  full_name: string;
  relationship: string;
  phone_number: string;
};

type ChildDraft = {
  id: string;
  full_name: string;
  dob: string;
  program_track: ProgramTrack | "";
  current_grade_or_level: string;
  arabic_proficiency: "beginner" | "developing" | "intermediate" | "advanced";
  school_attending: string;
  medical_or_allergy_notes: string;
  no_known_medical_conditions: boolean;
  photo_consent: "" | "yes" | "no";
};

type FamilyDraft = {
  parent1: ParentDraft;
  is_single_parent: boolean;
  parent2: ParentDraft;
  address: {
    street: string;
    city: string;
    province: string;
    postal_code: string;
  };
  pickup_adults: [PickupAdultDraft, PickupAdultDraft];
  children: ChildDraft[];
  confidentiality_policy_accepted: boolean;
  eces_waiver_accepted: boolean;
  emergency_medical_consent: boolean;
  newsletter_opt_in: boolean;
  payment_acknowledgment: boolean;
};

function makeEmptyChild(
  track: ProgramTrack | "" = "",
  grade = "",
  suffix = "1",
): ChildDraft {
  return {
    id: `child-${suffix}-${Math.random().toString(36).slice(2, 6)}`,
    full_name: "",
    dob: "",
    program_track: track,
    current_grade_or_level: grade,
    arabic_proficiency: "beginner",
    school_attending: "",
    medical_or_allergy_notes: "",
    no_known_medical_conditions: false,
    photo_consent: "",
  };
}

function createInitialDraft(initialTrack: ProgramTrack | "" = "", initialGrade = ""): FamilyDraft {
  return {
    parent1: { full_name: "", relationship: "Mother", email: "", phone_number: "" },
    is_single_parent: false,
    parent2: { full_name: "", relationship: "Father", email: "", phone_number: "" },
    address: { street: "", city: "Surrey", province: "BC", postal_code: "" },
    pickup_adults: [
      { full_name: "", relationship: "", phone_number: "" },
      { full_name: "", relationship: "", phone_number: "" },
    ],
    children: [makeEmptyChild(initialTrack, initialGrade, "1")],
    confidentiality_policy_accepted: false,
    eces_waiver_accepted: false,
    emergency_medical_consent: false,
    newsletter_opt_in: true,
    payment_acknowledgment: false,
  };
}

const STEP1_SCHEMA = z
  .object({
    parent1: RegistrationParentSchema,
    is_single_parent: z.boolean(),
    parent2: z.any().optional(),
    address: RegistrationAddressSchema,
    pickup_adults: z.array(RegistrationPickupAdultSchema).length(2),
  })
  .superRefine((data, ctx) => {
    if (!data.is_single_parent) {
      const p2 = RegistrationParentSchema.safeParse(data.parent2 ?? {});
      if (!p2.success) {
        for (const issue of p2.error.issues) {
          ctx.addIssue({
            code: "custom",
            path: ["parent2", ...issue.path],
            message: issue.message,
          });
        }
      }
    }
  });

const STEP2_SCHEMA = z
  .object({
    children: z.array(RegistrationChildSchema).min(1),
  })
  .superRefine((data, ctx) => {
    data.children.forEach((child, idx) => {
      if (!child.no_known_medical_conditions && child.medical_or_allergy_notes.trim().length === 0) {
        ctx.addIssue({
          code: "custom",
          path: ["children", idx, "medical_or_allergy_notes"],
          message: "medical_notes_required",
        });
      }
    });
  });

const STEP3_SCHEMA = z.object({
  confidentiality_policy_accepted: z.literal(true),
  eces_waiver_accepted: z.literal(true),
  emergency_medical_consent: z.literal(true),
});

const STEPS = [
  { en: "Family & Pick-Up", ar: "الأسرة والاستلام" },
  { en: "Children & Consent", ar: "الطلاب والموافقات" },
  { en: "Waivers & Policies", ar: "التعهدات والسياسات" },
  { en: "Payment & Submit", ar: "الدفع والإرسال" },
];

const TRACK_LABELS: Record<ProgramTrack, { en: string; ar: string }> = {
  k12_arabic: { en: "K–12 Arabic Program", ar: "برنامج العربية (روضة – ١٢)" },
  bc_high_school_credit: {
    en: "BC High School Credit (Grade 11 Arabic)",
    ar: "اللغة العربية للثانوية (معادلة الصف ١١ في BC)",
  },
  islamic_studies: { en: "Quran & Islamic Studies", ar: "القرآن والدراسات الإسلامية" },
  adult_arabic: { en: "Adult Arabic Program", ar: "برنامج العربية للكبار" },
};

const RELATIONSHIP_OPTIONS = [
  { value: "Mother", label: { en: "Mother", ar: "الأم" } },
  { value: "Father", label: { en: "Father", ar: "الأب" } },
  { value: "Legal Guardian", label: { en: "Legal Guardian", ar: "الوصي القانوني" } },
  { value: "Self (Adult Student)", label: { en: "Self (Adult Student)", ar: "طالب بالغ (نفسه)" } },
];

type ReceiptState = {
  application_id: string;
  submitted_at: string;
  mode: "live" | "preview";
  submission: MultiChildRegistrationSubmission;
};

export function RegistrationWizard() {
  const { t, locale } = useLocale();
  const params = useSearchParams();
  const initialTrackParam = params.get("track") ?? "";
  const initialGradeParam = params.get("grade") ?? "";
  const validTrack = (
    ["k12_arabic", "bc_high_school_credit", "islamic_studies", "adult_arabic"].includes(
      initialTrackParam,
    )
      ? (initialTrackParam as ProgramTrack)
      : ""
  ) as ProgramTrack | "";

  const [step, setStep] = useState(0);
  const [form, setForm] = useState<FamilyDraft>(() =>
    createInitialDraft(validTrack, initialGradeParam),
  );
  const [errors, setErrors] = useState<FieldErrors>({});
  const [hp, setHp] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [globalErr, setGlobalErr] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<ReceiptState | null>(null);

  useEffect(() => {
    const id = window.setTimeout(() => {
      try {
        const saved = localStorage.getItem(DRAFT_KEY);
        if (saved) {
          const parsed = JSON.parse(saved) as Partial<FamilyDraft>;
          setForm((prev) => ({
            ...prev,
            ...parsed,
            parent1: { ...prev.parent1, ...(parsed.parent1 ?? {}) },
            parent2: { ...prev.parent2, ...(parsed.parent2 ?? {}) },
            address: { ...prev.address, ...(parsed.address ?? {}) },
            pickup_adults:
              Array.isArray(parsed.pickup_adults) && parsed.pickup_adults.length === 2
                ? [
                    { ...prev.pickup_adults[0], ...parsed.pickup_adults[0] },
                    { ...prev.pickup_adults[1], ...parsed.pickup_adults[1] },
                  ]
                : prev.pickup_adults,
            children:
              Array.isArray(parsed.children) && parsed.children.length > 0
                ? parsed.children.map((c, idx) => ({
                    ...makeEmptyChild("", "", String(idx + 1)),
                    ...c,
                    photo_consent:
                      c.photo_consent === "yes" || c.photo_consent === "no" ? c.photo_consent : "",
                  }))
                : prev.children,
          }));
        }
      } catch {
        /* ignore draft restore errors */
      }
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  useEffect(() => {
    if (receipt) return;
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(form));
    } catch {
      /* ignore quota errors */
    }
  }, [form, receipt]);

  const clearError = (key: string) => {
    if (!errors[key]) return;
    setErrors((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const updateParent1 = (field: keyof ParentDraft, value: string) => {
    setForm((prev) => ({ ...prev, parent1: { ...prev.parent1, [field]: value } }));
    clearError(`parent1.${field}`);
  };

  const updateParent2 = (field: keyof ParentDraft, value: string) => {
    setForm((prev) => ({ ...prev, parent2: { ...prev.parent2, [field]: value } }));
    clearError(`parent2.${field}`);
  };

  const updateAddress = (field: keyof FamilyDraft["address"], value: string) => {
    setForm((prev) => ({ ...prev, address: { ...prev.address, [field]: value } }));
    clearError(`address.${field}`);
  };

  const updatePickup = (idx: 0 | 1, field: keyof PickupAdultDraft, value: string) => {
    setForm((prev) => {
      const nextPickup: [PickupAdultDraft, PickupAdultDraft] = [
        { ...prev.pickup_adults[0] },
        { ...prev.pickup_adults[1] },
      ];
      nextPickup[idx][field] = value;
      return { ...prev, pickup_adults: nextPickup };
    });
    clearError(`pickup_adults.${idx}.${field}`);
  };

  const updateChild = <K extends keyof ChildDraft>(idx: number, field: K, value: ChildDraft[K]) => {
    setForm((prev) => ({
      ...prev,
      children: prev.children.map((c, i) => (i === idx ? { ...c, [field]: value } : c)),
    }));
    clearError(`children.${idx}.${field}`);
  };

  const addChild = () => {
    setForm((prev) => ({
      ...prev,
      children: [...prev.children, makeEmptyChild("", "", String(prev.children.length + 1))],
    }));
  };

  const removeChild = (idx: number) => {
    if (form.children.length <= 1) return;
    setForm((prev) => ({
      ...prev,
      children: prev.children.filter((_, i) => i !== idx),
    }));
    setErrors({});
  };

  const mapZodErrorsWithCustom = (parsed: z.ZodError): FieldErrors => {
    const mapped = zodToFieldErrors(parsed);
    for (const issue of parsed.issues) {
      const key = issue.path.join(".");
      if (issue.message === "medical_notes_required") {
        mapped[key] = {
          en: "Please enter allergies/medical notes or check 'No known medical conditions'.",
          ar: "يرجى إدخال الملاحظات الصحية أو الحساسية، أو تحديد 'لا توجد حالات طبية معروفة'.",
        };
      } else if (key.endsWith(".photo_consent")) {
        mapped[key] = {
          en: "Please explicitly choose Yes or No for photo consent.",
          ar: "يرجى اختيار نعم أو لا لموافقة التصوير بشكل صريح.",
        };
      }
    }
    return mapped;
  };

  const validateCurrentStep = (targetStep: number): boolean => {
    setGlobalErr(null);
    if (targetStep === 0) {
      const r = STEP1_SCHEMA.safeParse({
        parent1: form.parent1,
        is_single_parent: form.is_single_parent,
        parent2: form.is_single_parent ? null : form.parent2,
        address: form.address,
        pickup_adults: form.pickup_adults,
      });
      if (!r.success) {
        setErrors(mapZodErrorsWithCustom(r.error));
        return false;
      }
    } else if (targetStep === 1) {
      const r = STEP2_SCHEMA.safeParse({ children: form.children });
      if (!r.success) {
        setErrors(mapZodErrorsWithCustom(r.error));
        return false;
      }
    } else if (targetStep === 2) {
      const r = STEP3_SCHEMA.safeParse({
        confidentiality_policy_accepted: form.confidentiality_policy_accepted,
        eces_waiver_accepted: form.eces_waiver_accepted,
        emergency_medical_consent: form.emergency_medical_consent,
      });
      if (!r.success) {
        setErrors(mapZodErrorsWithCustom(r.error));
        return false;
      }
    }
    setErrors({});
    return true;
  };

  const nextStep = () => {
    if (!validateCurrentStep(step)) return;
    setStep((s) => Math.min(3, s + 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const buildPayload = (): MultiChildRegistrationSubmission | null => {
    const candidate = {
      preferred_locale: locale,
      parent1: form.parent1,
      is_single_parent: form.is_single_parent,
      parent2: form.is_single_parent ? null : form.parent2,
      address: form.address,
      pickup_adults: form.pickup_adults,
      children: form.children.map((c) => ({
        full_name: c.full_name,
        dob: c.dob,
        program_track: c.program_track,
        current_grade_or_level: c.current_grade_or_level,
        arabic_proficiency: c.arabic_proficiency,
        school_attending: c.school_attending.trim() || undefined,
        medical_or_allergy_notes: c.medical_or_allergy_notes,
        no_known_medical_conditions: c.no_known_medical_conditions,
        photo_consent: c.photo_consent,
      })),
      confidentiality_policy_accepted: form.confidentiality_policy_accepted,
      eces_waiver_accepted: form.eces_waiver_accepted,
      emergency_medical_consent: form.emergency_medical_consent,
      payment_acknowledgment: form.payment_acknowledgment,
      newsletter_opt_in: form.newsletter_opt_in,
      company_website: hp,
    };

    const parsed = MultiChildRegistrationSubmissionSchema.safeParse(candidate);
    if (!parsed.success) {
      setErrors(mapZodErrorsWithCustom(parsed.error));
      return null;
    }
    return parsed.data;
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setGlobalErr(null);

    const payload = buildPayload();
    if (!payload) {
      setGlobalErr(
        t(
          "Please review all required registration fields and acknowledgments.",
          "يرجى مراجعة جميع الحقول والموافقات المطلوبة قبل الإرسال.",
        ),
      );
      return;
    }

    setSubmitting(true);
    let applicationId = `REG-${new Date().getUTCFullYear()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
    let submittedAt = new Date().toISOString();
    let mode: "live" | "preview" = "preview";

    try {
      const res = await fetch("/.netlify/functions/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.status === 404) {
        // Static local preview fallback when Netlify Functions are not mounted
        mode = "preview";
      } else {
        const data = (await res.json().catch(() => null)) as {
          ok?: boolean;
          mode?: "live" | "preview";
          application_id?: string;
          submitted_at?: string;
          error?: string;
          fieldErrors?: Record<string, string[]>;
        } | null;

        if (!res.ok || !data?.ok) {
          if (data?.fieldErrors) {
            const serverErrors: FieldErrors = {};
            for (const [k, msgs] of Object.entries(data.fieldErrors)) {
              serverErrors[k] = {
                en: msgs[0] || "Please check this field.",
                ar: msgs[0] || "يرجى مراجعة هذا الحقل.",
              };
            }
            setErrors(serverErrors);
          }
          setGlobalErr(
            data?.error ||
              t(
                "We could not complete your registration right now. Please check your details and try again.",
                "تعذّر إتمام التسجيل حالياً. يرجى التحقق من البيانات والمحاولة مرة أخرى.",
              ),
          );
          setSubmitting(false);
          return;
        }

        applicationId = data.application_id || applicationId;
        submittedAt = data.submitted_at || submittedAt;
        mode = data.mode ?? "live";
      }
    } catch {
      // Network unreachable in offline static preview
      mode = "preview";
    }

    // Optional MailerLite School Newsletter sync if parent opted in
    if (payload.newsletter_opt_in) {
      void fetch("/.netlify/functions/mailerlite-subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: payload.parent1.email,
          full_name: payload.parent1.full_name,
          preferred_locale: payload.preferred_locale,
          source_widget: "registration_wizard",
        }),
      }).catch(() => {});
    }

    try {
      const key = "bcea_submissions_v1";
      const raw = localStorage.getItem(key);
      const list = raw ? (JSON.parse(raw) as unknown[]) : [];
      list.unshift({
        collection: "register",
        application_id: applicationId,
        submitted_at: submittedAt,
        ...payload,
      });
      localStorage.setItem(key, JSON.stringify(list.slice(0, 200)));
      localStorage.removeItem(DRAFT_KEY);
    } catch {
      /* ignore */
    }

    setSubmitting(false);
    setReceipt({
      application_id: applicationId,
      submitted_at: submittedAt,
      mode,
      submission: payload,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const downloadReceipt = () => {
    if (!receipt) return;
    const { submission } = receipt;
    const lines = [
      "BC Egyptian Academy · Family Registration Confirmation",
      `Reference ID: ${receipt.application_id}`,
      `Submitted: ${new Date(receipt.submitted_at).toLocaleString("en-CA")}`,
      `Primary Parent / Guardian: ${submission.parent1.full_name} (${submission.parent1.relationship})`,
      `Email: ${submission.parent1.email} | Phone: ${submission.parent1.phone_number}`,
      submission.is_single_parent
        ? "Second Parent: Single-parent household"
        : `Second Parent: ${submission.parent2?.full_name ?? ""} (${submission.parent2?.phone_number ?? ""})`,
      `Address: ${submission.address.street}, ${submission.address.city}, ${submission.address.province} ${submission.address.postal_code}`,
      `Authorized Pick-Up #1: ${submission.pickup_adults[0].full_name} (${submission.pickup_adults[0].relationship}) · ${submission.pickup_adults[0].phone_number}`,
      `Authorized Pick-Up #2: ${submission.pickup_adults[1].full_name} (${submission.pickup_adults[1].relationship}) · ${submission.pickup_adults[1].phone_number}`,
      "",
      `Registered Children (${submission.children.length}):`,
      ...submission.children.map(
        (c, i) =>
          `  ${i + 1}. ${c.full_name} | DOB: ${c.dob} | Track: ${c.program_track} | Grade/Level: ${c.current_grade_or_level} | Proficiency: ${c.arabic_proficiency} | Photo Consent: ${c.photo_consent.toUpperCase()} | Medical: ${c.no_known_medical_conditions ? "No known medical conditions" : c.medical_or_allergy_notes}`,
      ),
      "",
      `School Newsletter Opt-In: ${submission.newsletter_opt_in ? "Yes" : "No"}`,
      "Payment Note: Official payment receipt is issued by BCEA administration upon payment confirmation.",
      `Campus: ${siteConfig.campus.full}`,
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${receipt.application_id}.txt`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  if (receipt) {
    const { submission } = receipt;
    return (
      <div className="card mx-auto max-w-3xl p-6 md:p-10">
        <div className="text-center">
          <span className="mx-auto grid size-16 place-items-center rounded-full bg-emerald-50 text-emerald">
            <CheckCircle2 aria-hidden className="size-9" />
          </span>
          <p className="mt-5 text-xs font-bold uppercase tracking-[0.14em] text-emerald">
            {t("Family Application Received", "تم استلام طلب التسجيل الأسري")}
          </p>
          <h2 className="mt-2 font-display text-2xl font-extrabold text-nile sm:text-3xl">
            {t("Welcome to BC Egyptian Academy!", "أهلاً بكم في الأكاديمية المصرية!")}
          </h2>
          <p className="mt-3 text-sm text-ink-2">
            {t(
              "Please save your reference ID below. Our admissions team will confirm class placement and issue an official payment receipt once tuition is processed.",
              "يرجى حفظ الرقم المرجعي أدناه. سيتواصل فريق القبول لتأكيد توزيع الفصول وإصدار إيصال دفع رسمي عند إتمام سداد الرسوم.",
            )}
          </p>
        </div>

        <dl className="mt-7 grid gap-3 rounded-2xl border border-sand bg-canvas p-5 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs font-semibold text-ink-2">{t("Reference Number", "الرقم المرجعي")}</dt>
            <dd className="mt-0.5 font-mono text-base font-bold text-nile">{receipt.application_id}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold text-ink-2">{t("Primary Parent / Guardian", "ولي الأمر الرئيسي")}</dt>
            <dd className="mt-0.5 font-semibold text-nile">{submission.parent1.full_name}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold text-ink-2">{t("Confirmation Email", "البريد الإلكتروني")}</dt>
            <dd className="mt-0.5 break-all font-semibold text-nile">{submission.parent1.email}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold text-ink-2">{t("School Newsletter", "النشرة المدرسية")}</dt>
            <dd className="mt-0.5 font-semibold text-nile">
              {submission.newsletter_opt_in ? t("Subscribed", "مشترك") : t("Not subscribed", "غير مشترك")}
            </dd>
          </div>
        </dl>

        <div className="mt-6 space-y-3">
          <h3 className="font-display text-base font-bold text-nile">
            {t(`Registered Children (${submission.children.length})`, `الطلاب المسجلون (${submission.children.length})`)}
          </h3>
          {submission.children.map((child, idx) => (
            <div
              key={`${child.full_name}-${idx}`}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sand bg-surface p-4 text-sm"
            >
              <div>
                <p className="font-bold text-nile">
                  {idx + 1}. {child.full_name}
                </p>
                <p className="mt-0.5 text-xs text-ink-2">
                  {t(TRACK_LABELS[child.program_track])} · {child.current_grade_or_level}
                </p>
              </div>
              <span
                className={`rounded-full px-3 py-1 text-xs font-bold ${
                  child.photo_consent === "yes"
                    ? "bg-emerald-50 text-emerald"
                    : "border border-danger/30 bg-danger-50 text-danger"
                }`}
              >
                {t("Photo Consent:", "موافقة التصوير:")}{" "}
                {child.photo_consent === "yes" ? t("Yes", "نعم") : t("No", "لا")}
              </span>
            </div>
          ))}
        </div>

        <div className="no-print mt-7 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={downloadReceipt}
            className="inline-flex h-11 items-center gap-2 rounded-full bg-gold px-6 text-sm font-semibold text-nile transition hover:bg-nile hover:text-white"
          >
            <Download aria-hidden className="size-4" />
            {t("Download Receipt (.txt)", "تنزيل الإيصال")}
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
              setForm(createInitialDraft());
              setStep(0);
            }}
            className="inline-flex h-11 items-center gap-2 rounded-full border border-sand px-5 text-sm font-semibold text-ink-2 hover:text-nile"
          >
            <RotateCcw aria-hidden className="size-4" />
            {t("Start Another Registration", "بدء تسجيل جديد")}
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
      <div className="bg-nile px-5 py-5 text-white md:px-8">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
          <span className="text-gold">
            {t(`Step ${step + 1} of ${STEPS.length}`, `الخطوة ${step + 1} من ${STEPS.length}`)} ·{" "}
            {t(STEPS[step])}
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

      <div className="space-y-6 p-5 md:p-8">
        {globalErr && <FormAlert tone="error">{globalErr}</FormAlert>}

        {/* STEP 1: FAMILY / PARENTS, ADDRESS & 2 PICK-UP ADULTS */}
        {step === 0 && (
          <div className="animate-fade-up space-y-7">
            <div>
              <h2 className="font-display text-2xl font-bold text-nile">
                {t("Parent / Guardian Information & Address", "بيانات الوالدين والعنوان السكني")}
              </h2>
              <p className="mt-1 text-xs text-ink-2">
                {t(
                  "Enter family contact details, residential address, and two authorized pick-up adults.",
                  "أدخل بيانات التواصل الأسري والعنوان السكني وبيانات شخصين مخوّلين لاستلام الأبناء.",
                )}
              </p>
            </div>

            {/* Parent 1 */}
            <div className="space-y-4 rounded-2xl border border-sand bg-canvas/50 p-4 sm:p-5">
              <div className="flex items-center gap-2">
                <Users aria-hidden className="size-4 text-teal" />
                <h3 className="font-display text-base font-bold text-nile">
                  {t("Parent / Guardian 1 (Primary Contact)", "ولي الأمر الأول (جهة الاتصال الرئيسية)")}
                </h3>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField
                  required
                  label={{ en: "Full Name", ar: "الاسم الكامل" }}
                  value={form.parent1.full_name}
                  onChange={(e) => updateParent1("full_name", e.target.value)}
                  error={errors["parent1.full_name"]}
                />
                <SelectField
                  required
                  label={{ en: "Relationship to Student(s)", ar: "صلة القرابة" }}
                  value={form.parent1.relationship}
                  onChange={(e) => updateParent1("relationship", e.target.value)}
                  error={errors["parent1.relationship"]}
                  options={RELATIONSHIP_OPTIONS}
                />
                <TextField
                  required
                  type="email"
                  label={{ en: "Email Address", ar: "البريد الإلكتروني" }}
                  value={form.parent1.email}
                  onChange={(e) => updateParent1("email", e.target.value)}
                  error={errors["parent1.email"]}
                />
                <TextField
                  required
                  type="tel"
                  label={{ en: "Phone Number", ar: "رقم الهاتف" }}
                  placeholder={{ en: "+1 778-555-0123", ar: "+1 778-555-0123" }}
                  value={form.parent1.phone_number}
                  onChange={(e) => updateParent1("phone_number", e.target.value)}
                  error={errors["parent1.phone_number"]}
                />
              </div>
            </div>

            {/* Single Parent Toggle + Parent 2 */}
            <div className="space-y-4 rounded-2xl border border-sand bg-canvas/50 p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-base font-bold text-nile">
                  {t("Parent / Guardian 2", "ولي الأمر الثاني")}
                </h3>
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-sand bg-surface px-3 py-1.5 text-xs font-semibold text-nile">
                  <input
                    type="checkbox"
                    checked={form.is_single_parent}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, is_single_parent: e.target.checked }));
                      clearError("parent2.full_name");
                      clearError("parent2.relationship");
                      clearError("parent2.email");
                      clearError("parent2.phone_number");
                    }}
                    className="size-4 accent-emerald"
                  />
                  {t("Single-parent household (N/A)", "أسرة ذات ولي أمر واحد (لا ينطبق)")}
                </label>
              </div>

              {!form.is_single_parent && (
                <div className="grid gap-4 sm:grid-cols-2">
                  <TextField
                    required
                    label={{ en: "Full Name", ar: "الاسم الكامل" }}
                    value={form.parent2.full_name}
                    onChange={(e) => updateParent2("full_name", e.target.value)}
                    error={errors["parent2.full_name"]}
                  />
                  <SelectField
                    required
                    label={{ en: "Relationship", ar: "صلة القرابة" }}
                    value={form.parent2.relationship}
                    onChange={(e) => updateParent2("relationship", e.target.value)}
                    error={errors["parent2.relationship"]}
                    options={RELATIONSHIP_OPTIONS}
                  />
                  <TextField
                    required
                    type="email"
                    label={{ en: "Email Address", ar: "البريد الإلكتروني" }}
                    value={form.parent2.email}
                    onChange={(e) => updateParent2("email", e.target.value)}
                    error={errors["parent2.email"]}
                  />
                  <TextField
                    required
                    type="tel"
                    label={{ en: "Phone Number", ar: "رقم الهاتف" }}
                    value={form.parent2.phone_number}
                    onChange={(e) => updateParent2("phone_number", e.target.value)}
                    error={errors["parent2.phone_number"]}
                  />
                </div>
              )}
            </div>

            {/* Residential Address */}
            <div className="space-y-4 rounded-2xl border border-sand bg-canvas/50 p-4 sm:p-5">
              <h3 className="font-display text-base font-bold text-nile">
                {t("Residential Address", "عنوان السكن")}
              </h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField
                  className="sm:col-span-2"
                  required
                  label={{ en: "Street Address", ar: "العنوان التفصيلي (الشارع)" }}
                  placeholder={{ en: "e.g., 12772 88 Ave", ar: "مثال: 12772 88 Ave" }}
                  value={form.address.street}
                  onChange={(e) => updateAddress("street", e.target.value)}
                  error={errors["address.street"]}
                />
                <TextField
                  required
                  label={{ en: "City", ar: "المدينة" }}
                  value={form.address.city}
                  onChange={(e) => updateAddress("city", e.target.value)}
                  error={errors["address.city"]}
                />
                <div className="grid grid-cols-2 gap-3">
                  <TextField
                    required
                    label={{ en: "Province", ar: "المقاطعة" }}
                    value={form.address.province}
                    onChange={(e) => updateAddress("province", e.target.value)}
                    error={errors["address.province"]}
                  />
                  <TextField
                    required
                    label={{ en: "Postal Code", ar: "الرمز البريدي" }}
                    placeholder={{ en: "V3W 3J9", ar: "V3W 3J9" }}
                    value={form.address.postal_code}
                    onChange={(e) => updateAddress("postal_code", e.target.value)}
                    error={errors["address.postal_code"]}
                  />
                </div>
              </div>
            </div>

            {/* 2 Authorized Pick-Up Adults */}
            <div className="space-y-4 rounded-2xl border border-sand bg-canvas/50 p-4 sm:p-5">
              <div>
                <h3 className="font-display text-base font-bold text-nile">
                  {t("2 Authorized Pick-Up Adults (Required)", "شخصان بالغان مخوّلان بالاستلام (مطلوب)")}
                </h3>
                <p className="mt-0.5 text-xs text-ink-2">
                  {t(
                    "For student safety, list two adults authorized to pick up your child(ren) and serve as emergency backups.",
                    "لضمان سلامة الطلاب، يرجى إدخال بيانات شخصين بالغين مخوّلين بالاستلام والطوارئ.",
                  )}
                </p>
              </div>

              {[0, 1].map((idx) => {
                const i = idx as 0 | 1;
                return (
                  <div key={i} className="rounded-xl border border-sand bg-surface p-4">
                    <p className="mb-3 text-xs font-bold uppercase tracking-wider text-teal">
                      {t(`Authorized Adult #${i + 1}`, `الشخص المخوّل رقم ${i + 1}`)}
                    </p>
                    <div className="grid gap-3 sm:grid-cols-3">
                      <TextField
                        required
                        label={{ en: "Full Name", ar: "الاسم الكامل" }}
                        value={form.pickup_adults[i].full_name}
                        onChange={(e) => updatePickup(i, "full_name", e.target.value)}
                        error={errors[`pickup_adults.${i}.full_name`]}
                      />
                      <TextField
                        required
                        label={{ en: "Relationship", ar: "صلة القرابة" }}
                        placeholder={{ en: "e.g., Aunt, Uncle, Mother", ar: "مثال: خالة، عم، الأب" }}
                        value={form.pickup_adults[i].relationship}
                        onChange={(e) => updatePickup(i, "relationship", e.target.value)}
                        error={errors[`pickup_adults.${i}.relationship`]}
                      />
                      <TextField
                        required
                        type="tel"
                        label={{ en: "Phone Number", ar: "رقم الهاتف" }}
                        value={form.pickup_adults[i].phone_number}
                        onChange={(e) => updatePickup(i, "phone_number", e.target.value)}
                        error={errors[`pickup_adults.${i}.phone_number`]}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP 2: CHILDREN (+ ADD ANOTHER CHILD) + MEDICAL + EXPLICIT YES/NO PHOTO CONSENT */}
        {step === 1 && (
          <div className="animate-fade-up space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl font-bold text-nile">
                  {t("Student Details, Medical & Photo Consent", "بيانات الطلاب والحالة الصحية وموافقة التصوير")}
                </h2>
                <p className="mt-1 text-xs text-ink-2">
                  {t(
                    "Register all children in one submission. Each child requires medical info and an explicit Yes or No photo consent.",
                    "سجّل جميع الأبناء في طلب واحد. يتطلب كل طالب إدخال الملاحظات الصحية واختياراً صريحاً (نعم أو لا) لموافقة التصوير.",
                  )}
                </p>
              </div>
              <button
                type="button"
                onClick={addChild}
                className="inline-flex h-10 items-center gap-1.5 rounded-full bg-nile px-4 text-xs font-bold text-gold transition hover:bg-teal hover:text-white"
              >
                <Plus aria-hidden className="size-4" />
                {t("+ Add Another Child", "+ إضافة طالب آخر")}
              </button>
            </div>

            {form.children.map((child, idx) => (
              <div
                key={child.id}
                className="space-y-4 rounded-2xl border border-sand bg-canvas/50 p-4 sm:p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sand pb-3">
                  <h3 className="flex items-center gap-2 font-display text-lg font-bold text-nile">
                    <UserPlus aria-hidden className="size-4 text-gold-600" />
                    {t(`Child #${idx + 1}`, `الطالب رقم ${idx + 1}`)}
                    {child.full_name.trim() ? `: ${child.full_name.trim()}` : ""}
                  </h3>
                  {form.children.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeChild(idx)}
                      className="inline-flex items-center gap-1 rounded-full border border-danger/30 bg-danger-50 px-3 py-1 text-xs font-bold text-danger hover:bg-danger hover:text-white"
                    >
                      <Trash2 aria-hidden className="size-3.5" />
                      {t("Remove Child", "حذف الطالب")}
                    </button>
                  )}
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <TextField
                    required
                    label={{ en: "Child Full Name", ar: "الاسم الكامل للطالب" }}
                    value={child.full_name}
                    onChange={(e) => updateChild(idx, "full_name", e.target.value)}
                    error={errors[`children.${idx}.full_name`]}
                  />
                  <TextField
                    required
                    type="date"
                    label={{ en: "Date of Birth", ar: "تاريخ الميلاد" }}
                    value={child.dob}
                    onChange={(e) => updateChild(idx, "dob", e.target.value)}
                    error={errors[`children.${idx}.dob`]}
                  />
                  <SelectField
                    required
                    label={{ en: "Program Track", ar: "مسار البرنامج" }}
                    placeholder={{ en: "Select a program track", ar: "اختر مسار البرنامج" }}
                    value={child.program_track}
                    onChange={(e) =>
                      updateChild(idx, "program_track", e.target.value as ProgramTrack)
                    }
                    error={errors[`children.${idx}.program_track`]}
                    options={[
                      { value: "k12_arabic", label: TRACK_LABELS.k12_arabic },
                      { value: "bc_high_school_credit", label: TRACK_LABELS.bc_high_school_credit },
                      { value: "islamic_studies", label: TRACK_LABELS.islamic_studies },
                      { value: "adult_arabic", label: TRACK_LABELS.adult_arabic },
                    ]}
                  />
                  <TextField
                    required
                    label={{ en: "Current Grade or Level", ar: "الصف الدراسي الحالي" }}
                    placeholder={{ en: "e.g., Grade 4 or KG2", ar: "مثال: الصف الرابع أو الروضة" }}
                    value={child.current_grade_or_level}
                    onChange={(e) => updateChild(idx, "current_grade_or_level", e.target.value)}
                    error={errors[`children.${idx}.current_grade_or_level`]}
                  />
                  <SelectField
                    required
                    label={{ en: "Current Arabic Proficiency", ar: "مستوى اللغة العربية الحالي" }}
                    value={child.arabic_proficiency}
                    onChange={(e) =>
                      updateChild(
                        idx,
                        "arabic_proficiency",
                        e.target.value as ChildDraft["arabic_proficiency"],
                      )
                    }
                    error={errors[`children.${idx}.arabic_proficiency`]}
                    options={[
                      { value: "beginner", label: { en: "Beginner (starting fresh)", ar: "مبتدئ" } },
                      {
                        value: "developing",
                        label: { en: "Developing (basic listening/letters)", ar: "متطور (فهم بسيط / حروف)" },
                      },
                      {
                        value: "intermediate",
                        label: { en: "Intermediate (reads short texts)", ar: "متوسط (يقرأ نصوصاً قصيرة)" },
                      },
                      {
                        value: "advanced",
                        label: { en: "Advanced / Heritage speaker", ar: "متقدم / متحدث أصلي" },
                      },
                    ]}
                  />
                  <TextField
                    label={{ en: "Day School Attending (optional)", ar: "المدرسة الصباحية (اختياري)" }}
                    placeholder={{ en: "Helpful for BC Credit students", ar: "مهم لطلاب الساعات المعتمدة" }}
                    value={child.school_attending}
                    onChange={(e) => updateChild(idx, "school_attending", e.target.value)}
                  />
                </div>

                {/* Health / Allergies */}
                <div className="space-y-3 rounded-xl border border-sand bg-surface p-4">
                  <Checkbox
                    checked={child.no_known_medical_conditions}
                    onChange={(e) =>
                      updateChild(idx, "no_known_medical_conditions", e.target.checked)
                    }
                    label={t(
                      "No known medical conditions or allergies",
                      "لا توجد حالات طبية أو حساسية معروفة",
                    )}
                  />
                  <TextArea
                    required={!child.no_known_medical_conditions}
                    label={{
                      en: "Medical, Allergy & EpiPen Notes",
                      ar: "الملاحظات الصحية والحساسية (أو EpiPen)",
                    }}
                    placeholder={{
                      en: "List any food/nut allergies, asthma, medications, or learning accommodations.",
                      ar: "اذكر أي حساسية غذائية أو ربو أو أدوية أو احتياجات خاصة.",
                    }}
                    value={child.medical_or_allergy_notes}
                    onChange={(e) => updateChild(idx, "medical_or_allergy_notes", e.target.value)}
                    error={errors[`children.${idx}.medical_or_allergy_notes`]}
                  />
                </div>

                {/* Required Explicit Yes/No Photo Consent */}
                <fieldset
                  aria-describedby={
                    errors[`children.${idx}.photo_consent`]
                      ? `photo-consent-err-${idx}`
                      : undefined
                  }
                  className={`rounded-xl border bg-surface p-4 ${
                    errors[`children.${idx}.photo_consent`] ? "border-danger" : "border-sand"
                  }`}
                >
                  <legend className="px-1 text-sm font-bold text-nile">
                    {t(
                      "Photo & Event Media Consent (Required Choice)",
                      "موافقة التصوير والفعاليات (اختيار إلزامي)",
                    )}{" "}
                    <span className="text-danger">*</span>
                  </legend>
                  <p className="mt-1 text-xs text-ink-2">
                    {t(
                      "Please choose Yes or No explicitly. Selecting No places this child on the teacher 'No photos' classroom list.",
                      "يرجى اختيار نعم أو لا بوضوح. اختيار 'لا' يُدرج الطالب في قائمة المعلم لعدم التصوير.",
                    )}
                  </p>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <label
                      className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 text-xs transition ${
                        child.photo_consent === "yes"
                          ? "border-emerald bg-emerald-50/70 font-semibold text-nile"
                          : "border-sand bg-canvas/50 text-ink-2 hover:border-gold"
                      }`}
                    >
                      <input
                        type="radio"
                        name={`photo_consent_${child.id}`}
                        value="yes"
                        checked={child.photo_consent === "yes"}
                        onChange={() => updateChild(idx, "photo_consent", "yes")}
                        className="mt-0.5 size-4 accent-emerald"
                      />
                      <span>
                        <strong className="block text-nile">{t("Yes, I grant photo consent", "نعم، أوافق على التصوير")}</strong>
                        {t(
                          "May appear in BCEA school photos, awards & gallery.",
                          "يمكن الظهور في صور المدرسة والتكريم والمعرض.",
                        )}
                      </span>
                    </label>
                    <label
                      className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 text-xs transition ${
                        child.photo_consent === "no"
                          ? "border-nile bg-nile/5 font-semibold text-nile"
                          : "border-sand bg-canvas/50 text-ink-2 hover:border-gold"
                      }`}
                    >
                      <input
                        type="radio"
                        name={`photo_consent_${child.id}`}
                        value="no"
                        checked={child.photo_consent === "no"}
                        onChange={() => updateChild(idx, "photo_consent", "no")}
                        className="mt-0.5 size-4 accent-nile"
                      />
                      <span>
                        <strong className="block text-nile">{t("No, do not photograph", "لا، لا أوافق على التصوير")}</strong>
                        {t(
                          "Excluded from event photos & listed as NO PHOTOS for teachers.",
                          "يُستثنى من التصوير ويُدرج في قائمة عدم التصوير.",
                        )}
                      </span>
                    </label>
                  </div>
                  {errors[`children.${idx}.photo_consent`] && (
                    <p
                      id={`photo-consent-err-${idx}`}
                      role="alert"
                      className="mt-2 flex items-center gap-1.5 text-sm font-medium text-danger"
                    >
                      <AlertCircle aria-hidden className="size-4 shrink-0" />
                      {t(errors[`children.${idx}.photo_consent`])}
                    </p>
                  )}
                </fieldset>
              </div>
            ))}

            <button
              type="button"
              onClick={addChild}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-gold/60 bg-gold-100/20 text-sm font-bold text-nile transition hover:border-gold hover:bg-gold-100/45"
            >
              <Plus aria-hidden className="size-4 text-gold-600" />
              {t("+ Add Another Child to This Family Application", "+ إضافة طالب آخر لنفس طلب الأسرة")}
            </button>
          </div>
        )}

        {/* STEP 3: ECES WAIVERS, SCHOOL POLICIES & SCHOOL NEWSLETTER */}
        {step === 2 && (
          <div className="animate-fade-up space-y-4">
            <div className="flex items-start gap-3">
              <ShieldCheck aria-hidden className="mt-1 size-6 shrink-0 text-emerald" />
              <div>
                <h2 className="font-display text-2xl font-bold text-nile">
                  {t("ECES Waivers, School Policies & Newsletter", "التعهدات المدرسية والسياسات والنشرة")}
                </h2>
                <p className="mt-1 text-xs text-ink-2">
                  {t(
                    "Please review and accept the Egyptian Cultural & Educational Society (ECES) waivers and school policies below.",
                    "يرجى مراجعة والموافقة على تعهدات الجمعية المصرية الثقافية والتعليمية (ECES) وسياسات المدرسة أدناه.",
                  )}
                </p>
              </div>
            </div>

            <Checkbox
              checked={form.confidentiality_policy_accepted}
              onChange={(e) => {
                setForm((prev) => ({ ...prev, confidentiality_policy_accepted: e.target.checked }));
                clearError("confidentiality_policy_accepted");
              }}
              error={errors.confidentiality_policy_accepted}
              label={
                <>
                  {t("I accept the ", "أوافق على ")}
                  <Link
                    href="/about/confidentiality"
                    target="_blank"
                    className="text-emerald underline"
                  >
                    {t("Confidentiality & Privacy Policy", "سياسة السرية والخصوصية")}
                  </Link>{" "}
                  *
                </>
              }
              description={t(
                "Required to protect student and family records under BC PIPA.",
                "مطلوب لحماية سجلات الطلاب والأسر وفق قانون الخصوصية في كولومبيا البريطانية.",
              )}
            />

            <Checkbox
              checked={form.eces_waiver_accepted}
              onChange={(e) => {
                setForm((prev) => ({ ...prev, eces_waiver_accepted: e.target.checked }));
                clearError("eces_waiver_accepted");
              }}
              error={errors.eces_waiver_accepted}
              label={t(
                "I accept the ECES & BCEA Liability Waiver and Code of Conduct *",
                "أوافق على إقرار المسؤولية وميثاق السلوك لجمعية ECES والأكاديمية *",
              )}
              description={t(
                "Applies to Sunday campus attendance at Invergarry Adult Education Centre and school-supervised activities.",
                "ينطبق على الحضور أيام الأحد في مركز إنفرغاري والأنشطة المدرسية بإشراف الأكاديمية.",
              )}
            />

            <Checkbox
              checked={form.emergency_medical_consent}
              onChange={(e) => {
                setForm((prev) => ({ ...prev, emergency_medical_consent: e.target.checked }));
                clearError("emergency_medical_consent");
              }}
              error={errors.emergency_medical_consent}
              label={t(
                "Emergency Medical Care Authorization *",
                "التفويض بالرعاية الطبية في حالات الطوارئ *",
              )}
              description={t(
                "Authorizes BCEA staff to seek urgent medical care or call 911 if a parent/guardian cannot be reached immediately.",
                "يفوّض إدارة الأكاديمية بطلب الرعاية الطبية العاجلة أو الاتصال بـ 911 عند تعذر الوصول الفوري لولي الأمر.",
              )}
            />

            <Checkbox
              checked={form.newsletter_opt_in}
              onChange={(e) => setForm((prev) => ({ ...prev, newsletter_opt_in: e.target.checked }))}
              label={t("Subscribe to the School Newsletter", "الاشتراك في النشرة المدرسية")}
              description={t(
                "Receive term dates, exam reminders, and school announcements. Unsubscribe anytime.",
                "استلم مواعيد الفصول وتذكيرات الامتحانات وإعلانات المدرسة. يمكنك إلغاء الاشتراك في أي وقت.",
              )}
            />
          </div>
        )}

        {/* STEP 4: PAYMENT INSTRUCTIONS & SUBMISSION SUMMARY */}
        {step === 3 && (
          <div className="animate-fade-up space-y-5">
            <div className="flex items-start gap-3">
              <CreditCard aria-hidden className="mt-1 size-6 shrink-0 text-gold-600" />
              <div>
                <h2 className="font-display text-2xl font-bold text-nile">
                  {t("Review & Payment Instructions", "المراجعة وتعليمات السداد")}
                </h2>
                <p className="mt-1 text-xs text-ink-2">
                  {t(
                    "Confirm your family registration summary and payment instructions below.",
                    "راجع ملخص تسجيل أسرتك وتعليمات سداد الرسوم أدناه قبل الإرسال.",
                  )}
                </p>
              </div>
            </div>

            {/* Family & Children Summary */}
            <div className="rounded-2xl border border-sand bg-canvas/60 p-4 text-sm sm:p-5">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-semibold text-ink-2">{t("Primary Parent", "ولي الأمر الرئيسي")}</p>
                  <p className="font-bold text-nile">{form.parent1.full_name}</p>
                  <p className="text-xs text-ink-2">{form.parent1.email}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-ink-2">{t("Residential Address", "العنوان")}</p>
                  <p className="font-semibold text-nile">
                    {form.address.street}, {form.address.city}, {form.address.province}{" "}
                    {form.address.postal_code}
                  </p>
                </div>
              </div>

              <div className="mt-4 border-t border-sand pt-3">
                <p className="mb-2 text-xs font-bold uppercase tracking-wider text-teal">
                  {t(`Children (${form.children.length})`, `الأبناء (${form.children.length})`)}
                </p>
                <ul className="space-y-2">
                  {form.children.map((c, idx) => (
                    <li
                      key={c.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-sand bg-surface px-3 py-2 text-xs"
                    >
                      <span className="font-bold text-nile">
                        {idx + 1}. {c.full_name} ({c.current_grade_or_level})
                      </span>
                      <span className="font-semibold text-teal">
                        {c.program_track ? t(TRACK_LABELS[c.program_track]) : ""} ·{" "}
                        {t("Photo:", "التصوير:")}{" "}
                        {c.photo_consent === "yes" ? t("Yes", "نعم") : t("No", "لا")}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Payment Instructions Box */}
            <div className="space-y-3 rounded-2xl border border-gold/45 bg-gold-100/35 p-5 text-sm">
              <h3 className="font-display text-base font-bold text-nile">
                {t("Tuition & Payment Instructions", "تعليمات سداد الرسوم الدراسية")}
              </h3>
              <p className="text-xs leading-relaxed text-ink-2">
                {t(
                  "Tuition rates and sibling discounts are confirmed by our admissions office (",
                  "يتم تأكيد الرسوم الدراسية وخصم الإخوة من خلال مكتب القبول (",
                )}
                <TokenText k="TUITION_K12_ANNUAL" />
                {t(").", ").")}
              </p>
              <ul className="list-disc space-y-1.5 ps-5 text-xs text-nile">
                <li>
                  <strong>{t("Interac e-Transfer:", "التحويل الإلكتروني (Interac e-Transfer):")}</strong>{" "}
                  {siteConfig.tokens.CONTACT_EMAIL.value ?? "administration@bcegyptianacademy.org"}{" "}
                  {t(
                    "(Include your Reference ID and student name(s) in the memo.)",
                    "(يرجى كتابة الرقم المرجعي وأسماء الطلاب في ملاحظات التحويل.)",
                  )}
                </li>
                <li>
                  <strong>{t("Cheque or In-Person:", "شيك أو حضورياً:")}</strong>{" "}
                  {t(
                    "Payable to BC Egyptian Academy at Sunday check-in (Invergarry Adult Education Centre).",
                    "باسم الأكاديمية المصرية في كولومبيا البريطانية عند الحضور يوم الأحد في مركز إنفرغاري.",
                  )}
                </li>
                <li>
                  <strong>{t("Official Payment Receipt:", "إيصال دفع رسمي:")}</strong>{" "}
                  {t(
                    "An official payment receipt is issued by the academy office once tuition is confirmed.",
                    "يصدر مكتب الأكاديمية إيصال دفع رسمي فور تأكيد استلام الرسوم.",
                  )}
                </li>
              </ul>
            </div>

            <Checkbox
              checked={form.payment_acknowledgment}
              onChange={(e) => {
                setForm((prev) => ({ ...prev, payment_acknowledgment: e.target.checked }));
                clearError("payment_acknowledgment");
              }}
              error={errors.payment_acknowledgment}
              label={t(
                "I acknowledge the tuition payment instructions and understand my registration is finalized upon office payment confirmation *",
                "أقرّ بالاطلاع على تعليمات السداد وأفهم أن التسجيل يكتمل بعد تأكيد سداد الرسوم مع الإدارة *",
              )}
            />
          </div>
        )}

        {/* Navigation Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-sand pt-6">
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
              {t("Submit Family Registration", "إرسال طلب تسجيل الأسرة")}
              <CheckCircle2 aria-hidden className="size-4" />
            </button>
          )}
        </div>
      </div>
    </form>
  );
}
