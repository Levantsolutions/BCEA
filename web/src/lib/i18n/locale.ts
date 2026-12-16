export type Locale = "en" | "ar";

export const LOCALES: readonly Locale[] = ["en", "ar"] as const;
export const DEFAULT_LOCALE: Locale = "en";
export const LOCALE_COOKIE = "bcea_locale";

/** Mirrors the Pydantic `BilingualText` contract. */
export type BilingualText = { en: string; ar: string };

export const dirFor = (locale: Locale): "ltr" | "rtl" => (locale === "ar" ? "rtl" : "ltr");

export function isLocale(value: unknown): value is Locale {
  return value === "en" || value === "ar";
}

/** Pick the localized string from a BilingualText. */
export function pick(text: BilingualText, locale: Locale): string {
  return text[locale] || text.en;
}

/** Shorthand constructor for bilingual strings. */
export const bt = (en: string, ar: string): BilingualText => ({ en, ar });

const AR_DIGITS = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];

/** Formats a date for the active locale (Gregorian calendar, Arabic-Indic digits in AR). */
export function formatDate(
  input: string | Date,
  locale: Locale,
  opts: Intl.DateTimeFormatOptions = { year: "numeric", month: "long", day: "numeric" },
): string {
  const d = typeof input === "string" ? new Date(input) : input;
  return new Intl.DateTimeFormat(locale === "ar" ? "ar-EG-u-ca-gregory" : "en-CA", {
    timeZone: "America/Vancouver",
    ...opts,
  }).format(d);
}

export function formatNumber(n: number, locale: Locale): string {
  return new Intl.NumberFormat(locale === "ar" ? "ar-EG" : "en-CA").format(n);
}

export function formatCAD(n: number, locale: Locale): string {
  return new Intl.NumberFormat(locale === "ar" ? "ar-EG" : "en-CA", {
    style: "currency",
    currency: "CAD",
    maximumFractionDigits: n % 1 === 0 ? 0 : 2,
  }).format(n);
}

export function toArabicDigits(s: string): string {
  return s.replace(/\d/g, (d) => AR_DIGITS[Number(d)]);
}
