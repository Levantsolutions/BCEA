"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUp,
  Code2,
  ExternalLink,
  Globe,
  LayoutPanelTop,
  Plus,
  RotateCcw,
  Save,
  Share2,
  Trash2,
} from "lucide-react";
import type {
  FooterCreditConfig,
  Role,
  SiteFooterConfig,
  SiteHeaderConfig,
  SocialLinkItem,
} from "@/types/bcea";
import {
  DEFAULT_FOOTER_CONFIG,
  DEFAULT_FOOTER_CREDIT,
  DEFAULT_HEADER_CONFIG,
} from "@/data/seedIntegrationsSeo";
import { SEED_SOCIAL_LINKS } from "@/data/seedNoCode";
import { useBrandLibrary } from "@/context/BrandLibraryContext";
import { usePlatformData } from "@/context/PlatformDataContext";

type Author = { name: string; role: Role };
type SubTab = "header" | "footer_core" | "columns_socials" | "legal_credit";

export function HeaderFooterEditor({
  author,
  onSaved,
}: {
  author: Author;
  onSaved: (msg: string) => void;
}) {
  const { brand, updateHeaderFooter } = useBrandLibrary();
  const { socialLinks, setSocialLinks } = usePlatformData();

  const [subTab, setSubTab] = useState<SubTab>("header");
  const [headerCfg, setHeaderCfg] = useState<SiteHeaderConfig>(brand.headerConfig);
  const [footerCfg, setFooterCfg] = useState<SiteFooterConfig>(brand.footerConfig);
  const [credit, setCredit] = useState<FooterCreditConfig>(brand.footerCredit);
  const [socials, setSocials] = useState<SocialLinkItem[]>(socialLinks);

  const handleSaveAndPublish = () => {
    updateHeaderFooter(
      headerCfg,
      footerCfg,
      credit,
      `Published Header & Footer updates (Developer Credit: ${credit.enabled ? credit.agencyName : "hidden"})`,
    );
    setSocialLinks(socials, author);
    onSaved("Saved & Published Header, Footer, Social Accounts & Developer Credit live!");
  };

  const handleResetDefaults = () => {
    setHeaderCfg(DEFAULT_HEADER_CONFIG);
    setFooterCfg(DEFAULT_FOOTER_CONFIG);
    setCredit(DEFAULT_FOOTER_CREDIT);
    setSocials(SEED_SOCIAL_LINKS);
    updateHeaderFooter(
      DEFAULT_HEADER_CONFIG,
      DEFAULT_FOOTER_CONFIG,
      DEFAULT_FOOTER_CREDIT,
      "Reset Header, Footer & Developer Credit to verified BCEA defaults",
    );
    setSocialLinks(SEED_SOCIAL_LINKS, author);
    onSaved("Restored Header & Footer to official BCEA defaults!");
  };

  const moveNav = (idx: number, dir: -1 | 1) => {
    const sorted = [...headerCfg.navItems].sort((a, b) => a.order - b.order);
    const target = idx + dir;
    if (target < 0 || target >= sorted.length) return;
    [sorted[idx], sorted[target]] = [sorted[target], sorted[idx]];
    setHeaderCfg({
      ...headerCfg,
      navItems: sorted.map((item, i) => ({ ...item, order: i + 1 })),
    });
  };

  const sortedNavItems = [...headerCfg.navItems].sort((a, b) => a.order - b.order);

  return (
    <div className="space-y-5">
      {/* Top Action Bar */}
      <div className="card flex flex-wrap items-center justify-between gap-3 bg-nile p-5 text-white">
        <div>
          <p className="text-[0.68rem] font-bold uppercase tracking-widest text-gold">
            Complete Global Chrome Manager (100% No-Code)
          </p>
          <h2 className="font-display text-lg font-extrabold">
            Header, Navigation, Footer, Socials &amp; Developer Credit
          </h2>
          <p className="text-xs text-white/75">
            Every change syncs instantaneously across English &amp; Arabic views and logs to the Global Audit Log.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleResetDefaults}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-4 text-xs font-bold text-white transition hover:border-gold hover:text-gold"
          >
            <RotateCcw className="size-3.5" />
            Reset to BCEA Defaults
          </button>
          <button
            type="button"
            onClick={handleSaveAndPublish}
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-gold px-5 text-xs font-extrabold text-nile transition hover:bg-white"
          >
            <Save className="size-3.5" />
            Save &amp; Publish Header &amp; Footer
          </button>
        </div>
      </div>

      {/* Sub-Navigation Pills */}
      <div className="flex flex-wrap gap-1.5 rounded-2xl border border-sand bg-surface p-1.5">
        {[
          { id: "header" as const, label: "1. Header & Navigation", icon: <LayoutPanelTop className="size-3.5" /> },
          { id: "footer_core" as const, label: "2. Footer Mission & Contact", icon: <Globe className="size-3.5" /> },
          { id: "columns_socials" as const, label: "3. Footer Columns & Socials", icon: <Share2 className="size-3.5" /> },
          { id: "legal_credit" as const, label: "4. Legal, Privacy & Developer Credit", icon: <Code2 className="size-3.5" /> },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSubTab(tab.id)}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
              subTab === tab.id
                ? "bg-nile text-gold shadow-xs"
                : "text-ink-2 hover:bg-canvas hover:text-nile"
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {/* SUB-TAB 1: HEADER & PRIMARY NAVIGATION */}
      {subTab === "header" && (
        <div className="space-y-5">
          {/* Top Utility Bar Controls */}
          <div className="card space-y-4 p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-base font-extrabold text-nile">
                  Top Utility Strip (Midnight Navy Bar)
                </h3>
                <p className="text-xs text-ink-2">
                  Surrey campus badge, enrollment status pill, Become a Sponsor shortcut, and Login button label.
                </p>
              </div>
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-sand bg-canvas px-3 py-1.5 text-xs font-bold text-nile">
                <input
                  type="checkbox"
                  checked={headerCfg.showSponsorLink}
                  onChange={(e) =>
                    setHeaderCfg({ ...headerCfg, showSponsorLink: e.target.checked })
                  }
                  className="size-4 accent-emerald"
                />
                Show Sponsor Link
              </label>
            </div>

            <div className="grid gap-3 text-xs sm:grid-cols-2">
              <label className="block font-bold text-nile">
                Surrey Campus Badge (EN)
                <input
                  value={headerCfg.campusBadgeEn}
                  onChange={(e) => setHeaderCfg({ ...headerCfg, campusBadgeEn: e.target.value })}
                  className="mt-1 h-9 w-full rounded-xl border border-sand bg-canvas px-3 font-medium"
                />
              </label>
              <label className="block font-bold text-nile" dir="rtl">
                شارة الحرم الدراسي (العربية)
                <input
                  value={headerCfg.campusBadgeAr}
                  onChange={(e) => setHeaderCfg({ ...headerCfg, campusBadgeAr: e.target.value })}
                  className="font-ar mt-1 h-9 w-full rounded-xl border border-sand bg-canvas px-3 font-medium"
                />
              </label>

              <label className="block font-bold text-nile">
                Term Status Pill (EN)
                <input
                  value={headerCfg.termStatusEn}
                  onChange={(e) => setHeaderCfg({ ...headerCfg, termStatusEn: e.target.value })}
                  className="mt-1 h-9 w-full rounded-xl border border-sand bg-canvas px-3 font-medium"
                />
              </label>
              <label className="block font-bold text-nile" dir="rtl">
                حالة الفصل والتسجيل (العربية)
                <input
                  value={headerCfg.termStatusAr}
                  onChange={(e) => setHeaderCfg({ ...headerCfg, termStatusAr: e.target.value })}
                  className="font-ar mt-1 h-9 w-full rounded-xl border border-sand bg-canvas px-3 font-medium"
                />
              </label>

              <label className="block font-bold text-nile">
                Sponsor Link Label (EN)
                <input
                  value={headerCfg.sponsorLinkLabelEn}
                  onChange={(e) =>
                    setHeaderCfg({ ...headerCfg, sponsorLinkLabelEn: e.target.value })
                  }
                  className="mt-1 h-9 w-full rounded-xl border border-sand bg-canvas px-3 font-medium"
                />
              </label>
              <label className="block font-bold text-nile" dir="rtl">
                عنوان رابط الرعاية (العربية)
                <input
                  value={headerCfg.sponsorLinkLabelAr}
                  onChange={(e) =>
                    setHeaderCfg({ ...headerCfg, sponsorLinkLabelAr: e.target.value })
                  }
                  className="font-ar mt-1 h-9 w-full rounded-xl border border-sand bg-canvas px-3 font-medium"
                />
              </label>

              <label className="block font-bold text-nile">
                Sponsor Link URL
                <input
                  value={headerCfg.sponsorLinkUrl}
                  onChange={(e) => setHeaderCfg({ ...headerCfg, sponsorLinkUrl: e.target.value })}
                  className="mt-1 h-9 w-full rounded-xl border border-sand bg-canvas px-3 font-mono"
                />
              </label>
              <div className="grid grid-cols-2 gap-2">
                <label className="block font-bold text-nile">
                  Login Pill (EN)
                  <input
                    value={headerCfg.loginLabelEn}
                    onChange={(e) => setHeaderCfg({ ...headerCfg, loginLabelEn: e.target.value })}
                    className="mt-1 h-9 w-full rounded-xl border border-sand bg-canvas px-3 font-medium"
                  />
                </label>
                <label className="block font-bold text-nile" dir="rtl">
                  زر الدخول (AR)
                  <input
                    value={headerCfg.loginLabelAr}
                    onChange={(e) => setHeaderCfg({ ...headerCfg, loginLabelAr: e.target.value })}
                    className="font-ar mt-1 h-9 w-full rounded-xl border border-sand bg-canvas px-3 font-medium"
                  />
                </label>
              </div>
            </div>
          </div>

          {/* Primary Navigation Links & Primary CTA */}
          <div className="card space-y-4 p-6">
            <div>
              <h3 className="font-display text-base font-extrabold text-nile">
                Primary Navigation &amp; Main CTA Button
              </h3>
              <p className="text-xs text-ink-2">
                Rename bilingual labels, update destinations, reorder top-level links, or toggle visibility.
              </p>
            </div>

            <div className="grid gap-3 rounded-2xl border border-gold/40 bg-gold-100/25 p-4 text-xs sm:grid-cols-3">
              <label className="block font-bold text-nile">
                Primary CTA Label (EN)
                <input
                  value={headerCfg.primaryCtaLabelEn}
                  onChange={(e) =>
                    setHeaderCfg({ ...headerCfg, primaryCtaLabelEn: e.target.value })
                  }
                  className="mt-1 h-9 w-full rounded-xl border border-sand bg-surface px-3 font-semibold"
                />
              </label>
              <label className="block font-bold text-nile" dir="rtl">
                زر التسجيل الرئيسي (العربية)
                <input
                  value={headerCfg.primaryCtaLabelAr}
                  onChange={(e) =>
                    setHeaderCfg({ ...headerCfg, primaryCtaLabelAr: e.target.value })
                  }
                  className="font-ar mt-1 h-9 w-full rounded-xl border border-sand bg-surface px-3 font-semibold"
                />
              </label>
              <label className="block font-bold text-nile">
                Primary CTA URL
                <input
                  value={headerCfg.primaryCtaUrl}
                  onChange={(e) => setHeaderCfg({ ...headerCfg, primaryCtaUrl: e.target.value })}
                  className="mt-1 h-9 w-full rounded-xl border border-sand bg-surface px-3 font-mono"
                />
              </label>
            </div>

            <div className="space-y-2">
              {sortedNavItems.map((item, idx) => (
                <div
                  key={item.id}
                  className="grid items-center gap-2 rounded-xl border border-sand bg-canvas/70 p-3 text-xs sm:grid-cols-[auto_1fr_1fr_1fr_auto]"
                >
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => moveNav(idx, -1)}
                      disabled={idx === 0}
                      aria-label={`Move ${item.labelEn} up`}
                      className="grid size-7 place-items-center rounded-lg border border-sand bg-surface text-nile hover:border-gold disabled:opacity-35"
                    >
                      <ArrowUp className="size-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveNav(idx, 1)}
                      disabled={idx === sortedNavItems.length - 1}
                      aria-label={`Move ${item.labelEn} down`}
                      className="grid size-7 place-items-center rounded-lg border border-sand bg-surface text-nile hover:border-gold disabled:opacity-35"
                    >
                      <ArrowDown className="size-3.5" />
                    </button>
                  </div>
                  <input
                    value={item.labelEn}
                    onChange={(e) =>
                      setHeaderCfg({
                        ...headerCfg,
                        navItems: headerCfg.navItems.map((n) =>
                          n.id === item.id ? { ...n, labelEn: e.target.value } : n,
                        ),
                      })
                    }
                    placeholder="Label (EN)"
                    className="h-8 rounded-lg border border-sand bg-surface px-2.5 font-semibold"
                  />
                  <input
                    dir="rtl"
                    value={item.labelAr}
                    onChange={(e) =>
                      setHeaderCfg({
                        ...headerCfg,
                        navItems: headerCfg.navItems.map((n) =>
                          n.id === item.id ? { ...n, labelAr: e.target.value } : n,
                        ),
                      })
                    }
                    placeholder="العنوان (AR)"
                    className="font-ar h-8 rounded-lg border border-sand bg-surface px-2.5 font-semibold"
                  />
                  <input
                    value={item.href}
                    onChange={(e) =>
                      setHeaderCfg({
                        ...headerCfg,
                        navItems: headerCfg.navItems.map((n) =>
                          n.id === item.id ? { ...n, href: e.target.value } : n,
                        ),
                      })
                    }
                    placeholder="/route"
                    className="h-8 rounded-lg border border-sand bg-surface px-2.5 font-mono"
                  />
                  <label className="inline-flex cursor-pointer items-center gap-1.5 font-bold text-nile">
                    <input
                      type="checkbox"
                      checked={item.visible}
                      onChange={(e) =>
                        setHeaderCfg({
                          ...headerCfg,
                          navItems: headerCfg.navItems.map((n) =>
                            n.id === item.id ? { ...n, visible: e.target.checked } : n,
                          ),
                        })
                      }
                      className="size-4 accent-emerald"
                    />
                    Visible
                  </label>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 2: FOOTER MISSION, ADDRESS & CONTACT DETAILS */}
      {subTab === "footer_core" && (
        <div className="card space-y-5 p-6 text-xs">
          <div>
            <h3 className="font-display text-base font-extrabold text-nile">
              Academy Description, Campus Address &amp; Official Contact Details
            </h3>
            <p className="text-ink-2">
              Controls Column 1 of the global footer across English &amp; Arabic views.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <label className="block font-bold text-nile">
              Academy Description / Mission Statement (EN)
              <textarea
                rows={3}
                value={footerCfg.missionEn}
                onChange={(e) => setFooterCfg({ ...footerCfg, missionEn: e.target.value })}
                className="mt-1 w-full rounded-xl border border-sand bg-canvas p-3 font-medium leading-relaxed"
              />
            </label>
            <label className="block font-bold text-nile" dir="rtl">
              رسالة ووصف الأكاديمية (العربية)
              <textarea
                rows={3}
                value={footerCfg.missionAr}
                onChange={(e) => setFooterCfg({ ...footerCfg, missionAr: e.target.value })}
                className="font-ar mt-1 w-full rounded-xl border border-sand bg-canvas p-3 font-medium leading-relaxed"
              />
            </label>

            <label className="block font-bold text-nile">
              Campus Address (EN)
              <input
                value={footerCfg.addressEn}
                onChange={(e) => setFooterCfg({ ...footerCfg, addressEn: e.target.value })}
                className="mt-1 h-10 w-full rounded-xl border border-sand bg-canvas px-3 font-medium"
              />
            </label>
            <label className="block font-bold text-nile" dir="rtl">
              عنوان الحرم الدراسي (العربية)
              <input
                value={footerCfg.addressAr}
                onChange={(e) => setFooterCfg({ ...footerCfg, addressAr: e.target.value })}
                className="font-ar mt-1 h-10 w-full rounded-xl border border-sand bg-canvas px-3 font-medium"
              />
            </label>

            <label className="block font-bold text-nile">
              Official Contact Email
              <input
                type="email"
                value={footerCfg.contactEmail}
                onChange={(e) => setFooterCfg({ ...footerCfg, contactEmail: e.target.value })}
                className="mt-1 h-10 w-full rounded-xl border border-sand bg-canvas px-3 font-mono"
              />
            </label>
            <label className="block font-bold text-nile">
              Official Phone Number
              <input
                type="text"
                value={footerCfg.contactPhone}
                onChange={(e) => setFooterCfg({ ...footerCfg, contactPhone: e.target.value })}
                className="mt-1 h-10 w-full rounded-xl border border-sand bg-canvas px-3 font-mono"
              />
            </label>
          </div>
        </div>
      )}

      {/* SUB-TAB 3: FOOTER NAVIGATION COLUMNS & SOCIAL MEDIA ACCOUNTS */}
      {subTab === "columns_socials" && (
        <div className="space-y-5">
          {/* Social Media Heading & Accounts */}
          <div className="card space-y-4 p-6 text-xs">
            <h3 className="font-display text-base font-extrabold text-nile">
              Social Media Section (Connect With BCEA)
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block font-bold text-nile">
                Section Heading (EN)
                <input
                  value={footerCfg.socialHeadingEn}
                  onChange={(e) => setFooterCfg({ ...footerCfg, socialHeadingEn: e.target.value })}
                  className="mt-1 h-9 w-full rounded-xl border border-sand bg-canvas px-3 font-semibold"
                />
              </label>
              <label className="block font-bold text-nile" dir="rtl">
                عنوان التواصل الاجتماعي (العربية)
                <input
                  value={footerCfg.socialHeadingAr}
                  onChange={(e) => setFooterCfg({ ...footerCfg, socialHeadingAr: e.target.value })}
                  className="font-ar mt-1 h-9 w-full rounded-xl border border-sand bg-canvas px-3 font-semibold"
                />
              </label>
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              {socials.map((s) => (
                <div key={s.id} className="space-y-2 rounded-xl border border-sand bg-canvas/60 p-3.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-nile">{s.label}</span>
                    <label className="inline-flex cursor-pointer items-center gap-1.5 font-semibold">
                      <input
                        type="checkbox"
                        checked={s.active}
                        onChange={(e) =>
                          setSocials(
                            socials.map((x) =>
                              x.id === s.id ? { ...x, active: e.target.checked } : x,
                            ),
                          )
                        }
                        className="size-4 accent-emerald"
                      />
                      Show in Footer
                    </label>
                  </div>
                  <div className="grid gap-2 sm:grid-cols-2">
                    <input
                      value={s.handle}
                      onChange={(e) =>
                        setSocials(
                          socials.map((x) => (x.id === s.id ? { ...x, handle: e.target.value } : x)),
                        )
                      }
                      placeholder="@handle"
                      className="h-8 rounded-lg border border-sand bg-surface px-2.5"
                    />
                    <input
                      value={s.url}
                      onChange={(e) =>
                        setSocials(
                          socials.map((x) => (x.id === s.id ? { ...x, url: e.target.value } : x)),
                        )
                      }
                      placeholder="https://…"
                      className="h-8 rounded-lg border border-sand bg-surface px-2.5 font-mono"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Editable Footer Navigation Columns */}
          <div className="grid gap-5 lg:grid-cols-3">
            {footerCfg.columns.map((col) => (
              <div key={col.id} className="card space-y-3 p-5 text-xs">
                <div className="space-y-2 border-b border-sand pb-3">
                  <label className="block font-bold text-nile">
                    Column Heading (EN)
                    <input
                      value={col.titleEn}
                      onChange={(e) =>
                        setFooterCfg({
                          ...footerCfg,
                          columns: footerCfg.columns.map((c) =>
                            c.id === col.id ? { ...c, titleEn: e.target.value } : c,
                          ),
                        })
                      }
                      className="mt-1 h-8 w-full rounded-lg border border-sand bg-canvas px-2.5 font-bold"
                    />
                  </label>
                  <label className="block font-bold text-nile" dir="rtl">
                    عنوان العمود (العربية)
                    <input
                      value={col.titleAr}
                      onChange={(e) =>
                        setFooterCfg({
                          ...footerCfg,
                          columns: footerCfg.columns.map((c) =>
                            c.id === col.id ? { ...c, titleAr: e.target.value } : c,
                          ),
                        })
                      }
                      className="font-ar mt-1 h-8 w-full rounded-lg border border-sand bg-canvas px-2.5 font-bold"
                    />
                  </label>
                </div>

                <div className="space-y-2">
                  {col.links.map((lk) => (
                    <div
                      key={lk.id}
                      className="space-y-1.5 rounded-xl border border-sand bg-canvas/70 p-2.5"
                    >
                      <div className="flex items-center justify-between gap-1">
                        <input
                          value={lk.labelEn}
                          onChange={(e) =>
                            setFooterCfg({
                              ...footerCfg,
                              columns: footerCfg.columns.map((c) =>
                                c.id === col.id
                                  ? {
                                      ...c,
                                      links: c.links.map((x) =>
                                        x.id === lk.id ? { ...x, labelEn: e.target.value } : x,
                                      ),
                                    }
                                  : c,
                              ),
                            })
                          }
                          placeholder="Label EN"
                          className="h-7 flex-1 rounded-md border border-sand bg-surface px-2 font-semibold"
                        />
                        <button
                          type="button"
                          aria-label={`Remove ${lk.labelEn}`}
                          onClick={() =>
                            setFooterCfg({
                              ...footerCfg,
                              columns: footerCfg.columns.map((c) =>
                                c.id === col.id
                                  ? { ...c, links: c.links.filter((x) => x.id !== lk.id) }
                                  : c,
                              ),
                            })
                          }
                          className="grid size-7 shrink-0 place-items-center rounded-md text-danger hover:bg-danger-50"
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        <input
                          dir="rtl"
                          value={lk.labelAr}
                          onChange={(e) =>
                            setFooterCfg({
                              ...footerCfg,
                              columns: footerCfg.columns.map((c) =>
                                c.id === col.id
                                  ? {
                                      ...c,
                                      links: c.links.map((x) =>
                                        x.id === lk.id ? { ...x, labelAr: e.target.value } : x,
                                      ),
                                    }
                                  : c,
                              ),
                            })
                          }
                          placeholder="العربية"
                          className="font-ar h-7 rounded-md border border-sand bg-surface px-2"
                        />
                        <input
                          value={lk.href}
                          onChange={(e) =>
                            setFooterCfg({
                              ...footerCfg,
                              columns: footerCfg.columns.map((c) =>
                                c.id === col.id
                                  ? {
                                      ...c,
                                      links: c.links.map((x) =>
                                        x.id === lk.id ? { ...x, href: e.target.value } : x,
                                      ),
                                    }
                                  : c,
                              ),
                            })
                          }
                          placeholder="/path"
                          className="h-7 rounded-md border border-sand bg-surface px-2 font-mono"
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setFooterCfg({
                      ...footerCfg,
                      columns: footerCfg.columns.map((c) =>
                        c.id === col.id
                          ? {
                              ...c,
                              links: [
                                ...c.links,
                                {
                                  id: `fl-${Date.now()}`,
                                  labelEn: "New Link",
                                  labelAr: "رابط جديد",
                                  href: "/about",
                                },
                              ],
                            }
                          : c,
                      ),
                    })
                  }
                  className="inline-flex h-8 w-full items-center justify-center gap-1 rounded-full border border-sand bg-canvas font-bold text-nile hover:border-gold"
                >
                  <Plus className="size-3.5" /> Add Link
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUB-TAB 4: COPYRIGHT, PRIVACY NOTICE & MIGRATED FOOTER DEVELOPER CREDIT */}
      {subTab === "legal_credit" && (
        <div className="space-y-5">
          {/* Bottom Legal & Privacy Bar */}
          <div className="card space-y-4 p-6 text-xs">
            <h3 className="font-display text-base font-extrabold text-nile">
              Bottom Copyright, Confidentiality Policy &amp; Privacy Notice
            </h3>
            <div className="grid gap-3 md:grid-cols-2">
              <label className="block font-bold text-nile">
                Copyright Text (EN)
                <input
                  value={footerCfg.copyrightEn}
                  onChange={(e) => setFooterCfg({ ...footerCfg, copyrightEn: e.target.value })}
                  className="mt-1 h-9 w-full rounded-xl border border-sand bg-canvas px-3 font-medium"
                />
              </label>
              <label className="block font-bold text-nile" dir="rtl">
                نص حقوق النشر (العربية)
                <input
                  value={footerCfg.copyrightAr}
                  onChange={(e) => setFooterCfg({ ...footerCfg, copyrightAr: e.target.value })}
                  className="font-ar mt-1 h-9 w-full rounded-xl border border-sand bg-canvas px-3 font-medium"
                />
              </label>

              <label className="block font-bold text-nile">
                Confidentiality Link Label (EN)
                <input
                  value={footerCfg.confidentialityLabelEn}
                  onChange={(e) =>
                    setFooterCfg({ ...footerCfg, confidentialityLabelEn: e.target.value })
                  }
                  className="mt-1 h-9 w-full rounded-xl border border-sand bg-canvas px-3 font-medium"
                />
              </label>
              <label className="block font-bold text-nile" dir="rtl">
                رابط سياسة السرية (العربية)
                <input
                  value={footerCfg.confidentialityLabelAr}
                  onChange={(e) =>
                    setFooterCfg({ ...footerCfg, confidentialityLabelAr: e.target.value })
                  }
                  className="font-ar mt-1 h-9 w-full rounded-xl border border-sand bg-canvas px-3 font-medium"
                />
              </label>

              <label className="block font-bold text-nile md:col-span-2">
                Confidentiality Policy URL
                <input
                  value={footerCfg.confidentialityUrl}
                  onChange={(e) =>
                    setFooterCfg({ ...footerCfg, confidentialityUrl: e.target.value })
                  }
                  className="mt-1 h-9 w-full rounded-xl border border-sand bg-canvas px-3 font-mono"
                />
              </label>

              <label className="block font-bold text-nile">
                Privacy / Analytics Notice (EN)
                <input
                  value={footerCfg.privacyNoticeEn}
                  onChange={(e) => setFooterCfg({ ...footerCfg, privacyNoticeEn: e.target.value })}
                  className="mt-1 h-9 w-full rounded-xl border border-sand bg-canvas px-3 font-medium"
                />
              </label>
              <label className="block font-bold text-nile" dir="rtl">
                إشعار الخصوصية والتحليلات (العربية)
                <input
                  value={footerCfg.privacyNoticeAr}
                  onChange={(e) => setFooterCfg({ ...footerCfg, privacyNoticeAr: e.target.value })}
                  className="font-ar mt-1 h-9 w-full rounded-xl border border-sand bg-canvas px-3 font-medium"
                />
              </label>
            </div>
          </div>

          {/* Migrated Footer Developer & Design Credit */}
          <div className="card space-y-4 p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="flex items-center gap-2 font-display text-base font-extrabold text-nile">
                  <Code2 className="size-4 text-teal" />
                  Footer Developer &amp; Design Credit
                </h3>
                <p className="text-xs text-ink-2">
                  Renders inline beside the copyright bar across English &amp; Arabic pages.
                </p>
              </div>
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-sand bg-canvas px-3.5 py-1.5 text-xs font-bold text-nile">
                <input
                  type="checkbox"
                  checked={credit.enabled}
                  onChange={(e) => setCredit({ ...credit, enabled: e.target.checked })}
                  className="size-4 accent-emerald"
                />
                Show Developer Credit
              </label>
            </div>

            <div className="grid gap-3 text-xs sm:grid-cols-2 lg:grid-cols-4">
              <label className="block font-bold text-nile">
                Prefix Label (EN)
                <input
                  value={credit.labelEn}
                  onChange={(e) => setCredit({ ...credit, labelEn: e.target.value })}
                  className="mt-1 h-9 w-full rounded-xl border border-sand bg-canvas px-3 font-medium"
                />
              </label>
              <label className="block font-bold text-nile" dir="rtl">
                نص التذييل (العربية)
                <input
                  value={credit.labelAr}
                  onChange={(e) => setCredit({ ...credit, labelAr: e.target.value })}
                  className="font-ar mt-1 h-9 w-full rounded-xl border border-sand bg-canvas px-3 font-medium"
                />
              </label>
              <label className="block font-bold text-nile">
                Agency Name
                <input
                  value={credit.agencyName}
                  onChange={(e) => setCredit({ ...credit, agencyName: e.target.value })}
                  className="mt-1 h-9 w-full rounded-xl border border-sand bg-canvas px-3 font-bold"
                />
              </label>
              <label className="block font-bold text-nile">
                Agency URL
                <input
                  type="url"
                  value={credit.agencyUrl}
                  onChange={(e) => setCredit({ ...credit, agencyUrl: e.target.value })}
                  className="mt-1 h-9 w-full rounded-xl border border-sand bg-canvas px-3 font-mono"
                />
              </label>
            </div>

            {/* Live Dark Footer Preview */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-nile px-4 py-3 text-xs text-white/75">
              <span>
                {footerCfg.copyrightEn}{" "}
                {credit.enabled && credit.agencyName.trim() && (
                  <>
                    <span className="mx-1 text-white/35">·</span>
                    {credit.labelEn}{" "}
                    <a
                      href={credit.agencyUrl || "https://ldsolutions.ai"}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-white underline-offset-2 hover:text-gold hover:underline"
                    >
                      {credit.agencyName}
                      <ExternalLink className="size-3" />
                    </a>
                  </>
                )}
              </span>
              {credit.enabled && (
                <span dir="rtl" className="font-ar">
                  {credit.labelAr}{" "}
                  <strong className="text-gold">{credit.agencyName}</strong>
                </span>
              )}
            </div>
          </div>

          <div className="card flex flex-wrap items-center justify-between gap-3 bg-canvas/70 p-4 text-xs">
            <p className="text-ink-2">
              Looking for AlAdhan Prayer API, AI Connectors, Resend/EmailJS, or Visual Workflows?
            </p>
            <Link
              href="/admin/integrations"
              className="inline-flex h-8 items-center rounded-full bg-nile px-4 font-bold text-gold hover:bg-teal hover:text-white"
            >
              Open Integration &amp; Workflows →
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
