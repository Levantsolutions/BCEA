/**
 * Netlify Serverless Function v2: MailerLite Sent Campaigns (`/.netlify/functions/mailerlite-campaigns`).
 * Fetches sent newsletters from MailerLite Connect API when `MAILERLITE_API_KEY` is configured,
 * and returns a clean preview state when the environment variable is unset.
 */

const JSON_HEADERS = {
  "Content-Type": "application/json",
  "Cache-Control": "no-store",
};

interface MailerLiteEmailItem {
  subject?: string | null;
  preview_url?: string | null;
  web_url?: string | null;
}

interface MailerLiteCampaignRaw {
  id?: string | number;
  name?: string | null;
  subject?: string | null;
  finished_at?: string | null;
  scheduled_for?: string | null;
  created_at?: string | null;
  preview_url?: string | null;
  web_url?: string | null;
  emails?: MailerLiteEmailItem[] | null;
}

interface MailerLiteCampaignsResponse {
  data?: MailerLiteCampaignRaw[];
}

export interface MappedNewsletterCampaign {
  id: string;
  name: string;
  subject: string;
  sent_at: string;
  preview_url: string | null;
  web_url: string | null;
  is_sponsored: boolean;
}

const SPONSORED_PATTERN = /\[sponsored\]|sponsored:|برعاية/i;

function jsonResponse(payload: unknown, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: JSON_HEADERS,
  });
}

function isSponsoredCampaign(name: string, subject: string): boolean {
  return SPONSORED_PATTERN.test(name) || SPONSORED_PATTERN.test(subject);
}

export default async function handler(req: Request): Promise<Response> {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: JSON_HEADERS });
  }
  if (req.method !== "GET") {
    return jsonResponse({ ok: false, error: "Method not allowed" }, 405);
  }

  const apiKey = process.env.MAILERLITE_API_KEY?.trim();
  if (!apiKey) {
    return jsonResponse(
      {
        ok: true,
        mode: "preview",
        campaigns: [],
        message:
          "Connect MAILERLITE_API_KEY in Netlify environment variables to automatically display sent newsletters.",
      },
      200,
    );
  }

  try {
    const upstream = await fetch(
      "https://connect.mailerlite.com/api/campaigns?filter[status]=sent&sort=-finished_at&limit=25",
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          Accept: "application/json",
        },
      },
    );

    if (!upstream.ok) {
      return jsonResponse(
        { ok: false, error: `MailerLite upstream returned status ${upstream.status}` },
        502,
      );
    }

    const body = (await upstream.json()) as MailerLiteCampaignsResponse;
    const rawList = Array.isArray(body.data) ? body.data : [];

    const campaigns: MappedNewsletterCampaign[] = rawList
      .map((item) => {
        const firstEmail = Array.isArray(item.emails) ? item.emails[0] : undefined;
        const name = String(item.name ?? "").trim();
        const subject = String(firstEmail?.subject ?? item.subject ?? name).trim();
        const sentAt = String(item.finished_at ?? item.scheduled_for ?? item.created_at ?? "").trim();
        const previewUrl = firstEmail?.preview_url ?? item.preview_url ?? null;
        const webUrl = firstEmail?.web_url ?? item.web_url ?? previewUrl;

        return {
          id: String(item.id ?? ""),
          name: name || subject || "School Newsletter",
          subject: subject || name || "School Newsletter",
          sent_at: sentAt,
          preview_url: previewUrl ? String(previewUrl) : null,
          web_url: webUrl ? String(webUrl) : null,
          is_sponsored: isSponsoredCampaign(name, subject),
        };
      })
      .sort((a, b) => {
        const ta = Date.parse(a.sent_at);
        const tb = Date.parse(b.sent_at);
        if (Number.isNaN(ta) && Number.isNaN(tb)) return 0;
        if (Number.isNaN(ta)) return 1;
        if (Number.isNaN(tb)) return -1;
        return tb - ta;
      });

    return jsonResponse({ ok: true, mode: "live", campaigns }, 200);
  } catch {
    return jsonResponse({ ok: false, error: "Upstream MailerLite request failed" }, 502);
  }
}
