import type { BotChatMessage, IntegrationsConfig } from "@/types/bcea";
import { siteConfig } from "@/config/siteConfig";
import type { PublicKnowledgeSource } from "./publicKnowledgeIndex";
import { DEFAULT_ASSISTANT_INSTRUCTIONS } from "@/data/seedIntegrationsSeo";

export type LiveAiProviderId = "anthropic" | "openai" | "gemini" | "custom";

export function getActiveLiveProvider(
  cfg: IntegrationsConfig,
): {
  provider: LiveAiProviderId;
  apiKey: string;
  model: string;
  temperature: number;
  maxTokens: number;
  orgId?: string;
  baseUrl?: string;
  authHeader?: string;
  customHeaders?: Record<string, string>;
} | null {
  if (!cfg.useLiveLlmForAssistant) return null;
  const p = cfg.activeAiProvider;
  if (p === "builtin") return null;

  if (p === "anthropic" && cfg.ai.anthropic.apiKey.trim()) {
    return {
      provider: "anthropic",
      apiKey: cfg.ai.anthropic.apiKey.trim(),
      model: cfg.ai.anthropic.model || "claude-sonnet-4-5",
      temperature: cfg.ai.anthropic.temperature ?? 0.3,
      maxTokens: cfg.ai.anthropic.maxTokens ?? 700,
    };
  }
  if (p === "openai" && cfg.ai.openai.apiKey.trim()) {
    return {
      provider: "openai",
      apiKey: cfg.ai.openai.apiKey.trim(),
      model: cfg.ai.openai.model || "gpt-4o-mini",
      orgId: cfg.ai.openai.orgId?.trim() || undefined,
      temperature: cfg.ai.openai.temperature ?? 0.3,
      maxTokens: cfg.ai.openai.maxTokens ?? 700,
    };
  }
  if (p === "gemini" && cfg.ai.gemini.apiKey.trim()) {
    return {
      provider: "gemini",
      apiKey: cfg.ai.gemini.apiKey.trim(),
      model: cfg.ai.gemini.model || "gemini-2.5-flash",
      temperature: cfg.ai.gemini.temperature ?? 0.3,
      maxTokens: cfg.ai.gemini.maxTokens ?? 700,
    };
  }
  if (p === "custom" && cfg.ai.custom.baseUrl.trim() && cfg.ai.custom.apiKey.trim()) {
    let customHeaders: Record<string, string> = {};
    try {
      const parsed = JSON.parse(cfg.ai.custom.customHeadersJson || "{}");
      if (parsed && typeof parsed === "object") {
        customHeaders = parsed as Record<string, string>;
      }
    } catch {
      customHeaders = {};
    }
    return {
      provider: "custom",
      apiKey: cfg.ai.custom.apiKey.trim(),
      model: cfg.ai.custom.model || "bcea-public-assistant",
      baseUrl: cfg.ai.custom.baseUrl.trim(),
      authHeader: cfg.ai.custom.authHeader || "Authorization",
      customHeaders,
      temperature: 0.3,
      maxTokens: 700,
    };
  }
  return null;
}

export function isLiveLlmReady(cfg: IntegrationsConfig): boolean {
  return getActiveLiveProvider(cfg) !== null;
}

/**
 * Serializes ONLY published/active public BCEA records into a compact grounding prompt.
 * HARD SECURITY BOUNDARY: Never includes Board Minutes, RBAC users, Analytics, Drafts,
 * Event Planner budgets, or Visitor Support Tickets.
 */
export function serializePublicContextForLlm(
  source: PublicKnowledgeSource,
  locale: "en" | "ar",
): string {
  const grades = source.gradeLevels
    .filter((g) => g.active)
    .sort((a, b) => a.order - b.order)
    .map((g) => `- ${g.title_en} (${g.age_label_en}): ${g.summary_en}`)
    .join("\n");

  const programs = source.programs
    .filter((p) => p.status === "published")
    .map((p) => `- ${p.title.en} (${p.ageOrGrade.en}): ${p.summary.en}`)
    .join("\n");

  const events = source.publicCalendar
    .slice(0, 8)
    .map((e) => `- ${e.start_datetime.slice(0, 10)}: ${e.title.en} (${e.location}) · ${e.description.en}`)
    .join("\n");

  const news = source.articles
    .filter((a) => a.status === "published")
    .slice(0, 5)
    .map((a) => `- ${a.title.en}: ${a.excerpt.en}`)
    .join("\n");

  const plans = source.sponsorPlans
    .filter((p) => p.active)
    .map((p) => `- ${p.name_en}: $${p.price_cad} CAD/${p.interval} (up to ${p.max_slots} slots)`)
    .join("\n");

  const sadaqah = source.sadaqahTiers
    .filter((s) => s.active)
    .map((s) => `- ${s.title_en}: $${s.suggested_cad} CAD (${s.frequency}) · ${s.description_en}`)
    .join("\n");

  const packs = source.studyPacks
    .filter((p) => p.status === "published")
    .map((p) => `- ${p.title.en} (${p.price_cad > 0 ? `$${p.price_cad} CAD` : "Free"}): ${p.description.en}`)
    .join("\n");

  return [
    `PUBLIC BCEA KNOWLEDGE CONTEXT (Preferred UI Language: ${locale === "ar" ? "Arabic" : "English"})`,
    `Academy: BC Egyptian Academy for Arabic and Islamic Studies (Surrey, BC · Est. 1976)`,
    `Campus: ${siteConfig.campus.full}`,
    `Class Schedule: ${source.publicTokens.CLASS_SCHEDULE_HOURS || "Sundays, 11:00 am – 3:00 pm"}`,
    `Term Dates: ${source.publicTokens.TERM_DATES || "Sept 2026 – May 2027"} (${source.publicTokens.NEXT_TERM_STATUS || "Registration open · 2026–27"})`,
    `Office Contact: ${source.publicTokens.CONTACT_EMAIL || "administration@bcegyptianacademy.org"} | ${source.publicTokens.ACADEMY_PHONE || "+1 778-879-4362"}`,
    `Privacy Policy: BC PIPA compliant, zero behavioral ad tracking cookies, photo consent verified.`,
    `Surrey Prayer Times: Live ISNA (Method 2) Surrey, BC timings available on the homepage Daily Family Companion.`,
    `\nPUBLISHED GRADES & LEVELS:\n${grades}`,
    `\nPUBLISHED PROGRAMS:\n${programs}`,
    `\nPUBLISHED CALENDAR EVENTS:\n${events}`,
    `\nPUBLISHED NEWSROOM HIGHLIGHTS:\n${news}`,
    `\nETHICAL PATRONAGE TIERS:\n${plans}`,
    `\nSADAQAH JARIYAH ENDOWMENT:\n${sadaqah}`,
    `\nDIGITAL STUDY PACKS:\n${packs}`,
  ].join("\n");
}

async function directBrowserFetchFallback(
  active: NonNullable<ReturnType<typeof getActiveLiveProvider>>,
  systemPrompt: string,
  messages: Array<{ role: "user" | "assistant"; content: string }>,
): Promise<string | null> {
  if (active.provider === "anthropic") {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": active.apiKey,
        "anthropic-version": "2023-06-01",
        "anthropic-dangerous-direct-browser-access": "true",
      },
      body: JSON.stringify({
        model: active.model,
        max_tokens: active.maxTokens,
        temperature: active.temperature,
        system: systemPrompt,
        messages,
      }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      content?: Array<{ type?: string; text?: string }>;
    };
    return data.content?.find((b) => b.type === "text" && b.text)?.text?.trim() || null;
  }

  if (active.provider === "openai") {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      Authorization: `Bearer ${active.apiKey}`,
    };
    if (active.orgId) headers["OpenAI-Organization"] = active.orgId;
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers,
      body: JSON.stringify({
        model: active.model,
        temperature: active.temperature,
        max_tokens: active.maxTokens,
        messages: [{ role: "system", content: systemPrompt }, ...messages],
      }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    return data.choices?.[0]?.message?.content?.trim() || null;
  }

  if (active.provider === "gemini") {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(active.model)}:generateContent?key=${encodeURIComponent(active.apiKey)}`;
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: messages.map((m) => ({
          role: m.role === "assistant" ? "model" : "user",
          parts: [{ text: m.content }],
        })),
        generationConfig: {
          temperature: active.temperature,
          maxOutputTokens: active.maxTokens,
        },
      }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    return (
      data.candidates?.[0]?.content?.parts
        ?.map((p) => p.text ?? "")
        .join("")
        .trim() || null
    );
  }

  if (active.provider === "custom" && active.baseUrl) {
    const hdrName = active.authHeader || "Authorization";
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      ...(active.customHeaders ?? {}),
    };
    headers[hdrName] =
      hdrName.toLowerCase() === "authorization" && !/^bearer\s+/i.test(active.apiKey)
        ? `Bearer ${active.apiKey}`
        : active.apiKey;
    const res = await fetch(active.baseUrl, {
      method: "POST",
      headers,
      body: JSON.stringify({
        model: active.model,
        temperature: active.temperature,
        max_tokens: active.maxTokens,
        messages: [{ role: "system", content: systemPrompt }, ...messages],
      }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
      text?: string;
    };
    return data.choices?.[0]?.message?.content?.trim() || data.text?.trim() || null;
  }

  return null;
}

/**
 * Calls the active Control Panel LLM via Netlify Function proxy first,
 * falling back to direct browser REST fetch for local dev/preview,
 * and returning `null` cleanly if unreachable so the built-in semantic engine takes over seamlessly.
 */
export async function requestLiveLlmAnswer({
  integrations,
  source,
  locale,
  history,
  userMessage,
}: {
  integrations: IntegrationsConfig;
  source: PublicKnowledgeSource;
  locale: "en" | "ar";
  history: BotChatMessage[];
  userMessage: string;
}): Promise<string | null> {
  const active = getActiveLiveProvider(integrations);
  if (!active) return null;

  const baseInstructions =
    integrations.assistantSystemInstructions?.trim() || DEFAULT_ASSISTANT_INSTRUCTIONS;
  const publicContext = serializePublicContextForLlm(source, locale);
  const systemPrompt = `${baseInstructions}\n\n${publicContext}`;

  const recentTurns: Array<{ role: "user" | "assistant"; content: string }> = [
    ...history.slice(-6).map((m) => ({
      role: (m.sender === "visitor" ? "user" : "assistant") as "user" | "assistant",
      content: m.text,
    })),
    { role: "user", content: userMessage },
  ];

  // 1. Primary: Netlify Function proxy (`/.netlify/functions/ai-chat`)
  try {
    const proxyRes = await fetch("/.netlify/functions/ai-chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        provider: active.provider,
        apiKey: active.apiKey,
        model: active.model,
        systemPrompt,
        messages: recentTurns,
        temperature: active.temperature,
        maxTokens: active.maxTokens,
        orgId: active.orgId,
        baseUrl: active.baseUrl,
        authHeader: active.authHeader,
        customHeaders: active.customHeaders,
      }),
    });
    if (proxyRes.ok) {
      const payload = (await proxyRes.json()) as { text?: string };
      if (payload.text?.trim()) return payload.text.trim();
    }
  } catch {
    // Netlify Functions unavailable locally · proceed to direct browser fallback
  }

  // 2. Fallback: Direct browser fetch for local testing / static preview
  try {
    const directText = await directBrowserFetchFallback(active, systemPrompt, recentTurns);
    if (directText) return directText;
  } catch {
    // Never break chat or expose API keys on failure
  }

  return null;
}
