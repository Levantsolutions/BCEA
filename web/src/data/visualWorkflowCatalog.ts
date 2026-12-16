import type {
  VisualWorkflow,
  VisualWorkflowNode,
  WorkflowBlockType,
  WorkflowNodeCategory,
} from "@/types/bcea";

export interface WorkflowBlockDefinition {
  blockType: WorkflowBlockType;
  category: WorkflowNodeCategory;
  title: string;
  eyebrow: string;
  roleSubtitle: string;
  /** Distinct top/left stripe accent color following BCEA 9-color Brand Kit */
  accentTone: "teal" | "gold" | "emerald" | "navy";
  defaultConfig: Record<string, string>;
}

export const WORKFLOW_BLOCK_CATALOG: WorkflowBlockDefinition[] = [
  // =========================================================================
  // TRIGGERS, WHEN (11 BCEA school operations triggers — ZERO gaming triggers)
  // =========================================================================
  {
    blockType: "trigger_registration_submitted",
    category: "trigger",
    title: "Student submits registration",
    eyebrow: "WHEN",
    roleSubtitle: "Trigger, starts the workflow.",
    accentTone: "teal",
    defaultConfig: { track: "Any program track", term: "2026–2027 Academic Year" },
  },
  {
    blockType: "trigger_ai_ticket_created",
    category: "trigger",
    title: "Visitor creates AI follow-up ticket",
    eyebrow: "WHEN",
    roleSubtitle: "Trigger, starts the workflow.",
    accentTone: "teal",
    defaultConfig: { topic: "Any topic" },
  },
  {
    blockType: "trigger_newsletter_subscribed",
    category: "trigger",
    title: "Visitor subscribes to newsletter",
    eyebrow: "WHEN",
    roleSubtitle: "Trigger, starts the workflow.",
    accentTone: "teal",
    defaultConfig: { segment: "Any segment" },
  },
  {
    blockType: "trigger_contact_submitted",
    category: "trigger",
    title: "Contact form submitted",
    eyebrow: "WHEN",
    roleSubtitle: "Trigger, starts the workflow.",
    accentTone: "teal",
    defaultConfig: { subjectFilter: "Any inquiry" },
  },
  {
    blockType: "trigger_career_submitted",
    category: "trigger",
    title: "Career application submitted",
    eyebrow: "WHEN",
    roleSubtitle: "Trigger, starts the workflow.",
    accentTone: "teal",
    defaultConfig: { role: "Any faculty or volunteer role" },
  },
  {
    blockType: "trigger_sponsor_inquiry",
    category: "trigger",
    title: "Sponsor inquiry submitted",
    eyebrow: "WHEN",
    roleSubtitle: "Trigger, starts the workflow.",
    accentTone: "teal",
    defaultConfig: { tier: "Any sponsorship tier" },
  },
  {
    blockType: "trigger_news_published",
    category: "trigger",
    title: "New news article published",
    eyebrow: "WHEN",
    roleSubtitle: "Trigger, starts the workflow.",
    accentTone: "teal",
    defaultConfig: { category: "Any newsroom category" },
  },
  {
    blockType: "trigger_event_published",
    category: "trigger",
    title: "Event published to calendar",
    eyebrow: "WHEN",
    roleSubtitle: "Trigger, starts the workflow.",
    accentTone: "teal",
    defaultConfig: { eventType: "Any campus event" },
  },
  {
    blockType: "trigger_page_opened",
    category: "trigger",
    title: "Visitor opens a page",
    eyebrow: "WHEN",
    roleSubtitle: "Trigger, starts the workflow.",
    accentTone: "teal",
    defaultConfig: { pagePath: "/register" },
  },
  {
    blockType: "trigger_time_of_day",
    category: "trigger",
    title: "Time of day reaches",
    eyebrow: "WHEN",
    roleSubtitle: "Trigger, starts the workflow.",
    accentTone: "teal",
    defaultConfig: { timePst: "09:00", scheduleDay: "Every Sunday" },
  },
  {
    blockType: "trigger_custom_webhook",
    category: "trigger",
    title: "Custom webhook received",
    eyebrow: "WHEN",
    roleSubtitle: "Trigger, starts the workflow.",
    accentTone: "teal",
    defaultConfig: { webhookKey: "bcea-incoming-hook" },
  },

  // =========================================================================
  // CONDITIONS, IF (7 school & family routing conditions)
  // =========================================================================
  {
    blockType: "cond_program_track",
    category: "condition",
    title: "If program track is",
    eyebrow: "IF",
    roleSubtitle: "Condition, branches YES or NO.",
    accentTone: "gold",
    defaultConfig: { track: "BC High School Credit" },
  },
  {
    blockType: "cond_language",
    category: "condition",
    title: "If the language is",
    eyebrow: "IF",
    roleSubtitle: "Condition, branches YES or NO.",
    accentTone: "gold",
    defaultConfig: { language: "Arabic" },
  },
  {
    blockType: "cond_ticket_topic",
    category: "condition",
    title: "If ticket topic is",
    eyebrow: "IF",
    roleSubtitle: "Condition, branches YES or NO.",
    accentTone: "gold",
    defaultConfig: { topic: "BC Credit" },
  },
  {
    blockType: "cond_newsletter_segment",
    category: "condition",
    title: "If newsletter segment is",
    eyebrow: "IF",
    roleSubtitle: "Condition, branches YES or NO.",
    accentTone: "gold",
    defaultConfig: { segment: "K–12 Parent" },
  },
  {
    blockType: "cond_device",
    category: "condition",
    title: "If user device is",
    eyebrow: "IF",
    roleSubtitle: "Condition, branches YES or NO.",
    accentTone: "gold",
    defaultConfig: { device: "Mobile" },
  },
  {
    blockType: "cond_country",
    category: "condition",
    title: "If the visitor's country is",
    eyebrow: "IF",
    roleSubtitle: "Condition, branches YES or NO.",
    accentTone: "gold",
    defaultConfig: { country: "Canada" },
  },
  {
    blockType: "cond_time_between",
    category: "condition",
    title: "If the time is between",
    eyebrow: "IF",
    roleSubtitle: "Condition, branches YES or NO.",
    accentTone: "gold",
    defaultConfig: { startHour: "09:00", endHour: "17:00" },
  },

  // =========================================================================
  // ACTIONS, THEN (7 automated school actions)
  // =========================================================================
  {
    blockType: "action_email_admin",
    category: "action",
    title: "Email the admin",
    eyebrow: "THEN · EMAIL",
    roleSubtitle: "Action, runs automatically.",
    accentTone: "navy",
    defaultConfig: {
      recipient: "administration@bcegyptianacademy.org",
      subject: "BCEA Office: {{flow}} — {{visitor_name}}",
      body: "Assalamu Alaikum,\n\nA new submission arrived via {{flow}} on {{date}} regarding {{topic}}.",
    },
  },
  {
    blockType: "action_email_visitor",
    category: "action",
    title: "Email the family / visitor",
    eyebrow: "THEN · EMAIL",
    roleSubtitle: "Action, runs automatically.",
    accentTone: "emerald",
    defaultConfig: {
      template: "Bilingual Welcome Email",
      subject: "Welcome to BC Egyptian Academy — {{flow}}",
      body: "Assalamu Alaikum {{visitor_name}},\n\nThank you for connecting with BC Egyptian Academy in Surrey, BC.",
    },
  },
  {
    blockType: "action_assign_ticket",
    category: "action",
    title: "Assign visitor ticket to staff",
    eyebrow: "THEN · SERVER",
    roleSubtitle: "Action, runs automatically.",
    accentTone: "navy",
    defaultConfig: {
      assignee: "Academic Lead (Website Manager)",
      priority: "High",
    },
  },
  {
    blockType: "action_summarize_ai",
    category: "action",
    title: "Summarize with Active AI",
    eyebrow: "THEN · AI",
    roleSubtitle: "Action, runs automatically.",
    accentTone: "emerald",
    defaultConfig: {
      instruction: "Summarize key family request, preferred grade level, and recommended next step in 3 bullet points.",
    },
  },
  {
    blockType: "action_newsletter_webhook",
    category: "action",
    title: "Sync to newsletter webhook",
    eyebrow: "THEN · SERVER",
    roleSubtitle: "Action, runs automatically.",
    accentTone: "navy",
    defaultConfig: {
      listTag: "weekly-surrey-bulletin",
      doubleOptIn: "Enabled",
    },
  },
  {
    blockType: "action_publish_notice",
    category: "action",
    title: "Publish notice to calendar / news",
    eyebrow: "THEN · SERVER",
    roleSubtitle: "Action, runs automatically.",
    accentTone: "emerald",
    defaultConfig: {
      destination: "Campus Calendar",
      publishMode: "Draft for review",
    },
  },
  {
    blockType: "action_custom_webhook",
    category: "action",
    title: "Send custom webhook",
    eyebrow: "THEN · SERVER",
    roleSubtitle: "Action, runs automatically.",
    accentTone: "navy",
    defaultConfig: {
      endpointUrl: "https://hooks.bcegyptianacademy.org/automation",
      method: "POST",
    },
  },
];

export const BLOCK_BY_TYPE: Record<WorkflowBlockType, WorkflowBlockDefinition> =
  WORKFLOW_BLOCK_CATALOG.reduce(
    (acc, def) => {
      acc[def.blockType] = def;
      return acc;
    },
    {} as Record<WorkflowBlockType, WorkflowBlockDefinition>,
  );

export function summarizeWorkflowNode(node: VisualWorkflowNode): string {
  const c = node.config ?? {};
  switch (node.blockType) {
    case "trigger_registration_submitted":
      return c.track || "Any program track";
    case "trigger_ai_ticket_created":
      return c.topic ? `Topic: ${c.topic}` : "Public AI Assistant ticket";
    case "trigger_newsletter_subscribed":
      return c.segment ? `Segment: ${c.segment}` : "Weekly family bulletin";
    case "trigger_contact_submitted":
      return c.subjectFilter || "Any contact inquiry";
    case "trigger_career_submitted":
      return c.role || "Faculty & volunteer applicants";
    case "trigger_sponsor_inquiry":
      return c.tier || "Ethical Patronage inquiry";
    case "trigger_news_published":
      return c.category || "Published article";
    case "trigger_event_published":
      return c.eventType || "Campus Calendar sync";
    case "trigger_page_opened":
      return `Route: ${c.pagePath || "/register"}`;
    case "trigger_time_of_day":
      return `${c.scheduleDay || "Daily"} · ${c.timePst || "09:00"} PST`;
    case "trigger_custom_webhook":
      return `Hook: ${c.webhookKey || "incoming"}`;
    case "cond_program_track":
      return `Track = ${c.track || "BC High School Credit"}`;
    case "cond_language":
      return `Language = ${c.language || "Arabic"}`;
    case "cond_ticket_topic":
      return `Topic = ${c.topic || "BC Credit"}`;
    case "cond_newsletter_segment":
      return `Segment = ${c.segment || "K–12 Parent"}`;
    case "cond_device":
      return `Device = ${c.device || "Mobile"}`;
    case "cond_country":
      return `Country = ${c.country || "Canada"}`;
    case "cond_time_between":
      return `${c.startHour || "09:00"} – ${c.endHour || "17:00"} PST`;
    case "action_email_admin":
      return c.subject || `To: ${c.recipient || "BCEA Office"}`;
    case "action_email_visitor":
      return c.template || c.subject || "Family confirmation email";
    case "action_assign_ticket":
      return `Assign → ${c.assignee || "Staff member"}`;
    case "action_summarize_ai":
      return "Active AI Connector summary";
    case "action_newsletter_webhook":
      return `List: ${c.listTag || "weekly-bulletin"}`;
    case "action_publish_notice":
      return `${c.destination || "Calendar"} (${c.publishMode || "Draft"})`;
    case "action_custom_webhook":
      return `${c.method || "POST"} · ${(c.endpointUrl || "").replace(/^https?:\/\//, "").slice(0, 28) || "webhook"}`;
  }
}

export function buildWorkflowPlainSummary(wf: VisualWorkflow): string {
  const trigger = wf.nodes.find((n) => n.category === "trigger");
  const cond = wf.nodes.find((n) => n.category === "condition");
  const actions = wf.nodes.filter((n) => n.category === "action");
  if (!trigger) return `${wf.nodes.length} steps configured`;
  const parts = [`WHEN ${trigger.label}`];
  if (cond) parts.push(`IF ${cond.label.replace(/^If\s+/i, "")} (${summarizeWorkflowNode(cond)})`);
  if (actions.length > 0) {
    parts.push(`THEN ${actions.map((a) => a.label).slice(0, 2).join(" + ")}`);
  }
  return parts.join(" → ");
}

export const DEFAULT_VISUAL_WORKFLOWS: VisualWorkflow[] = [
  {
    id: "vwf-admissions-confirmation",
    name: "Admissions Registration Confirmation",
    description:
      "Routes every new student registration into Arabic or English welcome emails via Resend/EmailJS and alerts the BCEA office.",
    enabled: true,
    updatedAt: "2026-12-15T18:20:00Z",
    nodes: [
      {
        id: "n-reg-1",
        blockType: "trigger_registration_submitted",
        category: "trigger",
        label: "Student submits registration",
        x: 44,
        y: 138,
        config: { track: "Any program track", term: "2026–2027 Academic Year" },
      },
      {
        id: "n-reg-2",
        blockType: "cond_language",
        category: "condition",
        label: "If the language is",
        x: 332,
        y: 128,
        config: { language: "Arabic" },
      },
      {
        id: "n-reg-3",
        blockType: "action_email_visitor",
        category: "action",
        label: "Email the family / visitor",
        x: 632,
        y: 42,
        config: {
          template: "Arabic Welcome Email (Resend/EmailJS)",
          subject: "أهلاً بكم في الأكاديمية المصرية — تأكيد التسجيل {{flow}}",
          body: "السلام عليكم {{visitor_name}}،\n\nتم استلام طلب التسجيل بنجاح للعام الدراسي ٢٠٢٦–٢٠٢٧.",
        },
      },
      {
        id: "n-reg-4",
        blockType: "action_email_visitor",
        category: "action",
        label: "Email the family / visitor",
        x: 632,
        y: 224,
        config: {
          template: "English Welcome Email (Resend/EmailJS)",
          subject: "Registration Received — BC Egyptian Academy ({{flow}})",
          body: "Assalamu Alaikum {{visitor_name}},\n\nThank you for enrolling with BC Egyptian Academy in Surrey, BC.",
        },
      },
      {
        id: "n-reg-5",
        blockType: "action_email_admin",
        category: "action",
        label: "Email the admin",
        x: 924,
        y: 224,
        config: {
          recipient: "administration@bcegyptianacademy.org",
          subject: "BCEA Office: New Enrollment ({{visitor_name}})",
          body: "A new family registration was submitted on {{date}} via {{flow}}.",
        },
      },
    ],
    edges: [
      { id: "e-reg-1", sourceId: "n-reg-1", sourcePort: "out", targetId: "n-reg-2" },
      { id: "e-reg-2", sourceId: "n-reg-2", sourcePort: "yes", targetId: "n-reg-3" },
      { id: "e-reg-3", sourceId: "n-reg-2", sourcePort: "no", targetId: "n-reg-4" },
      { id: "e-reg-4", sourceId: "n-reg-4", sourcePort: "out", targetId: "n-reg-5" },
    ],
  },
  {
    id: "vwf-ai-ticket-alert",
    name: "AI Assistant Follow-Up Ticket Alert",
    description:
      "Routes BC High School Credit follow-up tickets straight to the Academic Lead while sending general questions to the Main Office.",
    enabled: true,
    updatedAt: "2026-12-15T16:40:00Z",
    nodes: [
      {
        id: "n-tkt-1",
        blockType: "trigger_ai_ticket_created",
        category: "trigger",
        label: "Visitor creates AI follow-up ticket",
        x: 44,
        y: 138,
        config: { topic: "Any topic" },
      },
      {
        id: "n-tkt-2",
        blockType: "cond_ticket_topic",
        category: "condition",
        label: "If ticket topic is",
        x: 332,
        y: 128,
        config: { topic: "BC Credit" },
      },
      {
        id: "n-tkt-3",
        blockType: "action_assign_ticket",
        category: "action",
        label: "Assign visitor ticket to staff",
        x: 632,
        y: 42,
        config: { assignee: "Academic Lead", priority: "High" },
      },
      {
        id: "n-tkt-4",
        blockType: "action_email_admin",
        category: "action",
        label: "Email the admin",
        x: 924,
        y: 42,
        config: {
          recipient: "administration@bcegyptianacademy.org",
          subject: "BC Credit Escalation: {{visitor_name}} ({{topic}})",
          body: "High-priority BC High School Credit ticket assigned to Academic Lead on {{date}}.",
        },
      },
      {
        id: "n-tkt-5",
        blockType: "action_email_admin",
        category: "action",
        label: "Email the admin",
        x: 632,
        y: 224,
        config: {
          recipient: "office@bcegyptianacademy.org",
          subject: "General Office Ticket: {{topic}} — {{visitor_name}}",
          body: "A new visitor question from the BCEA AI Assistant needs follow-up.",
        },
      },
    ],
    edges: [
      { id: "e-tkt-1", sourceId: "n-tkt-1", sourcePort: "out", targetId: "n-tkt-2" },
      { id: "e-tkt-2", sourceId: "n-tkt-2", sourcePort: "yes", targetId: "n-tkt-3" },
      { id: "e-tkt-3", sourceId: "n-tkt-3", sourcePort: "out", targetId: "n-tkt-4" },
      { id: "e-tkt-4", sourceId: "n-tkt-2", sourcePort: "no", targetId: "n-tkt-5" },
    ],
  },
  {
    id: "vwf-sponsor-routing",
    name: "Community Sponsor Inquiry Routing",
    description:
      "Alerts the Principal and Sponsorship Committee whenever a local Surrey business reserves an ethical patronage tier and records an audit trail entry.",
    enabled: true,
    updatedAt: "2026-12-14T21:15:00Z",
    nodes: [
      {
        id: "n-spn-1",
        blockType: "trigger_sponsor_inquiry",
        category: "trigger",
        label: "Sponsor inquiry submitted",
        x: 48,
        y: 138,
        config: { tier: "Any sponsorship tier" },
      },
      {
        id: "n-spn-2",
        blockType: "action_email_admin",
        category: "action",
        label: "Email the admin",
        x: 356,
        y: 138,
        config: {
          recipient: "principal@bcegyptianacademy.org",
          subject: "Principal & Sponsorship Team: {{flow}} ({{visitor_name}})",
          body: "A Surrey business submitted an Ethical Patronage reservation on {{date}}. Please review under the BCEA Ethical Partner Charter.",
        },
      },
      {
        id: "n-spn-3",
        blockType: "action_summarize_ai",
        category: "action",
        label: "Summarize with Active AI",
        x: 668,
        y: 138,
        config: {
          instruction: "Draft a concise charter-alignment summary for the Audit Trail & Sponsorship Review packet.",
        },
      },
    ],
    edges: [
      { id: "e-spn-1", sourceId: "n-spn-1", sourcePort: "out", targetId: "n-spn-2" },
      { id: "e-spn-2", sourceId: "n-spn-2", sourcePort: "out", targetId: "n-spn-3" },
    ],
  },
  {
    id: "vwf-newsletter-welcome",
    name: "Weekly Family Newsletter Welcome",
    description:
      "Syncs every new Surrey family bulletin signup to the configured newsletter webhook and sends an immediate welcome email.",
    enabled: true,
    updatedAt: "2026-12-13T19:05:00Z",
    nodes: [
      {
        id: "n-nws-1",
        blockType: "trigger_newsletter_subscribed",
        category: "trigger",
        label: "Visitor subscribes to newsletter",
        x: 48,
        y: 138,
        config: { segment: "Any segment" },
      },
      {
        id: "n-nws-2",
        blockType: "action_newsletter_webhook",
        category: "action",
        label: "Sync to newsletter webhook",
        x: 356,
        y: 138,
        config: { listTag: "weekly-surrey-bulletin", doubleOptIn: "Enabled" },
      },
      {
        id: "n-nws-3",
        blockType: "action_email_visitor",
        category: "action",
        label: "Email the family / visitor",
        x: 668,
        y: 138,
        config: {
          template: "Weekly Surrey Bulletin Welcome",
          subject: "Welcome to the BCEA Weekly Surrey Family Bulletin",
          body: "Assalamu Alaikum {{visitor_name}},\n\nYou are now subscribed to Sunday class updates, Ramadan & Eid notices, and BC Credit reminders.",
        },
      },
    ],
    edges: [
      { id: "e-nws-1", sourceId: "n-nws-1", sourcePort: "out", targetId: "n-nws-2" },
      { id: "e-nws-2", sourceId: "n-nws-2", sourcePort: "out", targetId: "n-nws-3" },
    ],
  },
];
