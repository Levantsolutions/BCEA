"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Check,
  ChevronDown,
  Download,
  History,
  KeyRound,
  Lock,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Trash2,
  UserCheck,
  UserX,
  Users,
} from "lucide-react";
import type { AdminUser, GlobalAuditEvent, GlobalAuditModule, GranularPermissionKey, Role } from "@/types/bcea";
import { ROLE_LABELS, useAuth } from "@/context/AuthContext";
import { useAdminSearch } from "@/context/AdminSearchContext";
import { ALL_GRANULAR_PERMISSIONS, ROLE_GRANULAR_PRESETS } from "@/data/seedIntegrationsSeo";
import { AUDIT_UPDATED_EVENT, loadGlobalAuditEvents } from "@/lib/globalAuditLog";
import { AdminShell } from "@/components/admin/AdminShell";

const PRESET_ROLES: Array<{ role: Role; label: string }> = [
  { role: "super_admin", label: "Super Admin" },
  { role: "website_manager", label: "Website Manager" },
  { role: "events_coordinator", label: "Events Coordinator" },
  { role: "board_member", label: "Board Member" },
  { role: "custom", label: "Custom" },
];

const AUDIT_MODULES: Array<{ id: GlobalAuditModule | "all"; label: string }> = [
  { id: "all", label: "All modules" },
  { id: "cms", label: "CMS & Publishing" },
  { id: "brand", label: "Brand, Theme & Marquee" },
  { id: "seo", label: "SEO & Meta" },
  { id: "users", label: "Users & RBAC" },
  { id: "integrations", label: "Integrations & Workflows" },
  { id: "tickets", label: "Tickets Inbox" },
  { id: "events", label: "Event Planner" },
  { id: "board", label: "Board Portal" },
];

function generateStrongPassword(): string {
  const words = ["Nile", "Surrey", "Alex", "Cedar", "Qalam", "Noor"];
  const w = words[Math.floor(Math.random() * words.length)];
  const num = 100 + Math.floor(Math.random() * 899);
  const syms = ["!", "#", "@", "$"];
  const s = syms[Math.floor(Math.random() * syms.length)];
  return `Bcea${w}${num}${s}`;
}

function isValidTempPassword(pw: string): boolean {
  return pw.length >= 10 && /[A-Z]/.test(pw) && /[a-z]/.test(pw) && /[0-9]/.test(pw);
}

export default function UsersAccessAndAuditPage() {
  const {
    users,
    createUser,
    updateUserPermissions,
    resetUserPassword,
    toggleUserActive,
    deleteUser,
  } = useAuth();

  const { query: adminQuery } = useAdminSearch();
  const [view, setView] = useState<"users" | "audit">("users");
  const [toast, setToast] = useState<string | null>(null);

  // Invite Collaborator form state
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [tempPassword, setTempPassword] = useState("");
  const [selectedPreset, setSelectedPreset] = useState<Role>("website_manager");
  const [selectedPerms, setSelectedPerms] = useState<GranularPermissionKey[]>(
    ROLE_GRANULAR_PRESETS.website_manager,
  );
  const [formErr, setFormErr] = useState<string | null>(null);

  // Edit Permissions modal state
  const [editingUser, setEditingUser] = useState<AdminUser | null>(null);
  const [editPerms, setEditPerms] = useState<GranularPermissionKey[]>([]);
  const [editRole, setEditRole] = useState<Role>("website_manager");

  // Global Audit Log state
  const [auditEvents, setAuditEvents] = useState<GlobalAuditEvent[]>(() => loadGlobalAuditEvents());
  const [auditModule, setAuditModule] = useState<GlobalAuditModule | "all">("all");
  const [auditActor, setAuditActor] = useState("all");
  const [auditAction, setAuditAction] = useState("all");
  const [auditDateFrom, setAuditDateFrom] = useState("");
  const [auditSearch, setAuditSearch] = useState("");
  const [expandedAuditId, setExpandedAuditId] = useState<string | null>(null);

  useEffect(() => {
    const refresh = () => setAuditEvents(loadGlobalAuditEvents());
    const syncHash = () => {
      if (window.location.hash === "#audit") setView("audit");
    };
    const init = window.setTimeout(() => {
      refresh();
      syncHash();
    }, 0);
    window.addEventListener(AUDIT_UPDATED_EVENT, refresh);
    window.addEventListener("hashchange", syncHash);
    return () => {
      window.clearTimeout(init);
      window.removeEventListener(AUDIT_UPDATED_EVENT, refresh);
      window.removeEventListener("hashchange", syncHash);
    };
  }, []);

  const flash = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3500);
  };

  const applyPreset = (role: Role) => {
    setSelectedPreset(role);
    setSelectedPerms(ROLE_GRANULAR_PRESETS[role]);
  };

  const toggleInvitePerm = (key: GranularPermissionKey) => {
    setSelectedPreset("custom");
    setSelectedPerms((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key],
    );
  };

  const handleCreateAccount = (e: React.FormEvent) => {
    e.preventDefault();
    setFormErr(null);
    if (!fullName.trim() || !email.trim()) {
      setFormErr("Please enter full name and email address.");
      return;
    }
    if (!isValidTempPassword(tempPassword)) {
      setFormErr("Temporary password must be 10+ characters with uppercase, lowercase, and a number.");
      return;
    }
    if (users.some((u) => u.email.toLowerCase() === email.trim().toLowerCase())) {
      setFormErr("An account with this email already exists.");
      return;
    }

    createUser({
      full_name: fullName.trim(),
      email: email.trim(),
      password: tempPassword,
      title: ROLE_LABELS[selectedPreset].en,
      role: selectedPreset,
      is_active: true,
      must_change_password: true,
      granular_permissions: selectedPerms,
    });
    setFullName("");
    setEmail("");
    setTempPassword("");
    flash("Created collaborator account, enforced first-login password change, and logged to Audit Log.");
  };

  const openEditPermissions = (target: AdminUser) => {
    if (target.is_primary_admin) return;
    setEditingUser(target);
    setEditRole(target.role);
    setEditPerms(target.granular_permissions ?? ROLE_GRANULAR_PRESETS[target.role]);
  };

  // Audit filters
  const uniqueActors = useMemo(
    () => Array.from(new Set(auditEvents.map((e) => e.actorName))),
    [auditEvents],
  );
  const uniqueActions = useMemo(
    () => Array.from(new Set(auditEvents.map((e) => e.action))),
    [auditEvents],
  );

  const filteredUsers = useMemo(() => {
    const q = adminQuery.trim().toLowerCase();
    if (!q) return users;
    return users.filter((u) =>
      `${u.full_name} ${u.email} ${u.role}`.toLowerCase().includes(q),
    );
  }, [users, adminQuery]);

  const filteredAudit = useMemo(() => {
    const q = (auditSearch || adminQuery).trim().toLowerCase();
    return auditEvents.filter((ev) => {
      if (auditModule !== "all" && ev.module !== auditModule) return false;
      if (auditActor !== "all" && ev.actorName !== auditActor) return false;
      if (auditAction !== "all" && ev.action !== auditAction) return false;
      if (auditDateFrom && ev.timestamp.slice(0, 10) < auditDateFrom) return false;
      if (q) {
        const hay = `${ev.module} ${ev.action} ${ev.summary} ${ev.actorName} ${ev.actorEmail}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [auditEvents, auditModule, auditActor, auditAction, auditDateFrom, auditSearch, adminQuery]);

  const exportAuditCsv = () => {
    const rows = [
      ["Timestamp", "Module", "Action", "Actor", "Role", "Summary"],
      ...filteredAudit.map((e) => [
        e.timestamp,
        e.module,
        e.action,
        `${e.actorName} <${e.actorEmail}>`,
        e.actorRole,
        e.summary,
      ]),
    ];
    const csv = rows.map((r) => r.map((v) => `"${String(v).replaceAll('"', '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "bcea-global-audit-log.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportAuditJson = () => {
    const blob = new Blob([JSON.stringify(filteredAudit, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "bcea-global-audit-log.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AdminShell
      requiredPermission="users:manage"
      title={{ en: "Users & access", ar: "المستخدمون والصلاحيات وسجل التدقيق" }}
      subtitle={{
        en: "Accounts, roles, granular control panel permissions, and the centralized BCEA governance audit log.",
        ar: "إدارة الحسابات والأدوار والصلاحيات التفصيلية وسجل التدقيق المركزي.",
      }}
    >
      {/* Top Action Pill Switcher: Accounts vs Global Audit Log */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-full border border-sand bg-surface p-1">
          <button
            type="button"
            onClick={() => setView("users")}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition ${
              view === "users" ? "bg-nile text-white shadow-xs" : "text-ink-2 hover:text-nile"
            }`}
          >
            <Users className="size-3.5" />
            Accounts &amp; Permissions ({users.length})
          </button>
          <button
            type="button"
            onClick={() => setView("audit")}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition ${
              view === "audit" ? "bg-nile text-gold shadow-xs" : "text-ink-2 hover:text-nile"
            }`}
          >
            <History className="size-3.5" />
            Audit log ({auditEvents.length})
          </button>
        </div>

        {view === "users" ? (
          <button
            type="button"
            onClick={() => setView("audit")}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-sand bg-surface px-4 text-xs font-bold text-nile transition hover:border-gold hover:bg-gold-100"
          >
            <History className="size-3.5 text-teal" />
            Audit log
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={exportAuditCsv}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-sand bg-surface px-3.5 text-xs font-bold text-nile hover:border-teal"
            >
              <Download className="size-3.5 text-teal" />
              Export CSV
            </button>
            <button
              type="button"
              onClick={exportAuditJson}
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-nile px-3.5 text-xs font-bold text-white hover:bg-teal"
            >
              <Download className="size-3.5 text-gold" />
              Export JSON
            </button>
          </div>
        )}
      </div>

      {toast && (
        <div role="status" className="flex items-center gap-2 rounded-2xl border border-emerald/35 bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald">
          <Check className="size-4" />
          {toast}
        </div>
      )}

      {/* ================================================================ */}
      {/* VIEW 1: USERS & ACCESS (INVITE COLLABORATOR + ACCOUNTS LIST)     */}
      {/* ================================================================ */}
      {view === "users" && (
        <div className="space-y-6">
          {/* Card 1 · Invite a Collaborator */}
          <form onSubmit={handleCreateAccount} className="card space-y-5 p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sand pb-4">
              <div>
                <h2 className="flex items-center gap-2 font-display text-lg font-extrabold text-nile">
                  <Plus className="size-5 text-gold-600" />
                  Invite a collaborator
                </h2>
                <p className="mt-0.5 text-xs text-ink-2">
                  Provision staff or board accounts with role presets and individual BCEA module permission overrides.
                </p>
              </div>
              <span className="tabular rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-teal">
                {selectedPerms.length} / {ALL_GRANULAR_PERMISSIONS.length} permissions enabled
              </span>
            </div>

            {formErr && (
              <div role="alert" className="rounded-xl border border-danger/30 bg-danger-50 px-4 py-2.5 text-xs font-bold text-danger">
                {formErr}
              </div>
            )}

            {/* Collaborator Credentials Row */}
            <div className="grid gap-4 md:grid-cols-3">
              <label className="block text-xs font-bold text-nile">
                Full Name
                <input
                  required
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g., Sr. Mariam El-Sayed"
                  className="mt-1.5 h-10 w-full rounded-xl border border-sand bg-canvas px-3.5 text-xs font-medium text-nile focus:border-gold focus:outline-none"
                />
              </label>

              <label className="block text-xs font-bold text-nile">
                Email
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@bcegyptianacademy.org"
                  className="mt-1.5 h-10 w-full rounded-xl border border-sand bg-canvas px-3.5 text-xs font-medium text-nile focus:border-gold focus:outline-none"
                />
              </label>

              <div className="text-xs font-bold text-nile">
                <div className="flex items-center justify-between">
                  <label htmlFor="temp-password-input">Temporary password</label>
                  <button
                    type="button"
                    onClick={() => setTempPassword(generateStrongPassword())}
                    className="inline-flex items-center gap-1 text-[0.7rem] font-bold text-teal hover:text-gold-600"
                  >
                    <RefreshCw className="size-3" />
                    Generate Strong Password
                  </button>
                </div>
                <input
                  id="temp-password-input"
                  required
                  type="text"
                  value={tempPassword}
                  onChange={(e) => setTempPassword(e.target.value)}
                  placeholder="10+ chars, Aa and a number"
                  className="mt-1.5 h-10 w-full rounded-xl border border-sand bg-canvas px-3.5 font-mono text-xs text-nile focus:border-gold focus:outline-none"
                />
              </div>
            </div>

            {/* Quick Role Preset Chips */}
            <div>
              <p className="mb-2 text-xs font-bold uppercase tracking-wider text-teal">
                Role Preset (auto-selects switches below)
              </p>
              <div className="flex flex-wrap gap-2">
                {PRESET_ROLES.map((p) => {
                  const active = selectedPreset === p.role;
                  return (
                    <button
                      key={p.role}
                      type="button"
                      onClick={() => applyPreset(p.role)}
                      className={`rounded-full border px-4 py-1.5 text-xs font-bold transition ${
                        active
                          ? "border-nile bg-nile text-gold shadow-xs"
                          : "border-sand bg-canvas text-nile hover:border-gold"
                      }`}
                    >
                      {p.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 18 Granular BCEA Permission Toggle Grid (ZERO gaming toggles) */}
            <div>
              <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-teal">
                Access ({ALL_GRANULAR_PERMISSIONS.length} BCEA Control Panel Permissions)
              </p>
              <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {ALL_GRANULAR_PERMISSIONS.map((perm) => {
                  const on = selectedPerms.includes(perm.key);
                  return (
                    <label
                      key={perm.key}
                      className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-xs transition ${
                        on
                          ? "border-teal/40 bg-teal-50/50 font-semibold text-nile"
                          : "border-sand bg-canvas/70 text-ink-2 hover:border-gold"
                      }`}
                    >
                      <span className="leading-snug">{perm.label}</span>
                      <input
                        type="checkbox"
                        checked={on}
                        onChange={() => toggleInvitePerm(perm.key)}
                        className="size-4 shrink-0 accent-teal"
                      />
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-sand pt-4">
              <p className="text-xs text-ink-2">
                They will be asked to choose their own password the first time they sign in.
              </p>
              <button
                type="submit"
                className="inline-flex h-10 items-center gap-2 rounded-full bg-gold px-6 text-xs font-extrabold text-nile shadow-sm transition hover:bg-nile hover:text-white"
              >
                <ShieldCheck className="size-4" />
                Create account
              </button>
            </div>
          </form>

          {/* Card 2 · Accounts List & Primary Admin Lock */}
          <div className="card space-y-4 p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-lg font-extrabold text-nile">
                Accounts ({users.length})
              </h2>
              <span className="text-xs text-ink-2">
                Root Super Admin account is permanently protected against edits or deletion.
              </span>
            </div>

            <div className="divide-y divide-sand">
              {filteredUsers.map((u) => {
                const permCount = u.is_primary_admin
                  ? ALL_GRANULAR_PERMISSIONS.length
                  : (u.granular_permissions ?? ROLE_GRANULAR_PRESETS[u.role]).length;

                return (
                  <div
                    key={u.id}
                    className="flex flex-col justify-between gap-4 py-4 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-display text-sm font-extrabold text-nile">
                          {u.full_name}
                        </p>
                        {u.is_primary_admin ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-nile px-2.5 py-0.5 text-[0.68rem] font-bold text-gold">
                            <Lock className="size-3" />
                            Primary admin · locked
                          </span>
                        ) : (
                          <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-[0.68rem] font-bold text-teal">
                            {ROLE_LABELS[u.role].en}
                          </span>
                        )}
                        <span
                          className={`rounded-full px-2 py-0.5 text-[0.65rem] font-bold ${
                            u.is_active ? "bg-emerald-50 text-emerald" : "bg-danger-50 text-danger"
                          }`}
                        >
                          {u.is_active ? "Active" : "Deactivated"}
                        </span>
                        {u.must_change_password && (
                          <span className="rounded-full bg-gold-100 px-2 py-0.5 text-[0.65rem] font-bold text-nile">
                            Must change password
                          </span>
                        )}
                      </div>

                      <p className="font-mono text-xs text-ink-2">
                        {u.email} ·{" "}
                        <span className="tabular font-sans font-semibold text-nile">
                          {permCount} / {ALL_GRANULAR_PERMISSIONS.length} permissions
                        </span>
                      </p>

                      {u.is_primary_admin && (
                        <p className="text-[0.72rem] text-ink-2">
                          The primary admin has every permission. No one else can edit, demote, delete or change the email or password of this account.
                        </p>
                      )}
                    </div>

                    {!u.is_primary_admin && (
                      <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditPermissions(u)}
                          className="inline-flex h-8 items-center gap-1.5 rounded-full border border-sand bg-canvas px-3 text-xs font-bold text-nile hover:border-gold"
                        >
                          <SlidersHorizontal className="size-3.5 text-teal" />
                          Edit Permissions
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const pw = generateStrongPassword();
                            resetUserPassword(u.id, pw);
                            flash(`Issued temporary password (${pw}) for ${u.full_name} (first-login change required).`);
                          }}
                          className="inline-flex h-8 items-center gap-1 rounded-full border border-sand bg-canvas px-3 text-xs font-semibold text-nile hover:border-gold"
                        >
                          <KeyRound className="size-3.5 text-gold-600" />
                          Reset Password
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            toggleUserActive(u.id);
                            flash(`${u.is_active ? "Deactivated" : "Reactivated"} ${u.full_name}.`);
                          }}
                          className="grid size-8 place-items-center rounded-full border border-sand bg-canvas text-nile hover:border-gold"
                          title={u.is_active ? "Deactivate account" : "Reactivate account"}
                        >
                          {u.is_active ? <UserX className="size-3.5" /> : <UserCheck className="size-3.5" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            deleteUser(u.id);
                            flash(`Removed account ${u.email} and logged event.`);
                          }}
                          className="grid size-8 place-items-center rounded-full border border-danger/25 bg-danger-50 text-danger hover:bg-danger hover:text-white"
                          title="Delete account"
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ================================================================ */}
      {/* VIEW 2: COMPREHENSIVE CONTROL-PANEL-WIDE GLOBAL AUDIT LOG        */}
      {/* ================================================================ */}
      {view === "audit" && (
        <div className="space-y-4">
          {/* Filter Bar */}
          <div className="card flex flex-wrap items-center gap-2.5 p-4">
            <div className="relative min-w-[200px] flex-1">
              <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-ink-2" />
              <input
                type="search"
                value={auditSearch}
                onChange={(e) => setAuditSearch(e.target.value)}
                placeholder="Search actions, summaries, or actors..."
                className="h-9 w-full rounded-xl border border-sand bg-canvas pe-3 ps-9 text-xs text-nile"
              />
            </div>

            <select
              aria-label="Filter audit by module"
              value={auditModule}
              onChange={(e) => setAuditModule(e.target.value as GlobalAuditModule | "all")}
              className="h-9 rounded-xl border border-sand bg-canvas px-3 text-xs font-semibold text-nile"
            >
              {AUDIT_MODULES.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter audit by action"
              value={auditAction}
              onChange={(e) => setAuditAction(e.target.value)}
              className="h-9 rounded-xl border border-sand bg-canvas px-3 text-xs font-semibold text-nile"
            >
              <option value="all">All actions</option>
              {uniqueActions.map((act) => (
                <option key={act} value={act}>
                  {act}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter audit by actor"
              value={auditActor}
              onChange={(e) => setAuditActor(e.target.value)}
              className="h-9 rounded-xl border border-sand bg-canvas px-3 text-xs font-semibold text-nile"
            >
              <option value="all">All users</option>
              {uniqueActors.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>

            <input
              type="date"
              aria-label="From date"
              value={auditDateFrom}
              onChange={(e) => setAuditDateFrom(e.target.value)}
              className="tabular h-9 rounded-xl border border-sand bg-canvas px-2.5 text-xs font-semibold text-nile"
            />
          </div>

          {/* Audit Events Table with Expandable Before/After Diff */}
          <div className="card divide-y divide-sand overflow-hidden">
            {filteredAudit.length === 0 ? (
              <div className="p-10 text-center text-xs text-ink-2">
                No audit events match the active filters.
              </div>
            ) : (
              filteredAudit.map((ev) => {
                const expanded = expandedAuditId === ev.id;
                const hasDiff = Boolean(ev.before || ev.after);
                return (
                  <div key={ev.id} className="p-4 text-xs transition hover:bg-canvas/60">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-md bg-nile px-2 py-0.5 text-[0.65rem] font-extrabold uppercase text-gold">
                          {ev.module}
                        </span>
                        <span className="rounded-full bg-teal-50 px-2.5 py-0.5 font-mono text-[0.68rem] font-bold text-teal">
                          {ev.action}
                        </span>
                        <span className="font-semibold text-nile">{ev.summary}</span>
                      </div>
                      <div className="flex items-center gap-2.5 text-[0.7rem] text-ink-2">
                        <span>
                          <strong className="text-nile">{ev.actorName}</strong> ({ev.actorRole})
                        </span>
                        <span className="tabular font-mono">
                          {ev.timestamp.slice(0, 19).replace("T", " ")}
                        </span>
                        {hasDiff && (
                          <button
                            type="button"
                            onClick={() => setExpandedAuditId(expanded ? null : ev.id)}
                            className="inline-flex items-center gap-1 rounded-full border border-sand bg-canvas px-2.5 py-0.5 text-[0.68rem] font-bold text-nile hover:border-gold"
                          >
                            Diff
                            <ChevronDown className={`size-3 transition-transform ${expanded ? "rotate-180" : ""}`} />
                          </button>
                        )}
                      </div>
                    </div>

                    {expanded && hasDiff && (
                      <div className="mt-3 grid gap-3 rounded-xl border border-sand bg-canvas p-3 font-mono text-[0.7rem] md:grid-cols-2">
                        <div>
                          <p className="mb-1 font-sans text-[0.65rem] font-bold uppercase text-ink-2">Before</p>
                          <pre className="overflow-x-auto text-ink-2">
                            {ev.before ? JSON.stringify(ev.before, null, 2) : "None"}
                          </pre>
                        </div>
                        <div>
                          <p className="mb-1 font-sans text-[0.65rem] font-bold uppercase text-emerald">After (Keys Redacted)</p>
                          <pre className="overflow-x-auto text-nile">
                            {ev.after ? JSON.stringify(ev.after, null, 2) : "None"}
                          </pre>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Edit Collaborator Permissions Modal */}
      {editingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-nile/65 p-4 backdrop-blur-xs">
          <div className="card max-h-[88vh] w-full max-w-2xl overflow-y-auto space-y-4 p-6">
            <div>
              <h3 className="font-display text-lg font-extrabold text-nile">
                Edit Permissions · {editingUser.full_name}
              </h3>
              <p className="font-mono text-xs text-ink-2">{editingUser.email}</p>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {PRESET_ROLES.map((p) => (
                <button
                  key={p.role}
                  type="button"
                  onClick={() => {
                    setEditRole(p.role);
                    setEditPerms(ROLE_GRANULAR_PRESETS[p.role]);
                  }}
                  className={`rounded-full border px-3 py-1 text-xs font-bold ${
                    editRole === p.role ? "border-nile bg-nile text-gold" : "border-sand bg-canvas text-nile"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div className="grid gap-2 sm:grid-cols-2">
              {ALL_GRANULAR_PERMISSIONS.map((perm) => {
                const on = editPerms.includes(perm.key);
                return (
                  <label
                    key={perm.key}
                    className={`flex cursor-pointer items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs ${
                      on ? "border-teal/40 bg-teal-50/50 font-semibold text-nile" : "border-sand bg-canvas text-ink-2"
                    }`}
                  >
                    <span>{perm.label}</span>
                    <input
                      type="checkbox"
                      checked={on}
                      onChange={() => {
                        setEditRole("custom");
                        setEditPerms((prev) =>
                          prev.includes(perm.key)
                            ? prev.filter((k) => k !== perm.key)
                            : [...prev, perm.key],
                        );
                      }}
                      className="size-4 accent-teal"
                    />
                  </label>
                );
              })}
            </div>

            <div className="flex justify-end gap-2 border-t border-sand pt-4">
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                className="h-9 rounded-full border border-sand px-4 text-xs font-semibold text-ink-2"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  updateUserPermissions(editingUser.id, editPerms, editRole);
                  setEditingUser(null);
                  flash(`Saved ${editPerms.length} granular permission(s) for ${editingUser.full_name}.`);
                }}
                className="h-9 rounded-full bg-gold px-5 text-xs font-bold text-nile hover:bg-nile hover:text-white"
              >
                Save Permissions
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
