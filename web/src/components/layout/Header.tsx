"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  Globe,
  Handshake,
  LayoutDashboard,
  LogIn,
  MapPin,
  Menu,
  X,
} from "lucide-react";
import { mainNav, type NavGroup } from "@/config/navigation";
import { siteConfig } from "@/config/siteConfig";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { DEFAULT_ROUTE_FOR_ROLE, ROLE_LABELS, useAuth } from "@/context/AuthContext";
import { useBrandLibrary } from "@/context/BrandLibraryContext";
import { BrandLogo } from "./BrandMark";
import { HeaderAdhanPill } from "@/components/adhan/AdhanWidget";
import { HeaderSearchButton } from "@/components/search/PublicSearchBar";

export function Header() {
  const { locale, toggleLocale, t } = useLocale();
  const { user } = useAuth();
  const { brand } = useBrandLibrary();
  const hc = brand.headerConfig;
  const pathname = usePathname();

  // Merge CMS-edited Header navigation items (labels, href, order, visibility) with dropdown children
  const configuredNav: NavGroup[] = [...hc.navItems]
    .sort((a, b) => a.order - b.order)
    .filter((item) => item.visible)
    .map((item) => {
      const base = mainNav.find((m) => m.id === item.id);
      return {
        id: item.id,
        label: { en: item.labelEn, ar: item.labelAr },
        href: item.href,
        mega: base?.mega,
        children: base?.children,
      };
    });
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileExpanded, setMobileExpanded] = useState<string | null>("about");
  const navRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 220, damping: 32, restDelta: 0.001 });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenMenu(null);
        setMobileOpen(false);
      }
    };
    const onClick = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const closeAll = () => {
    setOpenMenu(null);
    setMobileOpen(false);
  };

  const isActive = (group: NavGroup) => {
    if (group.href === "/") return pathname === "/";
    if (group.href && pathname.startsWith(group.href)) return true;
    return (
      group.children?.some(
        (c) => pathname === c.href || (c.href !== "/" && pathname.startsWith(c.href + "/")),
      ) ?? false
    );
  };

  const portalHref = user ? DEFAULT_ROUTE_FOR_ROLE[user.role] : "/login";

  return (
    <>
      <header
        data-site-header
        className="sticky top-0 z-40 w-full border-b border-sand/90 bg-surface/92 backdrop-blur-xl transition-colors"
      >
        {/* Top Authority Utility Strip */}
        <div className="bg-nile text-white">
          <div className="container-x flex flex-wrap items-center justify-between gap-2 py-1.5 text-xs">
            <div className="flex min-w-0 items-center gap-3">
              <span className="inline-flex min-w-0 items-center gap-1.5 text-white/85">
                <MapPin aria-hidden className="size-3.5 shrink-0 text-gold" />
                <span className="truncate">
                  {locale === "ar" ? hc.campusBadgeAr : hc.campusBadgeEn}
                </span>
              </span>
              <span className="hidden items-center gap-1.5 rounded-full border border-emerald/40 bg-emerald/25 px-2.5 py-0.5 text-[0.68rem] font-semibold text-white sm:inline-flex">
                <span aria-hidden className="size-1.5 rounded-full bg-leaf" />
                <span>{locale === "ar" ? hc.termStatusAr : hc.termStatusEn}</span>
              </span>
              <HeaderAdhanPill />
            </div>

            <div className="flex shrink-0 items-center gap-2">
              {hc.showSponsorLink && (
                <Link
                  href={hc.sponsorLinkUrl || "/sponsors"}
                  className="hidden items-center gap-1 text-white/80 transition hover:text-gold lg:inline-flex"
                >
                  <Handshake aria-hidden className="size-3.5 text-gold" />
                  {locale === "ar" ? hc.sponsorLinkLabelAr : hc.sponsorLinkLabelEn}
                </Link>
              )}
              <Link
                href={portalHref}
                className="inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-white/10 px-3 py-0.5 font-semibold text-white transition hover:bg-gold hover:text-nile"
              >
                {user ? (
                  <>
                    <LayoutDashboard aria-hidden className="size-3" />
                    <span>{t(ROLE_LABELS[user.role])}</span>
                  </>
                ) : (
                  <>
                    <LogIn aria-hidden className="size-3 text-gold" />
                    <span>{locale === "ar" ? hc.loginLabelAr : hc.loginLabelEn}</span>
                  </>
                )}
              </Link>
              <button
                type="button"
                onClick={toggleLocale}
                aria-label={
                  locale === "en" ? "Switch language to Arabic" : "التبديل إلى اللغة الإنجليزية"
                }
                className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-white/10 px-2.5 py-0.5 font-semibold text-white transition hover:border-gold hover:bg-gold hover:text-nile"
              >
                <Globe aria-hidden className="size-3" />
                <span>{locale === "en" ? "EN | العربية" : "العربية | EN"}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Main Institutional Navigation Bar */}
        <div
          ref={navRef}
          className="container-x relative flex h-18 items-center justify-between gap-2 lg:gap-4"
        >
          <Link
            href="/"
            onClick={closeAll}
            className="shrink-0 focus-visible:outline-offset-4"
            aria-label={t(siteConfig.name)}
          >
            <BrandLogo />
          </Link>

          {/* Desktop nav — 6 authoritative institutional sections, zero clipping */}
          <nav
            aria-label={t("Primary", "الرئيسية")}
            className="hidden items-center gap-0.5 lg:flex 2xl:gap-1"
          >
            {configuredNav.map((group) => {
              const active = isActive(group);
              const isOpen = openMenu === group.id;

              if (!group.children) {
                return (
                  <Link
                    key={group.id}
                    href={group.href ?? "/"}
                    className={`inline-flex items-center rounded-full px-3 py-2 text-[0.84rem] font-semibold whitespace-nowrap transition-colors xl:px-3.5 xl:text-sm ${
                      active
                        ? "bg-nile/8 text-nile"
                        : "text-ink-2 hover:bg-sand-50 hover:text-nile"
                    }`}
                  >
                    {t(group.label)}
                  </Link>
                );
              }

              return (
                <div
                  key={group.id}
                  className="relative"
                  onMouseEnter={() => setOpenMenu(group.id)}
                  onMouseLeave={() => setOpenMenu((cur) => (cur === group.id ? null : cur))}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-haspopup="menu"
                    onClick={() => setOpenMenu(isOpen ? null : group.id)}
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-2 text-[0.84rem] font-semibold whitespace-nowrap transition-colors xl:px-3.5 xl:text-sm ${
                      active || isOpen
                        ? "bg-nile/8 text-nile"
                        : "text-ink-2 hover:bg-sand-50 hover:text-nile"
                    }`}
                  >
                    {t(group.label)}
                    <ChevronDown
                      aria-hidden
                      className={`size-3.5 text-gold transition-transform duration-300 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div
                      role="menu"
                      className={`absolute top-full z-50 pt-2 ${
                        group.mega
                          ? "start-0 w-[34rem] max-w-[90vw]"
                          : group.id === "contact" || group.id === "sponsors"
                            ? "end-0 w-80"
                            : "start-0 w-80"
                      }`}
                    >
                      <div className="card overflow-hidden p-2 shadow-[var(--shadow-lift)]">
                        <div
                          className={
                            group.mega ? "grid grid-cols-2 gap-1" : "flex flex-col gap-1"
                          }
                        >
                          {group.children.map((item) => (
                            <Link
                              key={item.href}
                              href={item.href}
                              role="menuitem"
                              onClick={closeAll}
                              className={`group rounded-xl p-3 transition-colors hover:bg-sand-50 ${
                                pathname === item.href ? "bg-emerald-50/70" : ""
                              }`}
                            >
                              <span className="flex items-center justify-between gap-2 text-sm font-semibold text-nile group-hover:text-teal">
                                {t(item.label)}
                                <ArrowRight
                                  aria-hidden
                                  className="rtl-flip size-3.5 opacity-0 transition-opacity group-hover:opacity-100"
                                />
                              </span>
                              {item.description && (
                                <span className="mt-0.5 block text-xs leading-relaxed text-ink-2">
                                  {t(item.description)}
                                </span>
                              )}
                            </Link>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          {/* Right Search + CTA + Mobile Trigger */}
          <div className="flex shrink-0 items-center gap-2">
            <HeaderSearchButton />
            <Link
              href={hc.primaryCtaUrl || "/register"}
              onClick={closeAll}
              className="hidden h-10 items-center gap-1.5 rounded-full bg-gold px-4 text-sm font-bold whitespace-nowrap text-nile shadow-[var(--shadow-gold)] transition hover:-translate-y-0.5 hover:bg-nile hover:text-white sm:inline-flex xl:px-5"
            >
              {locale === "ar" ? hc.primaryCtaLabelAr : hc.primaryCtaLabelEn}
              <ArrowRight aria-hidden className="rtl-flip size-4" />
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={mobileOpen ? t("Close menu", "إغلاق القائمة") : t("Open menu", "فتح القائمة")}
              className="inline-flex size-10 items-center justify-center rounded-full border border-sand bg-surface text-nile transition hover:border-gold lg:hidden"
            >
              {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>

        {/* Hardware-accelerated Scroll Progress Bar */}
        <motion.div
          aria-hidden
          style={{ scaleX }}
          className="h-[2.5px] w-full origin-left bg-gradient-to-r from-gold via-emerald to-teal rtl:origin-right"
        />
      </header>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div
          id="mobile-nav-drawer"
          role="dialog"
          aria-modal="true"
          aria-label={t("Mobile navigation", "قائمة الجوال")}
          className="fixed inset-0 z-50 lg:hidden"
        >
          <div
            className="absolute inset-0 bg-nile/50 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div className="absolute inset-y-0 end-0 flex w-full max-w-sm flex-col bg-surface shadow-[var(--shadow-lift)]">
            <div className="flex items-center justify-between border-b border-sand px-5 py-4">
              <BrandLogo />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label={t("Close menu", "إغلاق القائمة")}
                className="inline-flex size-10 items-center justify-center rounded-full border border-sand text-nile hover:border-gold"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-4 pb-28">
              <div className="space-y-1.5">
                {configuredNav.map((group) => {
                  if (!group.children) {
                    return (
                      <Link
                        key={group.id}
                        href={group.href ?? "/"}
                        onClick={closeAll}
                        className={`flex items-center gap-2 rounded-xl px-4 py-3 text-base font-semibold transition ${
                          isActive(group) ? "bg-sand-50 text-nile" : "text-ink hover:bg-sand-50"
                        }`}
                      >
                        {t(group.label)}
                      </Link>
                    );
                  }
                  const expanded = mobileExpanded === group.id;
                  return (
                    <div key={group.id} className="rounded-xl border border-sand/60 bg-canvas/50">
                      <button
                        type="button"
                        aria-expanded={expanded}
                        onClick={() => setMobileExpanded(expanded ? null : group.id)}
                        className="flex w-full items-center justify-between px-4 py-3 text-start text-base font-semibold text-nile"
                      >
                        {t(group.label)}
                        <ChevronDown
                          aria-hidden
                          className={`size-4 text-gold transition-transform ${
                            expanded ? "rotate-180" : ""
                          }`}
                        />
                      </button>
                      {expanded && (
                        <div className="space-y-0.5 px-2 pb-2">
                          {group.children.map((item) => (
                            <Link
                              key={item.href}
                              href={item.href}
                              onClick={closeAll}
                              className={`block rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                                pathname === item.href
                                  ? "bg-emerald-50 text-emerald"
                                  : "text-ink-2 hover:bg-surface hover:text-nile"
                              }`}
                            >
                              {t(item.label)}
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="mt-6 space-y-3 border-t border-sand pt-5">
                <Link
                  href={hc.primaryCtaUrl || "/register"}
                  onClick={closeAll}
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-gold font-bold text-nile shadow-[var(--shadow-gold)]"
                >
                  {locale === "ar" ? hc.primaryCtaLabelAr : hc.primaryCtaLabelEn}
                  <ArrowRight aria-hidden className="rtl-flip size-4" />
                </Link>
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href={portalHref}
                    onClick={closeAll}
                    className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full border border-nile/20 bg-nile text-xs font-semibold text-white"
                  >
                    <LogIn aria-hidden className="size-3.5 text-gold" />
                    {user ? t("Open Portal", "فتح البوابة") : locale === "ar" ? hc.loginLabelAr : hc.loginLabelEn}
                  </Link>
                  <button
                    type="button"
                    onClick={toggleLocale}
                    className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full border border-sand bg-canvas text-xs font-semibold text-nile"
                  >
                    <Globe aria-hidden className="size-3.5 text-gold" />
                    {locale === "en" ? "العربية" : "English"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Sticky Mobile CTA Bar */}
      <div
        data-mobile-cta
        className="fixed inset-x-0 bottom-0 z-30 border-t border-sand bg-surface/95 px-4 py-2.5 backdrop-blur-md md:hidden"
      >
        <div className="flex items-center gap-2.5">
          <Link
            href="/about/curriculum"
            className="inline-flex h-11 items-center justify-center gap-1.5 rounded-full border border-sand bg-canvas px-4 text-sm font-semibold whitespace-nowrap text-nile"
          >
            <BookOpen aria-hidden className="size-4 text-teal" />
            {t("Curriculum", "المنهج")}
          </Link>
          <Link
            href={hc.primaryCtaUrl || "/register"}
            className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-gold px-4 text-sm font-bold whitespace-nowrap text-nile shadow-[var(--shadow-gold)]"
          >
            {locale === "ar" ? hc.primaryCtaLabelAr : hc.primaryCtaLabelEn}
            <ArrowRight aria-hidden className="rtl-flip size-4" />
          </Link>
        </div>
      </div>
    </>
  );
}
