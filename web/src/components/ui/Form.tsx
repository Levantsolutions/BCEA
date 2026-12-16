"use client";

import { useId, type ComponentProps, type ReactNode } from "react";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import type { z } from "zod";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import type { BilingualText } from "@/lib/i18n/locale";

/* ------------------------------------------------------------------ */
/* Validation helpers                                                  */
/* ------------------------------------------------------------------ */

export type FieldErrors = Record<string, BilingualText>;

const MSG = {
  required: { en: "This field is required.", ar: "هذا الحقل مطلوب." },
  email: { en: "Please enter a valid email address.", ar: "يرجى إدخال بريد إلكتروني صحيح." },
  phone: { en: "Please enter a valid phone number.", ar: "يرجى إدخال رقم هاتف صحيح." },
  date: { en: "Please choose a valid date.", ar: "يرجى اختيار تاريخ صحيح." },
  url: { en: "Please enter a valid web address (https://…).", ar: "يرجى إدخال رابط صحيح (https://…)." },
  accept: { en: "Please confirm to continue.", ar: "يرجى التأكيد للمتابعة." },
  choose: { en: "Please choose an option.", ar: "يرجى اختيار خيار." },
  invalid: { en: "Please check this value.", ar: "يرجى مراجعة هذه القيمة." },
} satisfies Record<string, BilingualText>;

const minMsg = (n: number): BilingualText => ({ en: `Please enter at least ${n} characters.`, ar: `يرجى إدخال ${n} أحرف على الأقل.` });
const maxMsg = (n: number): BilingualText => ({ en: `Please keep this under ${n} characters.`, ar: `يرجى ألا يتجاوز النص ${n} حرفاً.` });

/** Converts Zod issues into bilingual, parent-friendly messages keyed by field path. */
export function zodToFieldErrors(error: z.ZodError): FieldErrors {
  const out: FieldErrors = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".");
    if (out[key]) continue;
    const i = issue as z.core.$ZodIssue & { format?: string; minimum?: number | bigint; maximum?: number | bigint; origin?: string; expected?: string; values?: unknown[] };
    let msg: BilingualText = MSG.invalid;
    if (issue.message === "invalid_phone") msg = MSG.phone;
    else if (i.code === "invalid_format" && i.format === "email") msg = MSG.email;
    else if (i.code === "invalid_format" && (i.format === "date" || i.format === "datetime")) msg = MSG.date;
    else if (i.code === "invalid_format" && i.format === "url") msg = MSG.url;
    else if (i.code === "invalid_value" && i.values?.length === 1 && i.values[0] === true) msg = MSG.accept;
    else if (i.code === "invalid_value" || i.code === "invalid_union") msg = MSG.choose;
    else if (i.code === "too_small" && i.origin === "string") msg = Number(i.minimum) <= 1 ? MSG.required : minMsg(Number(i.minimum));
    else if (i.code === "too_small" && i.origin === "array") msg = MSG.choose;
    else if (i.code === "too_big" && i.origin === "string") msg = maxMsg(Number(i.maximum));
    else if (i.code === "invalid_type") msg = i.expected === "string" ? MSG.required : MSG.choose;
    out[key] = msg;
  }
  return out;
}

export function validate<S extends z.ZodType>(schema: S, data: unknown): { ok: true; data: z.infer<S> } | { ok: false; errors: FieldErrors } {
  const r = schema.safeParse(data);
  return r.success ? { ok: true, data: r.data } : { ok: false, errors: zodToFieldErrors(r.error) };
}

/**
 * Static-export safe form submitter:
 *  - Persists every validated submission to `localStorage` (`bcea_submissions_v1`).
 *  - Optionally forwards to `NEXT_PUBLIC_BACKEND_API_URL` (FastAPI) when configured.
 *  - Returns realistic reference IDs matching server contracts.
 */
export async function postJson<T = Record<string, unknown>>(
  url: string,
  body: unknown,
): Promise<{ ok: true; data: T } | { ok: false; error: string; fieldErrors?: Record<string, string[]> }> {
  const collection = url.replace(/^\/api\//, "").replace(/\//g, "_");
  const prefixMap: Record<string, string> = {
    register: "REG",
    contact: "INQ",
    sponsors_reserve: "SPN",
    community_listing: "BLT",
    community_workshop: "WKS",
  };
  const prefix = prefixMap[collection] ?? "BCEA";
  const code = Math.random().toString(36).slice(2, 8).toUpperCase();
  const ref = `${prefix}-2627-${code}`;
  const now = new Date().toISOString();

  const record = {
    ...(typeof body === "object" && body ? (body as Record<string, unknown>) : {}),
    reference_id: ref,
    application_id: ref,
    inquiry_id: ref,
    reservation_id: ref,
    listing_id: ref,
    rsvp_id: ref,
    submitted_at: now,
    consented_at: now,
  };

  try {
    const key = "bcea_submissions_v1";
    const raw = localStorage.getItem(key);
    const list = raw ? (JSON.parse(raw) as unknown[]) : [];
    list.unshift({ collection, ...record });
    localStorage.setItem(key, JSON.stringify(list.slice(0, 200)));
  } catch {
    /* ignore quota errors */
  }

  const backend = process.env.NEXT_PUBLIC_BACKEND_API_URL;
  if (backend) {
    void fetch(`${backend.replace(/\/$/, "")}/intake/${collection}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(record),
    }).catch(() => {});
  }

  return { ok: true, data: record as unknown as T };
}

export const NETWORK_ERROR: BilingualText = {
  en: "We couldn\u2019t send that just now. Please check your connection and try again.",
  ar: "تعذّر الإرسال حالياً. يرجى التحقق من الاتصال والمحاولة مرة أخرى.",
};

/* ------------------------------------------------------------------ */
/* Field primitives                                                    */
/* ------------------------------------------------------------------ */

const inputBase =
  "block w-full rounded-xl border bg-surface px-4 py-3 text-ink placeholder:text-ink-2/60 shadow-[var(--shadow-card)] " +
  "transition-[border-color,box-shadow] duration-200 focus:outline-none focus:ring-4 focus:ring-gold/20 focus:border-gold " +
  "disabled:bg-sand-50";

function FieldShell({
  id,
  label,
  hint,
  error,
  required,
  children,
  className = "",
}: {
  id: string;
  label: BilingualText;
  hint?: BilingualText;
  error?: BilingualText;
  required?: boolean;
  children: ReactNode;
  className?: string;
}) {
  const { t } = useLocale();
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-nile">
        {t(label)}
        {required && (
          <span className="ms-1 text-danger" aria-hidden>
            *
          </span>
        )}
      </label>
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className="mt-1.5 text-xs text-ink-2">
          {t(hint)}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1.5 flex items-center gap-1.5 text-sm font-medium text-danger">
          <AlertCircle aria-hidden className="size-4 shrink-0" />
          {t(error)}
        </p>
      )}
    </div>
  );
}

type BaseFieldProps = {
  label: BilingualText;
  hint?: BilingualText;
  error?: BilingualText;
  placeholder?: BilingualText;
  className?: string;
};

export function TextField({
  label,
  hint,
  error,
  placeholder,
  className,
  required,
  id: idProp,
  ...rest
}: BaseFieldProps & Omit<ComponentProps<"input">, "placeholder">) {
  const auto = useId();
  const id = idProp ?? auto;
  const { t } = useLocale();
  return (
    <FieldShell id={id} label={label} hint={hint} error={error} required={required} className={className}>
      <input
        id={id}
        required={required}
        aria-required={required}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
        placeholder={placeholder ? t(placeholder) : undefined}
        className={`${inputBase} ${error ? "border-danger" : "border-sand"}`}
        {...rest}
      />
    </FieldShell>
  );
}

export function TextArea({
  label,
  hint,
  error,
  placeholder,
  className,
  required,
  id: idProp,
  maxLength,
  value,
  ...rest
}: BaseFieldProps & Omit<ComponentProps<"textarea">, "placeholder">) {
  const auto = useId();
  const id = idProp ?? auto;
  const { t } = useLocale();
  const len = typeof value === "string" ? value.length : 0;
  return (
    <FieldShell id={id} label={label} hint={hint} error={error} required={required} className={className}>
      <textarea
        id={id}
        required={required}
        aria-required={required}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
        placeholder={placeholder ? t(placeholder) : undefined}
        maxLength={maxLength}
        value={value}
        className={`${inputBase} min-h-32 resize-y ${error ? "border-danger" : "border-sand"}`}
        {...rest}
      />
      {maxLength && (
        <p className="mt-1 text-end text-xs text-ink-2" aria-live="polite">
          {len} / {maxLength}
        </p>
      )}
    </FieldShell>
  );
}

export function SelectField({
  label,
  hint,
  error,
  className,
  required,
  id: idProp,
  options,
  placeholder,
  ...rest
}: BaseFieldProps & Omit<ComponentProps<"select">, "placeholder"> & { options: { value: string; label: BilingualText }[] }) {
  const auto = useId();
  const id = idProp ?? auto;
  const { t } = useLocale();
  return (
    <FieldShell id={id} label={label} hint={hint} error={error} required={required} className={className}>
      <select
        id={id}
        required={required}
        aria-required={required}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
        className={`${inputBase} appearance-none bg-[length:1.1rem] bg-[position:right_1rem_center] bg-no-repeat pe-10 rtl:bg-[position:left_1rem_center] ${error ? "border-danger" : "border-sand"}`}
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23C59234' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")",
        }}
        {...rest}
      >
        {placeholder && <option value="">{t(placeholder)}</option>}
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {t(o.label)}
          </option>
        ))}
      </select>
    </FieldShell>
  );
}

export function Checkbox({
  label,
  description,
  error,
  className = "",
  id: idProp,
  ...rest
}: { label: ReactNode; description?: ReactNode; error?: BilingualText; className?: string } & Omit<ComponentProps<"input">, "type">) {
  const auto = useId();
  const id = idProp ?? auto;
  const { t } = useLocale();
  return (
    <div className={className}>
      <label
        htmlFor={id}
        className={`flex cursor-pointer items-start gap-3 rounded-xl border bg-surface p-4 transition-colors hover:border-gold/60 has-[:checked]:border-emerald has-[:checked]:bg-emerald-50/50 ${error ? "border-danger" : "border-sand"}`}
      >
        <input
          id={id}
          type="checkbox"
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
          className="mt-0.5 size-5 shrink-0 accent-emerald"
          {...rest}
        />
        <span>
          <span className="block font-semibold text-nile">{label}</span>
          {description && <span className="mt-0.5 block text-sm text-ink-2">{description}</span>}
        </span>
      </label>
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1.5 flex items-center gap-1.5 text-sm font-medium text-danger">
          <AlertCircle aria-hidden className="size-4" />
          {t(error)}
        </p>
      )}
    </div>
  );
}

/** Large selectable cards with radio semantics. */
export function RadioCards<T extends string>({
  name,
  legend,
  options,
  value,
  onChange,
  error,
  columns = 2,
}: {
  name: string;
  legend: BilingualText;
  options: { value: T; label: BilingualText; description?: BilingualText; icon?: ReactNode }[];
  value: T | "";
  onChange: (v: T) => void;
  error?: BilingualText;
  columns?: 2 | 3 | 4;
}) {
  const { t } = useLocale();
  const id = useId();
  const cols = { 2: "sm:grid-cols-2", 3: "sm:grid-cols-3", 4: "sm:grid-cols-2 lg:grid-cols-4" }[columns];
  return (
    <fieldset aria-describedby={error ? `${id}-error` : undefined}>
      <legend className="mb-3 text-sm font-semibold text-nile">{t(legend)}</legend>
      <div className={`grid gap-3 ${cols}`}>
        {options.map((o) => (
          <label
            key={o.value}
            className={`group relative flex cursor-pointer flex-col gap-1 rounded-2xl border bg-surface p-4 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[var(--shadow-lift)] has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-gold/30 ${
              value === o.value ? "border-emerald bg-emerald-50/60 ring-1 ring-emerald" : error ? "border-danger" : "border-sand"
            }`}
          >
            <input
              type="radio"
              name={name}
              value={o.value}
              checked={value === o.value}
              onChange={() => onChange(o.value)}
              className="sr-only"
            />
            <span className="flex items-center gap-2 font-semibold text-nile">
              {o.icon}
              {t(o.label)}
              {value === o.value && <CheckCircle2 aria-hidden className="ms-auto size-5 text-emerald" />}
            </span>
            {o.description && <span className="text-sm text-ink-2">{t(o.description)}</span>}
          </label>
        ))}
      </div>
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-2 flex items-center gap-1.5 text-sm font-medium text-danger">
          <AlertCircle aria-hidden className="size-4" />
          {t(error)}
        </p>
      )}
    </fieldset>
  );
}

/** Off-screen honeypot field (bots fill it, humans never see it). */
export function Honeypot({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div aria-hidden className="absolute -start-[9999px] h-px w-px overflow-hidden">
      <label>
        Company website
        <input tabIndex={-1} autoComplete="off" value={value} onChange={(e) => onChange(e.target.value)} name="company_website" />
      </label>
    </div>
  );
}

export function FormAlert({ tone, children }: { tone: "error" | "success"; children: ReactNode }) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={`flex items-start gap-3 rounded-xl border p-4 text-sm font-medium ${
        tone === "error" ? "border-danger/30 bg-danger-50 text-danger" : "border-emerald/30 bg-emerald-50 text-emerald"
      }`}
    >
      {tone === "error" ? <AlertCircle aria-hidden className="size-5 shrink-0" /> : <CheckCircle2 aria-hidden className="size-5 shrink-0" />}
      <div>{children}</div>
    </div>
  );
}
