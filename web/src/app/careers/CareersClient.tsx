"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { Briefcase, CheckCircle2, FileText, Loader2, Mail, UploadCloud } from "lucide-react";
import { OPEN_POSITIONS } from "@/data/careers";
import { CareerSubmissionSchema, RESUME_MAX_BYTES } from "@/lib/schemas";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { Accordion } from "@/components/ui/Accordion";
import {
  Checkbox,
  FormAlert,
  Honeypot,
  SelectField,
  TextArea,
  TextField,
  postJson,
  validate,
  type FieldErrors,
} from "@/components/ui/Form";

export function CareersClient() {
  const { t } = useLocale();
  const fileRef = useRef<HTMLInputElement>(null);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [position, setPosition] = useState(OPEN_POSITIONS[0]?.title.en ?? "");
  const [years, setYears] = useState("2");
  const [certified, setCertified] = useState(false);
  const [cover, setCover] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [drag, setDrag] = useState(false);
  const [hp, setHp] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [resumeErr, setResumeErr] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [appId, setAppId] = useState("");

  const pickFile = (f: File | null) => {
    setResumeErr(null);
    if (!f) {
      setFile(null);
      return;
    }
    if (!/\.(pdf|docx?)$/i.test(f.name)) {
      setResumeErr(t("Please upload a PDF or Word (.doc/.docx) document.", "يرجى إرفاق ملف PDF أو Word (.doc/.docx)."));
      return;
    }
    if (f.size > RESUME_MAX_BYTES) {
      setResumeErr(t("File must be 5 MB or smaller.", "يجب ألا يتجاوز حجم الملف ٥ ميجابايت."));
      return;
    }
    setFile(f);
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const v = validate(CareerSubmissionSchema, {
      full_name: fullName,
      email,
      phone_number: phone,
      position_applied: position,
      bc_teaching_certified: certified,
      years_experience: Math.max(0, Number(years) || 0),
      cover_note: cover,
    });
    if (!v.ok) setErrors(v.errors);
    else setErrors({});
    if (!file) {
      setResumeErr(t("Please attach your resume (PDF or DOCX).", "يرجى إرفاق السيرة الذاتية (PDF أو DOCX)."));
      return;
    }
    if (!v.ok) return;

    setStatus("sending");
    const res = await postJson<{ applicant_id?: string; reference_id: string }>("/api/careers", {
      ...v.data,
      resume_filename: file.name,
      resume_size: file.size,
      company_website: hp,
    });
    if (!res.ok) {
      setStatus("error");
      return;
    }
    setAppId(res.data.reference_id);
    setStatus("done");
  };

  if (OPEN_POSITIONS.length === 0) {
    return (
      <div className="card mx-auto max-w-2xl p-8 text-center md:p-10">
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-canvas text-teal ring-1 ring-sand">
          <Briefcase aria-hidden className="size-7" />
        </span>
        <p className="mt-4 text-xs font-bold uppercase tracking-[0.14em] text-teal">
          {t("Faculty & Volunteer Opportunities", "فرص التدريس والتطوع")}
        </p>
        <h2 className="mt-2 font-display text-2xl font-bold text-nile">
          {t("No open positions at this time", "لا توجد وظائف شاغرة في الوقت الحالي")}
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-ink-2">
          {t(
            "All Sunday teaching and volunteer roles are currently filled. Please check back before the next term or reach out to our administration office if you would like to introduce yourself.",
            "جميع وظائف التدريس والتطوع مكتملة حالياً. يرجى المتابعة قبل بداية الفصل القادم أو التواصل مع إدارة الأكاديمية للتعريف بخبرتكم.",
          )}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/contact?topic=careers_volunteering"
            className="inline-flex h-11 items-center gap-2 rounded-full bg-gold px-6 text-sm font-semibold text-nile transition hover:bg-nile hover:text-white"
          >
            <Mail aria-hidden className="size-4" />
            {t("Contact the School Office", "تواصل مع إدارة المدرسة")}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-14">
      {/* Expandable Open Positions */}
      <div>
        <p className="eyebrow">
          <span aria-hidden className="h-px w-5 bg-current" />
          {t("Open Positions", "الوظائف المتاحة")}
        </p>
        <h2 className="mt-2 mb-6 font-display text-3xl font-bold text-nile">
          {t("Current Teaching & Volunteer Roles", "فرص التدريس والتطوع الحالية")}
        </h2>
        <Accordion
          defaultOpen={[OPEN_POSITIONS[0].id]}
          items={OPEN_POSITIONS.map((pos) => ({
            id: pos.id,
            title: t(pos.title),
            meta: t(pos.type),
            content: (
              <div className="space-y-4">
                <p>{t(pos.summary)}</p>
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-gold-600">
                      {t("Responsibilities", "المسؤوليات")}
                    </p>
                    <ul className="list-disc space-y-1 ps-5 text-sm">
                      {pos.responsibilities.map((r, i) => (
                        <li key={i}>{t(r)}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-gold-600">
                      {t("Qualifications", "المؤهلات")}
                    </p>
                    <ul className="list-disc space-y-1 ps-5 text-sm">
                      {pos.qualifications.map((q, i) => (
                        <li key={i}>{t(q)}</li>
                      ))}
                    </ul>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setPosition(pos.title.en);
                    document.getElementById("career-form")?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className="inline-flex h-9 items-center rounded-full bg-gold-100 px-4 text-xs font-bold text-nile transition hover:bg-gold"
                >
                  {t("Apply for this role ↓", "قدّم لهذه الوظيفة ↓")}
                </button>
              </div>
            ),
          }))}
        />
      </div>

      {/* Application & CV Upload Form */}
      <div id="career-form" className="scroll-mt-28">
        {status === "done" ? (
          <div className="card mx-auto max-w-2xl p-8 text-center">
            <CheckCircle2 aria-hidden className="mx-auto size-12 text-emerald" />
            <h3 className="mt-4 font-display text-2xl font-bold text-nile">
              {t("Application Received. Thank You!", "تم استلام طلبك. شكراً لك!")}
            </h3>
            <p className="mt-2 text-sm text-ink-2">
              {t(
                "Our academic leadership will review your CV and reach out for a conversation if your background matches an upcoming opening.",
                "ستراجع الإدارة الأكاديمية سيرتك الذاتية وتتواصل معك لإجراء مقابلة عند توفر الفرصة المناسبة.",
              )}
            </p>
            <p className="mt-4 font-mono text-sm font-bold text-nile">
              {t("Reference:", "الرقم المرجعي:")} {appId}
            </p>
          </div>
        ) : (
          <form onSubmit={onSubmit} noValidate className="card relative mx-auto max-w-3xl space-y-6 p-6 md:p-8">
            <Honeypot value={hp} onChange={setHp} />
            <div>
              <p className="eyebrow">
                <span aria-hidden className="h-px w-5 bg-current" />
                {t("Application Form", "نموذج التقديم")}
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold text-nile">
                {t("Submit Your Application & CV", "أرسل طلبك والسيرة الذاتية")}
              </h2>
            </div>

            {status === "error" && (
              <FormAlert tone="error">
                {t("Could not submit your application. Please verify your file and try again.", "تعذّر إرسال الطلب. يرجى التحقق من الملف والمحاولة مجدداً.")}
              </FormAlert>
            )}

            <div className="grid gap-5 sm:grid-cols-2">
              <TextField
                required
                label={{ en: "Full Name", ar: "الاسم الكامل" }}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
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
              <TextField
                required
                type="tel"
                label={{ en: "Phone Number", ar: "رقم الهاتف" }}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                error={errors.phone_number}
              />
              <SelectField
                required
                label={{ en: "Role Applying For", ar: "الوظيفة المطلوبة" }}
                value={position}
                onChange={(e) => setPosition(e.target.value)}
                options={OPEN_POSITIONS.map((p) => ({ value: p.title.en, label: p.title }))}
              />
              <TextField
                type="number"
                min={0}
                max={60}
                label={{ en: "Years of Teaching / Related Experience", ar: "سنوات الخبرة" }}
                value={years}
                onChange={(e) => setYears(e.target.value)}
                error={errors.years_experience}
              />
              <div className="flex items-end">
                <Checkbox
                  className="w-full"
                  checked={certified}
                  onChange={(e) => setCertified(e.target.checked)}
                  label={t("I hold BC Teaching Certification", "أحمل شهادة تدريس في كولومبيا البريطانية")}
                />
              </div>
            </div>

            {/* CV Dropzone */}
            <div>
              <p className="mb-1.5 text-sm font-semibold text-nile">
                {t("Resume / CV (PDF or DOCX, max 5 MB)", "السيرة الذاتية (PDF أو DOCX، بحد أقصى ٥ ميجابايت)")} *
              </p>
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDrag(true);
                }}
                onDragLeave={() => setDrag(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDrag(false);
                  pickFile(e.dataTransfer.files?.[0] ?? null);
                }}
                onClick={() => fileRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && fileRef.current?.click()}
                className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 text-center transition ${
                  drag
                    ? "border-gold bg-gold-100/50"
                    : resumeErr
                      ? "border-danger bg-danger-50/40"
                      : "border-sand bg-canvas/50 hover:border-gold"
                }`}
              >
                <input
                  ref={fileRef}
                  type="file"
                  accept=".pdf,.doc,.docx"
                  className="hidden"
                  onChange={(e) => pickFile(e.target.files?.[0] ?? null)}
                />
                {file ? (
                  <>
                    <FileText aria-hidden className="size-8 text-emerald" />
                    <p className="mt-2 font-semibold text-nile">{file.name}</p>
                    <p className="text-xs text-ink-2">{Math.round(file.size / 1024)} KB</p>
                  </>
                ) : (
                  <>
                    <UploadCloud aria-hidden className="size-8 text-gold" />
                    <p className="mt-2 text-sm font-semibold text-nile">
                      {t("Drag & drop your CV here, or click to browse", "اسحب السيرة الذاتية هنا أو اضغط لاختيار ملف")}
                    </p>
                    <p className="mt-1 text-xs text-ink-2">PDF, DOC, DOCX · {t("Up to 5 MB", "حتى ٥ ميجابايت")}</p>
                  </>
                )}
              </div>
              {resumeErr && (
                <p role="alert" className="mt-1.5 text-sm font-medium text-danger">
                  {resumeErr}
                </p>
              )}
            </div>

            <TextArea
              label={{ en: "Cover Note", ar: "رسالة تعريفية قصيرة" }}
              placeholder={{
                en: "Share your teaching philosophy, subjects you love and Sunday availability.",
                ar: "شاركنا أسلوبك التعليمي والمواد المفضلة وتوفرك أيام الأحد.",
              }}
              maxLength={3000}
              value={cover}
              onChange={(e) => setCover(e.target.value)}
              error={errors.cover_note}
            />

            <button
              type="submit"
              disabled={status === "sending"}
              className="inline-flex h-12 items-center gap-2 rounded-full bg-gold px-7 text-sm font-semibold text-nile shadow-[var(--shadow-gold)] transition hover:-translate-y-0.5 hover:bg-gold-600 hover:text-white disabled:opacity-60"
            >
              {status === "sending" && <Loader2 aria-hidden className="size-4 animate-spin" />}
              {t("Submit Application", "إرسال الطلب")}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
