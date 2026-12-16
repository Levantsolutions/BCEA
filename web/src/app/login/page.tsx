"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  CalendarHeart,
  ExternalLink,
  FileEdit,
  KeyRound,
  Landmark,
  Lock,
  Mail,
  ShieldCheck,
} from "lucide-react";
import type { AdminUser, Role } from "@/types/bcea";
import {
  DEFAULT_ROUTE_FOR_ROLE,
  ROLE_LABELS,
  useAuth,
} from "@/context/AuthContext";
import { useBrandLibrary } from "@/context/BrandLibraryContext";
import { siteConfig } from "@/config/siteConfig";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { BrandLogo } from "@/components/layout/BrandMark";
import { FormAlert, TextField } from "@/components/ui/Form";

const DEMO_ROLES: Array<{
  role: Role;
  email: string;
  desc: { en: string; ar: string };
  icon: React.ReactNode;
}> = [
  {
    role: "super_admin",
    email: "admin@bcegyptianacademy.org",
    desc: {
      en: "Users & RBAC, Integrations, Brand Studio, SEO, CMS, Analytics & Board.",
      ar: "صلاحية كاملة: المستخدمون، التكاملات، الهوية، SEO، المحتوى والتحليلات.",
    },
    icon: <ShieldCheck className="size-4 text-gold" />,
  },
  {
    role: "website_manager",
    email: "webmanager@bcegyptianacademy.org",
    desc: {
      en: "Granular Analytics, CMS Studio, Sponsors, Newsletter & Study Packs.",
      ar: "التحليلات واستوديو المحتوى والرعاة والنشرة وحزم الدراسة.",
    },
    icon: <FileEdit className="size-4 text-emerald" />,
  },
  {
    role: "events_coordinator",
    email: "events@bcegyptianacademy.org",
    desc: {
      en: "School Event Planner, Bazaar stalls, Tickets Inbox & Calendar sync.",
      ar: "مخطط الفعاليات وطاولات البازار وتذاكر الدعم ومزامنة التقويم.",
    },
    icon: <CalendarHeart className="size-4 text-teal" />,
  },
  {
    role: "board_member",
    email: "board@bcegyptianacademy.org",
    desc: {
      en: "Board Meetings Archive, Quorum, Printable MoM & Read-only Analytics.",
      ar: "أرشيف اجتماعات المجلس والمحاضر الرسمية وملخص التحليلات.",
    },
    icon: <Landmark className="size-4 text-gold-600" />,
  },
];

function UnifiedLoginContent() {
  const { t } = useLocale();
  const { login, loginAsRole, completePasswordChange } = useAuth();
  const { brand } = useBrandLibrary();
  const router = useRouter();
  const searchParams = useSearchParams();
  const highlightWebmail = searchParams.get("tab") === "webmail";

  const [email, setEmail] = useState("admin@bcegyptianacademy.org");
  const [password, setPassword] = useState("BceaAdmin2027!");
  const [error, setError] = useState<string | null>(null);

  // First-login enforced password update flow
  const [pendingUser, setPendingUser] = useState<AdminUser | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwError, setPwError] = useState<string | null>(null);

  const webmailUrl =
    brand.integrations.externalApis.staffWebmailUrl.trim() ||
    siteConfig.tokens.STAFF_WEBMAIL_URL.value ||
    "https://giowm1102.siteground.biz/webmail/mail";

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = login(email, password);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    if (res.user.must_change_password) {
      setPendingUser(res.user);
      return;
    }
    router.push(DEFAULT_ROUTE_FOR_ROLE[res.user.role]);
  };

  const onCompletePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingUser) return;
    setPwError(null);
    const hasLetter = /[A-Za-z]/.test(newPassword);
    const hasDigit = /\d/.test(newPassword);
    if (newPassword.length < 10 || !hasLetter || !hasDigit) {
      setPwError("New password must be at least 10 characters and include both letters and numbers.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwError("Passwords do not match.");
      return;
    }
    completePasswordChange(pendingUser.id, newPassword);
    router.push(DEFAULT_ROUTE_FOR_ROLE[pendingUser.role]);
  };

  const quickLogin = (role: Role) => {
    const u = loginAsRole(role);
    router.push(DEFAULT_ROUTE_FOR_ROLE[u.role]);
  };

  return (
    <section className="mashrabiya min-h-[82vh] bg-canvas py-12 md:py-16">
      <div className="container-x space-y-6">
        {/* Clean Page Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="eyebrow">
              <Lock aria-hidden className="size-3.5" />
              {t("Unified Access Gateway", "بوابة الدخول الموحدة")}
            </p>
            <h1 className="mt-1.5 font-display text-3xl font-extrabold text-nile md:text-4xl">
              {t("BCEA Portal & Staff Access", "دخول البوابة وبريد الموظفين")}
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-ink-2">
              {t(
                "Sign in to the Board & Staff Control Panel on the left, or launch your separate @bcegyptianacademy.org Staff Webmail on the right.",
                "سجّل الدخول إلى لوحة التحكم وبوابة المجلس على اليمين، أو افتح بريد الموظفين المنفصل على اليسار.",
              )}
            </p>
          </div>
          <Link
            href="/"
            className="inline-flex h-10 items-center rounded-full border border-sand bg-surface px-4 text-xs font-bold text-nile hover:border-gold"
          >
            {t("← Return to public website", "العودة للموقع العام →")}
          </Link>
        </div>

        {/* Two Visually Distinct, Cleanly Separated Access Cards */}
        <div className="grid gap-7 lg:grid-cols-12 lg:items-stretch">
          {/* LEFT CARD (PRIMARY): BOARD & STAFF PORTAL LOGIN */}
          <div className="card flex flex-col justify-between p-7 md:p-8 lg:col-span-7">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <BrandLogo />
                <span className="inline-flex items-center gap-1.5 rounded-full bg-nile px-3 py-1 text-[0.68rem] font-bold text-gold">
                  <Lock aria-hidden className="size-3" />
                  {t("Control Panel & Board Portal", "لوحة التحكم وبوابة المجلس")}
                </span>
              </div>

              <h2 className="mt-5 font-display text-2xl font-extrabold text-nile">
                {t("Board & Staff Portal Login", "دخول بوابة المجلس والإدارة")}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-2">
                {t(
                  "Sign in with your BCEA Portal account (Super Admin, Website Manager, Events Coordinator, or Board Member).",
                  "سجّل الدخول بحساب بوابة الأكاديمية (المشرف العام، مدير الموقع، منسق الفعاليات، أو عضو مجلس الإدارة).",
                )}
              </p>

              {pendingUser ? (
                <form
                  onSubmit={onCompletePasswordChange}
                  className="mt-6 space-y-4 rounded-2xl border border-gold bg-gold-100/35 p-5"
                >
                  <div className="flex items-start gap-2.5">
                    <KeyRound className="mt-0.5 size-5 shrink-0 text-nile" />
                    <div>
                      <p className="text-sm font-bold text-nile">
                        First-Login Password Update Required
                      </p>
                      <p className="text-xs text-ink-2">
                        Welcome, <strong>{pendingUser.full_name}</strong>. Please replace your temporary password with a personal password (10+ characters with letters &amp; numbers).
                      </p>
                    </div>
                  </div>
                  {pwError && <FormAlert tone="error">{pwError}</FormAlert>}
                  <TextField
                    required
                    type="password"
                    label={{ en: "New Personal Password", ar: "كلمة المرور الشخصية الجديدة" }}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                  />
                  <TextField
                    required
                    type="password"
                    label={{ en: "Confirm New Password", ar: "تأكيد كلمة المرور الجديدة" }}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                  <button
                    type="submit"
                    className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-emerald font-bold text-white hover:bg-nile"
                  >
                    Save Password &amp; Enter Portal
                    <ArrowRight aria-hidden className="rtl-flip size-4" />
                  </button>
                </form>
              ) : (
                <form onSubmit={onSubmit} className="mt-5 space-y-4">
                  {error && <FormAlert tone="error">{error}</FormAlert>}
                  <TextField
                    required
                    type="email"
                    label={{ en: "Portal Email Address", ar: "البريد الإلكتروني للبوابة" }}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                  <TextField
                    required
                    type="password"
                    label={{ en: "Portal Password", ar: "كلمة مرور البوابة" }}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    type="submit"
                    className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-nile font-bold text-white transition hover:bg-gold hover:text-nile"
                  >
                    {t("Sign In to Portal", "الدخول إلى البوابة")}
                    <ArrowRight aria-hidden className="rtl-flip size-4" />
                  </button>
                </form>
              )}
            </div>

            {/* Integrated Compact 1-Click RBAC Demo Role Switcher */}
            <div className="mt-7 border-t border-sand pt-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <p className="text-[0.7rem] font-bold uppercase tracking-widest text-teal">
                  {t("1-Click RBAC Demo Role Switcher", "التبديل الفوري للأدوار التجريبية")}
                </p>
                <span className="text-[0.68rem] text-ink-2">
                  {t("Instant preview per role", "معاينة فورية لكل صلاحية")}
                </span>
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                {DEMO_ROLES.map((item) => (
                  <button
                    key={item.role}
                    type="button"
                    onClick={() => quickLogin(item.role)}
                    className="group flex items-start gap-2.5 rounded-xl border border-sand bg-canvas p-3 text-start transition hover:border-gold hover:bg-white"
                  >
                    <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-nile">
                      {item.icon}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="flex items-center justify-between gap-1 text-xs font-extrabold text-nile group-hover:text-teal">
                        <span className="truncate">{t(ROLE_LABELS[item.role])}</span>
                        <ArrowRight aria-hidden className="rtl-flip size-3 shrink-0 text-gold" />
                      </p>
                      <p className="mt-0.5 line-clamp-2 text-[0.68rem] leading-snug text-ink-2">
                        {t(item.desc)}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT CARD (VISUALLY DISTINCT): STAFF WEBMAIL ACCESS */}
          <div
            id="staff-webmail"
            className={`card flex flex-col justify-between border-2 bg-nile p-7 text-white md:p-8 lg:col-span-5 ${
              highlightWebmail
                ? "border-gold ring-4 ring-gold/25"
                : "border-teal/50"
            }`}
          >
            <div className="space-y-5">
              <div className="flex items-center justify-between gap-2">
                <span className="grid size-12 place-items-center rounded-2xl bg-teal/25 text-gold ring-1 ring-gold/30">
                  <Mail aria-hidden className="size-6" />
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/50 bg-gold/15 px-3 py-1 text-[0.68rem] font-extrabold text-gold">
                  <AlertCircle aria-hidden className="size-3.5 shrink-0" />
                  {t(
                    "Email Account Only — Separate from Portal Login",
                    "حساب البريد فقط — منفصل عن دخول البوابة",
                  )}
                </span>
              </div>

              <div>
                <p className="text-[0.68rem] font-bold uppercase tracking-[0.16em] text-leaf">
                  {t("Staff Webmail Gateway", "بوابة بريد الموظفين والمعلمين")}
                </p>
                <h2 className="mt-1 font-display text-2xl font-extrabold text-white">
                  {t("Staff Webmail Access", "الدخول إلى بريد الموظفين")}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-white/80">
                  {t(
                    "Faculty, teachers, and administration staff use this separate mail server to check their @bcegyptianacademy.org inbox.",
                    "يستخدم المعلمون والإداريون هذا الخادم المنفصل لفتح بريدهم الرسمي @bcegyptianacademy.org.",
                  )}
                </p>
              </div>

              {/* Clear Credential Distinction Notice */}
              <div className="rounded-2xl border border-white/15 bg-white/8 p-4 text-xs leading-relaxed text-white/85">
                <p className="font-bold text-gold">
                  {t("Different Credentials Notice", "تنبيه حول اختلاف بيانات الدخول")}
                </p>
                <p className="mt-1 text-white/75">
                  {t(
                    "Your @bcegyptianacademy.org email password is managed by the mail server and is separate from your BCEA Control Panel & Board Portal password on the left.",
                    "كلمة مرور بريدك الإلكتروني تدار من خادم البريد وهي منفصلة تماماً عن كلمة مرور لوحة التحكم وبوابة المجلس.",
                  )}
                </p>
              </div>

              {/* Orientation & Privacy Highlights */}
              <ul className="space-y-2.5 text-xs text-white/80">
                <li className="flex items-start gap-2.5">
                  <ShieldCheck aria-hidden className="mt-0.5 size-4 shrink-0 text-leaf" />
                  <span>
                    {t(
                      "BC PIPA Compliance: Never forward student records, medical notes, or family contacts outside approved academy channels.",
                      "الامتثال لخصوصية BC PIPA: يُمنع مشاركة سجلات الطلاب أو بيانات الأسر خارج القنوات المعتمدة.",
                    )}
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Mail aria-hidden className="mt-0.5 size-4 shrink-0 text-gold" />
                  <span>
                    {t(
                      "Need a faculty mailbox reset? Contact administration@bcegyptianacademy.org.",
                      "هل تحتاج لإعادة تعيين بريدك؟ تواصل مع administration@bcegyptianacademy.org.",
                    )}
                  </span>
                </li>
              </ul>
            </div>

            {/* Direct Webmail Launch Actions */}
            <div className="mt-7 space-y-3 border-t border-white/15 pt-5">
              <a
                href={webmailUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-gold px-5 text-sm font-extrabold text-nile shadow-[var(--shadow-gold)] transition hover:-translate-y-0.5 hover:bg-white"
              >
                {t("Direct Webmail Login →", "دخول مباشر لبريد الموظفين ←")}
                <ExternalLink aria-hidden className="size-4" />
              </a>
              <Link
                href="/about/confidentiality"
                className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-full border border-white/25 bg-white/8 text-xs font-semibold text-white transition hover:border-gold hover:text-gold"
              >
                <ShieldCheck aria-hidden className="size-3.5 text-leaf" />
                {t("Faculty Confidentiality & Privacy Guidelines", "إرشادات السرية والخصوصية للموظفين")}
              </Link>
              <p className="truncate text-center font-mono text-[0.65rem] text-white/55">
                {webmailUrl}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="grid min-h-[60vh] place-items-center bg-canvas text-sm font-semibold text-ink-2">
          Loading BCEA Access Gateway…
        </div>
      }
    >
      <UnifiedLoginContent />
    </Suspense>
  );
}
