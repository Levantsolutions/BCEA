/**
 * BC Egyptian Academy · Centralized Site Configuration
 * -----------------------------------------------------
 * Every customizable, real-world institutional fact lives here so that no
 * page ever hard-codes (or fabricates) a value.
 *
 * Values marked `source: "legacy"` were carried over verbatim from the
 * existing bcegyptianacademy.org website (2025–2026 school year snapshot).
 * Values marked `source: "token"` are placeholders that the academy office
 * must confirm before launch · they render as clearly-labelled
 * "To be confirmed" text in the UI via `resolveToken()`.
 *
 * Every field can be overridden at deploy time with NEXT_PUBLIC_* env vars.
 */

export type TokenValue = {
  /** The literal placeholder token, e.g. `{{TUITION_RATE}}` */
  token: string;
  /** Confirmed value. `null` means the office has not provided it yet. */
  value: string | null;
  source: "legacy" | "token";
};

const env = (key: string): string | undefined => {
  const v = process.env[key];
  return v && v.trim().length > 0 ? v.trim() : undefined;
};

const tok = (token: string, envKey: string, legacy: string | null = null): TokenValue => {
  const fromEnv = env(envKey);
  return {
    token,
    value: fromEnv ?? legacy,
    source: fromEnv ? "token" : legacy ? "legacy" : "token",
  };
};

export const LAUNCH_FLAGS = {
  studyPacksEnabled: false,
  wordOfTheDayEnabled: false,
  boardPortalEnabled: false,
} as const;

export const privacyOfficerDefault = {
  name: "Privacy Officer (Pending Board Confirmation)",
  email: "administration@bcegyptianacademy.org",
} as const;

export const siteConfig = {
  name: {
    en: "BC Egyptian Academy for Arabic and Islamic Studies",
    ar: "الأكاديمية المصرية في كولومبيا البريطانية للدراسات العربية والإسلامية",
  },
  shortName: { en: "BC Egyptian Academy", ar: "الأكاديمية المصرية" },
  url: env("NEXT_PUBLIC_SITE_URL") ?? "https://bcegyptianacademy.org",
  foundedYear: 1976, // legacy: "Part of the family since 1976"

  campus: {
    name: { en: "Invergarry Adult Education Centre · Surrey Schools", ar: "مركز إنفرغاري لتعليم الكبار · مدارس سري" },
    streetAddress: "12772 88 Ave",
    locality: "Surrey",
    region: "BC",
    postalCode: "V3W 3J9",
    country: "CA",
    full: "Invergarry Adult Education Centre, 12772 88 Ave, Surrey, BC V3W 3J9, Canada",
    geo: { lat: 49.1608, lng: -122.8696 },
    mapsEmbedUrl:
      "https://www.google.com/maps?q=12772+88+Ave,+Surrey,+BC+V3W+3J9,+Canada&output=embed",
    mapsLinkUrl: "https://www.google.com/maps/search/?api=1&query=12772+88+Ave+Surrey+BC+V3W+3J9",
  },

  tokens: {
    PRINCIPAL_NAME: tok("{{PRINCIPAL_NAME}}", "NEXT_PUBLIC_PRINCIPAL_NAME"),
    TUITION_K12_ANNUAL: tok("{{TUITION_K12_ANNUAL}}", "NEXT_PUBLIC_TUITION_K12_ANNUAL"),
    TUITION_RATE: tok("{{TUITION_RATE}}", "NEXT_PUBLIC_TUITION_RATE"),
    TUITION_BC_CREDIT: tok("{{TUITION_BC_CREDIT}}", "NEXT_PUBLIC_TUITION_BC_CREDIT"),
    TUITION_ISLAMIC: tok("{{TUITION_ISLAMIC}}", "NEXT_PUBLIC_TUITION_ISLAMIC"),
    TUITION_ADULT: tok("{{TUITION_ADULT}}", "NEXT_PUBLIC_TUITION_ADULT"),
    CLASS_SCHEDULE_HOURS: tok("{{CLASS_SCHEDULE_HOURS}}", "NEXT_PUBLIC_CLASS_SCHEDULE_HOURS", "Sundays, 11:00 am – 3:00 pm"),
    ACADEMY_PHONE: tok("{{ACADEMY_PHONE}}", "NEXT_PUBLIC_ACADEMY_PHONE", "+1 778-879-4362"),
    CONTACT_EMAIL: tok("{{CONTACT_EMAIL}}", "NEXT_PUBLIC_CONTACT_EMAIL", "administration@bcegyptianacademy.org"),
    PRIVACY_OFFICER_NAME: tok(
      "{{PRIVACY_OFFICER_NAME}}",
      "NEXT_PUBLIC_PRIVACY_OFFICER_NAME",
      "Privacy Officer (Pending Board Confirmation)",
    ),
    PRIVACY_OFFICER_EMAIL: tok("{{PRIVACY_OFFICER_EMAIL}}", "NEXT_PUBLIC_PRIVACY_OFFICER_EMAIL", "administration@bcegyptianacademy.org"),
    STAFF_WEBMAIL_URL: tok("{{STAFF_WEBMAIL_URL}}", "NEXT_PUBLIC_STAFF_WEBMAIL_URL", "https://giowm1102.siteground.biz/webmail/mail"),
    NEXT_TERM_STATUS: tok("{{NEXT_TERM_STATUS}}", "NEXT_PUBLIC_NEXT_TERM_STATUS", "Registration open · 2026–27"),
    SITE_MONTHLY_VISITS: tok("{{SITE_MONTHLY_VISITS}}", "NEXT_PUBLIC_SITE_MONTHLY_VISITS"),
    NEWSLETTER_SUBSCRIBERS: tok("{{NEWSLETTER_SUBSCRIBERS}}", "NEXT_PUBLIC_NEWSLETTER_SUBSCRIBERS"),
    NEWSLETTER_OPEN_RATE: tok("{{NEWSLETTER_OPEN_RATE}}", "NEXT_PUBLIC_NEWSLETTER_OPEN_RATE"),
    FAMILIES_REACHED: tok("{{FAMILIES_REACHED}}", "NEXT_PUBLIC_FAMILIES_REACHED"),
  },

  /** Legacy office contacts published on the existing site. */
  officeContacts: [
    { name: "Mrs. Dina Negm", phone: "+1 778-879-4362" },
    { name: "Mrs. Sahar Kamel", phone: "+1 778-996-4379" },
    { name: "Dr. Fatma Taha", phone: "+1 604-218-2071" },
  ],

  social: {
    facebook: "https://www.facebook.com/egyptianacademyforarabic",
    instagram: env("NEXT_PUBLIC_INSTAGRAM_URL") ?? null,
    youtube: env("NEXT_PUBLIC_YOUTUBE_URL") ?? null,
  },

  integrations: {
    /** POST target for all forms. Defaults to the built-in Next.js route handlers. */
    apiBase: env("NEXT_PUBLIC_API_BASE") ?? "/api",
    newsletterProvider: (env("NEWSLETTER_PROVIDER") ?? "none") as "brevo" | "mailchimp" | "beehiiv" | "none",
    calendarSubscribeUrl: "/api/calendar.ics",
  },
} as const;

export type TokenKey = keyof typeof siteConfig.tokens;

/** Returns the confirmed token value or `null` when still pending. */
export function tokenValue(key: TokenKey): string | null {
  return siteConfig.tokens[key].value;
}

/** Telephone href helper: "+1 778-879-4362" -> "tel:+17788794362" */
export function telHref(phone: string): string {
  return `tel:${phone.replace(/[^+\d]/g, "")}`;
}
