"use client";

import { ArrowRight, Bot, Mail, MousePointerClick, Trash2, X } from "lucide-react";
import type {
  AdminUser,
  IntegrationsConfig,
  VisualWorkflowEdge,
  VisualWorkflowNode,
  WorkflowPort,
} from "@/types/bcea";
import { BLOCK_BY_TYPE } from "@/data/visualWorkflowCatalog";

const EMAIL_VARIABLES = ["{{flow}}", "{{visitor_name}}", "{{topic}}", "{{date}}"] as const;

export function WorkflowInspectorPane({
  selectedNode,
  nodes,
  edges,
  integrations,
  staffUsers,
  onUpdateNodeConfig,
  onUpdateNodeLabel,
  onAddEdge,
  onRemoveEdge,
  onDeleteNode,
}: {
  selectedNode: VisualWorkflowNode | null;
  nodes: VisualWorkflowNode[];
  edges: VisualWorkflowEdge[];
  integrations: IntegrationsConfig;
  staffUsers: AdminUser[];
  onUpdateNodeConfig: (nodeId: string, patch: Record<string, string>) => void;
  onUpdateNodeLabel: (nodeId: string, label: string) => void;
  onAddEdge: (sourceId: string, sourcePort: WorkflowPort, targetId: string) => void;
  onRemoveEdge: (edgeId: string) => void;
  onDeleteNode: (nodeId: string) => void;
}) {
  if (!selectedNode) {
    return (
      <aside
        aria-label="Step inspector"
        className="flex h-full flex-col items-center justify-center rounded-2xl border border-sand bg-surface p-6 text-center shadow-[var(--shadow-card)]"
      >
        <span className="grid size-11 place-items-center rounded-2xl bg-canvas text-teal ring-1 ring-sand">
          <MousePointerClick className="size-5" />
        </span>
        <h3 className="mt-3 font-display text-sm font-extrabold text-nile">
          Select a step to inspect
        </h3>
        <p className="mt-1.5 text-xs leading-relaxed text-ink-2">
          Click any card on the canvas to configure its fields and connections, or click/drag a block from the left palette to add a new step.
        </p>
      </aside>
    );
  }

  const def = BLOCK_BY_TYPE[selectedNode.blockType];
  const c = selectedNode.config ?? {};
  const setCfg = (patch: Record<string, string>) => onUpdateNodeConfig(selectedNode.id, patch);

  const otherNodes = nodes.filter((n) => n.id !== selectedNode.id && n.category !== "trigger");

  const renderConnectionSection = (
    port: WorkflowPort,
    title: string,
    dotColorClass?: string,
  ) => {
    const portEdges = edges.filter(
      (e) => e.sourceId === selectedNode.id && e.sourcePort === port,
    );
    const connectedIds = new Set(portEdges.map((e) => e.targetId));
    const availableTargets = otherNodes.filter((n) => !connectedIds.has(n.id));

    return (
      <div className="space-y-2">
        <div className="flex items-center gap-1.5 text-xs font-bold text-nile">
          {dotColorClass && <span aria-hidden className={`size-2 rounded-full ${dotColorClass}`} />}
          <span>{title}</span>
        </div>

        <select
          aria-label={title}
          value=""
          onChange={(e) => {
            if (!e.target.value) return;
            onAddEdge(selectedNode.id, port, e.target.value);
          }}
          className="h-9 w-full rounded-xl border border-sand bg-canvas px-3 text-xs font-semibold text-nile focus:border-teal focus:outline-none"
        >
          <option value="">+ Connect a step…</option>
          {availableTargets.map((target) => (
            <option key={target.id} value={target.id}>
              {target.label}
            </option>
          ))}
        </select>

        {portEdges.length > 0 && (
          <ul className="space-y-1.5">
            {portEdges.map((edge) => {
              const target = nodes.find((n) => n.id === edge.targetId);
              if (!target) return null;
              return (
                <li
                  key={edge.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-sand bg-canvas/80 px-3 py-1.5 text-xs"
                >
                  <span className="flex min-w-0 items-center gap-1.5 font-semibold text-nile">
                    <ArrowRight aria-hidden className="size-3 shrink-0 text-teal" />
                    <span className="truncate">{target.label}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => onRemoveEdge(edge.id)}
                    className="inline-flex shrink-0 items-center gap-0.5 rounded-full px-2 py-0.5 text-[0.68rem] font-bold text-danger transition hover:bg-danger-50"
                  >
                    <X className="size-3" />
                    remove
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    );
  };

  const activeEmailLabel =
    integrations.activeEmailProvider === "resend"
      ? "Resend (Active)"
      : integrations.activeEmailProvider === "emailjs"
        ? "EmailJS (Active)"
        : "No email connector active";

  const activeAiLabel =
    integrations.activeAiProvider === "anthropic"
      ? `Anthropic Claude (${integrations.ai.anthropic.model})`
      : integrations.activeAiProvider === "openai"
        ? `OpenAI (${integrations.ai.openai.model})`
        : integrations.activeAiProvider === "gemini"
          ? `Google Gemini (${integrations.ai.gemini.model})`
          : integrations.activeAiProvider === "custom"
            ? `${integrations.ai.custom.providerName}`
            : "Built-in Public Assistant (Zero-Key)";

  const insertVariable = (field: "subject" | "body", token: string) => {
    const current = c[field] ?? "";
    const spacer = current && !current.endsWith(" ") && !current.endsWith("\n") ? " " : "";
    setCfg({ [field]: `${current}${spacer}${token}` });
  };

  return (
    <aside
      aria-label="Selected step inspector"
      className="flex h-full flex-col justify-between gap-4 rounded-2xl border border-sand bg-surface p-4 shadow-[var(--shadow-card)]"
    >
      <div className="space-y-4 overflow-y-auto pe-0.5">
        {/* Header */}
        <div className="border-b border-sand pb-3">
          <span
            className={`inline-block rounded-full px-2.5 py-0.5 text-[0.64rem] font-extrabold uppercase tracking-wider ${
              selectedNode.category === "trigger"
                ? "bg-teal-50 text-teal"
                : selectedNode.category === "condition"
                  ? "bg-gold-100 text-gold-600"
                  : "bg-emerald-50 text-emerald"
            }`}
          >
            {def.eyebrow}
          </span>
          <h3 className="mt-1.5 font-display text-base font-extrabold text-nile">
            {selectedNode.label}
          </h3>
          <p className="text-xs text-ink-2">{def.roleSubtitle}</p>
        </div>

        {/* Custom Step Title (optional plain-English rename) */}
        <label className="block text-xs font-bold text-nile">
          Step label
          <input
            type="text"
            value={selectedNode.label}
            onChange={(e) => onUpdateNodeLabel(selectedNode.id, e.target.value)}
            className="mt-1 h-9 w-full rounded-xl border border-sand bg-canvas px-3 text-xs font-semibold text-nile focus:border-teal focus:outline-none"
          />
        </label>

        {/* Context-Aware Friendly Fields by Block Type */}
        <div className="space-y-3 text-xs">
          {/* TRIGGERS */}
          {selectedNode.blockType === "trigger_registration_submitted" && (
            <label className="block font-bold text-nile">
              Program Track Filter
              <select
                value={c.track || "Any program track"}
                onChange={(e) => setCfg({ track: e.target.value })}
                className="mt-1 h-9 w-full rounded-xl border border-sand bg-canvas px-3 text-xs font-medium text-nile"
              >
                <option value="Any program track">Any program track</option>
                <option value="K–12 Arabic">K–12 Arabic</option>
                <option value="BC High School Credit">BC High School Credit</option>
                <option value="Quran & Islamic Studies">Quran &amp; Islamic Studies</option>
                <option value="Adult Program">Adult Program</option>
              </select>
            </label>
          )}

          {selectedNode.blockType === "trigger_ai_ticket_created" && (
            <label className="block font-bold text-nile">
              Ticket Topic Filter
              <select
                value={c.topic || "Any topic"}
                onChange={(e) => setCfg({ topic: e.target.value })}
                className="mt-1 h-9 w-full rounded-xl border border-sand bg-canvas px-3 text-xs font-medium text-nile"
              >
                <option value="Any topic">Any topic</option>
                <option value="Admissions">Admissions</option>
                <option value="BC Credit">BC Credit</option>
                <option value="Events">Events</option>
                <option value="Sponsorship">Sponsorship</option>
                <option value="General">General</option>
              </select>
            </label>
          )}

          {selectedNode.blockType === "trigger_newsletter_subscribed" && (
            <label className="block font-bold text-nile">
              Newsletter Segment
              <select
                value={c.segment || "Any segment"}
                onChange={(e) => setCfg({ segment: e.target.value })}
                className="mt-1 h-9 w-full rounded-xl border border-sand bg-canvas px-3 text-xs font-medium text-nile"
              >
                <option value="Any segment">Any segment</option>
                <option value="K–12 Parent">K–12 Parent</option>
                <option value="BC Credit Student">BC Credit Student</option>
                <option value="Adult Learner">Adult Learner</option>
                <option value="Sponsor">Sponsor</option>
              </select>
            </label>
          )}

          {selectedNode.blockType === "trigger_sponsor_inquiry" && (
            <label className="block font-bold text-nile">
              Sponsorship Tier
              <select
                value={c.tier || "Any sponsorship tier"}
                onChange={(e) => setCfg({ tier: e.target.value })}
                className="mt-1 h-9 w-full rounded-xl border border-sand bg-canvas px-3 text-xs font-medium text-nile"
              >
                <option value="Any sponsorship tier">Any sponsorship tier</option>
                <option value="Gold Patron">Gold Patron</option>
                <option value="Silver Community Partner">Silver Community Partner</option>
                <option value="Bronze Supporter">Bronze Supporter</option>
                <option value="Sadaqah Jariyah Bursary">Sadaqah Jariyah Bursary</option>
              </select>
            </label>
          )}

          {selectedNode.blockType === "trigger_page_opened" && (
            <label className="block font-bold text-nile">
              Page Route
              <select
                value={c.pagePath || "/register"}
                onChange={(e) => setCfg({ pagePath: e.target.value })}
                className="mt-1 h-9 w-full rounded-xl border border-sand bg-canvas px-3 font-mono text-xs text-nile"
              >
                <option value="/">/ (Homepage)</option>
                <option value="/register">/register (Admissions)</option>
                <option value="/programs">/programs (Academic Programs)</option>
                <option value="/about/curriculum">/about/curriculum (BC Credit)</option>
                <option value="/about/calendar">/about/calendar (School Events)</option>
                <option value="/sponsors">/sponsors (Patronage Media Kit)</option>
                <option value="/support">/support (Sadaqah Jariyah)</option>
                <option value="/contact">/contact (Contact Office)</option>
              </select>
            </label>
          )}

          {selectedNode.blockType === "trigger_time_of_day" && (
            <div className="grid grid-cols-2 gap-2">
              <label className="block font-bold text-nile">
                Schedule
                <select
                  value={c.scheduleDay || "Every Sunday"}
                  onChange={(e) => setCfg({ scheduleDay: e.target.value })}
                  className="mt-1 h-9 w-full rounded-xl border border-sand bg-canvas px-2.5 text-xs"
                >
                  <option value="Every day">Every day</option>
                  <option value="Every Sunday">Every Sunday</option>
                  <option value="Every Friday">Every Friday</option>
                  <option value="1st of month">1st of month</option>
                </select>
              </label>
              <label className="block font-bold text-nile">
                Time (PST)
                <input
                  type="time"
                  value={c.timePst || "09:00"}
                  onChange={(e) => setCfg({ timePst: e.target.value })}
                  className="mt-1 h-9 w-full rounded-xl border border-sand bg-canvas px-2.5 font-mono text-xs"
                />
              </label>
            </div>
          )}

          {(selectedNode.blockType === "trigger_contact_submitted" ||
            selectedNode.blockType === "trigger_career_submitted" ||
            selectedNode.blockType === "trigger_news_published" ||
            selectedNode.blockType === "trigger_event_published" ||
            selectedNode.blockType === "trigger_custom_webhook") && (
            <label className="block font-bold text-nile">
              Filter / Identifier
              <input
                type="text"
                value={
                  c.subjectFilter ??
                  c.role ??
                  c.category ??
                  c.eventType ??
                  c.webhookKey ??
                  ""
                }
                onChange={(e) => {
                  const key =
                    selectedNode.blockType === "trigger_contact_submitted"
                      ? "subjectFilter"
                      : selectedNode.blockType === "trigger_career_submitted"
                        ? "role"
                        : selectedNode.blockType === "trigger_news_published"
                          ? "category"
                          : selectedNode.blockType === "trigger_event_published"
                            ? "eventType"
                            : "webhookKey";
                  setCfg({ [key]: e.target.value });
                }}
                className="mt-1 h-9 w-full rounded-xl border border-sand bg-canvas px-3 text-xs"
              />
            </label>
          )}

          {/* CONDITIONS */}
          {selectedNode.blockType === "cond_program_track" && (
            <label className="block font-bold text-nile">
              Program Track
              <select
                value={c.track || "BC High School Credit"}
                onChange={(e) => setCfg({ track: e.target.value })}
                className="mt-1 h-9 w-full rounded-xl border border-sand bg-canvas px-3 text-xs"
              >
                <option value="K–12 Arabic">K–12 Arabic</option>
                <option value="BC High School Credit">BC High School Credit</option>
                <option value="Quran & Islamic Studies">Quran &amp; Islamic Studies</option>
                <option value="Adult Program">Adult Program</option>
              </select>
            </label>
          )}

          {selectedNode.blockType === "cond_language" && (
            <label className="block font-bold text-nile">
              Language
              <select
                value={c.language || "Arabic"}
                onChange={(e) => setCfg({ language: e.target.value })}
                className="mt-1 h-9 w-full rounded-xl border border-sand bg-canvas px-3 text-xs"
              >
                <option value="English">English</option>
                <option value="Arabic">Arabic</option>
              </select>
            </label>
          )}

          {selectedNode.blockType === "cond_ticket_topic" && (
            <label className="block font-bold text-nile">
              Ticket Topic
              <select
                value={c.topic || "BC Credit"}
                onChange={(e) => setCfg({ topic: e.target.value })}
                className="mt-1 h-9 w-full rounded-xl border border-sand bg-canvas px-3 text-xs"
              >
                <option value="Admissions">Admissions</option>
                <option value="BC Credit">BC Credit</option>
                <option value="Events">Events</option>
                <option value="Sponsorship">Sponsorship</option>
                <option value="General">General</option>
              </select>
            </label>
          )}

          {selectedNode.blockType === "cond_newsletter_segment" && (
            <label className="block font-bold text-nile">
              Newsletter Segment
              <select
                value={c.segment || "K–12 Parent"}
                onChange={(e) => setCfg({ segment: e.target.value })}
                className="mt-1 h-9 w-full rounded-xl border border-sand bg-canvas px-3 text-xs"
              >
                <option value="K–12 Parent">K–12 Parent</option>
                <option value="BC Credit Student">BC Credit Student</option>
                <option value="Adult Learner">Adult Learner</option>
                <option value="Sponsor">Sponsor</option>
              </select>
            </label>
          )}

          {selectedNode.blockType === "cond_device" && (
            <label className="block font-bold text-nile">
              Visitor Device
              <select
                value={c.device || "Mobile"}
                onChange={(e) => setCfg({ device: e.target.value })}
                className="mt-1 h-9 w-full rounded-xl border border-sand bg-canvas px-3 text-xs"
              >
                <option value="Mobile">Mobile</option>
                <option value="Tablet">Tablet</option>
                <option value="Desktop">Desktop</option>
              </select>
            </label>
          )}

          {selectedNode.blockType === "cond_country" && (
            <label className="block font-bold text-nile">
              Visitor Country
              <select
                value={c.country || "Canada"}
                onChange={(e) => setCfg({ country: e.target.value })}
                className="mt-1 h-9 w-full rounded-xl border border-sand bg-canvas px-3 text-xs"
              >
                <option value="Canada">Canada</option>
                <option value="Egypt">Egypt</option>
                <option value="USA">USA</option>
                <option value="Other">Other</option>
              </select>
            </label>
          )}

          {selectedNode.blockType === "cond_time_between" && (
            <div className="grid grid-cols-2 gap-2">
              <label className="block font-bold text-nile">
                Start (PST)
                <input
                  type="time"
                  value={c.startHour || "09:00"}
                  onChange={(e) => setCfg({ startHour: e.target.value })}
                  className="mt-1 h-9 w-full rounded-xl border border-sand bg-canvas px-2.5 font-mono text-xs"
                />
              </label>
              <label className="block font-bold text-nile">
                End (PST)
                <input
                  type="time"
                  value={c.endHour || "17:00"}
                  onChange={(e) => setCfg({ endHour: e.target.value })}
                  className="mt-1 h-9 w-full rounded-xl border border-sand bg-canvas px-2.5 font-mono text-xs"
                />
              </label>
            </div>
          )}

          {/* ACTIONS */}
          {(selectedNode.blockType === "action_email_admin" ||
            selectedNode.blockType === "action_email_visitor") && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 rounded-xl border border-teal/25 bg-teal-50/70 px-3 py-2 text-[0.7rem] font-bold text-teal">
                <Mail className="size-3.5 shrink-0" />
                <span>Provider: {activeEmailLabel}</span>
              </div>

              {selectedNode.blockType === "action_email_admin" ? (
                <label className="block font-bold text-nile">
                  Recipient Email
                  <input
                    type="email"
                    value={c.recipient || "administration@bcegyptianacademy.org"}
                    onChange={(e) => setCfg({ recipient: e.target.value })}
                    className="mt-1 h-9 w-full rounded-xl border border-sand bg-canvas px-3 font-mono text-xs"
                  />
                </label>
              ) : (
                <label className="block font-bold text-nile">
                  Bilingual Email Template
                  <select
                    value={c.template || "Bilingual Welcome Email"}
                    onChange={(e) => setCfg({ template: e.target.value })}
                    className="mt-1 h-9 w-full rounded-xl border border-sand bg-canvas px-3 text-xs"
                  >
                    <option value="Arabic Welcome Email (Resend/EmailJS)">Arabic Welcome Email (Resend/EmailJS)</option>
                    <option value="English Welcome Email (Resend/EmailJS)">English Welcome Email (Resend/EmailJS)</option>
                    <option value="Bilingual Welcome Email">Bilingual Welcome Email</option>
                    <option value="Weekly Surrey Bulletin Welcome">Weekly Surrey Bulletin Welcome</option>
                    <option value="AI Ticket Confirmation Receipt">AI Ticket Confirmation Receipt</option>
                  </select>
                </label>
              )}

              <div>
                <label className="block font-bold text-nile">
                  Subject
                  <input
                    type="text"
                    value={c.subject || ""}
                    onChange={(e) => setCfg({ subject: e.target.value })}
                    className="mt-1 h-9 w-full rounded-xl border border-sand bg-canvas px-3 text-xs"
                  />
                </label>
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {EMAIL_VARIABLES.map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => insertVariable("subject", v)}
                      className="rounded-full border border-sand bg-canvas px-2 py-0.5 font-mono text-[0.65rem] font-bold text-teal hover:border-teal hover:bg-teal-50"
                    >
                      +{v}
                    </button>
                  ))}
                </div>
              </div>

              <label className="block font-bold text-nile">
                Message Body
                <textarea
                  rows={3}
                  value={c.body || ""}
                  onChange={(e) => setCfg({ body: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-sand bg-canvas p-2.5 text-xs leading-relaxed"
                />
              </label>
            </div>
          )}

          {selectedNode.blockType === "action_assign_ticket" && (
            <div className="space-y-2.5">
              <label className="block font-bold text-nile">
                Assign to Staff Member (RBAC)
                <select
                  value={c.assignee || "Academic Lead"}
                  onChange={(e) => setCfg({ assignee: e.target.value })}
                  className="mt-1 h-9 w-full rounded-xl border border-sand bg-canvas px-3 text-xs"
                >
                  <option value="Academic Lead">Academic Lead</option>
                  {staffUsers.map((u) => (
                    <option key={u.id} value={u.full_name}>
                      {u.full_name} ({u.role.replace("_", " ")})
                    </option>
                  ))}
                </select>
              </label>
              <label className="block font-bold text-nile">
                Ticket Priority
                <select
                  value={c.priority || "High"}
                  onChange={(e) => setCfg({ priority: e.target.value })}
                  className="mt-1 h-9 w-full rounded-xl border border-sand bg-canvas px-3 text-xs"
                >
                  <option value="Normal">Normal</option>
                  <option value="High">High</option>
                </select>
              </label>
            </div>
          )}

          {selectedNode.blockType === "action_summarize_ai" && (
            <div className="space-y-2.5">
              <div className="flex items-center gap-2 rounded-xl border border-emerald/25 bg-emerald-50 px-3 py-2 text-[0.7rem] font-bold text-emerald">
                <Bot className="size-3.5 shrink-0" />
                <span className="truncate">{activeAiLabel}</span>
              </div>
              <label className="block font-bold text-nile">
                Summary Instruction
                <textarea
                  rows={3}
                  value={c.instruction || ""}
                  onChange={(e) => setCfg({ instruction: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-sand bg-canvas p-2.5 text-xs leading-relaxed"
                />
              </label>
            </div>
          )}

          {selectedNode.blockType === "action_newsletter_webhook" && (
            <div className="space-y-2.5">
              <label className="block font-bold text-nile">
                List / Audience Tag
                <input
                  type="text"
                  value={c.listTag || "weekly-surrey-bulletin"}
                  onChange={(e) => setCfg({ listTag: e.target.value })}
                  className="mt-1 h-9 w-full rounded-xl border border-sand bg-canvas px-3 font-mono text-xs"
                />
              </label>
              <label className="block font-bold text-nile">
                Double Opt-In
                <select
                  value={c.doubleOptIn || "Enabled"}
                  onChange={(e) => setCfg({ doubleOptIn: e.target.value })}
                  className="mt-1 h-9 w-full rounded-xl border border-sand bg-canvas px-3 text-xs"
                >
                  <option value="Enabled">Enabled (Recommended)</option>
                  <option value="Instant subscribe">Instant subscribe</option>
                </select>
              </label>
            </div>
          )}

          {selectedNode.blockType === "action_publish_notice" && (
            <div className="space-y-2.5">
              <label className="block font-bold text-nile">
                Target Collection
                <select
                  value={c.destination || "Campus Calendar"}
                  onChange={(e) => setCfg({ destination: e.target.value })}
                  className="mt-1 h-9 w-full rounded-xl border border-sand bg-canvas px-3 text-xs"
                >
                  <option value="Campus Calendar">Campus Calendar</option>
                  <option value="Academy Newsroom">Academy Newsroom</option>
                </select>
              </label>
              <label className="block font-bold text-nile">
                Publication State
                <select
                  value={c.publishMode || "Draft for review"}
                  onChange={(e) => setCfg({ publishMode: e.target.value })}
                  className="mt-1 h-9 w-full rounded-xl border border-sand bg-canvas px-3 text-xs"
                >
                  <option value="Draft for review">Draft for review</option>
                  <option value="Published immediately">Published immediately</option>
                </select>
              </label>
            </div>
          )}

          {selectedNode.blockType === "action_custom_webhook" && (
            <div className="space-y-2.5">
              <label className="block font-bold text-nile">
                Endpoint URL
                <input
                  type="url"
                  value={c.endpointUrl || ""}
                  onChange={(e) => setCfg({ endpointUrl: e.target.value })}
                  className="mt-1 h-9 w-full rounded-xl border border-sand bg-canvas px-3 font-mono text-xs"
                />
              </label>
              <label className="block font-bold text-nile">
                HTTP Method
                <select
                  value={c.method || "POST"}
                  onChange={(e) => setCfg({ method: e.target.value })}
                  className="mt-1 h-9 w-full rounded-xl border border-sand bg-canvas px-3 font-mono text-xs"
                >
                  <option value="POST">POST</option>
                  <option value="PUT">PUT</option>
                </select>
              </label>
            </div>
          )}
        </div>

        {/* Effortless Plain-English Connection Manager */}
        <div className="space-y-3.5 border-t border-sand pt-4">
          {selectedNode.category === "condition" ? (
            <>
              {renderConnectionSection("yes", "If YES go to", "bg-emerald")}
              {renderConnectionSection("no", "If NO go to", "bg-[#B91C1C]")}
            </>
          ) : (
            renderConnectionSection("out", "Then go to")
          )}
        </div>
      </div>

      {/* Footer: Delete Step */}
      <div className="border-t border-sand pt-3">
        <button
          type="button"
          onClick={() => onDeleteNode(selectedNode.id)}
          className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-full border border-danger/30 bg-danger-50/70 text-xs font-bold text-danger transition hover:bg-danger hover:text-white"
        >
          <Trash2 className="size-3.5" />
          Delete step
        </button>
      </div>
    </aside>
  );
}
