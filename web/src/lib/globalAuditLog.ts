import type { GlobalAuditEvent, GlobalAuditModule } from "@/types/bcea";
import { containsLegacyEmDash, sanitizeEmDashesDeep } from "@/lib/sanitizeCopy";

const AUDIT_STORAGE_KEY = "bcea_global_audit_log_v1";
export const AUDIT_UPDATED_EVENT = "bcea:audit-log-updated";

const SENSITIVE_KEY_RX = /(api_?key|private_?key|password|secret|token|authorization|bearer)/i;

function redactObject(input?: Record<string, unknown>): Record<string, unknown> | undefined {
  if (!input) return undefined;
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(input)) {
    if (SENSITIVE_KEY_RX.test(k)) {
      out[k] = typeof v === "string" && v.length > 0 ? "•••••••• (redacted)" : "";
    } else if (v && typeof v === "object" && !Array.isArray(v)) {
      out[k] = redactObject(v as Record<string, unknown>);
    } else if (typeof v === "string" && /^(sk-|re_|AIza|Bearer\s)/i.test(v.trim())) {
      out[k] = "•••••••• (redacted)";
    } else {
      out[k] = v;
    }
  }
  return out;
}

export const SEED_GLOBAL_AUDIT_EVENTS: GlobalAuditEvent[] = [
  {
    id: "ga-101",
    module: "users",
    action: "login_success",
    summary: "Primary Super Admin signed in to Control Panel",
    actorName: "Academy Super Admin",
    actorEmail: "admin@bcegyptianacademy.org",
    actorRole: "Super Admin",
    timestamp: "2026-12-16T09:15:00Z",
    after: { role: "super_admin", session: "active" },
  },
  {
    id: "ga-102",
    module: "brand",
    action: "marquee_resized",
    summary: "Configured Community Partners Marquee to Standard (80px) preset",
    actorName: "Academy Super Admin",
    actorEmail: "admin@bcegyptianacademy.org",
    actorRole: "Super Admin",
    timestamp: "2026-12-16T08:40:00Z",
    before: { heightPreset: "compact", logoHeightPx: 32 },
    after: { heightPreset: "standard", logoHeightPx: 40, speedSeconds: 32 },
  },
  {
    id: "ga-103",
    module: "cms",
    action: "published_live",
    summary: "Published 2026–27 Registration Guide for Surrey Families",
    actorName: "Web & Editorial Manager",
    actorEmail: "webmanager@bcegyptianacademy.org",
    actorRole: "Website Manager",
    timestamp: "2026-12-15T17:20:00Z",
    before: { status: "draft" },
    after: { status: "published", slug: "2026-27-registration-guide-surrey-families" },
  },
  {
    id: "ga-104",
    module: "tickets",
    action: "staff_reply_logged",
    summary: "Logged family response on ticket BCEA-2027-0104 (Eid Bazaar vendor booth)",
    actorName: "Surrey Events Coordinator",
    actorEmail: "events@bcegyptianacademy.org",
    actorRole: "Events Coordinator",
    timestamp: "2026-12-14T19:15:00Z",
    before: { status: "open" },
    after: { status: "resolved", booth: "B-04" },
  },
  {
    id: "ga-105",
    module: "integrations",
    action: "workflow_toggled",
    summary: "Configured MailerLite & Google Sheets registration integration endpoints",
    actorName: "Academy Super Admin",
    actorEmail: "admin@bcegyptianacademy.org",
    actorRole: "Super Admin",
    timestamp: "2026-12-13T14:05:00Z",
    after: { provider: "mailerlite", sheetTab: "Registrations", apiKey: "" },
  },
  {
    id: "ga-106",
    module: "seo",
    action: "seo_meta_updated",
    summary: "Verified EducationalOrganization Schema.org JSON-LD (Est. 1976 · Surrey, BC)",
    actorName: "Web & Editorial Manager",
    actorEmail: "webmanager@bcegyptianacademy.org",
    actorRole: "Website Manager",
    timestamp: "2026-12-12T11:30:00Z",
    after: { canonicalBaseUrl: "https://bcegyptianacademy.org", foundingYear: "1976" },
  },
];

export function loadGlobalAuditEvents(): GlobalAuditEvent[] {
  if (typeof window === "undefined") return SEED_GLOBAL_AUDIT_EVENTS;
  try {
    const raw = localStorage.getItem(AUDIT_STORAGE_KEY);
    if (raw) {
      const parsed = sanitizeEmDashesDeep(JSON.parse(raw) as GlobalAuditEvent[]);
      if (Array.isArray(parsed) && parsed.length > 0) {
        if (containsLegacyEmDash(raw)) {
          localStorage.setItem(AUDIT_STORAGE_KEY, JSON.stringify(parsed));
        }
        return parsed;
      }
    }
  } catch {
    /* ignore */
  }
  return SEED_GLOBAL_AUDIT_EVENTS;
}

export function recordAuditEvent(input: {
  module: GlobalAuditModule;
  action: string;
  summary: string;
  actorName?: string;
  actorEmail?: string;
  actorRole?: string;
  before?: Record<string, unknown>;
  after?: Record<string, unknown>;
}): GlobalAuditEvent {
  const entry: GlobalAuditEvent = {
    id: `ga-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    module: input.module,
    action: input.action,
    summary: input.summary,
    actorName: input.actorName || "Academy Super Admin",
    actorEmail: input.actorEmail || "admin@bcegyptianacademy.org",
    actorRole: input.actorRole || "Super Admin",
    timestamp: new Date().toISOString(),
    before: redactObject(input.before),
    after: redactObject(input.after),
  };

  if (typeof window !== "undefined") {
    try {
      const existing = loadGlobalAuditEvents();
      const next = [entry, ...existing].slice(0, 400);
      localStorage.setItem(AUDIT_STORAGE_KEY, JSON.stringify(next));
      window.dispatchEvent(new Event(AUDIT_UPDATED_EVENT));
    } catch {
      /* ignore */
    }
  }
  return entry;
}
