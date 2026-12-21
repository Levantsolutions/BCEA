"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { type ReactNode } from "react";
import {
  BarChart3,
  CalendarHeart,
  ExternalLink,
  FileEdit,
  Globe,
  Inbox,
  Landmark,
  Lock,
  LogOut,
  Palette,
  Plug,
  ShieldAlert,
  Users,
} from "lucide-react";
import type { AdminPermission } from "@/types/bcea";
import { LAUNCH_FLAGS } from "@/config/siteConfig";
import { ROLE_LABELS, useAuth } from "@/context/AuthContext";
import { usePlatformData } from "@/context/PlatformDataContext";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { BrandLogo } from "@/components/layout/BrandMark";
import { AdminGlobalSearchBar } from "@/components/admin/AdminGlobalSearchBar";

type NavItem = {
  href: string;
  label: { en: string; ar: string };
  sub: { en: string; ar: string };
  perm: AdminPermission;
  icon: ReactNode;
  parked?: boolean;
};

const SIDEBAR_ITEMS: NavItem[] = [
  {
    href: "/admin/analytics",
    label: { en: "Granular Analytics", ar: "التحليلات التفصيلية" },
    sub: { en: "Traffic, Games, Sponsor ROI & Funnels", ar: "الزيارات والألعاب والرعاة" },
    perm: "analytics:read",
    icon: <BarChart3 className="size-4" />,
  },
  {
    href: "/admin/cms",
    label: { en: "CMS Studio", ar: "استوديو إدارة المحتوى" },
    sub: { en: "Save · Schedule · Save & Publish", ar: "حفظ · جدولة · نشر مباشر" },
    perm: "cms:manage",
    icon: <FileEdit className="size-4" />,
  },
  {
    href: "/admin/tickets",
    label: { en: "Tickets Inbox", ar: "صندوق التذاكر" },
    sub: { en: "AI Assistant & Family Inquiries", ar: "استفسارات الزوار والمساعد الذكي" },
    perm: "tickets:manage",
    icon: <Inbox className="size-4" />,
  },
  {
    href: "/admin/events",
    label: { en: "School Event Planner", ar: "مخطط فعاليات المدرسة" },
    sub: { en: "Bazaar, Ramadan, Booths & Shifts", ar: "البازار ورمضان والطاولات" },
    perm: "events:manage",
    icon: <CalendarHeart className="size-4" />,
  },
  {
    href: "/board",
    label: { en: "Board Portal", ar: "بوابة مجلس الإدارة" },
    sub: { en: "Meetings, Quorum & Minutes (MoM)", ar: "الاجتماعات والمحاضر الرسمية" },
    perm: "board:read",
    icon: <Landmark className="size-4" />,
    parked: !LAUNCH_FLAGS.boardPortalEnabled,
  },
  {
    href: "/admin/brand-library",
    label: { en: "Brand Studio & Library", ar: "استوديو الهوية والأصول" },
    sub: { en: "Deck, Canva, SEO, Social & Media", ar: "الدليل وكانفا والسيو والصور" },
    perm: "brand:manage",
    icon: <Palette className="size-4" />,
  },
  {
    href: "/admin/integrations",
    label: { en: "Integration & Workflows", ar: "التكاملات وسير العمل" },
    sub: { en: "AI, MailerLite, Sheets & Resend", ar: "الذكاء الاصطناعي والبريد والربط" },
    perm: "integrations:manage",
    icon: <Plug className="size-4" />,
  },
  {
    href: "/admin/users",
    label: { en: "Users & RBAC", ar: "المستخدمون والصلاحيات" },
    sub: { en: "Accounts, 18 Perms & Audit Log", ar: "الحسابات والصلاحيات وسجل التدقيق" },
    perm: "users:manage",
    icon: <Users className="size-4" />,
  },
];

export function AdminShell({
  requiredPermission,
  title,
  subtitle,
  children,
}: {
  requiredPermission: AdminPermission;
  title: { en: string; ar: string };
  subtitle?: { en: string; ar: string };
  children: ReactNode;
}) {
  const { user, ready, can, logout } = useAuth();
  const { tickets } = usePlatformData();
  const { locale, toggleLocale, t } = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const openTicketsCount = tickets.filter((tk) => tk.status === "open").length;

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas">
        <div className="skeleton h-12 w-48" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-canvas p-6 text-center">
        <div className="card max-w-md p-8">
          <Lock aria-hidden className="mx-auto size-10 text-gold" />
          <h1 className="mt-4 font-display text-2xl font-bold text-nile">
            {t("Portal Sign-In Required", "مطلوب تسجيل الدخول للبوابة")}
          </h1>
          <p className="mt-2 text-sm text-ink-2">
            {t(
              "Sign in with your BCEA role credentials or use the 1-click Demo Role Switcher to preview any workspace.",
              "سجّل الدخول ببياناتك أو استخدم أزرار التبديل السريع للأدوار للمعاينة.",
            )}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/login"
              className="inline-flex h-11 items-center rounded-full bg-gold px-6 text-sm font-bold text-nile hover:bg-nile hover:text-white"
            >
              {t("Go to Portal Login", "الانتقال لتسجيل الدخول")}
            </Link>
            <Link
              href="/"
              className="inline-flex h-11 items-center rounded-full border border-sand px-5 text-sm font-semibold text-nile"
            >
              {t("Back to Website", "العودة للموقع")}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const allowed = can(requiredPermission);
  const visibleLinks = SIDEBAR_ITEMS.filter((item) => !item.parked && can(item.perm));

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      {/* Executive Top Bar */}
      <header
        data-admin-topbar
        className="sticky top-0 z-40 border-b border-white/15 bg-nile text-white shadow-sm"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <Link href="/" className="shrink-0">
              <BrandLogo tone="light" />
            </Link>
            <span className="hidden rounded-full border border-gold/40 bg-gold/15 px-3 py-1 text-xs font-bold text-gold xl:inline-flex">
              {t(ROLE_LABELS[user.role])} · {user.full_name}
            </span>
          </div>

          <AdminGlobalSearchBar />

          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 text-xs font-semibold text-white transition hover:border-gold hover:text-gold"
            >
              <ExternalLink className="size-3.5" />
              <span className="hidden sm:inline">{t("Live Site Preview", "معاينة الموقع")}</span>
            </Link>
            <button
              type="button"
              onClick={toggleLocale}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 text-xs font-semibold text-white hover:border-gold"
            >
              <Globe className="size-3.5" />
              {locale === "en" ? "العربية" : "EN"}
            </button>
            <button
              type="button"
              onClick={() => {
                logout();
                router.push("/login");
              }}
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-gold px-3.5 text-xs font-bold text-nile transition hover:bg-white"
            >
              <LogOut className="size-3.5" />
              {t("Logout", "خروج")}
            </button>
          </div>
        </div>
      </header>

      <div className="flex flex-1 flex-col lg:flex-row">
        {/* Role-Based Sidebar */}
        <aside
          data-admin-sidebar
          className="border-b border-sand bg-surface lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-e"
        >
          <div className="p-4">
            <p className="mb-3 px-2 text-[0.68rem] font-bold uppercase tracking-[0.14em] text-ink-2">
              {t("Authorized Modules", "الوحدات المصرح بها")}
            </p>
            <nav className="flex flex-wrap gap-1.5 pb-1 lg:flex-col lg:flex-nowrap">
              {visibleLinks.map((item) => {
                const active = pathname === item.href || (item.href === "/admin/analytics" && pathname === "/admin");
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex shrink-0 items-start gap-3 rounded-2xl px-3.5 py-3 transition ${
                      active
                        ? "bg-nile text-white shadow-[var(--shadow-card)]"
                        : "text-ink hover:bg-sand-50"
                    }`}
                  >
                    <span className={`mt-0.5 ${active ? "text-gold" : "text-gold-600"}`}>
                      {item.icon}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center justify-between gap-2 text-sm font-bold whitespace-nowrap">
                        <span>{t(item.label)}</span>
                        {item.href === "/admin/tickets" && openTicketsCount > 0 && (
                          <span className="tabular inline-flex min-w-5 items-center justify-center rounded-full bg-danger px-1.5 py-0.5 text-[0.65rem] font-extrabold text-white">
                            {openTicketsCount}
                          </span>
                        )}
                      </span>
                      <span className={`hidden text-[0.7rem] lg:block ${active ? "text-white/70" : "text-ink-2"}`}>
                        {t(item.sub)}
                      </span>
                    </span>
                  </Link>
                );
              })}
            </nav>

            <div className="mt-6 hidden rounded-2xl border border-sand bg-canvas p-3.5 text-xs lg:block">
              <p className="font-bold text-nile">{t("Need to switch roles?", "تبديل الدور السريع؟")}</p>
              <p className="mt-1 text-ink-2">
                {t("Test exact RBAC access from the Login Gateway.", "اختبر صلاحيات الأدوار من بوابة الدخول.")}
              </p>
              <Link
                href="/login"
                className="mt-2.5 inline-block font-semibold text-emerald hover:underline"
              >
                {t("Switch Demo Role →", "تبديل الدور ←")}
              </Link>
            </div>
          </div>
        </aside>

        {/* Active Workspace */}
        <main className="min-w-0 flex-1 p-5 sm:p-8">
          {!allowed ? (
            <div className="card mx-auto max-w-lg p-8 text-center">
              <ShieldAlert aria-hidden className="mx-auto size-11 text-danger" />
              <h1 className="mt-4 font-display text-2xl font-bold text-nile">
                {t("Role Permission Required", "صلاحية إضافية مطلوبة")}
              </h1>
              <p className="mt-2 text-sm text-ink-2">
                {t(
                  `Your current role (${ROLE_LABELS[user.role].en}) does not have access to this workspace. Sign in as an authorized role to continue.`,
                  `دورك الحالي (${ROLE_LABELS[user.role].ar}) لا يملك صلاحية الدخول لهذه الصفحة.`,
                )}
              </p>
              <Link
                href="/login"
                className="mt-6 inline-flex h-10 items-center rounded-full bg-gold px-5 text-sm font-bold text-nile"
              >
                {t("Switch Role", "تبديل الدور")}
              </Link>
            </div>
          ) : (
            <div className="mx-auto max-w-7xl space-y-6">
              <div className="border-b border-sand pb-5">
                <h1 className="font-display text-2xl font-extrabold text-nile sm:text-3xl">
                  {t(title)}
                </h1>
                {subtitle && <p className="mt-1 text-sm text-ink-2">{t(subtitle)}</p>}
              </div>
              {children}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
