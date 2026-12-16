"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  BarChart3,
  CalendarHeart,
  FileEdit,
  History,
  Image as ImageIcon,
  Inbox,
  Landmark,
  Palette,
  Plug,
  Search,
  Users,
  Workflow,
  X,
} from "lucide-react";
import type { AdminPermission } from "@/types/bcea";
import { useAuth } from "@/context/AuthContext";
import { useBrandLibrary } from "@/context/BrandLibraryContext";
import { usePlatformData } from "@/context/PlatformDataContext";
import { useAdminSearch } from "@/context/AdminSearchContext";
import { loadGlobalAuditEvents } from "@/lib/globalAuditLog";

interface AdminSearchHit {
  id: string;
  category:
    | "Navigation"
    | "CMS Content"
    | "Tickets"
    | "Events & Board"
    | "Workflows & APIs"
    | "Media & Brand"
    | "Users & Audit";
  title: string;
  subtitle: string;
  href: string;
  perm: AdminPermission;
}

const STATIC_NAV_HITS: AdminSearchHit[] = [
  { id: "nav-analytics", category: "Navigation", title: "Granular Analytics", subtitle: "Traffic, World Map, Sponsor ROI & Busiest Hours", href: "/admin/analytics", perm: "analytics:read" },
  { id: "nav-cms", category: "Navigation", title: "CMS Studio", subtitle: "News, Programs, Grades, Hero Slides & Study Packs", href: "/admin/cms", perm: "cms:manage" },
  { id: "nav-hf", category: "Navigation", title: "Header & Footer Manager", subtitle: "Edit navigation, campus address, socials & Levant credit", href: "/admin/cms#header-footer", perm: "cms:manage" },
  { id: "nav-tickets", category: "Navigation", title: "Tickets Inbox", subtitle: "AI Assistant follow-up & family inquiries", href: "/admin/tickets", perm: "tickets:manage" },
  { id: "nav-events", category: "Navigation", title: "School Event Planner", subtitle: "Ramadan, Eid Bazaar booths, volunteers & Calendar sync", href: "/admin/events", perm: "events:manage" },
  { id: "nav-board", category: "Navigation", title: "Board Members Portal", subtitle: "Meetings, Quorum, Resolutions & Printable MoM", href: "/board", perm: "board:read" },
  { id: "nav-brand", category: "Navigation", title: "Brand Studio & Asset Library", subtitle: "Official Logos, 9-Color System, 6-Slide Deck & Canva Hub", href: "/admin/brand-library", perm: "brand:manage" },
  { id: "nav-media", category: "Navigation", title: "Media Library", subtitle: "Upload, tag & swap BCEA photos across pages", href: "/admin/brand-library#media", perm: "brand:manage" },
  { id: "nav-seo", category: "Navigation", title: "SEO & Meta Studio", subtitle: "Bilingual meta tags, OpenGraph previews & Schema.org JSON-LD", href: "/admin/brand-library#seo", perm: "brand:manage" },
  { id: "nav-integrations", category: "Navigation", title: "Integration & Workflows", subtitle: "Visual Workflow Builder, AI, Resend, EmailJS & AlAdhan API", href: "/admin/integrations", perm: "integrations:manage" },
  { id: "nav-workflows", category: "Navigation", title: "Visual Workflow Builder", subtitle: "Node-based BCEA school automations canvas", href: "/admin/integrations#workflows", perm: "integrations:manage" },
  { id: "nav-users", category: "Navigation", title: "Users & RBAC", subtitle: "Collaborator accounts, presets & 18 BCEA permissions", href: "/admin/users", perm: "users:manage" },
  { id: "nav-audit", category: "Navigation", title: "Global Audit Log", subtitle: "Control-panel-wide governance trail & JSON/CSV export", href: "/admin/users#audit", perm: "audit:read" },
];

function CategoryIcon({ cat }: { cat: AdminSearchHit["category"] }) {
  switch (cat) {
    case "Navigation":
      return <BarChart3 className="size-3.5 text-teal" />;
    case "CMS Content":
      return <FileEdit className="size-3.5 text-gold-600" />;
    case "Tickets":
      return <Inbox className="size-3.5 text-emerald" />;
    case "Events & Board":
      return <CalendarHeart className="size-3.5 text-teal" />;
    case "Workflows & APIs":
      return <Workflow className="size-3.5 text-nile" />;
    case "Media & Brand":
      return <ImageIcon className="size-3.5 text-gold-600" />;
    case "Users & Audit":
      return <Users className="size-3.5 text-nile" />;
  }
}

export function AdminGlobalSearchBar() {
  const router = useRouter();
  const { can, users } = useAuth();
  const { brand } = useBrandLibrary();
  const data = usePlatformData();
  const { query, setQuery, clearQuery } = useAdminSearch();

  const [open, setOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const wrapRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Global Cmd+K / Ctrl+K shortcut + outside click dismiss
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      } else if (e.key === "Escape") {
        setOpen(false);
        inputRef.current?.blur();
      }
    };
    const onMouseDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onMouseDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onMouseDown);
    };
  }, []);

  const allPermittedHits = useMemo<AdminSearchHit[]>(() => {
    const items: AdminSearchHit[] = [...STATIC_NAV_HITS];

    if (can("cms:manage")) {
      data.articles.forEach((a) =>
        items.push({
          id: `art-${a.id}`,
          category: "CMS Content",
          title: a.title.en,
          subtitle: `News Article · ${a.status} · ${a.category}`,
          href: "/admin/cms",
          perm: "cms:manage",
        }),
      );
      data.programs.forEach((p) =>
        items.push({
          id: `prg-${p.id}`,
          category: "CMS Content",
          title: p.title.en,
          subtitle: `Academic Program · ${p.status}`,
          href: "/admin/cms",
          perm: "cms:manage",
        }),
      );
      data.gradeLevels.forEach((g) =>
        items.push({
          id: `grd-${g.id}`,
          category: "CMS Content",
          title: g.title_en,
          subtitle: `Grade Level · ${g.age_label_en}`,
          href: "/admin/cms",
          perm: "cms:manage",
        }),
      );
      data.sponsors.forEach((s) =>
        items.push({
          id: `spn-${s.id}`,
          category: "CMS Content",
          title: s.business_name,
          subtitle: `Sponsor (${s.tier}) · $${s.monthly_fee_cad} CAD/mo`,
          href: "/admin/cms",
          perm: "cms:manage",
        }),
      );
      data.studyPacks.forEach((pk) =>
        items.push({
          id: `pk-${pk.id}`,
          category: "CMS Content",
          title: pk.title.en,
          subtitle: `Study Pack · $${pk.price_cad} CAD`,
          href: "/admin/cms",
          perm: "cms:manage",
        }),
      );
      data.heroSlides.forEach((hs) =>
        items.push({
          id: `hs-${hs.id}`,
          category: "CMS Content",
          title: hs.badge_en,
          subtitle: `Hero Slide #${hs.order}`,
          href: "/admin/cms",
          perm: "cms:manage",
        }),
      );
    }

    if (can("tickets:manage")) {
      data.tickets.forEach((tk) =>
        items.push({
          id: `tkt-${tk.ticketId}`,
          category: "Tickets",
          title: `${tk.ticketId} · ${tk.visitorName}`,
          subtitle: `${tk.topic} · ${tk.question.slice(0, 65)}`,
          href: "/admin/tickets",
          perm: "tickets:manage",
        }),
      );
    }

    if (can("events:manage")) {
      data.eventPlans.forEach((ev) =>
        items.push({
          id: `ev-${ev.id}`,
          category: "Events & Board",
          title: ev.title_en,
          subtitle: `School Event · ${ev.event_date} · ${ev.venue}`,
          href: "/admin/events",
          perm: "events:manage",
        }),
      );
    }

    if (can("board:read")) {
      data.boardMeetings.forEach((bm) =>
        items.push({
          id: `bm-${bm.id}`,
          category: "Events & Board",
          title: bm.title,
          subtitle: `Board Meeting · ${bm.meeting_date} · ${bm.academic_year}`,
          href: "/board",
          perm: "board:read",
        }),
      );
    }

    if (can("integrations:manage")) {
      (brand.integrations.visualWorkflows ?? []).forEach((wf) =>
        items.push({
          id: `wf-${wf.id}`,
          category: "Workflows & APIs",
          title: wf.name,
          subtitle: `Visual Workflow · ${wf.enabled ? "Active" : "Off"} · ${wf.nodes.length} steps`,
          href: "/admin/integrations#workflows",
          perm: "integrations:manage",
        }),
      );
      items.push(
        { id: "conn-claude", category: "Workflows & APIs", title: "Anthropic Claude Connector", subtitle: `Model: ${brand.integrations.ai.anthropic.model}`, href: "/admin/integrations#ai", perm: "integrations:manage" },
        { id: "conn-openai", category: "Workflows & APIs", title: "OpenAI Connector", subtitle: `Model: ${brand.integrations.ai.openai.model}`, href: "/admin/integrations#ai", perm: "integrations:manage" },
        { id: "conn-gemini", category: "Workflows & APIs", title: "Google Gemini Connector", subtitle: `Model: ${brand.integrations.ai.gemini.model}`, href: "/admin/integrations#ai", perm: "integrations:manage" },
        { id: "conn-resend", category: "Workflows & APIs", title: "Resend Email Connector", subtitle: `From: ${brand.integrations.email.resend.fromEmail}`, href: "/admin/integrations#email", perm: "integrations:manage" },
        { id: "conn-emailjs", category: "Workflows & APIs", title: "EmailJS Connector", subtitle: "Bilingual templates & test email dispatch", href: "/admin/integrations#email", perm: "integrations:manage" },
        { id: "conn-aladhan", category: "Workflows & APIs", title: "AlAdhan Prayer API", subtitle: "Surrey, BC ISNA Prayer Timings & Header Countdown", href: "/admin/integrations#apis", perm: "integrations:manage" },
      );
    }

    if (can("brand:manage")) {
      brand.media_assets.slice(0, 24).forEach((m) =>
        items.push({
          id: `med-${m.id}`,
          category: "Media & Brand",
          title: m.label,
          subtitle: `Media Asset · folder: ${m.folder}`,
          href: "/admin/brand-library#media",
          perm: "brand:manage",
        }),
      );
    }

    if (can("users:manage")) {
      users.forEach((u) =>
        items.push({
          id: `usr-${u.id}`,
          category: "Users & Audit",
          title: u.full_name,
          subtitle: `${u.email} · ${u.role.replace("_", " ")}`,
          href: "/admin/users",
          perm: "users:manage",
        }),
      );
    }

    if (can("audit:read")) {
      loadGlobalAuditEvents()
        .slice(0, 18)
        .forEach((ev) =>
          items.push({
            id: `aud-${ev.id}`,
            category: "Users & Audit",
            title: ev.summary,
            subtitle: `Audit Log · ${ev.module} · ${ev.actorName}`,
            href: "/admin/users#audit",
            perm: "audit:read",
          }),
        );
    }

    return items.filter((item) => can(item.perm));
  }, [can, data, brand, users]);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return STATIC_NAV_HITS.filter((item) => can(item.perm)).slice(0, 8);
    return allPermittedHits
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q),
      )
      .slice(0, 12);
  }, [query, allPermittedHits, can]);

  const selectHit = (hit: AdminSearchHit) => {
    setOpen(false);
    router.push(hit.href);
  };

  return (
    <div ref={wrapRef} className="relative flex-1 max-w-md min-w-[200px]">
      <div className="relative flex items-center">
        <Search
          aria-hidden
          className="pointer-events-none absolute start-3 size-3.5 text-white/60"
        />
        <input
          ref={inputRef}
          type="search"
          role="combobox"
          aria-expanded={open}
          aria-controls="admin-global-search-listbox"
          aria-label="Search the control panel"
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setActiveIdx(0);
            setOpen(true);
          }}
          onKeyDown={(e) => {
            if (!open && e.key === "ArrowDown") {
              setOpen(true);
              return;
            }
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setActiveIdx((i) => Math.min(matches.length - 1, i + 1));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setActiveIdx((i) => Math.max(0, i - 1));
            } else if (e.key === "Enter" && matches[activeIdx]) {
              e.preventDefault();
              selectHit(matches[activeIdx]);
            }
          }}
          placeholder="Search the panel…"
          className="h-9 w-full rounded-full border border-white/20 bg-white/10 pe-16 ps-9 text-xs font-medium text-white placeholder:text-white/55 transition focus:border-gold focus:bg-white/15 focus:outline-none"
        />

        <div className="absolute end-2 flex items-center gap-1">
          {query ? (
            <button
              type="button"
              onClick={() => {
                clearQuery();
                inputRef.current?.focus();
              }}
              aria-label="Clear panel search"
              className="grid size-5 place-items-center rounded-full bg-white/15 text-white hover:bg-gold hover:text-nile"
            >
              <X className="size-3" />
            </button>
          ) : (
            <kbd className="hidden rounded border border-white/25 bg-white/10 px-1.5 py-0.5 font-mono text-[0.62rem] font-semibold text-white/75 sm:inline-block">
              Ctrl K
            </kbd>
          )}
        </div>
      </div>

      {/* Instant Command Dropdown */}
      {open && (
        <div
          id="admin-global-search-listbox"
          role="listbox"
          className="absolute start-0 top-full z-50 mt-2 w-full min-w-[300px] overflow-hidden rounded-2xl border border-sand bg-surface text-ink shadow-[var(--shadow-lift)]"
        >
          <div className="flex items-center justify-between border-b border-sand bg-canvas px-3.5 py-2 text-[0.68rem] font-bold text-ink-2">
            <span>
              {query.trim()
                ? `${matches.length} result(s) across permitted modules`
                : "Quick Jump & Live Table Filter"}
            </span>
            {query.trim() && (
              <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[0.64rem] text-emerald">
                Filtering active view
              </span>
            )}
          </div>

          {matches.length === 0 ? (
            <div className="p-5 text-center text-xs text-ink-2">
              No permitted modules or records match &ldquo;{query}&rdquo;.
            </div>
          ) : (
            <ul className="max-h-80 divide-y divide-sand/50 overflow-y-auto py-1">
              {matches.map((hit, idx) => (
                <li key={hit.id} role="option" aria-selected={activeIdx === idx}>
                  <button
                    type="button"
                    onMouseEnter={() => setActiveIdx(idx)}
                    onClick={() => selectHit(hit)}
                    className={`flex w-full items-center gap-3 px-3.5 py-2.5 text-start transition ${
                      activeIdx === idx ? "bg-teal-50/75" : "hover:bg-canvas"
                    }`}
                  >
                    <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-canvas ring-1 ring-sand">
                      <CategoryIcon cat={hit.category} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="truncate text-xs font-bold text-nile">{hit.title}</p>
                        <span className="shrink-0 rounded-full bg-canvas px-2 py-0.5 text-[0.6rem] font-bold text-teal ring-1 ring-sand">
                          {hit.category}
                        </span>
                      </div>
                      <p className="truncate text-[0.68rem] text-ink-2">{hit.subtitle}</p>
                    </div>
                    <ArrowRight aria-hidden className="size-3.5 shrink-0 text-ink-2/60" />
                  </button>
                </li>
              ))}
            </ul>
          )}

          <div className="flex items-center justify-between border-t border-sand bg-canvas/80 px-3.5 py-1.5 text-[0.64rem] text-ink-2">
            <span className="inline-flex items-center gap-2">
              <Palette className="size-3 text-teal" />
              <Plug className="size-3 text-teal" />
              <Landmark className="size-3 text-teal" />
              <History className="size-3 text-teal" />
              RBAC-scoped search
            </span>
            <span>↑↓ navigate · Enter open · Esc close</span>
          </div>
        </div>
      )}
    </div>
  );
}
