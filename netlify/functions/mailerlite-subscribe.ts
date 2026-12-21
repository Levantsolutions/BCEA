/**
 * Netlify Serverless Function v2: MailerLite Subscribe (`/.netlify/functions/mailerlite-subscribe`).
 * Validates email + honeypot, posts to MailerLite Connect API when `MAILERLITE_API_KEY`
 * is set, and returns a clean preview response when unset.
 */

const JSON_HEADERS = {
  "Content-Type": "application/json",
  "Cache-Control": "no-store",
};

interface SubscribeRequestBody {
  email?: unknown;
  full_name?: unknown;
  preferred_locale?: unknown;
  segments?: unknown;
  source_widget?: unknown;
  company_website?: unknown;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function jsonResponse(payload: unknown, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: JSON_HEADERS,
  });
}

async function postToMailerLite(
  apiKey: string,
  payload: Record<string, unknown>,
): Promise<Response> {
  return fetch("https://connect.mailerlite.com/api/subscribers", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(payload),
  });
}

export default async function handler(req: Request): Promise<Response> {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: JSON_HEADERS });
  }
  if (req.method !== "POST") {
    return jsonResponse({ ok: false, error: "Method not allowed" }, 405);
  }

  let body: SubscribeRequestBody;
  try {
    body = (await req.json()) as SubscribeRequestBody;
  } catch {
    return jsonResponse({ ok: false, error: "Invalid JSON payload" }, 400);
  }

  if (!body || typeof body !== "object") {
    return jsonResponse({ ok: false, error: "Invalid request payload" }, 400);
  }

  if (typeof body.company_website === "string" && body.company_website.trim().length > 0) {
    return jsonResponse({ ok: false, error: "Invalid submission" }, 400);
  }

  const email = typeof body.email === "string" ? body.email.trim() : "";
  if (!email || email.length > 254 || !EMAIL_PATTERN.test(email)) {
    return jsonResponse({ ok: false, error: "Please provide a valid email address." }, 400);
  }

  const fullName =
    typeof body.full_name === "string" && body.full_name.trim().length > 0
      ? body.full_name.trim().slice(0, 120)
      : "";

  const apiKey = process.env.MAILERLITE_API_KEY?.trim();
  const groupId = process.env.MAILERLITE_GROUP_ID?.trim();

  if (!apiKey) {
    return jsonResponse({ ok: true, mode: "preview", subscribed: true }, 200);
  }

  const basePayload: Record<string, unknown> = { email };
  if (fullName) {
    basePayload.fields = { name: fullName };
  }
  if (groupId) {
    basePayload.groups = [groupId];
  }

  try {
    let upstream = await postToMailerLite(apiKey, basePayload);

    // Retry cleanly with minimal safe payload if MailerLite rejects custom fields with 422
    if (upstream.status === 422 && basePayload.fields) {
      const minimalPayload: Record<string, unknown> = {
        email,
        fields: fullName ? { name: fullName } : undefined,
        groups: groupId ? [groupId] : undefined,
      };
      upstream = await postToMailerLite(apiKey, minimalPayload);

      if (upstream.status === 422) {
        const emailOnlyPayload: Record<string, unknown> = { email };
        if (groupId) emailOnlyPayload.groups = [groupId];
        upstream = await postToMailerLite(apiKey, emailOnlyPayload);
      }
    }

    if (!upstream.ok) {
      const status = upstream.status === 422 ? 422 : 502;
      return jsonResponse(
        {
          ok: false,
          error:
            status === 422
              ? "Unable to subscribe with that email address."
              : `MailerLite upstream returned status ${upstream.status}`,
        },
        status,
      );
    }

    return jsonResponse({ ok: true, mode: "live", subscribed: true }, 200);
  } catch {
    return jsonResponse({ ok: false, error: "Upstream MailerLite subscription failed" }, 502);
  }
}
