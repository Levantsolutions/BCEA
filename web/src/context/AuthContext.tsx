"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { AdminPermission, AdminUser, GranularPermissionKey, Role } from "@/types/bcea";
import { SEED_USERS } from "@/data/seedEnterprise";
import { ROLE_GRANULAR_PRESETS } from "@/data/seedIntegrationsSeo";
import { recordAuditEvent } from "@/lib/globalAuditLog";
import { containsLegacyEmDash, sanitizeEmDashesDeep } from "@/lib/sanitizeCopy";

const USERS_KEY = "bcea_rbac_users_v2";
const SESSION_KEY = "bcea_rbac_session_v1";

export const ROLE_PERMISSIONS: Record<Role, AdminPermission[]> = {
  super_admin: [
    "analytics:read",
    "analytics:export",
    "cms:manage",
    "events:manage",
    "tickets:manage",
    "integrations:manage",
    "board:read",
    "board:write",
    "brand:manage",
    "users:manage",
    "audit:read",
  ],
  website_manager: [
    "analytics:read",
    "analytics:export",
    "cms:manage",
    "tickets:manage",
    "brand:manage",
  ],
  events_coordinator: ["analytics:read", "events:manage", "tickets:manage"],
  board_member: ["analytics:read", "board:read"],
  custom: [],
};

export const ROLE_LABELS: Record<Role, { en: string; ar: string }> = {
  super_admin: { en: "Super Admin", ar: "المشرف العام" },
  website_manager: { en: "Website Manager", ar: "مدير الموقع والمحتوى" },
  events_coordinator: { en: "Events Coordinator", ar: "منسق الفعاليات" },
  board_member: { en: "Board Member", ar: "عضو مجلس الإدارة" },
  custom: { en: "Custom Role", ar: "دور مخصص" },
};

export const DEFAULT_ROUTE_FOR_ROLE: Record<Role, string> = {
  super_admin: "/admin/analytics",
  website_manager: "/admin/cms",
  events_coordinator: "/admin/events",
  board_member: "/board",
  custom: "/admin/cms",
};

function granularToAdminPerms(keys: GranularPermissionKey[]): AdminPermission[] {
  const perms = new Set<AdminPermission>();
  if (keys.includes("analytics_reports")) {
    perms.add("analytics:read");
    perms.add("analytics:export");
  }
  if (
    keys.some((k) =>
      [
        "homepage_layout",
        "pages_menus",
        "programs_grades",
        "newsroom_newsletter",
        "sponsors_support",
        "site_text_faq",
        "publishing",
      ].includes(k),
    )
  ) {
    perms.add("cms:manage");
  }
  if (keys.includes("events_calendar")) perms.add("events:manage");
  if (keys.includes("tickets_inbox")) perms.add("tickets:manage");
  if (keys.includes("integrations_workflows") || keys.includes("ai_connectors")) {
    perms.add("integrations:manage");
  }
  if (keys.includes("board_portal")) {
    perms.add("board:read");
    perms.add("board:write");
  }
  if (keys.includes("brand_media") || keys.includes("theme_colors") || keys.includes("seo_meta")) {
    perms.add("brand:manage");
  }
  if (keys.includes("users_access")) perms.add("users:manage");
  if (keys.includes("audit_log")) perms.add("audit:read");
  return Array.from(perms);
}

type AuthContextValue = {
  user: AdminUser | null;
  users: AdminUser[];
  ready: boolean;
  login: (email: string, password: string) => { ok: true; user: AdminUser } | { ok: false; error: string };
  loginAsRole: (role: Role) => AdminUser;
  logout: () => void;
  can: (perm: AdminPermission) => boolean;
  createUser: (input: Omit<AdminUser, "id" | "created_at" | "last_login_at">) => void;
  updateUserRole: (id: string, role: Role) => void;
  updateUserPermissions: (id: string, perms: GranularPermissionKey[], role?: Role) => void;
  resetUserPassword: (id: string, newPassword: string) => void;
  completePasswordChange: (id: string, newPassword: string) => void;
  toggleUserActive: (id: string) => void;
  deleteUser: (id: string) => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [users, setUsers] = useState<AdminUser[]>(SEED_USERS);
  const [userId, setUserId] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const id = window.setTimeout(() => {
      try {
        const rawUsers = localStorage.getItem(USERS_KEY);
        if (rawUsers) {
          const parsed = sanitizeEmDashesDeep(JSON.parse(rawUsers) as AdminUser[]);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setUsers(parsed);
            if (containsLegacyEmDash(rawUsers)) {
              try {
                localStorage.setItem(USERS_KEY, JSON.stringify(parsed));
              } catch {
                /* ignore */
              }
            }
          }
        }
        const savedSession = localStorage.getItem(SESSION_KEY);
        if (savedSession) setUserId(savedSession);
      } catch {
        /* ignore */
      }
      setReady(true);
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  const persistUsers = useCallback((next: AdminUser[]) => {
    setUsers(next);
    try {
      localStorage.setItem(USERS_KEY, JSON.stringify(next));
    } catch {
      /* ignore */
    }
  }, []);

  const user = useMemo(
    () => (userId ? users.find((u) => u.id === userId && u.is_active) ?? null : null),
    [userId, users],
  );

  const login = useCallback(
    (email: string, password: string) => {
      const found = users.find(
        (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password,
      );
      if (!found) return { ok: false as const, error: "Invalid email or password." };
      if (!found.is_active) return { ok: false as const, error: "This account has been deactivated." };
      const now = new Date().toISOString();
      persistUsers(users.map((u) => (u.id === found.id ? { ...u, last_login_at: now } : u)));
      setUserId(found.id);
      try {
        localStorage.setItem(SESSION_KEY, found.id);
      } catch {
        /* ignore */
      }
      recordAuditEvent({
        module: "users",
        action: "login_success",
        summary: `${found.full_name} signed in to Control Panel`,
        actorName: found.full_name,
        actorEmail: found.email,
        actorRole: ROLE_LABELS[found.role].en,
      });
      return { ok: true as const, user: found };
    },
    [users, persistUsers],
  );

  const loginAsRole = useCallback(
    (role: Role) => {
      const target =
        users.find((u) => u.role === role && u.is_active) ??
        SEED_USERS.find((u) => u.role === role) ??
        SEED_USERS[0];
      const now = new Date().toISOString();
      persistUsers(users.map((u) => (u.id === target.id ? { ...u, last_login_at: now } : u)));
      setUserId(target.id);
      try {
        localStorage.setItem(SESSION_KEY, target.id);
      } catch {
        /* ignore */
      }
      recordAuditEvent({
        module: "users",
        action: "login_success",
        summary: `${target.full_name} signed in via Role Gateway (${ROLE_LABELS[role].en})`,
        actorName: target.full_name,
        actorEmail: target.email,
        actorRole: ROLE_LABELS[target.role].en,
      });
      return target;
    },
    [users, persistUsers],
  );

  const logout = useCallback(() => {
    setUserId(null);
    try {
      localStorage.removeItem(SESSION_KEY);
    } catch {
      /* ignore */
    }
  }, []);

  const can = useCallback(
    (perm: AdminPermission) => {
      if (!user) return false;
      if (user.is_primary_admin || user.role === "super_admin") return true;
      if (user.granular_permissions && user.granular_permissions.length > 0) {
        return granularToAdminPerms(user.granular_permissions).includes(perm);
      }
      return ROLE_PERMISSIONS[user.role].includes(perm);
    },
    [user],
  );

  const createUser = useCallback(
    (input: Omit<AdminUser, "id" | "created_at" | "last_login_at">) => {
      const perms =
        input.granular_permissions && input.granular_permissions.length > 0
          ? input.granular_permissions
          : ROLE_GRANULAR_PRESETS[input.role];
      const nextUser: AdminUser = {
        ...input,
        id: `usr-${Date.now()}`,
        is_primary_admin: false,
        must_change_password: input.must_change_password ?? true,
        granular_permissions: perms,
        created_at: new Date().toISOString(),
        last_login_at: null,
      };
      persistUsers([...users, nextUser]);
      recordAuditEvent({
        module: "users",
        action: "account_created",
        summary: `Created collaborator account for ${nextUser.full_name} (${nextUser.email}) with ${perms.length} permission(s)`,
        actorName: user?.full_name,
        actorEmail: user?.email,
        actorRole: user ? ROLE_LABELS[user.role].en : "Super Admin",
        after: { email: nextUser.email, role: nextUser.role, permissionCount: perms.length },
      });
    },
    [users, persistUsers, user],
  );

  const updateUserRole = useCallback(
    (id: string, role: Role) => {
      const target = users.find((u) => u.id === id);
      if (!target || target.is_primary_admin) return;
      const perms = ROLE_GRANULAR_PRESETS[role];
      persistUsers(
        users.map((u) => (u.id === id ? { ...u, role, granular_permissions: perms } : u)),
      );
      recordAuditEvent({
        module: "users",
        action: "role_changed",
        summary: `Changed role of ${target.full_name} from ${target.role} to ${role}`,
        actorName: user?.full_name,
        actorEmail: user?.email,
        actorRole: user ? ROLE_LABELS[user.role].en : "Super Admin",
        before: { role: target.role },
        after: { role },
      });
    },
    [users, persistUsers, user],
  );

  const updateUserPermissions = useCallback(
    (id: string, perms: GranularPermissionKey[], nextRole?: Role) => {
      const target = users.find((u) => u.id === id);
      if (!target || target.is_primary_admin) return;
      persistUsers(
        users.map((u) =>
          u.id === id
            ? { ...u, granular_permissions: perms, role: nextRole ?? u.role }
            : u,
        ),
      );
      recordAuditEvent({
        module: "users",
        action: "permissions_updated",
        summary: `Updated granular permissions for ${target.full_name} (${perms.length}/18 enabled)`,
        actorName: user?.full_name,
        actorEmail: user?.email,
        actorRole: user ? ROLE_LABELS[user.role].en : "Super Admin",
        before: { permissions: target.granular_permissions ?? [] },
        after: { permissions: perms },
      });
    },
    [users, persistUsers, user],
  );

  const resetUserPassword = useCallback(
    (id: string, newPassword: string) => {
      const target = users.find((u) => u.id === id);
      if (!target || target.is_primary_admin) return;
      persistUsers(
        users.map((u) =>
          u.id === id ? { ...u, password: newPassword, must_change_password: true } : u,
        ),
      );
      recordAuditEvent({
        module: "users",
        action: "permissions_updated",
        summary: `Issued temporary password reset for ${target.full_name} (first-login change enforced)`,
        actorName: user?.full_name,
        actorEmail: user?.email,
        actorRole: user ? ROLE_LABELS[user.role].en : "Super Admin",
        after: { email: target.email, must_change_password: true },
      });
    },
    [users, persistUsers, user],
  );

  const completePasswordChange = useCallback(
    (id: string, newPassword: string) => {
      const target = users.find((u) => u.id === id);
      if (!target) return;
      persistUsers(
        users.map((u) =>
          u.id === id ? { ...u, password: newPassword, must_change_password: false } : u,
        ),
      );
      recordAuditEvent({
        module: "users",
        action: "permissions_updated",
        summary: `${target.full_name} completed first-login password update`,
        actorName: target.full_name,
        actorEmail: target.email,
        actorRole: ROLE_LABELS[target.role].en,
        after: { email: target.email, must_change_password: false },
      });
    },
    [users, persistUsers],
  );

  const toggleUserActive = useCallback(
    (id: string) => {
      const target = users.find((u) => u.id === id);
      if (!target || target.is_primary_admin) return;
      const nextActive = !target.is_active;
      persistUsers(users.map((u) => (u.id === id ? { ...u, is_active: nextActive } : u)));
      recordAuditEvent({
        module: "users",
        action: "account_deactivated",
        summary: `${nextActive ? "Reactivated" : "Deactivated"} account for ${target.full_name} (${target.email})`,
        actorName: user?.full_name,
        actorEmail: user?.email,
        actorRole: user ? ROLE_LABELS[user.role].en : "Super Admin",
        before: { is_active: target.is_active },
        after: { is_active: nextActive },
      });
    },
    [users, persistUsers, user],
  );

  const deleteUser = useCallback(
    (id: string) => {
      const target = users.find((u) => u.id === id);
      if (!target || target.is_primary_admin) return;
      persistUsers(users.filter((u) => u.id !== id));
      recordAuditEvent({
        module: "users",
        action: "account_deactivated",
        summary: `Deleted collaborator account ${target.full_name} (${target.email})`,
        actorName: user?.full_name,
        actorEmail: user?.email,
        actorRole: user ? ROLE_LABELS[user.role].en : "Super Admin",
      });
    },
    [users, persistUsers, user],
  );

  const value = useMemo(
    () => ({
      user,
      users,
      ready,
      login,
      loginAsRole,
      logout,
      can,
      createUser,
      updateUserRole,
      updateUserPermissions,
      resetUserPassword,
      completePasswordChange,
      toggleUserActive,
      deleteUser,
    }),
    [
      user,
      users,
      ready,
      login,
      loginAsRole,
      logout,
      can,
      createUser,
      updateUserRole,
      updateUserPermissions,
      resetUserPassword,
      completePasswordChange,
      toggleUserActive,
      deleteUser,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
