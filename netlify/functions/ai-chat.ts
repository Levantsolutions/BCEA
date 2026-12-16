/**
 * Netlify Serverless Proxy for BCEA Public AI Assistant (`/.netlify/functions/ai-chat`).
 * Forwards strictly public-only website context + visitor question to the configured LLM provider
 * (Anthropic Claude, OpenAI, Google Gemini, or Custom OpenAI-compatible API).
 * API keys are NEVER logged or echoed in responses.
 */

interface AiChatRequestBody {
  provider: "anthropic" | "openai" | "gemini" | "custom";
  apiKey: string;
  model: string;
  systemPrompt: string;
  messages: Array<{ role: "user" | "assistant"; content: string }>;
  temperature?: number;
  maxTokens?: number;
  orgId?: string;
  baseUrl?: string;
  authHeader?: string;
  customHeaders?: Record<string, string>;
}

const JSON_HEADERS = {
  "Content-Type": "application/json",
  "Cache-Control": "no-store",
};

export default async function handler(req: Request): Promise<Response> {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: JSON_HEADERS });
  }
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: JSON_HEADERS,
    });
  }

  let body: AiChatRequestBody;
  try {
    body = (await req.json()) as AiChatRequestBody;
  } catch {
    return new Response(JSON.stringify({ error: "Invalid JSON payload" }), {
      status: 400,
      headers: JSON_HEADERS,
    });
  }

  const {
    provider,
    apiKey,
    model,
    systemPrompt,
    messages,
    temperature = 0.3,
    maxTokens = 700,
    orgId,
    baseUrl,
    authHeader = "Authorization",
    customHeaders = {},
  } = body;

  if (!provider || !apiKey?.trim() || !Array.isArray(messages) || messages.length === 0) {
    return new Response(JSON.stringify({ error: "Missing required provider, apiKey, or messages" }), {
      status: 400,
      headers: JSON_HEADERS,
    });
  }

  try {
    // 1. Anthropic Claude
    if (provider === "anthropic") {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": apiKey.trim(),
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify({
          model: model || "claude-sonnet-4-5",
          max_tokens: maxTokens,
          temperature,
          system: systemPrompt,
          messages: messages.map((m) => ({ role: m.role, content: m.content })),
        }),
      });
      if (!res.ok) {
        return new Response(JSON.stringify({ error: `Anthropic upstream status ${res.status}` }), {
          status: 502,
          headers: JSON_HEADERS,
        });
      }
      const data = (await res.json()) as {
        content?: Array<{ type?: string; text?: string }>;
      };
      const text =
        data.content?.find((b) => b.type === "text" && b.text)?.text?.trim() ?? "";
      return new Response(JSON.stringify({ text, provider: "anthropic" }), {
        status: 200,
        headers: JSON_HEADERS,
      });
    }

    // 2. OpenAI
    if (provider === "openai") {
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey.trim()}`,
      };
      if (orgId?.trim()) headers["OpenAI-Organization"] = orgId.trim();

      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers,
        body: JSON.stringify({
          model: model || "gpt-4o-mini",
          temperature,
          max_tokens: maxTokens,
          messages: [
            { role: "system", content: systemPrompt },
            ...messages.map((m) => ({ role: m.role, content: m.content })),
          ],
        }),
      });
      if (!res.ok) {
        return new Response(JSON.stringify({ error: `OpenAI upstream status ${res.status}` }), {
          status: 502,
          headers: JSON_HEADERS,
        });
      }
      const data = (await res.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      const text = data.choices?.[0]?.message?.content?.trim() ?? "";
      return new Response(JSON.stringify({ text, provider: "openai" }), {
        status: 200,
        headers: JSON_HEADERS,
      });
    }

    // 3. Google Gemini
    if (provider === "gemini") {
      const safeModel = encodeURIComponent(model || "gemini-2.5-flash");
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${safeModel}:generateContent?key=${encodeURIComponent(apiKey.trim())}`;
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
            temperature,
            maxOutputTokens: maxTokens,
          },
        }),
      });
      if (!res.ok) {
        return new Response(JSON.stringify({ error: `Gemini upstream status ${res.status}` }), {
          status: 502,
          headers: JSON_HEADERS,
        });
      }
      const data = (await res.json()) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      };
      const text =
        data.candidates?.[0]?.content?.parts
          ?.map((p) => p.text ?? "")
          .join("")
          .trim() ?? "";
      return new Response(JSON.stringify({ text, provider: "gemini" }), {
        status: 200,
        headers: JSON_HEADERS,
      });
    }

    // 4. Custom OpenAI-compatible AI API
    if (provider === "custom" && baseUrl?.trim()) {
      const cleanHeaders: Record<string, string> = {
        "Content-Type": "application/json",
        ...customHeaders,
      };
      const hdrName = authHeader.trim() || "Authorization";
      cleanHeaders[hdrName] =
        hdrName.toLowerCase() === "authorization" && !/^bearer\s+/i.test(apiKey.trim())
          ? `Bearer ${apiKey.trim()}`
          : apiKey.trim();

      const res = await fetch(baseUrl.trim(), {
        method: "POST",
        headers: cleanHeaders,
        body: JSON.stringify({
          model: model || "bcea-public-assistant",
          temperature,
          max_tokens: maxTokens,
          messages: [
            { role: "system", content: systemPrompt },
            ...messages.map((m) => ({ role: m.role, content: m.content })),
          ],
        }),
      });
      if (!res.ok) {
        return new Response(JSON.stringify({ error: `Custom AI upstream status ${res.status}` }), {
          status: 502,
          headers: JSON_HEADERS,
        });
      }
      const data = (await res.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
        text?: string;
        output?: string;
      };
      const text =
        data.choices?.[0]?.message?.content?.trim() ||
        data.text?.trim() ||
        data.output?.trim() ||
        "";
      return new Response(JSON.stringify({ text, provider: "custom" }), {
        status: 200,
        headers: JSON_HEADERS,
      });
    }

    return new Response(JSON.stringify({ error: "Unsupported provider configuration" }), {
      status: 400,
      headers: JSON_HEADERS,
    });
  } catch {
    return new Response(JSON.stringify({ error: "Upstream AI request failed" }), {
      status: 502,
      headers: JSON_HEADERS,
    });
  }
}
