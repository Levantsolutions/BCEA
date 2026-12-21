"use client";

import { useState } from "react";
import { ArrowRight, Loader2, MailCheck } from "lucide-react";
import { NewsletterSubmissionSchema, type SubscriberSegment } from "@/lib/schemas";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import type { BilingualText } from "@/lib/i18n/locale";
import { Honeypot, validate, type FieldErrors } from "@/components/ui/Form";

export const SEGMENTS: { value: SubscriberSegment; label: BilingualText }[] = [
  { value: "parent_k12", label: { en: "Parent · K–12", ar: "ولي أمر · روضة–١٢" } },
  {
    value: "hs_credit_student",
    label: { en: "Grade 11 BC Arabic Credit Student", ar: "طالب معادلة العربية للصف ١١" },
  },
  { value: "adult_learner", label: { en: "Adult Learner", ar: "متعلّم بالغ" } },
  { value: "community_sponsor", label: { en: "Community Business / Sponsor", ar: "نشاط تجاري / راعٍ" } },
];

function persistLocalSubscription(record: Record<string, unknown>) {
  try {
    const key = "bcea_submissions_v1";
    const raw = localStorage.getItem(key);
    const list = raw ? (JSON.parse(raw) as unknown[]) : [];
    const now = new Date().toISOString();
    list.unshift({
      collection: "newsletter",
      ...record,
      consented_at: now,
      submitted_at: now,
    });
    localStorage.setItem(key, JSON.stringify(list.slice(0, 200)));
  } catch {
    /* ignore storage quota errors */
  }
}

/**
 * School Newsletter signup used across the site.
 *  - `bar`: compact inline (hero quick-capture)
 *  - `card`: full signup (news & newsletter hub, homepage section 03)
 */
export function NewsletterCapture({
  source,
  variant = "bar",
  defaultSegments = ["parent_k12"],
  invert = false,
  className = "",
}: {
  source: string;
  variant?: "bar" | "card";
  defaultSegments?: SubscriberSegment[];
  invert?: boolean;
  className?: string;
}) {
  const { t, locale } = useLocale();
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [segments, setSegments] = useState<SubscriberSegment[]>(defaultSegments);
  const [hp, setHp] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [serverError, setServerError] = useState<BilingualText | null>(null);
  const [doneMode, setDoneMode] = useState<"live" | "preview">("live");

  const toggleSeg = (s: SubscriberSegment) =>
    setSegments((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]));

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const payload = {
      email: email.trim(),
      full_name: name.trim() || null,
      preferred_locale: locale,
      segments,
      source_widget: source,
    };
    const v = validate(NewsletterSubmissionSchema, payload);
    if (!v.ok) {
      setErrors(v.errors);
      return;
    }
    setErrors({});
    setServerError(null);
    setStatus("sending");

    const requestBody = {
      email: payload.email,
      full_name: payload.full_name,
      preferred_locale: payload.preferred_locale,
      segments: payload.segments,
      source_widget: payload.source_widget,
      company_website: hp,
    };

    try {
      const res = await fetch("/.netlify/functions/mailerlite-subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(requestBody),
      });

      if (res.status === 404) {
        persistLocalSubscription(payload);
        setDoneMode("preview");
        setStatus("done");
        return;
      }

      const data = (await res.json().catch(() => null)) as
        | { ok?: boolean; mode?: string; subscribed?: boolean; error?: string }
        | null;

      if (!res.ok || !data?.ok) {
        const msgEn =
          data?.error && data.error.trim().length > 0
            ? data.error
            : res.status === 422 || res.status === 400
              ? "Please check your email address and try again."
              : "Our School Newsletter service could not complete that request right now. Please try again shortly.";
        const msgAr =
          res.status === 422 || res.status === 400
            ? "يرجى التحقق من البريد الإلكتروني المدخل والمحاولة مرة أخرى."
            : "تعذّر إتمام الاشتراك في النشرة المدرسية حالياً. يرجى المحاولة مرة أخرى بعد قليل.";
        setServerError({ en: msgEn, ar: msgAr });
        setStatus("error");
        return;
      }

      persistLocalSubscription(payload);
      setDoneMode(data.mode === "preview" ? "preview" : "live");
      setStatus("done");
    } catch {
      // Static preview / offline network fallback
      persistLocalSubscription(payload);
      setDoneMode("preview");
      setStatus("done");
    }
  }

  if (status === "done") {
    return (
      <div
        role="status"
        className={`flex items-start gap-3 rounded-2xl border p-4 ${
          invert ? "border-white/20 bg-white/5 text-white" : "border-emerald/30 bg-emerald-50 text-emerald"
        } ${className}`}
      >
        <MailCheck aria-hidden className="mt-0.5 size-6 shrink-0" />
        <div className="min-w-0 text-sm">
          <p className="font-semibold">
            {t(
              "You\u2019re subscribed to the monthly School Newsletter. Welcome to the Academy family!",
              "تم اشتراكك في النشرة المدرسية الشهرية. أهلاً بك في عائلة الأكاديمية!",
            )}
          </p>
          {doneMode === "preview" && (
            <p className={`mt-1 text-xs ${invert ? "text-white/70" : "text-ink-2"}`}>
              {t(
                "Saved locally in preview mode. Subscriptions sync automatically once MAILERLITE_API_KEY is configured in Netlify.",
                "تم الحفظ محلياً في وضع المعاينة. تتزامن الاشتراكات تلقائياً مع MailerLite عند إعداد المفتاح في Netlify.",
              )}
            </p>
          )}
        </div>
      </div>
    );
  }

  const emailErr = errors.email;
  const inputCls = `h-11 min-w-0 flex-1 w-full rounded-full border px-4 text-sm text-ink placeholder:text-ink-2/75 focus:outline-none focus:ring-4 focus:ring-gold/25 ${
    emailErr ? "border-danger" : invert ? "border-white/20 bg-white" : "border-sand bg-surface"
  }`;

  if (variant === "bar") {
    return (
      <form
        onSubmit={onSubmit}
        noValidate
        className={`relative ${className}`}
        aria-label={t("School Newsletter signup", "الاشتراك في النشرة المدرسية")}
      >
        <Honeypot value={hp} onChange={setHp} />
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <label htmlFor={`nl-${source}`} className="sr-only">
            {t("Email address", "البريد الإلكتروني")}
          </label>
          <input
            id={`nl-${source}`}
            type="email"
            inputMode="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={t("Enter your email", "أدخل بريدك الإلكتروني")}
            aria-invalid={!!emailErr}
            aria-describedby={emailErr ? `nl-${source}-err` : undefined}
            className={inputCls}
          />
          <button
            type="submit"
            disabled={status === "sending"}
            className="inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-full bg-gold px-5 text-sm font-bold text-nile transition hover:bg-white hover:text-nile disabled:opacity-60"
          >
            {status === "sending" ? <Loader2 aria-hidden className="size-4 animate-spin" /> : null}
            {t("Subscribe", "اشترك")}
            <ArrowRight aria-hidden className="rtl-flip size-4" />
          </button>
        </div>
        {emailErr && (
          <p id={`nl-${source}-err`} role="alert" className={`mt-2 text-sm font-medium ${invert ? "text-gold" : "text-danger"}`}>
            {t(emailErr)}
          </p>
        )}
        {status === "error" && serverError && (
          <p role="alert" className={`mt-2 text-sm font-medium ${invert ? "text-gold" : "text-danger"}`}>
            {t(serverError)}
          </p>
        )}
        <p className={`mt-2 text-xs ${invert ? "text-white/60" : "text-ink-2"}`}>
          {t(
            "Monthly School Newsletter. No spam, unsubscribe anytime.",
            "النشرة المدرسية الشهرية. بلا رسائل مزعجة، ويمكنك إلغاء الاشتراك في أي وقت.",
          )}
        </p>
      </form>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className={`relative space-y-5 ${className}`}
      aria-label={t("School Newsletter signup", "الاشتراك في النشرة المدرسية")}
    >
      <Honeypot value={hp} onChange={setHp} />
      <fieldset>
        <legend className={`mb-3 text-sm font-semibold ${invert ? "text-white" : "text-nile"}`}>
          {t("I\u2019m interested as a…", "أنا مهتم بصفتي…")}
        </legend>
        <div className="flex flex-wrap gap-2">
          {SEGMENTS.map((s) => {
            const on = segments.includes(s.value);
            return (
              <button
                key={s.value}
                type="button"
                aria-pressed={on}
                onClick={() => toggleSeg(s.value)}
                className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
                  on
                    ? "border-gold bg-gold text-nile"
                    : invert
                      ? "border-white/25 text-white/80 hover:border-gold"
                      : "border-sand bg-surface text-ink-2 hover:border-gold"
                }`}
              >
                {t(s.label)}
              </button>
            );
          })}
        </div>
        {errors.segments && (
          <p role="alert" className={`mt-2 text-sm font-medium ${invert ? "text-gold" : "text-danger"}`}>
            {t({ en: "Choose at least one interest.", ar: "اختر اهتماماً واحداً على الأقل." })}
          </p>
        )}
      </fieldset>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="min-w-0">
          <label htmlFor={`nlc-name-${source}`} className="sr-only">
            {t("Full name (optional)", "الاسم الكامل (اختياري)")}
          </label>
          <input
            id={`nlc-name-${source}`}
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t("Full name (optional)", "الاسم الكامل (اختياري)")}
            className={inputCls.replace("border-danger", "border-sand")}
          />
        </div>
        <div className="min-w-0">
          <label htmlFor={`nlc-email-${source}`} className="sr-only">
            {t("Email address", "البريد الإلكتروني")}
          </label>
          <input
            id={`nlc-email-${source}`}
            type="email"
            inputMode="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={t("Email address", "البريد الإلكتروني")}
            aria-invalid={!!emailErr}
            aria-describedby={emailErr ? `nlc-email-${source}-err` : undefined}
            className={inputCls}
          />
          {emailErr && (
            <p id={`nlc-email-${source}-err`} role="alert" className={`mt-2 text-sm font-medium ${invert ? "text-gold" : "text-danger"}`}>
              {t(emailErr)}
            </p>
          )}
        </div>
      </div>
      <button
        type="submit"
        disabled={status === "sending"}
        className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-gold px-6 font-semibold text-nile transition hover:bg-gold-600 hover:text-white disabled:opacity-60 sm:w-auto"
      >
        {status === "sending" && <Loader2 aria-hidden className="size-4 animate-spin" />}
        {t("Subscribe to School Newsletter", "اشترك في النشرة المدرسية")}
        <ArrowRight aria-hidden className="rtl-flip size-4" />
      </button>
      {status === "error" && serverError && (
        <p role="alert" className={`text-sm font-medium ${invert ? "text-gold" : "text-danger"}`}>
          {t(serverError)}
        </p>
      )}
      <p className={`text-xs ${invert ? "text-white/60" : "text-ink-2"}`}>
        {t(
          "Delivered monthly. By subscribing you agree to our Confidentiality & Privacy policy and can unsubscribe in one click.",
          "تصل شهرياً. باشتراكك فإنك توافق على سياسة السرية والخصوصية ويمكنك إلغاء الاشتراك بنقرة واحدة.",
        )}
      </p>
    </form>
  );
}
