import type { NewsArticle } from "@/lib/schemas";
import type { BilingualText } from "@/lib/i18n/locale";

export const NEWS_CATEGORY_LABELS: Record<NewsArticle["category"] | "all", BilingualText> = {
  all: { en: "All Stories", ar: "جميع القصص" },
  academy_news: { en: "School Stories", ar: "قصص الأكاديمية" },
  student_spotlight: { en: "Student Spotlights", ar: "إضاءات طلابية" },
  bc_credit_updates: { en: "BC Credit Updates", ar: "تحديثات الساعات المعتمدة" },
  community_events: { en: "Surrey Campus Events", ar: "فعاليات سري" },
};

/**
 * Sample stories removed for launch; live School Stories are managed in `/admin/cms`
 * (`PlatformDataContext.articles` where `status === "published"`).
 */
export const NEWS_ARTICLES: NewsArticle[] = [];

export type NewsletterIssue = {
  issue_number: number;
  date: string;
  subject: BilingualText;
  summary: BilingualText;
  highlights: BilingualText[];
  sponsor_credit: BilingualText;
};

/**
 * Sample issues removed for launch; live sent newsletters are fetched from
 * `GET /.netlify/functions/mailerlite-campaigns`.
 */
export const NEWSLETTER_ARCHIVE: NewsletterIssue[] = [];

export interface MailerLiteCampaignItem {
  id: string;
  name: string;
  subject: string;
  sent_at: string;
  preview_url: string | null;
  web_url: string | null;
  is_sponsored: boolean;
}

export type MailerLiteCampaignsResult = {
  mode: "live" | "preview" | "unavailable";
  campaigns: MailerLiteCampaignItem[];
  message?: string;
};

export async function fetchMailerLiteCampaigns(
  signal?: AbortSignal,
): Promise<MailerLiteCampaignsResult> {
  try {
    const res = await fetch("/.netlify/functions/mailerlite-campaigns", {
      method: "GET",
      headers: { Accept: "application/json" },
      cache: "no-store",
      signal,
    });

    if (res.status === 404) {
      return { mode: "preview", campaigns: [] };
    }

    const data = (await res.json().catch(() => null)) as
      | { ok?: boolean; mode?: string; campaigns?: MailerLiteCampaignItem[]; message?: string; error?: string }
      | null;

    if (!res.ok || !data?.ok) {
      return {
        mode: "unavailable",
        campaigns: [],
        message: data?.error,
      };
    }

    const campaigns = Array.isArray(data.campaigns) ? data.campaigns : [];
    const sorted = [...campaigns].sort((a, b) => {
      const ta = Date.parse(a.sent_at);
      const tb = Date.parse(b.sent_at);
      if (Number.isNaN(ta) && Number.isNaN(tb)) return 0;
      if (Number.isNaN(ta)) return 1;
      if (Number.isNaN(tb)) return -1;
      return tb - ta;
    });

    return {
      mode: data.mode === "live" ? "live" : "preview",
      campaigns: sorted,
      message: data.message,
    };
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      throw err;
    }
    return { mode: "preview", campaigns: [] };
  }
}
