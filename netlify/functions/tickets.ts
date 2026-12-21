/**
 * Netlify Serverless Function v2: Support Tickets (`/.netlify/functions/tickets`).
 * - POST (public): validates honeypot + ticket payload, persists to Supabase or Google Sheet
 *   (`Tickets` tab) when configured, sends an instant admin alert via Resend, and falls back
 *   to a clean preview response when backend credentials are unset.
 * - GET / PATCH (admin only): enforces `Authorization: Bearer <TICKETS_ADMIN_KEY>` via
 *   `crypto.timingSafeEqual` and reads/updates tickets in Supabase when configured.
 */

import { createPrivateKey, createSign, randomBytes, timingSafeEqual } from "node:crypto";

const JSON_HEADERS = {
  "Content-Type": "application/json",
  "Cache-Control": "no-store",
};

type TicketStatus = "open" | "in_progress" | "waiting_on_family" | "resolved";
type TicketPriority = "normal" | "high";

interface TicketRecord {
  id: string;
  ticketId: string;
  created_at: string;
  updated_at: string;
  subject: string;
  category: string;
  requester_name: string;
  requester_email: string;
  requester_phone: string | null;
  message: string;
  source: string;
  preferred_locale: "en" | "ar";
  status: TicketStatus;
  priority: TicketPriority;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const FORMULA_PREFIX_PATTERN = /^[=+\-@\t\r]/;
const VALID_STATUSES = new Set<TicketStatus>([
  "open",
  "in_progress",
  "waiting_on_family",
  "resolved",
]);

function jsonResponse(payload: unknown, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: JSON_HEADERS,
  });
}

function asTrimmedString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function escapeSheetCell(value: string | null | undefined): string {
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

function isAdminAuthorized(req: Request): boolean {
  const adminKey = process.env.TICKETS_ADMIN_KEY?.trim() ?? "";
  if (!adminKey) return false;

  const authHeader = req.headers.get("authorization") ?? "";
  const match = /^Bearer\s+(.+)$/i.exec(authHeader);
  const token = match?.[1]?.trim() ?? "";
  if (!token) return false;

  const expectedBuf = Buffer.from(adminKey, "utf8");
  const actualBuf = Buffer.from(token, "utf8");
  if (expectedBuf.length !== actualBuf.length) return false;

  return timingSafeEqual(expectedBuf, actualBuf);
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

async function persistTicketToGoogleSheet(
  serviceAccountEmail: string,
  privateKey: string,
  sheetId: string,
  sheetTab: string,
  ticket: TicketRecord,
): Promise<void> {
  const token = await getGoogleAccessToken(
    serviceAccountEmail,
    privateKey,
    "https://www.googleapis.com/auth/spreadsheets",
  );

  const row = [
    ticket.created_at,
    ticket.id,
    ticket.status,
    ticket.category,
    ticket.subject,
    ticket.requester_name,
    ticket.requester_email,
    ticket.requester_phone ?? "",
    ticket.message,
    ticket.source,
    ticket.preferred_locale,
  ].map(escapeSheetCell);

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
      values: [row],
    }),
  });

  if (!res.ok) {
    throw new Error(`Google Sheets ticket append failed with status ${res.status}`);
  }
}

async function persistTicketToSupabase(
  supabaseUrl: string,
  serviceRoleKey: string,
  ticket: TicketRecord,
): Promise<void> {
  const baseUrl = supabaseUrl.replace(/\/+$/, "");
  const res = await fetch(`${baseUrl}/rest/v1/tickets`, {
    method: "POST",
    headers: {
      apikey: serviceRoleKey,
      Authorization: `Bearer ${serviceRoleKey}`,
      "Content-Type": "application/json",
      Prefer: "return=representation",
    },
    body: JSON.stringify({
      id: ticket.id,
      created_at: ticket.created_at,
      updated_at: ticket.updated_at,
      subject: ticket.subject,
      category: ticket.category,
      requester_name: ticket.requester_name,
      requester_email: ticket.requester_email,
      requester_phone: ticket.requester_phone,
      message: ticket.message,
      source: ticket.source,
      preferred_locale: ticket.preferred_locale,
      status: ticket.status,
      priority: ticket.priority,
    }),
  });

  if (!res.ok) {
    throw new Error(`Supabase ticket insert failed with status ${res.status}`);
  }
}

async function sendAdminTicketAlert(
  apiKey: string,
  fromEmail: string,
  adminEmail: string,
  ticket: TicketRecord,
): Promise<boolean> {
  const subject = `[BCEA Ticket ${ticket.id}] ${ticket.subject} (${ticket.category})`;
  const html = `<div style="font-family:Arial,sans-serif;color:#141D26;max-width:640px;margin:0 auto;padding:20px;background:#FAF8F3;">
    <h2 style="color:#0B1F3A;margin-top:0;">New Support Ticket: ${escapeHtml(ticket.id)}</h2>
    <div style="border:1px solid #E6DFD1;background:#FFFFFF;padding:14px;border-radius:6px;font-size:14px;">
      <p style="margin:4px 0;"><strong>Category:</strong> ${escapeHtml(ticket.category)}</p>
      <p style="margin:4px 0;"><strong>Subject:</strong> ${escapeHtml(ticket.subject)}</p>
      <p style="margin:4px 0;"><strong>From:</strong> ${escapeHtml(ticket.requester_name)} (${escapeHtml(ticket.requester_email)})</p>
      <p style="margin:4px 0;"><strong>Phone:</strong> ${escapeHtml(ticket.requester_phone || "Not provided")}</p>
      <p style="margin:4px 0;"><strong>Source:</strong> ${escapeHtml(ticket.source)} | <strong>Locale:</strong> ${escapeHtml(ticket.preferred_locale.toUpperCase())}</p>
      <hr style="border:none;border-top:1px solid #E6DFD1;margin:12px 0;" />
      <p style="margin:4px 0;white-space:pre-wrap;">${escapeHtml(ticket.message)}</p>
    </div>
    <p style="font-size:12px;color:#475569;margin-top:12px;">Reply directly to this email to respond to ${escapeHtml(ticket.requester_email)}.</p>
  </div>`;

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: fromEmail,
      to: [adminEmail],
      reply_to: ticket.requester_email,
      subject,
      html,
    }),
  });
  return res.ok;
}

async function handleCreateTicket(req: Request): Promise<Response> {
  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return jsonResponse({ ok: false, error: "Invalid JSON payload" }, 400);
  }

  if (!raw || typeof raw !== "object") {
    return jsonResponse({ ok: false, error: "Invalid ticket payload" }, 400);
  }

  const body = raw as Record<string, unknown>;
  if (typeof body.company_website === "string" && body.company_website.trim().length > 0) {
    return jsonResponse({ ok: false, error: "Invalid submission" }, 400);
  }

  const requesterName = asTrimmedString(
    body.requester_name ?? body.full_name ?? body.visitorName,
  );
  const requesterEmail = asTrimmedString(
    body.requester_email ?? body.email ?? body.visitorEmail,
  );
  const requesterPhone = asTrimmedString(
    body.requester_phone ?? body.phone_number ?? body.visitorPhone,
  );
  const category = asTrimmedString(body.category ?? body.topic) || "general_office";
  const message = asTrimmedString(body.message ?? body.question);
  const subject =
    asTrimmedString(body.subject) ||
    `${category.replace(/_/g, " ")}: ${message.slice(0, 60)}`;
  const source = asTrimmedString(body.source ?? body.sourcePage ?? body.source_page) || "/contact";
  const preferredLocale = body.preferred_locale === "ar" || body.preferredLocale === "ar" ? "ar" : "en";
  const priority: TicketPriority = body.priority === "high" ? "high" : "normal";

  const fieldErrors: Record<string, string[]> = {};
  if (requesterName.length < 2) {
    fieldErrors.requester_name = ["Full name is required."];
  }
  if (!EMAIL_PATTERN.test(requesterEmail)) {
    fieldErrors.requester_email = ["A valid email address is required."];
  }
  if (message.length < 5 || message.length > 4000) {
    fieldErrors.message = ["Message must be between 5 and 4000 characters."];
  }
  if (Object.keys(fieldErrors).length > 0) {
    return jsonResponse(
      { ok: false, error: "Please check required ticket fields.", fieldErrors },
      422,
    );
  }

  const now = new Date();
  const createdAt = now.toISOString();
  const ticketId = `TKT-${now.getUTCFullYear()}-${randomBytes(3).toString("hex").toUpperCase()}`;

  const ticket: TicketRecord = {
    id: ticketId,
    ticketId,
    created_at: createdAt,
    updated_at: createdAt,
    subject,
    category,
    requester_name: requesterName,
    requester_email: requesterEmail,
    requester_phone: requesterPhone || null,
    message,
    source,
    preferred_locale: preferredLocale,
    status: "open",
    priority,
  };

  const supabaseUrl = process.env.SUPABASE_URL?.trim() ?? "";
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ?? "";
  const supabaseConfigured = Boolean(supabaseUrl && supabaseKey);

  const saEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL?.trim() ?? "";
  const saPrivateKey = process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY?.trim() ?? "";
  const sheetId = process.env.GOOGLE_SHEET_ID?.trim() ?? "";
  const sheetTab = process.env.GOOGLE_TICKETS_SHEET_TAB?.trim() || "Tickets";
  const sheetsConfigured = Boolean(saEmail && saPrivateKey && sheetId);

  const resendApiKey = process.env.RESEND_API_KEY?.trim() ?? "";
  const adminEmail =
    process.env.ADMIN_NOTIFICATION_EMAIL?.trim() || "administration@bcegyptianacademy.org";
  const fromEmail = process.env.FROM_EMAIL?.trim() || "BCEA Support <onboarding@resend.dev>";
  const emailConfigured = Boolean(resendApiKey);

  if (!supabaseConfigured && !sheetsConfigured && !emailConfigured) {
    return jsonResponse(
      {
        ok: true,
        mode: "preview",
        ticketId,
        inquiry_id: ticketId,
        ticket,
      },
      200,
    );
  }

  const persistenceConfigured = supabaseConfigured || sheetsConfigured;

  const persistPromise = (async (): Promise<boolean> => {
    if (supabaseConfigured) {
      await persistTicketToSupabase(supabaseUrl, supabaseKey, ticket);
      return true;
    }
    if (sheetsConfigured) {
      await persistTicketToGoogleSheet(saEmail, saPrivateKey, sheetId, sheetTab, ticket);
      return true;
    }
    return false;
  })();

  const emailPromise = (async (): Promise<boolean> => {
    if (!emailConfigured) return false;
    return sendAdminTicketAlert(resendApiKey, fromEmail, adminEmail, ticket);
  })();

  const [persistOutcome, emailOutcome] = await Promise.allSettled([persistPromise, emailPromise]);

  if (persistenceConfigured && persistOutcome.status === "rejected") {
    return jsonResponse(
      {
        ok: false,
        error: "Failed to persist support ticket.",
        ticketId,
      },
      502,
    );
  }

  return jsonResponse(
    {
      ok: true,
      mode: "live",
      ticketId,
      inquiry_id: ticketId,
      persisted: persistOutcome.status === "fulfilled" && persistOutcome.value,
      email_sent: emailOutcome.status === "fulfilled" && emailOutcome.value,
      ticket,
    },
    200,
  );
}

async function handleListTickets(req: Request): Promise<Response> {
  if (!isAdminAuthorized(req)) {
    return jsonResponse({ ok: false, error: "Unauthorized" }, 401);
  }

  const supabaseUrl = process.env.SUPABASE_URL?.trim() ?? "";
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ?? "";
  if (!supabaseUrl || !supabaseKey) {
    return jsonResponse(
      {
        ok: true,
        mode: "preview",
        tickets: [],
        message: "Connect SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY for server-side ticket listing.",
      },
      200,
    );
  }

  try {
    const reqUrl = new URL(req.url);
    const statusParam = reqUrl.searchParams.get("status")?.trim() ?? "";
    const rawLimit = Number.parseInt(reqUrl.searchParams.get("limit") ?? "50", 10);
    const limit = Number.isFinite(rawLimit) && rawLimit > 0 ? Math.min(rawLimit, 200) : 50;

    const baseUrl = supabaseUrl.replace(/\/+$/, "");
    let queryUrl = `${baseUrl}/rest/v1/tickets?select=*&order=created_at.desc&limit=${limit}`;
    if (statusParam && VALID_STATUSES.has(statusParam as TicketStatus)) {
      queryUrl += `&status=eq.${encodeURIComponent(statusParam)}`;
    }

    const res = await fetch(queryUrl, {
      method: "GET",
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`,
        Accept: "application/json",
      },
    });

    if (!res.ok) {
      return jsonResponse(
        { ok: false, error: `Supabase upstream returned status ${res.status}` },
        502,
      );
    }

    const tickets = (await res.json()) as unknown[];
    return jsonResponse({ ok: true, mode: "live", tickets }, 200);
  } catch {
    return jsonResponse({ ok: false, error: "Failed to fetch tickets" }, 502);
  }
}

async function handleUpdateTicket(req: Request): Promise<Response> {
  if (!isAdminAuthorized(req)) {
    return jsonResponse({ ok: false, error: "Unauthorized" }, 401);
  }

  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return jsonResponse({ ok: false, error: "Invalid JSON payload" }, 400);
  }

  if (!raw || typeof raw !== "object") {
    return jsonResponse({ ok: false, error: "Invalid update payload" }, 400);
  }

  const body = raw as Record<string, unknown>;
  const ticketId = asTrimmedString(body.id ?? body.ticketId);
  if (!ticketId) {
    return jsonResponse({ ok: false, error: "Ticket id is required." }, 400);
  }

  const updates: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };
  let hasUpdateField = false;

  if (body.status !== undefined) {
    const status = asTrimmedString(body.status) as TicketStatus;
    if (!VALID_STATUSES.has(status)) {
      return jsonResponse({ ok: false, error: "Invalid ticket status." }, 400);
    }
    updates.status = status;
    hasUpdateField = true;
  }

  if (body.priority !== undefined) {
    if (body.priority !== "normal" && body.priority !== "high") {
      return jsonResponse({ ok: false, error: "Invalid ticket priority." }, 400);
    }
    updates.priority = body.priority;
    hasUpdateField = true;
  }

  if (body.assigned_to !== undefined || body.assignedTo !== undefined) {
    const assigned = asTrimmedString(body.assigned_to ?? body.assignedTo);
    updates.assigned_to = assigned || null;
    hasUpdateField = true;
  }

  if (body.staff_notes !== undefined || body.staffNotes !== undefined) {
    const notes = body.staff_notes ?? body.staffNotes;
    if (!Array.isArray(notes)) {
      return jsonResponse({ ok: false, error: "staff_notes must be an array." }, 400);
    }
    updates.staff_notes = notes;
    hasUpdateField = true;
  }

  if (!hasUpdateField) {
    return jsonResponse({ ok: false, error: "No valid update fields supplied." }, 400);
  }

  const supabaseUrl = process.env.SUPABASE_URL?.trim() ?? "";
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ?? "";
  if (!supabaseUrl || !supabaseKey) {
    return jsonResponse({ ok: true, mode: "preview", updated: true, ticketId }, 200);
  }

  try {
    const baseUrl = supabaseUrl.replace(/\/+$/, "");
    const res = await fetch(
      `${baseUrl}/rest/v1/tickets?id=eq.${encodeURIComponent(ticketId)}`,
      {
        method: "PATCH",
        headers: {
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`,
          "Content-Type": "application/json",
          Prefer: "return=representation",
        },
        body: JSON.stringify(updates),
      },
    );

    if (!res.ok) {
      return jsonResponse(
        { ok: false, error: `Supabase upstream returned status ${res.status}` },
        502,
      );
    }

    const updatedRows = (await res.json()) as unknown[];
    if (!Array.isArray(updatedRows) || updatedRows.length === 0) {
      return jsonResponse({ ok: false, error: "Ticket not found" }, 404);
    }

    return jsonResponse({ ok: true, mode: "live", ticket: updatedRows[0] }, 200);
  } catch {
    return jsonResponse({ ok: false, error: "Failed to update ticket" }, 502);
  }
}

export default async function handler(req: Request): Promise<Response> {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: JSON_HEADERS });
  }
  if (req.method === "POST") {
    return handleCreateTicket(req);
  }
  if (req.method === "GET") {
    return handleListTickets(req);
  }
  if (req.method === "PATCH") {
    return handleUpdateTicket(req);
  }
  return jsonResponse({ ok: false, error: "Method not allowed" }, 405);
}
