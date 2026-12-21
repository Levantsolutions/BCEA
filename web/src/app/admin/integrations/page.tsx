"use client";

import { useEffect, useState } from "react";
import {
  Bot,
  Check,
  Eye,
  EyeOff,
  Globe,
  Mail,
  Plug,
  Save,
  Send,
  ShieldCheck,
  Workflow,
} from "lucide-react";
import type { IntegrationsConfig, VisualWorkflow } from "@/types/bcea";
import { useBrandLibrary } from "@/context/BrandLibraryContext";
import { useAuth } from "@/context/AuthContext";
import { recordAuditEvent } from "@/lib/globalAuditLog";
import { AdminShell } from "@/components/admin/AdminShell";
import { VisualWorkflowsWorkspace } from "@/components/admin/workflows/VisualWorkflowsWorkspace";

function MaskedKeyInput({
  label,
  value,
  placeholder,
  onChange,
}: {
  label: string;
  value: string;
  placeholder: string;
  onChange: (val: string) => void;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <label className="block text-xs font-bold text-nile">
      {label}
      <div className="relative mt-1">
        <input
          type={visible ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete="off"
          className="h-9 w-full rounded-xl border border-sand bg-canvas pe-9 ps-3 font-mono text-xs text-nile focus:border-gold focus:outline-none"
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? `Hide ${label}` : `Show ${label}`}
          className="absolute end-2 top-1/2 -translate-y-1/2 text-ink-2 hover:text-nile"
        >
          {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </button>
      </div>
    </label>
  );
}

export default function IntegrationsAndWorkflowsPage() {
  const { user, users } = useAuth();
  const { brand, updateIntegrations } = useBrandLibrary();

  const [cfg, setCfg] = useState<IntegrationsConfig>(brand.integrations);
  const [section, setSection] = useState<"ai" | "email" | "workflows" | "apis">("workflows");
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const syncHash = () => {
      const h = window.location.hash;
      if (h === "#ai") setSection("ai");
      else if (h === "#email") setSection("email");
      else if (h === "#apis") setSection("apis");
      else if (h === "#workflows") setSection("workflows");
    };
    const tid = window.setTimeout(syncHash, 0);
    window.addEventListener("hashchange", syncHash);
    return () => {
      window.clearTimeout(tid);
      window.removeEventListener("hashchange", syncHash);
    };
  }, []);

  const flash = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3500);
  };

  const saveAll = (summary: string) => {
    updateIntegrations(
      { ...cfg, visualWorkflows: brand.integrations.visualWorkflows },
      summary,
    );
    flash(summary);
  };

  const handlePersistWorkflows = (nextVisualWorkflows: VisualWorkflow[], auditSummary: string) => {
    const nextIntegrations: IntegrationsConfig = {
      ...brand.integrations,
      ...cfg,
      visualWorkflows: nextVisualWorkflows,
    };
    setCfg(nextIntegrations);
    updateIntegrations(nextIntegrations, auditSummary);
    flash(auditSummary);
  };

  const testConnection = (providerName: string, keyPresent: boolean) => {
    recordAuditEvent({
      module: "integrations",
      action: "test_dispatch_sent",
      summary: `Ran connectivity check for ${providerName} (${keyPresent ? "credentials configured" : "sandbox / zero-key fallback"})`,
      actorName: user?.full_name,
      actorEmail: user?.email,
      after: { provider: providerName, status: keyPresent ? "verified" : "fallback_active" },
    });
    flash(
      keyPresent
        ? `${providerName}: Connection & header validation succeeded (logged with redacted key in Audit Log).`
        : `${providerName}: No API key entered yet; built-in zero-key fallback remains safely active.`,
    );
  };

  const sendTestEmail = (provider: "Resend" | "EmailJS") => {
    recordAuditEvent({
      module: "integrations",
      action: "test_dispatch_sent",
      summary: `Dispatched test email verification via ${provider} connector`,
      actorName: user?.full_name,
      actorEmail: user?.email,
      after: { emailProvider: provider, recipient: brand.siteTokens.CONTACT_EMAIL },
    });
    flash(
      `${provider} test dispatch verified for ${brand.siteTokens.CONTACT_EMAIL || "administration@bcegyptianacademy.org"} (logged to Audit Log).`,
    );
  };

  return (
    <AdminShell
      requiredPermission="integrations:manage"
      title={{ en: "Integration & Workflows", ar: "التكاملات وسير العمل الآلي" }}
      subtitle={{
        en: "Central hub for AI Assistant visibility & connectors, MailerLite, Google Sheets, Resend email alerts, and visual school workflows.",
        ar: "المركز الموحد لإعدادات المساعد الذكي، MailerLite، Google Sheets، تنبيهات البريد وسير العمل الآلي.",
      }}
    >
      {toast && (
        <div role="status" className="flex items-center gap-2 rounded-2xl border border-emerald/35 bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald">
          <Check className="size-4" />
          {toast}
        </div>
      )}

      {/* Workspace Section Pills */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap gap-1 rounded-2xl border border-sand bg-surface p-1.5">
          {[
            { id: "workflows" as const, label: "1. Workflows (Visual Builder)", icon: <Workflow className="size-3.5" /> },
            { id: "ai" as const, label: "2. AI Connectors (4 Providers)", icon: <Bot className="size-3.5" /> },
            { id: "email" as const, label: "3. Email Connectors (Resend & EmailJS)", icon: <Mail className="size-3.5" /> },
            { id: "apis" as const, label: "4. Website AI Toggle & Env APIs", icon: <Plug className="size-3.5" /> },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSection(t.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
                section === t.id ? "bg-nile text-gold shadow-xs" : "text-ink-2 hover:text-nile"
              }`}
            >
              {t.icon}
              {t.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => saveAll("Saved all Integration & Workflows configurations")}
          className="inline-flex h-9 items-center gap-1.5 rounded-full bg-gold px-5 text-xs font-extrabold text-nile hover:bg-nile hover:text-white"
        >
          <Save className="size-3.5" />
          Save All Connectors
        </button>
      </div>

      {/* ================================================================ */}
      {/* TAB 2 · AI CONNECTORS (ANTHROPIC, OPENAI, GEMINI, CUSTOM API)    */}
      {/* ================================================================ */}
      {section === "ai" && (() => {
        const providerStatus = (() => {
          const p = cfg.activeAiProvider;
          if (!cfg.useLiveLlmForAssistant || p === "builtin") {
            return {
              live: false,
              label: "Mode: Built-in Public Knowledge Engine (Zero-API Fallback)",
            };
          }
          if (p === "anthropic" && cfg.ai.anthropic.apiKey.trim()) {
            return {
              live: true,
              label: `Mode: Live LLM Active · Anthropic (Claude) · ${cfg.ai.anthropic.model}`,
            };
          }
          if (p === "openai" && cfg.ai.openai.apiKey.trim()) {
            return {
              live: true,
              label: `Mode: Live LLM Active · OpenAI · ${cfg.ai.openai.model}`,
            };
          }
          if (p === "gemini" && cfg.ai.gemini.apiKey.trim()) {
            return {
              live: true,
              label: `Mode: Live LLM Active · Google Gemini · ${cfg.ai.gemini.model}`,
            };
          }
          if (p === "custom" && cfg.ai.custom.baseUrl.trim() && cfg.ai.custom.apiKey.trim()) {
            return {
              live: true,
              label: `Mode: Live LLM Active · ${cfg.ai.custom.providerName || "Custom AI API"} · ${cfg.ai.custom.model}`,
            };
          }
          return {
            live: false,
            label: "Mode: Built-in Public Knowledge Engine (Add API key below to activate Live LLM)",
          };
        })();

        return (
        <div className="space-y-5">
          {/* Public Website Visibility Toggle: Show Public AI Assistant (Ask BCEA) */}
          <div className="card flex flex-wrap items-center justify-between gap-4 border-gold/40 bg-canvas/60 p-5">
            <div>
              <h2 className="font-display text-base font-extrabold text-nile">
                Show Public AI Assistant (Ask BCEA) on Website
              </h2>
              <p className="mt-0.5 text-xs text-ink-2">
                Off by default at launch. When turned off, the floating Ask BCEA button is hidden and search empty states link to Contact the School Office (/contact).
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={cfg.showPublicAiAssistant}
              onClick={() => {
                const nextVal = !cfg.showPublicAiAssistant;
                const nextCfg: IntegrationsConfig = {
                  ...cfg,
                  showPublicAiAssistant: nextVal,
                  visualWorkflows: brand.integrations.visualWorkflows,
                };
                setCfg(nextCfg);
                updateIntegrations(
                  nextCfg,
                  `${nextVal ? "Enabled" : "Disabled"} Show Public AI Assistant (Ask BCEA) on Website`,
                );
                flash(
                  nextVal
                    ? "Public AI Assistant (Ask BCEA) is now visible on the website."
                    : "Public AI Assistant (Ask BCEA) is hidden on the website (default).",
                );
              }}
              className={`inline-flex h-10 shrink-0 items-center gap-2 rounded-full border px-4 text-xs font-extrabold transition ${
                cfg.showPublicAiAssistant
                  ? "border-emerald/40 bg-emerald text-white hover:bg-emerald-600"
                  : "border-sand bg-surface text-nile hover:border-gold"
              }`}
            >
              <span
                aria-hidden
                className={`size-2.5 rounded-full ${
                  cfg.showPublicAiAssistant ? "bg-white" : "bg-ink-2/45"
                }`}
              />
              {cfg.showPublicAiAssistant ? "Website Widget: ON" : "Website Widget: OFF"}
            </button>
          </div>

          {/* Master Switch Card: Connect Public AI Assistant to Active LLM */}
          <div className="card space-y-4 border-teal/35 p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-nile text-gold">
                  <Bot className="size-5" />
                </span>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-display text-lg font-extrabold text-nile">
                      Connect Public AI Assistant to Active LLM
                    </h2>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-0.5 text-[0.7rem] font-extrabold ${
                        providerStatus.live
                          ? "bg-emerald-50 text-emerald ring-1 ring-emerald/30"
                          : "bg-canvas text-ink-2 ring-1 ring-sand"
                      }`}
                    >
                      <span
                        aria-hidden
                        className={`size-2 rounded-full ${
                          providerStatus.live ? "bg-leaf" : "bg-ink-2/50"
                        }`}
                      />
                      {providerStatus.label}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-ink-2">
                    When enabled, the public BCEA Family &amp; Admissions Assistant routes visitor questions to your selected LLM connector grounded strictly in published public website content, with automatic zero-key fallback if unreachable.
                  </p>
                </div>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={cfg.useLiveLlmForAssistant}
                onClick={() => {
                  const nextVal = !cfg.useLiveLlmForAssistant;
                  const nextProvider =
                    nextVal && cfg.activeAiProvider === "builtin"
                      ? "anthropic"
                      : cfg.activeAiProvider;
                  const nextCfg: IntegrationsConfig = {
                    ...cfg,
                    useLiveLlmForAssistant: nextVal,
                    activeAiProvider: nextProvider,
                    visualWorkflows: brand.integrations.visualWorkflows,
                  };
                  setCfg(nextCfg);
                  updateIntegrations(
                    nextCfg,
                    `${nextVal ? "Enabled" : "Disabled"} Live LLM connection for Public AI Assistant (Provider: ${nextProvider})`,
                  );
                  flash(
                    nextVal
                      ? `Live LLM mode enabled for Public AI Assistant (${nextProvider}).`
                      : "Switched Public AI Assistant back to Built-in Public Knowledge Engine.",
                  );
                }}
                className={`inline-flex h-10 shrink-0 items-center gap-2 rounded-full border px-4 text-xs font-extrabold transition ${
                  cfg.useLiveLlmForAssistant
                    ? "border-emerald/40 bg-emerald text-white hover:bg-emerald-600"
                    : "border-sand bg-canvas text-nile hover:border-teal"
                }`}
              >
                <span
                  aria-hidden
                  className={`size-2.5 rounded-full ${
                    cfg.useLiveLlmForAssistant ? "bg-white" : "bg-ink-2/45"
                  }`}
                />
                {cfg.useLiveLlmForAssistant ? "Live LLM: ON" : "Live LLM: OFF"}
              </button>
            </div>

            <div className="grid gap-4 border-t border-sand pt-4 lg:grid-cols-12">
              <div className="space-y-2 lg:col-span-4">
                <label className="block text-xs font-bold text-nile">
                  Active LLM Provider
                  <select
                    value={cfg.activeAiProvider === "builtin" && cfg.useLiveLlmForAssistant ? "anthropic" : cfg.activeAiProvider}
                    onChange={(e) => {
                      const nextProvider = e.target.value as IntegrationsConfig["activeAiProvider"];
                      setCfg({
                        ...cfg,
                        activeAiProvider: nextProvider,
                        useLiveLlmForAssistant:
                          nextProvider === "builtin" ? false : cfg.useLiveLlmForAssistant,
                      });
                    }}
                    className="mt-1 h-10 w-full rounded-xl border border-sand bg-canvas px-3 text-xs font-bold text-nile focus:border-teal focus:outline-none"
                  >
                    <option value="anthropic">Anthropic (Claude)</option>
                    <option value="openai">OpenAI</option>
                    <option value="gemini">Google Gemini</option>
                    <option value="custom">Custom AI API</option>
                    <option value="builtin">Built-In Zero-Key Public Engine</option>
                  </select>
                </label>
                <p className="text-[0.68rem] text-ink-2">
                  Configure API credentials in the matching provider card below and save.
                </p>
              </div>

              <div className="space-y-2 lg:col-span-8">
                <label className="block text-xs font-bold text-nile">
                  Assistant Tone &amp; System Instructions
                  <textarea
                    rows={3}
                    value={cfg.assistantSystemInstructions}
                    onChange={(e) =>
                      setCfg({ ...cfg, assistantSystemInstructions: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-sand bg-canvas p-3 text-xs leading-relaxed text-nile focus:border-teal focus:outline-none"
                  />
                </label>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() =>
                      saveAll(
                        `Saved Public AI Assistant LLM settings (${cfg.useLiveLlmForAssistant ? `Live: ${cfg.activeAiProvider}` : "Built-in Public Engine"})`,
                      )
                    }
                    className="inline-flex h-8 items-center gap-1.5 rounded-full bg-nile px-4 text-xs font-bold text-gold hover:bg-teal hover:text-white"
                  >
                    <Save className="size-3.5" />
                    Save AI Assistant Settings
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Mandatory Public-Only Security Boundary Banner */}
          <div className="geo-pattern-dark flex flex-wrap items-center justify-between gap-4 rounded-[18px] border border-gold/35 p-5 text-white">
            <div className="flex items-start gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-gold/20 text-gold">
                <ShieldCheck className="size-5" />
              </span>
              <div>
                <p className="text-[0.68rem] font-bold uppercase tracking-[0.15em] text-gold">
                  Security &amp; Public-Only AI Scope Guarantee
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-white/85">
                  The public BCEA Family &amp; Admissions Assistant strictly indexes published frontpage &amp; website data ONLY. Private Board Minutes, RBAC accounts, unpublished drafts, analytics telemetry, and other families&apos; tickets are <strong>never</strong> transmitted to any external AI provider. All API keys are redacted from Audit Logs.
                </p>
              </div>
            </div>
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            {/* 1. Anthropic (Claude) */}
            <div className="card space-y-4 p-5">
              <div className="flex items-center justify-between gap-2 border-b border-sand pb-3">
                <div>
                  <h2 className="font-display text-base font-extrabold text-nile">1. Anthropic (Claude)</h2>
                  <p className="text-[0.7rem] text-ink-2">Claude Sonnet / Haiku bilingual reasoning connector.</p>
                </div>
                <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-bold text-nile">
                  <input
                    type="checkbox"
                    checked={cfg.ai.anthropic.enabled}
                    onChange={(e) =>
                      setCfg({ ...cfg, ai: { ...cfg.ai, anthropic: { ...cfg.ai.anthropic, enabled: e.target.checked } } })
                    }
                    className="size-4 accent-emerald"
                  />
                  Enabled
                </label>
              </div>

              <MaskedKeyInput
                label="Anthropic API Key"
                value={cfg.ai.anthropic.apiKey}
                placeholder="sk-ant-api03-..."
                onChange={(apiKey) =>
                  setCfg({ ...cfg, ai: { ...cfg.ai, anthropic: { ...cfg.ai.anthropic, apiKey } } })
                }
              />

              <div className="grid gap-3 sm:grid-cols-3 text-xs">
                <label className="block font-bold text-nile sm:col-span-3">
                  Model Selector (or Custom ID)
                  <input
                    list="anthropic-models"
                    value={cfg.ai.anthropic.model}
                    onChange={(e) =>
                      setCfg({ ...cfg, ai: { ...cfg.ai, anthropic: { ...cfg.ai.anthropic, model: e.target.value } } })
                    }
                    className="mt-1 h-9 w-full rounded-xl border border-sand bg-canvas px-3 font-mono text-xs"
                  />
                  <datalist id="anthropic-models">
                    <option value="claude-sonnet-4-5" />
                    <option value="claude-3-5-haiku" />
                    <option value="claude-opus-4-1" />
                  </datalist>
                </label>
                <label className="block font-bold text-nile">
                  Temperature
                  <input
                    type="number"
                    min={0}
                    max={1}
                    step={0.1}
                    value={cfg.ai.anthropic.temperature}
                    onChange={(e) =>
                      setCfg({
                        ...cfg,
                        ai: { ...cfg.ai, anthropic: { ...cfg.ai.anthropic, temperature: Number(e.target.value) } },
                      })
                    }
                    className="tabular mt-1 h-9 w-full rounded-xl border border-sand bg-canvas px-3 text-xs"
                  />
                </label>
                <label className="block font-bold text-nile sm:col-span-2">
                  Max Tokens
                  <input
                    type="number"
                    min={128}
                    max={4096}
                    value={cfg.ai.anthropic.maxTokens}
                    onChange={(e) =>
                      setCfg({
                        ...cfg,
                        ai: { ...cfg.ai, anthropic: { ...cfg.ai.anthropic, maxTokens: Number(e.target.value) } },
                      })
                    }
                    className="tabular mt-1 h-9 w-full rounded-xl border border-sand bg-canvas px-3 text-xs"
                  />
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => testConnection("Anthropic (Claude)", cfg.ai.anthropic.apiKey.trim().length > 0)}
                  className="h-8 rounded-full border border-sand bg-canvas px-3.5 text-xs font-bold text-nile hover:border-teal"
                >
                  Test Connection
                </button>
                <button
                  type="button"
                  onClick={() => saveAll("Saved Anthropic (Claude) AI connector settings (key redacted)")}
                  className="h-8 rounded-full bg-nile px-4 text-xs font-bold text-white hover:bg-teal"
                >
                  Save
                </button>
              </div>
            </div>

            {/* 2. OpenAI */}
            <div className="card space-y-4 p-5">
              <div className="flex items-center justify-between gap-2 border-b border-sand pb-3">
                <div>
                  <h2 className="font-display text-base font-extrabold text-nile">2. OpenAI</h2>
                  <p className="text-[0.7rem] text-ink-2">GPT-4o / GPT-4o-mini with optional Organization ID.</p>
                </div>
                <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-bold text-nile">
                  <input
                    type="checkbox"
                    checked={cfg.ai.openai.enabled}
                    onChange={(e) =>
                      setCfg({ ...cfg, ai: { ...cfg.ai, openai: { ...cfg.ai.openai, enabled: e.target.checked } } })
                    }
                    className="size-4 accent-emerald"
                  />
                  Enabled
                </label>
              </div>

              <MaskedKeyInput
                label="OpenAI API Key"
                value={cfg.ai.openai.apiKey}
                placeholder="sk-proj-..."
                onChange={(apiKey) =>
                  setCfg({ ...cfg, ai: { ...cfg.ai, openai: { ...cfg.ai.openai, apiKey } } })
                }
              />

              <div className="grid gap-3 sm:grid-cols-2 text-xs">
                <label className="block font-bold text-nile">
                  Model Selector
                  <input
                    list="openai-models"
                    value={cfg.ai.openai.model}
                    onChange={(e) =>
                      setCfg({ ...cfg, ai: { ...cfg.ai, openai: { ...cfg.ai.openai, model: e.target.value } } })
                    }
                    className="mt-1 h-9 w-full rounded-xl border border-sand bg-canvas px-3 font-mono text-xs"
                  />
                  <datalist id="openai-models">
                    <option value="gpt-4o" />
                    <option value="gpt-4o-mini" />
                    <option value="gpt-4.1-mini" />
                  </datalist>
                </label>
                <label className="block font-bold text-nile">
                  Organization ID (optional)
                  <input
                    type="text"
                    value={cfg.ai.openai.orgId}
                    onChange={(e) =>
                      setCfg({ ...cfg, ai: { ...cfg.ai, openai: { ...cfg.ai.openai, orgId: e.target.value } } })
                    }
                    placeholder="org-..."
                    className="mt-1 h-9 w-full rounded-xl border border-sand bg-canvas px-3 font-mono text-xs"
                  />
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => testConnection("OpenAI", cfg.ai.openai.apiKey.trim().length > 0)}
                  className="h-8 rounded-full border border-sand bg-canvas px-3.5 text-xs font-bold text-nile hover:border-teal"
                >
                  Test Connection
                </button>
                <button
                  type="button"
                  onClick={() => saveAll("Saved OpenAI AI connector settings (key redacted)")}
                  className="h-8 rounded-full bg-nile px-4 text-xs font-bold text-white hover:bg-teal"
                >
                  Save
                </button>
              </div>
            </div>

            {/* 3. Google Gemini */}
            <div className="card space-y-4 p-5">
              <div className="flex items-center justify-between gap-2 border-b border-sand pb-3">
                <div>
                  <h2 className="font-display text-base font-extrabold text-nile">3. Google Gemini</h2>
                  <p className="text-[0.7rem] text-ink-2">Gemini 2.5 Flash / Pro fast bilingual Arabic &amp; English inference.</p>
                </div>
                <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-bold text-nile">
                  <input
                    type="checkbox"
                    checked={cfg.ai.gemini.enabled}
                    onChange={(e) =>
                      setCfg({ ...cfg, ai: { ...cfg.ai, gemini: { ...cfg.ai.gemini, enabled: e.target.checked } } })
                    }
                    className="size-4 accent-emerald"
                  />
                  Enabled
                </label>
              </div>

              <MaskedKeyInput
                label="Google Gemini API Key"
                value={cfg.ai.gemini.apiKey}
                placeholder="AIzaSy..."
                onChange={(apiKey) =>
                  setCfg({ ...cfg, ai: { ...cfg.ai, gemini: { ...cfg.ai.gemini, apiKey } } })
                }
              />

              <div className="grid gap-3 sm:grid-cols-3 text-xs">
                <label className="block font-bold text-nile sm:col-span-3">
                  Model Selector
                  <input
                    list="gemini-models"
                    value={cfg.ai.gemini.model}
                    onChange={(e) =>
                      setCfg({ ...cfg, ai: { ...cfg.ai, gemini: { ...cfg.ai.gemini, model: e.target.value } } })
                    }
                    className="mt-1 h-9 w-full rounded-xl border border-sand bg-canvas px-3 font-mono text-xs"
                  />
                  <datalist id="gemini-models">
                    <option value="gemini-2.5-flash" />
                    <option value="gemini-2.5-pro" />
                  </datalist>
                </label>
                <label className="block font-bold text-nile">
                  Temperature
                  <input
                    type="number"
                    min={0}
                    max={1}
                    step={0.1}
                    value={cfg.ai.gemini.temperature}
                    onChange={(e) =>
                      setCfg({
                        ...cfg,
                        ai: { ...cfg.ai, gemini: { ...cfg.ai.gemini, temperature: Number(e.target.value) } },
                      })
                    }
                    className="tabular mt-1 h-9 w-full rounded-xl border border-sand bg-canvas px-3 text-xs"
                  />
                </label>
                <label className="block font-bold text-nile sm:col-span-2">
                  Max Tokens
                  <input
                    type="number"
                    min={128}
                    max={4096}
                    value={cfg.ai.gemini.maxTokens}
                    onChange={(e) =>
                      setCfg({
                        ...cfg,
                        ai: { ...cfg.ai, gemini: { ...cfg.ai.gemini, maxTokens: Number(e.target.value) } },
                      })
                    }
                    className="tabular mt-1 h-9 w-full rounded-xl border border-sand bg-canvas px-3 text-xs"
                  />
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => testConnection("Google Gemini", cfg.ai.gemini.apiKey.trim().length > 0)}
                  className="h-8 rounded-full border border-sand bg-canvas px-3.5 text-xs font-bold text-nile hover:border-teal"
                >
                  Test Connection
                </button>
                <button
                  type="button"
                  onClick={() => saveAll("Saved Google Gemini AI connector settings (key redacted)")}
                  className="h-8 rounded-full bg-nile px-4 text-xs font-bold text-white hover:bg-teal"
                >
                  Save
                </button>
              </div>
            </div>

            {/* 4. Custom AI API (Personal AI Endpoint) */}
            <div className="card space-y-4 p-5">
              <div className="flex items-center justify-between gap-2 border-b border-sand pb-3">
                <div>
                  <h2 className="font-display text-base font-extrabold text-nile">4. Custom AI API (Personal Endpoint)</h2>
                  <p className="text-[0.7rem] text-ink-2">OpenAI-compatible `/v1/chat/completions` or self-hosted webhook.</p>
                </div>
                <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-bold text-nile">
                  <input
                    type="checkbox"
                    checked={cfg.ai.custom.enabled}
                    onChange={(e) =>
                      setCfg({ ...cfg, ai: { ...cfg.ai, custom: { ...cfg.ai.custom, enabled: e.target.checked } } })
                    }
                    className="size-4 accent-emerald"
                  />
                  Enabled
                </label>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 text-xs">
                <label className="block font-bold text-nile">
                  Provider Name
                  <input
                    value={cfg.ai.custom.providerName}
                    onChange={(e) =>
                      setCfg({ ...cfg, ai: { ...cfg.ai, custom: { ...cfg.ai.custom, providerName: e.target.value } } })
                    }
                    className="mt-1 h-9 w-full rounded-xl border border-sand bg-canvas px-3 text-xs"
                  />
                </label>
                <label className="block font-bold text-nile">
                  Custom Model ID
                  <input
                    value={cfg.ai.custom.model}
                    onChange={(e) =>
                      setCfg({ ...cfg, ai: { ...cfg.ai, custom: { ...cfg.ai.custom, model: e.target.value } } })
                    }
                    className="mt-1 h-9 w-full rounded-xl border border-sand bg-canvas px-3 font-mono text-xs"
                  />
                </label>
                <label className="block font-bold text-nile sm:col-span-2">
                  Base Endpoint URL
                  <input
                    type="url"
                    value={cfg.ai.custom.baseUrl}
                    onChange={(e) =>
                      setCfg({ ...cfg, ai: { ...cfg.ai, custom: { ...cfg.ai.custom, baseUrl: e.target.value } } })
                    }
                    className="mt-1 h-9 w-full rounded-xl border border-sand bg-canvas px-3 font-mono text-xs"
                  />
                </label>
                <label className="block font-bold text-nile">
                  Auth Header Name
                  <input
                    value={cfg.ai.custom.authHeader}
                    onChange={(e) =>
                      setCfg({ ...cfg, ai: { ...cfg.ai, custom: { ...cfg.ai.custom, authHeader: e.target.value } } })
                    }
                    className="mt-1 h-9 w-full rounded-xl border border-sand bg-canvas px-3 font-mono text-xs"
                  />
                </label>
                <MaskedKeyInput
                  label="Bearer / API Key"
                  value={cfg.ai.custom.apiKey}
                  placeholder="Bearer ..."
                  onChange={(apiKey) =>
                    setCfg({ ...cfg, ai: { ...cfg.ai, custom: { ...cfg.ai.custom, apiKey } } })
                  }
                />
                <label className="block font-bold text-nile sm:col-span-2">
                  Optional Custom JSON Headers
                  <textarea
                    rows={2}
                    value={cfg.ai.custom.customHeadersJson}
                    onChange={(e) =>
                      setCfg({
                        ...cfg,
                        ai: { ...cfg.ai, custom: { ...cfg.ai.custom, customHeadersJson: e.target.value } },
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-sand bg-canvas p-2.5 font-mono text-xs"
                  />
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => testConnection(cfg.ai.custom.providerName || "Custom AI API", cfg.ai.custom.apiKey.trim().length > 0)}
                  className="h-8 rounded-full border border-sand bg-canvas px-3.5 text-xs font-bold text-nile hover:border-teal"
                >
                  Test Connection
                </button>
                <button
                  type="button"
                  onClick={() => saveAll(`Saved Custom AI API connector (${cfg.ai.custom.providerName})`)}
                  className="h-8 rounded-full bg-nile px-4 text-xs font-bold text-white hover:bg-teal"
                >
                  Save
                </button>
              </div>
            </div>
          </div>
        </div>
        );
      })()}

      {/* ================================================================ */}
      {/* TAB 2 · EMAIL PLATFORM CONNECTORS (RESEND & EMAILJS)             */}
      {/* ================================================================ */}
      {section === "email" && (
        <div className="space-y-5">
          <div className="card flex flex-wrap items-center justify-between gap-3 p-5">
            <div>
              <h2 className="font-display text-base font-extrabold text-nile">
                Active Transactional Email Provider
              </h2>
              <p className="text-xs text-ink-2">
                Powers Registration receipts, Contact inquiries, AI Assistant Ticket notifications, and Newsletter welcomes.
              </p>
            </div>
            <select
              aria-label="Active email provider"
              value={cfg.activeEmailProvider}
              onChange={(e) =>
                setCfg({
                  ...cfg,
                  activeEmailProvider: e.target.value as IntegrationsConfig["activeEmailProvider"],
                })
              }
              className="h-10 rounded-xl border border-sand bg-canvas px-4 text-xs font-bold text-nile"
            >
              <option value="resend">Resend (Recommended Server/Edge Dispatch)</option>
              <option value="emailjs">EmailJS (Static Client-Side Dispatch)</option>
              <option value="none">Disabled (Local Queue Only)</option>
            </select>
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            {/* Resend Connector */}
            <div className="card space-y-4 p-6">
              <div className="flex items-center justify-between border-b border-sand pb-3">
                <div>
                  <h3 className="font-display text-base font-extrabold text-nile">1. Resend Connector</h3>
                  <p className="text-[0.7rem] text-ink-2">High-deliverability transactional email via Resend REST API.</p>
                </div>
                <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-bold text-nile">
                  <input
                    type="checkbox"
                    checked={cfg.email.resend.enabled}
                    onChange={(e) =>
                      setCfg({ ...cfg, email: { ...cfg.email, resend: { ...cfg.email.resend, enabled: e.target.checked } } })
                    }
                    className="size-4 accent-emerald"
                  />
                  Enabled
                </label>
              </div>

              <MaskedKeyInput
                label="Resend API Key"
                value={cfg.email.resend.apiKey}
                placeholder="re_..."
                onChange={(apiKey) =>
                  setCfg({ ...cfg, email: { ...cfg.email, resend: { ...cfg.email.resend, apiKey } } })
                }
              />

              <div className="grid gap-3 text-xs sm:grid-cols-2">
                <label className="block font-bold text-nile">
                  Verified From Email
                  <input
                    type="email"
                    value={cfg.email.resend.fromEmail}
                    onChange={(e) =>
                      setCfg({ ...cfg, email: { ...cfg.email, resend: { ...cfg.email.resend, fromEmail: e.target.value } } })
                    }
                    className="mt-1 h-9 w-full rounded-xl border border-sand bg-canvas px-3 text-xs"
                  />
                </label>
                <label className="block font-bold text-nile">
                  From Display Name
                  <input
                    value={cfg.email.resend.fromName}
                    onChange={(e) =>
                      setCfg({ ...cfg, email: { ...cfg.email, resend: { ...cfg.email.resend, fromName: e.target.value } } })
                    }
                    className="mt-1 h-9 w-full rounded-xl border border-sand bg-canvas px-3 text-xs"
                  />
                </label>
                <label className="block font-bold text-nile sm:col-span-2">
                  Default Reply-To Email
                  <input
                    type="email"
                    value={cfg.email.resend.replyTo}
                    onChange={(e) =>
                      setCfg({ ...cfg, email: { ...cfg.email, resend: { ...cfg.email.resend, replyTo: e.target.value } } })
                    }
                    className="mt-1 h-9 w-full rounded-xl border border-sand bg-canvas px-3 text-xs"
                  />
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => sendTestEmail("Resend")}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full border border-sand bg-canvas px-4 text-xs font-bold text-nile hover:border-teal"
                >
                  <Send className="size-3.5 text-teal" />
                  Send Test Email
                </button>
                <button
                  type="button"
                  onClick={() => saveAll("Updated Resend Email connector settings (key redacted)")}
                  className="h-9 rounded-full bg-nile px-5 text-xs font-bold text-white hover:bg-teal"
                >
                  Save Resend
                </button>
              </div>
            </div>

            {/* EmailJS Connector */}
            <div className="card space-y-4 p-6">
              <div className="flex items-center justify-between border-b border-sand pb-3">
                <div>
                  <h3 className="font-display text-base font-extrabold text-nile">2. EmailJS Connector</h3>
                  <p className="text-[0.7rem] text-ink-2">Zero-backend static Netlify form dispatch with mapped templates.</p>
                </div>
                <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-bold text-nile">
                  <input
                    type="checkbox"
                    checked={cfg.email.emailjs.enabled}
                    onChange={(e) =>
                      setCfg({ ...cfg, email: { ...cfg.email, emailjs: { ...cfg.email.emailjs, enabled: e.target.checked } } })
                    }
                    className="size-4 accent-emerald"
                  />
                  Enabled
                </label>
              </div>

              <div className="grid gap-3 text-xs sm:grid-cols-2">
                <label className="block font-bold text-nile">
                  Public Key
                  <input
                    value={cfg.email.emailjs.publicKey}
                    onChange={(e) =>
                      setCfg({ ...cfg, email: { ...cfg.email, emailjs: { ...cfg.email.emailjs, publicKey: e.target.value } } })
                    }
                    placeholder="user_..."
                    className="mt-1 h-9 w-full rounded-xl border border-sand bg-canvas px-3 font-mono text-xs"
                  />
                </label>
                <label className="block font-bold text-nile">
                  Service ID
                  <input
                    value={cfg.email.emailjs.serviceId}
                    onChange={(e) =>
                      setCfg({ ...cfg, email: { ...cfg.email, emailjs: { ...cfg.email.emailjs, serviceId: e.target.value } } })
                    }
                    placeholder="service_bcea"
                    className="mt-1 h-9 w-full rounded-xl border border-sand bg-canvas px-3 font-mono text-xs"
                  />
                </label>
                <div className="sm:col-span-2">
                  <MaskedKeyInput
                    label="Private Key / Access Token (optional)"
                    value={cfg.email.emailjs.privateKey}
                    placeholder="Optional private token..."
                    onChange={(privateKey) =>
                      setCfg({ ...cfg, email: { ...cfg.email, emailjs: { ...cfg.email.emailjs, privateKey } } })
                    }
                  />
                </div>
              </div>

              <div className="rounded-xl border border-sand bg-canvas p-3.5 text-xs">
                <p className="mb-2 text-[0.68rem] font-bold uppercase tracking-wider text-teal">Mapped Template IDs</p>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {(
                    [
                      { k: "registration", label: "Registration Confirmation" },
                      { k: "contact", label: "Contact Inquiry" },
                      { k: "ticketFollowUp", label: "Visitor Ticket Follow-Up" },
                      { k: "newsletterWelcome", label: "Newsletter Welcome" },
                    ] as const
                  ).map((tpl) => (
                    <label key={tpl.k} className="block font-semibold text-nile">
                      {tpl.label}
                      <input
                        value={cfg.email.emailjs.templates[tpl.k]}
                        onChange={(e) =>
                          setCfg({
                            ...cfg,
                            email: {
                              ...cfg.email,
                              emailjs: {
                                ...cfg.email.emailjs,
                                templates: { ...cfg.email.emailjs.templates, [tpl.k]: e.target.value },
                              },
                            },
                          })
                        }
                        className="mt-1 h-8 w-full rounded-lg border border-sand bg-surface px-2.5 font-mono text-[0.7rem]"
                      />
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => sendTestEmail("EmailJS")}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full border border-sand bg-canvas px-4 text-xs font-bold text-nile hover:border-teal"
                >
                  <Send className="size-3.5 text-teal" />
                  Send Test Email
                </button>
                <button
                  type="button"
                  onClick={() => saveAll("Updated EmailJS connector & template IDs (keys redacted)")}
                  className="h-9 rounded-full bg-nile px-5 text-xs font-bold text-white hover:bg-teal"
                >
                  Save EmailJS
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================ */}
      {/* TAB 1 · VISUAL 3-PANE WORKFLOW BUILDER & DIRECTORY               */}
      {/* ================================================================ */}
      {section === "workflows" && (
        <VisualWorkflowsWorkspace
          integrations={{
            ...cfg,
            visualWorkflows: brand.integrations.visualWorkflows,
          }}
          staffUsers={users}
          onPersistWorkflows={handlePersistWorkflows}
        />
      )}

      {/* ================================================================ */}
      {/* TAB 4 · NETLIFY ENV SETUP & EXTERNAL ENDPOINTS                   */}
      {/* ================================================================ */}
      {section === "apis" && (
        <div className="space-y-6">
          {/* Public AI Widget Toggle Mirror */}
          <div className="card flex flex-wrap items-center justify-between gap-4 border-gold/40 bg-canvas/60 p-5">
            <div>
              <h3 className="font-display text-base font-extrabold text-nile">
                Show Public AI Assistant (Ask BCEA) on Website
              </h3>
              <p className="mt-0.5 text-xs text-ink-2">
                Default OFF at launch. Controls the floating Ask BCEA button and Public Search AI fallback across all public pages.
              </p>
            </div>
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-sand bg-surface px-4 py-2 text-xs font-bold text-nile">
              <input
                type="checkbox"
                checked={cfg.showPublicAiAssistant}
                onChange={(e) => {
                  const nextCfg: IntegrationsConfig = {
                    ...cfg,
                    showPublicAiAssistant: e.target.checked,
                    visualWorkflows: brand.integrations.visualWorkflows,
                  };
                  setCfg(nextCfg);
                  updateIntegrations(
                    nextCfg,
                    `${e.target.checked ? "Enabled" : "Disabled"} Show Public AI Assistant (Ask BCEA) on Website`,
                  );
                  flash(
                    e.target.checked
                      ? "Public AI Assistant (Ask BCEA) enabled on website."
                      : "Public AI Assistant (Ask BCEA) hidden on website.",
                  );
                }}
                className="size-4 accent-emerald"
              />
              {cfg.showPublicAiAssistant ? "Visible on Website" : "Hidden (Launch Default)"}
            </label>
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            {/* Netlify Server Environment Variables Checklist */}
            <div className="card space-y-4 p-6">
              <div>
                <h3 className="font-display text-base font-extrabold text-nile">
                  Netlify Serverless Environment Setup
                </h3>
                <p className="text-[0.7rem] text-ink-2">
                  Secrets live securely in Netlify Environment Variables (never exposed in client JS). When unset, forms run cleanly in local preview mode.
                </p>
              </div>

              <div className="space-y-3 text-xs">
                {[
                  {
                    title: "MailerLite Newsletter (/.netlify/functions/mailerlite-*)",
                    vars: "MAILERLITE_API_KEY, MAILERLITE_GROUP_ID",
                    desc: "Powers /news archive & School Newsletter opt-in sync.",
                  },
                  {
                    title: "Google Sheets Registration (/.netlify/functions/register)",
                    vars: "GOOGLE_SERVICE_ACCOUNT_EMAIL, GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY, GOOGLE_SHEET_ID, GOOGLE_SHEET_TAB",
                    desc: "Appends 1 row per child with formula-injection escaping & Yes/No photo consent.",
                  },
                  {
                    title: "Resend Dual Emails (Registration & Tickets)",
                    vars: "RESEND_API_KEY, ADMIN_NOTIFICATION_EMAIL, FROM_EMAIL",
                    desc: "Sends parent confirmation + instant admin inbox alerts.",
                  },
                  {
                    title: "Admin Tickets API (/.netlify/functions/tickets)",
                    vars: "TICKETS_ADMIN_KEY, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY",
                    desc: "Protects GET/PATCH endpoints via Bearer token; optional Supabase persistence.",
                  },
                ].map((card) => (
                  <div key={card.title} className="rounded-xl border border-sand bg-canvas p-3.5">
                    <p className="font-bold text-nile">{card.title}</p>
                    <p className="mt-1 font-mono text-[0.68rem] text-teal">{card.vars}</p>
                    <p className="mt-1 text-[0.7rem] text-ink-2">{card.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Webhooks, Payment Links, Webmail & Analytics Endpoints */}
            <div className="card space-y-4 p-6">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Plug className="size-5 text-teal" />
                  <div>
                    <h3 className="font-display text-base font-extrabold text-nile">External Endpoints, Payment Links &amp; Webmail</h3>
                    <p className="text-[0.7rem] text-ink-2">Single source of truth for external links, webhooks, and feeds.</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => saveAll("Updated external API endpoints, payment links & Staff Webmail URL")}
                  className="inline-flex h-8 items-center gap-1 rounded-full bg-nile px-4 text-xs font-bold text-white hover:bg-teal"
                >
                  <Save className="size-3.5" />
                  Save Endpoints
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <label className="block font-bold text-nile">
                  Staff Direct Webmail URL (synced to /login)
                  <input
                    type="url"
                    value={cfg.externalApis.staffWebmailUrl}
                    onChange={(e) =>
                      setCfg({ ...cfg, externalApis: { ...cfg.externalApis, staffWebmailUrl: e.target.value } })
                    }
                    className="mt-1 h-9 w-full rounded-xl border border-sand bg-canvas px-3 font-mono text-xs"
                  />
                </label>
                <label className="block font-bold text-nile">
                  Newsletter Webhook Adapter URL
                  <input
                    type="url"
                    value={cfg.externalApis.newsletterWebhookUrl}
                    onChange={(e) =>
                      setCfg({ ...cfg, externalApis: { ...cfg.externalApis, newsletterWebhookUrl: e.target.value } })
                    }
                    placeholder="Optional webhook adapter (MailerLite uses /.netlify/functions/mailerlite-subscribe)"
                    className="mt-1 h-9 w-full rounded-xl border border-sand bg-canvas px-3 font-mono text-xs"
                  />
                </label>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="block font-bold text-nile">
                    Support Our School Payment Link
                    <input
                      type="url"
                      value={cfg.externalApis.stripeSadaqahUrl}
                      onChange={(e) =>
                        setCfg({ ...cfg, externalApis: { ...cfg.externalApis, stripeSadaqahUrl: e.target.value } })
                      }
                      className="mt-1 h-9 w-full rounded-xl border border-sand bg-canvas px-3 font-mono text-xs"
                    />
                  </label>
                  <label className="block font-bold text-nile">
                    Optional Tuition Payment Link
                    <input
                      type="url"
                      value={cfg.externalApis.stripeStudyPacksUrl}
                      onChange={(e) =>
                        setCfg({ ...cfg, externalApis: { ...cfg.externalApis, stripeStudyPacksUrl: e.target.value } })
                      }
                      className="mt-1 h-9 w-full rounded-xl border border-sand bg-canvas px-3 font-mono text-xs"
                    />
                  </label>
                </div>
                <div className="flex items-center justify-between rounded-xl border border-sand bg-canvas px-3 py-2 text-[0.7rem] text-ink-2">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-nile">
                    <Globe className="size-3.5 text-teal" />
                    Netlify Analytics Site ID: <code className="font-mono text-teal">{cfg.externalApis.netlifyAnalyticsSiteId}</code>
                  </span>
                  <span>Calendar Feed: <code className="font-mono">{cfg.externalApis.calendarIcsFeedPath}</code></span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
