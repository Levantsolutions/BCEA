/**
 * Netlify Serverless Function v2: Multi-Child Registration (`/.netlify/functions/register`).
 * Validates the canonical multi-child registration payload, appends one row per child
 * to the school Google Sheet (with RS256 service-account JWT and formula-injection escaping),
 * sends dual Parent + Admin confirmation emails via Resend when configured,
 * and returns a clean preview response when backend credentials are unset.
 */

import { createPrivateKey, createSign, randomBytes } from "node:crypto";

const JSON_HEADERS = {
  "Content-Type": "application/json",
  "Cache-Control": "no-store",
};

type ProgramTrack = "k12_arabic" | "bc_high_school_credit" | "islamic_studies" | "adult_arabic";
type ArabicProficiency = "beginner" | "developing" | "intermediate" | "advanced";

interface ParentContact {
  full_name: string;
  relationship: string;
  email: string;
  phone_number: string;
}

interface ResidentialAddress {
  street: string;
  city: string;
  province: string;
  postal_code: string;
}

interface PickupAdult {
  full_name: string;
  relationship: string;
  phone_number: string;
}

interface ChildRegistration {
  full_name: string;
  dob: string;
  program_track: ProgramTrack;
  current_grade_or_level: string;
  arabic_proficiency: ArabicProficiency;
  school_attending?: string;
  medical_or_allergy_notes: string;
  no_known_medical_conditions: boolean;
  photo_consent: "yes" | "no";
}

interface ValidatedRegistration {
  preferred_locale: "en" | "ar";
  parent1: ParentContact;
  is_single_parent: boolean;
  parent2: ParentContact | null;
  address: ResidentialAddress;
  pickup_adults: [PickupAdult, PickupAdult];
  children: ChildRegistration[];
  confidentiality_policy_accepted: true;
  eces_waiver_accepted: true;
  emergency_medical_consent: true;
  payment_acknowledgment: true;
  newsletter_opt_in: boolean;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^\+?[\d\s().-]{7,20}$/;
const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const FORMULA_PREFIX_PATTERN = /^[=+\-@\t\r]/;

const VALID_TRACKS = new Set<ProgramTrack>([
  "k12_arabic",
  "bc_high_school_credit",
  "islamic_studies",
  "adult_arabic",
]);

const VALID_PROFICIENCY = new Set<ArabicProficiency>([
  "beginner",
  "developing",
  "intermediate",
  "advanced",
]);

const TRACK_LABELS: Record<ProgramTrack, { en: string; ar: string }> = {
  k12_arabic: { en: "K-12 Arabic Program", ar: "برنامج اللغة العربية (روضة-١٢)" },
  bc_high_school_credit: {
    en: "BC High School Credit Arabic (Grade 11 Equivalency)",
    ar: "اللغة العربية للثانوية (معادلة الصف الحادي عشر في BC)",
  },
  islamic_studies: { en: "Islamic Studies", ar: "الدراسات الإسلامية" },
  adult_arabic: { en: "Adult Arabic Program", ar: "برنامج العربية للكبار" },
};

function jsonResponse(payload: unknown, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: JSON_HEADERS,
  });
}

function asTrimmedString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function isValidIsoDate(value: string): boolean {
  if (!ISO_DATE_PATTERN.test(value)) return false;
  const [yearStr, monthStr, dayStr] = value.split("-");
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return (
    !Number.isNaN(parsed.getTime()) &&
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  );
}

function escapeSheetCell(value: string | number | boolean | null | undefined): string {
  if (value === null || value === undefined) return "";
  const str = String(value);
  if (FORMULA_PREFIX_PATTERN.test(str)) {
    return `'${str}`;
  }
  return str;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function validateRegistrationPayload(
  raw: unknown,
): { ok: true; data: ValidatedRegistration } | { ok: false; fieldErrors: Record<string, string[]> } {
  if (!raw || typeof raw !== "object") {
    return { ok: false, fieldErrors: { payload: ["Invalid registration payload."] } };
  }

  const body = raw as Record<string, unknown>;
  const fieldErrors: Record<string, string[]> = {};
  const addError = (field: string, msg: string) => {
    if (!fieldErrors[field]) fieldErrors[field] = [];
    fieldErrors[field].push(msg);
  };

  const preferredLocale = body.preferred_locale;
  if (preferredLocale !== "en" && preferredLocale !== "ar") {
    addError("preferred_locale", "preferred_locale must be 'en' or 'ar'.");
  }

  // Parent 1
  const p1Raw = (body.parent1 && typeof body.parent1 === "object" ? body.parent1 : {}) as Record<
    string,
    unknown
  >;
  const p1Name = asTrimmedString(p1Raw.full_name);
  const p1Rel = asTrimmedString(p1Raw.relationship);
  const p1Email = asTrimmedString(p1Raw.email);
  const p1Phone = asTrimmedString(p1Raw.phone_number);
  if (p1Name.length < 2) addError("parent1.full_name", "Parent 1 full name is required.");
  if (p1Rel.length < 1) addError("parent1.relationship", "Parent 1 relationship is required.");
  if (!EMAIL_PATTERN.test(p1Email)) addError("parent1.email", "Parent 1 valid email is required.");
  if (!PHONE_PATTERN.test(p1Phone)) addError("parent1.phone_number", "Parent 1 valid phone is required.");

  // Single parent / Parent 2
  const isSingleParent = body.is_single_parent === true;
  let parent2: ParentContact | null = null;
  if (!isSingleParent) {
    if (typeof body.is_single_parent !== "boolean") {
      addError("is_single_parent", "is_single_parent must be a boolean.");
    }
    const p2Raw = (body.parent2 && typeof body.parent2 === "object" ? body.parent2 : {}) as Record<
      string,
      unknown
    >;
    const p2Name = asTrimmedString(p2Raw.full_name);
    const p2Rel = asTrimmedString(p2Raw.relationship);
    const p2Email = asTrimmedString(p2Raw.email);
    const p2Phone = asTrimmedString(p2Raw.phone_number);
    if (p2Name.length < 2) addError("parent2.full_name", "Parent 2 full name is required.");
    if (p2Rel.length < 1) addError("parent2.relationship", "Parent 2 relationship is required.");
    if (!EMAIL_PATTERN.test(p2Email)) addError("parent2.email", "Parent 2 valid email is required.");
    if (!PHONE_PATTERN.test(p2Phone)) addError("parent2.phone_number", "Parent 2 valid phone is required.");
    parent2 = {
      full_name: p2Name,
      relationship: p2Rel,
      email: p2Email,
      phone_number: p2Phone,
    };
  }

  // Address
  const addrRaw = (body.address && typeof body.address === "object" ? body.address : {}) as Record<
    string,
    unknown
  >;
  const street = asTrimmedString(addrRaw.street);
  const city = asTrimmedString(addrRaw.city);
  const province = asTrimmedString(addrRaw.province);
  const postalCode = asTrimmedString(addrRaw.postal_code);
  if (street.length < 3) addError("address.street", "Street address is required.");
  if (city.length < 2) addError("address.city", "City is required.");
  if (province.length < 2) addError("address.province", "Province is required.");
  if (postalCode.length < 3 || postalCode.length > 16) {
    addError("address.postal_code", "Postal code must be between 3 and 16 characters.");
  }

  // Pickup Adults (exact length 2)
  const pickupRaw = Array.isArray(body.pickup_adults) ? body.pickup_adults : [];
  if (pickupRaw.length !== 2) {
    addError("pickup_adults", "Exactly 2 authorized pick-up adults are required.");
  }
  const pickupAdults: PickupAdult[] = [];
  for (let i = 0; i < 2; i++) {
    const item = (pickupRaw[i] && typeof pickupRaw[i] === "object" ? pickupRaw[i] : {}) as Record<
      string,
      unknown
    >;
    const name = asTrimmedString(item.full_name);
    const rel = asTrimmedString(item.relationship);
    const phone = asTrimmedString(item.phone_number);
    if (name.length < 2) addError(`pickup_adults.${i}.full_name`, "Full name is required.");
    if (rel.length < 1) addError(`pickup_adults.${i}.relationship`, "Relationship is required.");
    if (!PHONE_PATTERN.test(phone)) addError(`pickup_adults.${i}.phone_number`, "Valid phone is required.");
    pickupAdults.push({ full_name: name, relationship: rel, phone_number: phone });
  }

  // Children (min 1)
  const childrenRaw = Array.isArray(body.children) ? body.children : [];
  if (childrenRaw.length < 1) {
    addError("children", "At least one child must be included.");
  }
  const children: ChildRegistration[] = [];
  for (let i = 0; i < childrenRaw.length; i++) {
    const item = (childrenRaw[i] && typeof childrenRaw[i] === "object"
      ? childrenRaw[i]
      : {}) as Record<string, unknown>;
    const fullName = asTrimmedString(item.full_name);
    const dob = asTrimmedString(item.dob);
    const track = asTrimmedString(item.program_track) as ProgramTrack;
    const grade = asTrimmedString(item.current_grade_or_level);
    const proficiency = asTrimmedString(item.arabic_proficiency) as ArabicProficiency;
    const schoolAttending = asTrimmedString(item.school_attending);
    const noKnownMedical = item.no_known_medical_conditions === true;
    const medicalNotes = asTrimmedString(item.medical_or_allergy_notes);
    const photoConsent = item.photo_consent;

    if (fullName.length < 2) addError(`children.${i}.full_name`, "Child full name is required.");
    if (!isValidIsoDate(dob)) addError(`children.${i}.dob`, "Valid date of birth (YYYY-MM-DD) is required.");
    if (!VALID_TRACKS.has(track)) addError(`children.${i}.program_track`, "Valid program track is required.");
    if (grade.length < 1) addError(`children.${i}.current_grade_or_level`, "Grade or level is required.");
    if (!VALID_PROFICIENCY.has(proficiency)) {
      addError(`children.${i}.arabic_proficiency`, "Valid Arabic proficiency is required.");
    }
    if (!noKnownMedical && medicalNotes.length === 0) {
      addError(
        `children.${i}.medical_or_allergy_notes`,
        "Enter medical or allergy notes, or confirm no known medical conditions.",
      );
    }
    if (photoConsent !== "yes" && photoConsent !== "no") {
      addError(`children.${i}.photo_consent`, "Explicit photo consent ('yes' or 'no') is required.");
    }

    children.push({
      full_name: fullName,
      dob,
      program_track: track,
      current_grade_or_level: grade,
      arabic_proficiency: proficiency,
      school_attending: schoolAttending || undefined,
      medical_or_allergy_notes: medicalNotes,
      no_known_medical_conditions: noKnownMedical,
      photo_consent: photoConsent === "yes" ? "yes" : "no",
    });
  }

  // Required consents and waivers
  if (body.confidentiality_policy_accepted !== true) {
    addError("confidentiality_policy_accepted", "Confidentiality policy must be accepted.");
  }
  if (body.eces_waiver_accepted !== true) {
    addError("eces_waiver_accepted", "ECES waiver must be accepted.");
  }
  if (body.emergency_medical_consent !== true) {
    addError("emergency_medical_consent", "Emergency medical consent must be accepted.");
  }
  if (body.payment_acknowledgment !== true) {
    addError("payment_acknowledgment", "Payment acknowledgment must be accepted.");
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { ok: false, fieldErrors };
  }

  return {
    ok: true,
    data: {
      preferred_locale: preferredLocale === "ar" ? "ar" : "en",
      parent1: {
        full_name: p1Name,
        relationship: p1Rel,
        email: p1Email,
        phone_number: p1Phone,
      },
      is_single_parent: isSingleParent,
      parent2,
      address: {
        street,
        city,
        province,
        postal_code: postalCode,
      },
      pickup_adults: [pickupAdults[0], pickupAdults[1]],
      children,
      confidentiality_policy_accepted: true,
      eces_waiver_accepted: true,
      emergency_medical_consent: true,
      payment_acknowledgment: true,
      newsletter_opt_in: body.newsletter_opt_in === true,
    },
  };
}

async function getGoogleAccessToken(
  serviceAccountEmail: string,
  rawPrivateKey: string,
  scope: string,
): Promise<string> {
  const normalizedKey = rawPrivateKey.replace(/\\n/g, "\n");
  const privateKey = createPrivateKey(normalizedKey);
  const nowSec = Math.floor(Date.now() / 1000);

  const headerB64 = Buffer.from(JSON.stringify({ alg: "RS256", typ: "JWT" }), "utf8").toString(
    "base64url",
  );
  const claimsB64 = Buffer.from(
    JSON.stringify({
      iss: serviceAccountEmail,
      scope,
      aud: "https://oauth2.googleapis.com/token",
      iat: nowSec,
      exp: nowSec + 3600,
    }),
    "utf8",
  ).toString("base64url");

  const signingInput = `${headerB64}.${claimsB64}`;
  const signer = createSign("RSA-SHA256");
  signer.update(signingInput);
  signer.end();
  const signatureB64 = signer.sign(privateKey).toString("base64url");
  const jwt = `${signingInput}.${signatureB64}`;

  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: jwt,
    }).toString(),
  });

  if (!tokenRes.ok) {
    throw new Error(`Google OAuth token exchange failed with status ${tokenRes.status}`);
  }
  const tokenData = (await tokenRes.json()) as { access_token?: string };
  if (!tokenData.access_token) {
    throw new Error("Google OAuth response missing access_token");
  }
  return tokenData.access_token;
}

async function appendRowsToGoogleSheet(
  serviceAccountEmail: string,
  privateKey: string,
  sheetId: string,
  sheetTab: string,
  rows: string[][],
): Promise<void> {
  const token = await getGoogleAccessToken(
    serviceAccountEmail,
    privateKey,
    "https://www.googleapis.com/auth/spreadsheets",
  );
  const range = `${encodeURIComponent(sheetTab)}!A:Z`;
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(sheetId)}/values/${range}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`;

  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      majorDimension: "ROWS",
      values: rows,
    }),
  });

  if (!res.ok) {
    throw new Error(`Google Sheets append failed with status ${res.status}`);
  }
}

function buildSheetRows(
  applicationId: string,
  submittedAt: string,
  reg: ValidatedRegistration,
): string[][] {
  const p2Name = reg.is_single_parent ? "Single Parent / N/A" : reg.parent2?.full_name ?? "";
  const p2Email = reg.is_single_parent ? "" : reg.parent2?.email ?? "";
  const p2Phone = reg.is_single_parent ? "" : reg.parent2?.phone_number ?? "";
  const pickup1 = `${reg.pickup_adults[0].full_name} (${reg.pickup_adults[0].relationship}) - ${reg.pickup_adults[0].phone_number}`;
  const pickup2 = `${reg.pickup_adults[1].full_name} (${reg.pickup_adults[1].relationship}) - ${reg.pickup_adults[1].phone_number}`;
  const waiversSummary = "Yes (Confidentiality, ECES, Emergency Medical, Payment)";
  const newsletterText = reg.newsletter_opt_in ? "Yes" : "No";

  return reg.children.map((child, idx) => {
    const medicalText = child.no_known_medical_conditions
      ? child.medical_or_allergy_notes
        ? `No known medical conditions (${child.medical_or_allergy_notes})`
        : "No known medical conditions"
      : child.medical_or_allergy_notes;

    const rawRow = [
      submittedAt,
      applicationId,
      String(idx + 1),
      child.full_name,
      child.dob,
      child.program_track,
      child.current_grade_or_level,
      child.arabic_proficiency,
      child.school_attending ?? "",
      medicalText,
      child.photo_consent === "yes" ? "Yes" : "No",
      reg.parent1.full_name,
      reg.parent1.email,
      reg.parent1.phone_number,
      p2Name,
      p2Email,
      p2Phone,
      reg.address.street,
      reg.address.city,
      reg.address.postal_code,
      pickup1,
      pickup2,
      waiversSummary,
      newsletterText,
      reg.preferred_locale,
    ];

    return rawRow.map(escapeSheetCell);
  });
}

async function sendResendEmail(
  apiKey: string,
  from: string,
  to: string,
  subject: string,
  html: string,
  replyTo?: string,
): Promise<boolean> {
  const payload: Record<string, unknown> = {
    from,
    to: [to],
    subject,
    html,
  };
  if (replyTo) {
    payload.reply_to = replyTo;
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
  return res.ok;
}

function buildParentConfirmationEmail(
  applicationId: string,
  submittedAt: string,
  reg: ValidatedRegistration,
): { subject: string; html: string } {
  const isAr = reg.preferred_locale === "ar";
  const subject = isAr
    ? `تأكيد استلام طلب التسجيل (${applicationId}) | أكاديمية كولومبيا البريطانية المصرية`
    : `BCEA Registration Received (${applicationId}) | British Columbia Egyptian Academy`;

  const childrenRowsHtml = reg.children
    .map((child, idx) => {
      const trackLabel = TRACK_LABELS[child.program_track];
      const consentLabel =
        child.photo_consent === "yes"
          ? isAr
            ? "نعم (موافق)"
            : "Yes"
          : isAr
            ? "لا (غير موافق)"
            : "No";
      return `<tr>
        <td style="padding:8px;border:1px solid #E6DFD1;">${idx + 1}</td>
        <td style="padding:8px;border:1px solid #E6DFD1;">${escapeHtml(child.full_name)}</td>
        <td style="padding:8px;border:1px solid #E6DFD1;">${escapeHtml(isAr ? trackLabel.ar : trackLabel.en)}</td>
        <td style="padding:8px;border:1px solid #E6DFD1;">${escapeHtml(child.current_grade_or_level)}</td>
        <td style="padding:8px;border:1px solid #E6DFD1;font-weight:bold;">${escapeHtml(consentLabel)}</td>
      </tr>`;
    })
    .join("");

  const dir = isAr ? "rtl" : "ltr";
  const html = isAr
    ? `<div dir="${dir}" style="font-family:Arial,sans-serif;color:#141D26;max-width:640px;margin:0 auto;padding:24px;background:#FAF8F3;">
        <h2 style="color:#0B1F3A;margin-top:0;">تم استلام طلب التسجيل بنجاح</h2>
        <p>عزيزي/عزيزتي ${escapeHtml(reg.parent1.full_name)}،</p>
        <p>شكراً لتسجيل أبنائكم في الأكاديمية المصرية في كولومبيا البريطانية. رقم المرجع الخاص بكم هو: <strong>${escapeHtml(applicationId)}</strong></p>
        <p style="font-size:13px;color:#475569;">تاريخ التقديم: ${escapeHtml(submittedAt)}</p>
        <table style="width:100%;border-collapse:collapse;background:#FFFFFF;margin:16px 0;font-size:14px;">
          <thead>
            <tr style="background:#0B1F3A;color:#FFFFFF;">
              <th style="padding:8px;text-align:right;">#</th>
              <th style="padding:8px;text-align:right;">اسم الطالب</th>
              <th style="padding:8px;text-align:right;">البرنامج</th>
              <th style="padding:8px;text-align:right;">الصف/المستوى</th>
              <th style="padding:8px;text-align:right;">موافقة التصوير</th>
            </tr>
          </thead>
          <tbody>${childrenRowsHtml}</tbody>
        </table>
        <p><strong>الخطوة التالية:</strong> يرجى إتمام رسوم التسجيل عبر التحويل الإلكتروني (Interac e-Transfer) أو الشيك وفق التعليمات المعروضة في صفحة التأكيد، وسيصدر مكتب الأكاديمية إيصال دفع رسمي عند المراجعة.</p>
        <p style="font-size:13px;color:#475569;">للاستفسار: administration@bcegyptianacademy.org</p>
      </div>`
    : `<div dir="${dir}" style="font-family:Arial,sans-serif;color:#141D26;max-width:640px;margin:0 auto;padding:24px;background:#FAF8F3;">
        <h2 style="color:#0B1F3A;margin-top:0;">Registration Received</h2>
        <p>Dear ${escapeHtml(reg.parent1.full_name)},</p>
        <p>Thank you for registering with the British Columbia Egyptian Academy. Your application reference ID is <strong>${escapeHtml(applicationId)}</strong>.</p>
        <p style="font-size:13px;color:#475569;">Submitted at: ${escapeHtml(submittedAt)}</p>
        <table style="width:100%;border-collapse:collapse;background:#FFFFFF;margin:16px 0;font-size:14px;">
          <thead>
            <tr style="background:#0B1F3A;color:#FFFFFF;">
              <th style="padding:8px;text-align:left;">#</th>
              <th style="padding:8px;text-align:left;">Student Name</th>
              <th style="padding:8px;text-align:left;">Program</th>
              <th style="padding:8px;text-align:left;">Grade/Level</th>
              <th style="padding:8px;text-align:left;">Photo Consent</th>
            </tr>
          </thead>
          <tbody>${childrenRowsHtml}</tbody>
        </table>
        <p><strong>Next Steps:</strong> Please complete tuition payment via Interac e-Transfer or cheque per the instructions shown on your registration receipt. Our office issues an official payment receipt upon confirmation.</p>
        <p style="font-size:13px;color:#475569;">Questions? Reply to this email or contact administration@bcegyptianacademy.org.</p>
      </div>`;

  return { subject, html };
}

function buildAdminSummaryEmail(
  applicationId: string,
  submittedAt: string,
  reg: ValidatedRegistration,
): { subject: string; html: string } {
  const subject = `[BCEA Registration] ${applicationId} - ${reg.parent1.full_name} (${reg.children.length} ${reg.children.length === 1 ? "child" : "children"})`;

  const childrenHtml = reg.children
    .map((child, idx) => {
      const medical = child.no_known_medical_conditions
        ? child.medical_or_allergy_notes
          ? `No known medical conditions (${child.medical_or_allergy_notes})`
          : "No known medical conditions"
        : child.medical_or_allergy_notes;
      const photoText = child.photo_consent === "yes" ? "YES" : "NO";
      const photoColor = child.photo_consent === "yes" ? "#13735E" : "#B91C1C";

      return `<div style="border:1px solid #E6DFD1;background:#FFFFFF;padding:12px;margin-bottom:10px;border-radius:6px;">
        <p style="margin:0 0 6px 0;"><strong>Child #${idx + 1}: ${escapeHtml(child.full_name)}</strong> (DOB: ${escapeHtml(child.dob)})</p>
        <p style="margin:0 0 4px 0;font-size:13px;">Track: ${escapeHtml(child.program_track)} | Grade/Level: ${escapeHtml(child.current_grade_or_level)} | Proficiency: ${escapeHtml(child.arabic_proficiency)}</p>
        <p style="margin:0 0 4px 0;font-size:13px;">Day School: ${escapeHtml(child.school_attending || "Not specified")}</p>
        <p style="margin:0 0 4px 0;font-size:13px;"><strong>Medical / Allergies:</strong> ${escapeHtml(medical)}</p>
        <p style="margin:0;font-size:13px;"><strong>Photo Consent:</strong> <span style="color:${photoColor};font-weight:bold;">${photoText}</span></p>
      </div>`;
    })
    .join("");

  const p2Block = reg.is_single_parent
    ? "<p style=\"margin:4px 0;\"><strong>Parent 2:</strong> Single Parent / N/A</p>"
    : `<p style="margin:4px 0;"><strong>Parent 2:</strong> ${escapeHtml(reg.parent2?.full_name ?? "")} (${escapeHtml(reg.parent2?.relationship ?? "")}) | ${escapeHtml(reg.parent2?.email ?? "")} | ${escapeHtml(reg.parent2?.phone_number ?? "")}</p>`;

  const html = `<div style="font-family:Arial,sans-serif;color:#141D26;max-width:680px;margin:0 auto;padding:20px;background:#FAF8F3;">
    <h2 style="color:#0B1F3A;margin-top:0;">New Multi-Child Registration: ${escapeHtml(applicationId)}</h2>
    <p style="font-size:13px;color:#475569;">Submitted: ${escapeHtml(submittedAt)} | Locale: ${escapeHtml(reg.preferred_locale.toUpperCase())}</p>
    <div style="border:1px solid #E6DFD1;background:#FFFFFF;padding:12px;margin-bottom:14px;border-radius:6px;font-size:14px;">
      <p style="margin:4px 0;"><strong>Parent 1:</strong> ${escapeHtml(reg.parent1.full_name)} (${escapeHtml(reg.parent1.relationship)}) | ${escapeHtml(reg.parent1.email)} | ${escapeHtml(reg.parent1.phone_number)}</p>
      ${p2Block}
      <p style="margin:4px 0;"><strong>Address:</strong> ${escapeHtml(reg.address.street)}, ${escapeHtml(reg.address.city)}, ${escapeHtml(reg.address.province)} ${escapeHtml(reg.address.postal_code)}</p>
      <p style="margin:4px 0;"><strong>Pickup Adult 1:</strong> ${escapeHtml(reg.pickup_adults[0].full_name)} (${escapeHtml(reg.pickup_adults[0].relationship)}) | ${escapeHtml(reg.pickup_adults[0].phone_number)}</p>
      <p style="margin:4px 0;"><strong>Pickup Adult 2:</strong> ${escapeHtml(reg.pickup_adults[1].full_name)} (${escapeHtml(reg.pickup_adults[1].relationship)}) | ${escapeHtml(reg.pickup_adults[1].phone_number)}</p>
      <p style="margin:4px 0;"><strong>Waivers Accepted:</strong> Confidentiality, ECES Waiver, Emergency Medical, Payment Acknowledgment</p>
      <p style="margin:4px 0;"><strong>Newsletter Opt-In:</strong> ${reg.newsletter_opt_in ? "Yes" : "No"}</p>
    </div>
    <h3 style="color:#0B1F3A;">Children (${reg.children.length})</h3>
    ${childrenHtml}
  </div>`;

  return { subject, html };
}

export default async function handler(req: Request): Promise<Response> {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: JSON_HEADERS });
  }
  if (req.method !== "POST") {
    return jsonResponse({ ok: false, error: "Method not allowed" }, 405);
  }

  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return jsonResponse({ ok: false, error: "Invalid JSON payload" }, 400);
  }

  if (
    rawBody &&
    typeof rawBody === "object" &&
    "company_website" in rawBody &&
    typeof (rawBody as { company_website?: unknown }).company_website === "string" &&
    (rawBody as { company_website: string }).company_website.trim().length > 0
  ) {
    return jsonResponse({ ok: false, error: "Invalid submission" }, 400);
  }

  const validation = validateRegistrationPayload(rawBody);
  if (!validation.ok) {
    return jsonResponse(
      {
        ok: false,
        error: "Please check all required registration fields.",
        fieldErrors: validation.fieldErrors,
      },
      422,
    );
  }

  const reg = validation.data;
  const now = new Date();
  const submittedAt = now.toISOString();
  const applicationId = `REG-${now.getUTCFullYear()}-${randomBytes(3).toString("hex").toUpperCase()}`;

  const saEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL?.trim() ?? "";
  const saPrivateKey = process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY?.trim() ?? "";
  const sheetId = process.env.GOOGLE_SHEET_ID?.trim() ?? "";
  const sheetTab = process.env.GOOGLE_SHEET_TAB?.trim() || "Registrations";
  const sheetsConfigured = Boolean(saEmail && saPrivateKey && sheetId);

  const resendApiKey = process.env.RESEND_API_KEY?.trim() ?? "";
  const adminEmail =
    process.env.ADMIN_NOTIFICATION_EMAIL?.trim() || "administration@bcegyptianacademy.org";
  const fromEmail =
    process.env.FROM_EMAIL?.trim() || "BCEA Admissions <onboarding@resend.dev>";
  const emailConfigured = Boolean(resendApiKey);

  if (!sheetsConfigured && !emailConfigured) {
    return jsonResponse(
      {
        ok: true,
        mode: "preview",
        application_id: applicationId,
        submitted_at: submittedAt,
        children_count: reg.children.length,
        google_sheet_synced: false,
        emails_sent: false,
      },
      200,
    );
  }

  const sheetPromise = (async (): Promise<boolean> => {
    if (!sheetsConfigured) return false;
    const rows = buildSheetRows(applicationId, submittedAt, reg);
    await appendRowsToGoogleSheet(saEmail, saPrivateKey, sheetId, sheetTab, rows);
    return true;
  })();

  const emailPromise = (async (): Promise<boolean> => {
    if (!emailConfigured) return false;
    const parentMail = buildParentConfirmationEmail(applicationId, submittedAt, reg);
    const adminMail = buildAdminSummaryEmail(applicationId, submittedAt, reg);

    const [parentResult, adminResult] = await Promise.allSettled([
      sendResendEmail(
        resendApiKey,
        fromEmail,
        reg.parent1.email,
        parentMail.subject,
        parentMail.html,
        adminEmail,
      ),
      sendResendEmail(
        resendApiKey,
        fromEmail,
        adminEmail,
        adminMail.subject,
        adminMail.html,
        reg.parent1.email,
      ),
    ]);

    const parentOk = parentResult.status === "fulfilled" && parentResult.value;
    const adminOk = adminResult.status === "fulfilled" && adminResult.value;
    return parentOk || adminOk;
  })();

  const [sheetOutcome, emailOutcome] = await Promise.allSettled([sheetPromise, emailPromise]);

  if (sheetsConfigured && sheetOutcome.status === "rejected") {
    return jsonResponse(
      {
        ok: false,
        error: "Failed to record registration in Google Sheets.",
        application_id: applicationId,
        submitted_at: submittedAt,
      },
      502,
    );
  }

  const googleSheetSynced = sheetOutcome.status === "fulfilled" && sheetOutcome.value;
  const emailsSent = emailOutcome.status === "fulfilled" && emailOutcome.value;

  return jsonResponse(
    {
      ok: true,
      mode: "live",
      application_id: applicationId,
      submitted_at: submittedAt,
      children_count: reg.children.length,
      google_sheet_synced: googleSheetSynced,
      emails_sent: emailsSent,
    },
    200,
  );
}
