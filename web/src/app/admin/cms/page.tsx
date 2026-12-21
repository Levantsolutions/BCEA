"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CalendarClock,
  CheckCircle2,
  Clock,
  FileEdit,
  Globe,
  History,
  Image as ImageIcon,
  Plus,
  Save,
  Send,
  Trash2,
} from "lucide-react";
import type {
  ArcadeCategory,
  CleanArcadeGame,
  CmsArticle,
  CmsCollectionKey,
  CmsGalleryItem,
  CmsHeroPageConfig,
  CmsProgramItem,
  CmsSponsorCampaign,
  CmsStudyPack,
  PublishStatus,
} from "@/types/bcea";
import { useAuth } from "@/context/AuthContext";
import { LAUNCH_FLAGS } from "@/config/siteConfig";
import { useAdminSearch } from "@/context/AdminSearchContext";
import { usePlatformData } from "@/context/PlatformDataContext";
import { useBrandLibrary } from "@/context/BrandLibraryContext";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { AdminShell } from "@/components/admin/AdminShell";
import { MediaPickerModal } from "@/components/admin/MediaPickerModal";
import {
  GradesEditor,
  HeroSlidesEditor,
  SponsorPlansEditor,
} from "./NoCodeEditors";
import { HeaderFooterEditor } from "./HeaderFooterEditor";
import { MarqueeControlsPanel } from "@/components/admin/brand-studio/MarqueeControlsPanel";

const COLLECTIONS: Array<{ key: CmsCollectionKey; label: string }> = [
  { key: "hero_slides", label: "Hero Slides" },
  { key: "marquee", label: "Partners & Marquee" },
  { key: "grades", label: "Grades & Levels" },
  { key: "sponsor_plans", label: "Sponsor & Support Plans" },
  { key: "news", label: "School Stories (Optional · /news)" },
  { key: "pages", label: "Hero Copy" },
  { key: "programs", label: "Programs" },
  { key: "arcade_games", label: "Games" },
  { key: "gallery", label: "Gallery" },
  { key: "sponsors", label: "Active Sponsors" },
  ...(LAUNCH_FLAGS.studyPacksEnabled ? [{ key: "study_packs" as const, label: "Study Packs" }] : []),
  { key: "settings", label: "Header & Footer" },
];

function StatusBadge({ status, publishAt }: { status: PublishStatus; publishAt?: string | null }) {
  if (status === "published") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[0.68rem] font-bold text-emerald">
        <CheckCircle2 className="size-3" /> Published
      </span>
    );
  }
  if (status === "scheduled") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-gold-100 px-2.5 py-0.5 text-[0.68rem] font-bold text-gold-600">
        <Clock className="size-3" /> Scheduled {publishAt ? `· ${publishAt.slice(0, 16).replace("T", " ")}` : ""}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-sand-50 px-2.5 py-0.5 text-[0.68rem] font-bold text-ink-2">
      <FileEdit className="size-3" /> Draft
    </span>
  );
}

export default function CmsStudioPage() {
  const { user } = useAuth();
  const { t } = useLocale();
  const { brand } = useBrandLibrary();
  const data = usePlatformData();

  const { query: adminQuery } = useAdminSearch();
  const [collection, setCollection] = useState<CmsCollectionKey>("hero_slides");

  useEffect(() => {
    const syncHash = () => {
      if (window.location.hash === "#header-footer") {
        setCollection("settings");
      }
    };
    const tid = window.setTimeout(syncHash, 0);
    window.addEventListener("hashchange", syncHash);
    return () => {
      window.clearTimeout(tid);
      window.removeEventListener("hashchange", syncHash);
    };
  }, []);
  const [statusFilter, setStatusFilter] = useState<PublishStatus | "all">("all");
  const [selectedId, setSelectedId] = useState<string>(data.articles[0]?.id ?? "");
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [scheduleDate, setScheduleDate] = useState("2027-02-15T12:00");
  const [toast, setToast] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);

  const [titleEn, setTitleEn] = useState("");
  const [titleAr, setTitleAr] = useState("");
  const [subEn, setSubEn] = useState("");
  const [subAr, setSubAr] = useState("");
  const [bodyEn, setBodyEn] = useState("");
  const [bodyAr, setBodyAr] = useState("");
  const [slug, setSlug] = useState("");
  const [imageUrl, setImageUrl] = useState("/assets/bcea/events/community-food-drive.jpg");
  const [extraUrl, setExtraUrl] = useState("https://cleanarcade.com/embed/aquario");
  const [price, setPrice] = useState("150");
  const [categoryField, setCategoryField] = useState("academy_news");

  const author = { name: user?.full_name ?? "Editor", role: user?.role ?? ("website_manager" as const) };

  const flash = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3200);
  };

  type ListEntry = { id: string; title: string; subtitle: string; status: PublishStatus; publish_at?: string | null };

  const rawItems: ListEntry[] = (() => {
    switch (collection) {
      case "news":
        return data.articles.map((x) => ({ id: x.id, title: x.title.en, subtitle: x.category, status: x.status, publish_at: x.publish_at }));
      case "pages":
        return data.pages.map((x) => ({ id: x.id, title: x.title.en, subtitle: x.slug, status: x.status, publish_at: x.publish_at }));
      case "programs":
        return data.programs.map((x) => ({ id: x.id, title: x.title.en, subtitle: x.ageOrGrade.en, status: x.status, publish_at: x.publish_at }));
      case "gallery":
        return data.gallery.map((x) => ({ id: x.id, title: x.title.en, subtitle: x.event_date, status: x.status, publish_at: x.publish_at }));
      case "sponsors":
        return data.sponsors.map((x) => ({ id: x.id, title: x.business_name, subtitle: `${x.tier.toUpperCase()} · $${x.monthly_fee_cad}/mo`, status: x.status, publish_at: x.publish_at }));
      case "study_packs":
        return data.studyPacks.map((x) => ({ id: x.id, title: x.title.en, subtitle: x.price_cad > 0 ? `$${x.price_cad} CAD` : "Free Printable", status: x.status, publish_at: x.publish_at }));
      case "arcade_games":
        return data.arcadeGames.map((x) => ({ id: x.id, title: x.title_en, subtitle: `${x.category.toUpperCase()} · ${x.age_range}`, status: x.status, publish_at: x.publish_at }));
      default:
        return [];
    }
  })();

  const qClean = adminQuery.trim().toLowerCase();
  const filteredItems = rawItems.filter((i) => {
    if (statusFilter !== "all" && i.status !== statusFilter) return false;
    if (qClean && !`${i.title} ${i.subtitle}`.toLowerCase().includes(qClean)) return false;
    return true;
  });

  const loadItem = (col: CmsCollectionKey, id: string) => {
    setSelectedId(id);
    setScheduleOpen(false);
    if (col === "news") {
      const x = data.articles.find((a) => a.id === id);
      if (!x) return;
      setTitleEn(x.title.en); setTitleAr(x.title.ar);
      setSubEn(x.excerpt.en); setSubAr(x.excerpt.ar);
      setBodyEn(x.body_markdown.en); setBodyAr(x.body_markdown.ar);
      setSlug(x.slug); setImageUrl(x.featured_image_url); setCategoryField(x.category);
    } else if (col === "pages") {
      const x = data.pages.find((p) => p.id === id);
      if (!x) return;
      setTitleEn(x.headline.en); setTitleAr(x.headline.ar);
      setSubEn(x.subheadline.en); setSubAr(x.subheadline.ar);
      setBodyEn(x.announcement_pill.en); setBodyAr(x.announcement_pill.ar);
      setSlug(x.slug);
    } else if (col === "programs") {
      const x = data.programs.find((p) => p.id === id);
      if (!x) return;
      setTitleEn(x.title.en); setTitleAr(x.title.ar);
      setSubEn(x.summary.en); setSubAr(x.summary.ar);
      setBodyEn(x.credential.en); setBodyAr(x.credential.ar);
      setImageUrl(x.image); setSlug(x.id);
    } else if (col === "gallery") {
      const x = data.gallery.find((g) => g.id === id);
      if (!x) return;
      setTitleEn(x.title.en); setTitleAr(x.title.ar);
      setSubEn(x.caption.en); setSubAr(x.caption.ar);
      setImageUrl(x.media_url); setCategoryField(x.category); setSlug(x.event_date);
    } else if (col === "sponsors") {
      const x = data.sponsors.find((s) => s.id === id);
      if (!x) return;
      setTitleEn(x.business_name); setTitleAr(x.category);
      setSubEn(x.tagline.en); setSubAr(x.tagline.ar);
      setBodyEn(x.cta_label.en); setBodyAr(x.cta_label.ar);
      setImageUrl(x.logo_url); setExtraUrl(x.destination_url);
      setPrice(String(x.monthly_fee_cad)); setCategoryField(x.tier);
    } else if (col === "study_packs") {
      const x = data.studyPacks.find((s) => s.id === id);
      if (!x) return;
      setTitleEn(x.title.en); setTitleAr(x.title.ar);
      setSubEn(x.description.en); setSubAr(x.description.ar);
      setPrice(String(x.price_cad)); setCategoryField(x.target_track);
    } else if (col === "arcade_games") {
      const x = data.arcadeGames.find((g) => g.id === id);
      if (!x) return;
      setTitleEn(x.title_en); setTitleAr(x.title_ar);
      setSubEn(x.description_en); setSubAr(x.description_ar);
      setExtraUrl(x.embed_url); setImageUrl(x.thumbnail_url);
      setCategoryField(x.category); setSlug(x.age_range);
    }
  };

  const startNew = () => {
    const nid = `new-${Date.now()}`;
    setSelectedId(nid);
    setTitleEn(""); setTitleAr(""); setSubEn(""); setSubAr(""); setBodyEn(""); setBodyAr("");
    setSlug(`item-${Date.now().toString().slice(-4)}`);
    setImageUrl(brand.media_assets[3]?.url ?? "/assets/bcea/events/community-food-drive.jpg");
    setExtraUrl(collection === "arcade_games" ? "https://cleanarcade.com/embed/aquario" : "/sponsors");
    setPrice(collection === "sponsors" ? "150" : "12");
    setCategoryField(collection === "arcade_games" ? "arabic" : collection === "sponsors" ? "silver" : collection === "gallery" ? "classroom" : "academy_news");
  };

  const saveWithState = (status: PublishStatus) => {
    const id = selectedId || `item-${Date.now()}`;
    const now = new Date().toISOString();
    const pubAt = status === "scheduled" ? new Date(scheduleDate).toISOString() : null;

    if (collection === "news") {
      const prev = data.articles.find((a) => a.id === id);
      const item: CmsArticle = {
        id,
        slug: slug || `story-${Date.now()}`,
        title: { en: titleEn || "Untitled Story", ar: titleAr || titleEn || "خبر جديد" },
        excerpt: { en: subEn || "Academy update.", ar: subAr || subEn || "تحديث من الأكاديمية." },
        body_markdown: { en: bodyEn || subEn || "Full story.", ar: bodyAr || subAr || "تفاصيل الخبر." },
        category: (["academy_news", "student_spotlight", "bc_credit_updates", "community_events"].includes(categoryField) ? categoryField : "academy_news") as CmsArticle["category"],
        reading_time_minutes: prev?.reading_time_minutes ?? 3,
        featured_image_url: imageUrl,
        is_featured: prev?.is_featured ?? false,
        status,
        publish_at: pubAt,
        published_at: prev?.published_at ?? null,
        updated_at: now,
      };
      data.upsertArticle(item, status, author, pubAt);
    } else if (collection === "pages") {
      const prev = data.pages.find((p) => p.id === id) ?? data.pages[0];
      const item: CmsHeroPageConfig = {
        ...prev,
        headline: { en: titleEn || prev.headline.en, ar: titleAr || prev.headline.ar },
        subheadline: { en: subEn || prev.subheadline.en, ar: subAr || prev.subheadline.ar },
        announcement_pill: { en: bodyEn || prev.announcement_pill.en, ar: bodyAr || prev.announcement_pill.ar },
        status,
        publish_at: pubAt,
        updated_at: now,
      };
      data.upsertPage(item, status, author, pubAt);
    } else if (collection === "programs") {
      const prev = data.programs.find((p) => p.id === id) ?? data.programs[0];
      const item: CmsProgramItem = {
        ...prev,
        title: { en: titleEn || prev.title.en, ar: titleAr || prev.title.ar },
        summary: { en: subEn || prev.summary.en, ar: subAr || prev.summary.ar },
        credential: { en: bodyEn || prev.credential.en, ar: bodyAr || prev.credential.ar },
        image: imageUrl || prev.image,
        status,
        publish_at: pubAt,
        updated_at: now,
      };
      data.upsertProgram(item, status, author, pubAt);
    } else if (collection === "gallery") {
      const item: CmsGalleryItem = {
        id,
        title: { en: titleEn || "Campus Moment", ar: titleAr || titleEn || "لقطة من الحرم" },
        caption: { en: subEn || "Verified BCEA campus photo.", ar: subAr || subEn || "صورة معتمدة من الحرم." },
        category: (["graduation", "classroom", "ramadan_eid", "cultural_showcase", "student_art"].includes(categoryField) ? categoryField : "classroom") as CmsGalleryItem["category"],
        media_url: imageUrl,
        event_date: /^\d{4}-\d{2}-\d{2}$/.test(slug) ? slug : new Date().toISOString().slice(0, 10),
        media_consent_verified: true,
        status,
        publish_at: pubAt,
        updated_at: now,
      };
      data.upsertGallery(item, status, author, pubAt);
    } else if (collection === "sponsors") {
      const prev = data.sponsors.find((s) => s.id === id);
      const tier = (["bronze", "silver", "gold"].includes(categoryField) ? categoryField : "silver") as CmsSponsorCampaign["tier"];
      const item: CmsSponsorCampaign = {
        id,
        business_name: titleEn || "New Surrey Community Partner",
        category: titleAr || "Local Business",
        tier,
        tagline: { en: subEn || "Proud supporter of BCEA.", ar: subAr || "داعم فخور للأكاديمية." },
        cta_label: { en: bodyEn || "Visit Partner", ar: bodyAr || "زيارة الشريك" },
        destination_url: extraUrl || "/sponsors",
        logo_url: imageUrl || "/assets/bcea/logos/bcea-crest.png",
        allowed_zones:
          tier === "gold"
            ? ["homepage_partner_ribbon", "newsroom_native_card", "interactive_result_spotlight", "newsletter_presented_by", "calendar_event_spotlight", "partner_directory"]
            : tier === "silver"
              ? ["homepage_partner_ribbon", "newsroom_native_card", "interactive_result_spotlight", "partner_directory"]
              : ["partner_directory"],
        start_date: prev?.start_date ?? "2026-09-01",
        end_date: prev?.end_date ?? "2027-06-30",
        monthly_fee_cad: Number(price) || 150,
        impressions_count: prev?.impressions_count ?? 0,
        clicks_count: prev?.clicks_count ?? 0,
        status,
        publish_at: pubAt,
        updated_at: now,
      };
      data.upsertSponsor(item, status, author, pubAt);
    } else if (collection === "study_packs") {
      const fee = Math.max(0, Number(price) || 0);
      const item: CmsStudyPack = {
        id,
        title: { en: titleEn || "Arabic Study Pack", ar: titleAr || titleEn || "حزمة دراسية" },
        description: { en: subEn || "Digital study guide.", ar: subAr || subEn || "دليل دراسي رقمي." },
        resource_type: fee === 0 ? "free_lead_magnet" : "paid_study_pack",
        price_cad: fee,
        target_track: (["k12_arabic", "bc_credit", "islamic_studies", "adult_arabic"].includes(categoryField) ? categoryField : "k12_arabic") as CmsStudyPack["target_track"],
        status,
        publish_at: pubAt,
        updated_at: now,
      };
      data.upsertStudyPack(item, status, author, pubAt);
    } else if (collection === "arcade_games") {
      const item: CleanArcadeGame = {
        id,
        title_en: titleEn || "New Educational Game",
        title_ar: titleAr || titleEn || "لعبة تعليمية جديدة",
        description_en: subEn || "Safe educational game hosted on CleanArcade.com.",
        description_ar: subAr || "لعبة تعليمية آمنة عبر CleanArcade.com.",
        category: (["arabic", "islamic", "math"].includes(categoryField) ? categoryField : "arabic") as ArcadeCategory,
        embed_url: extraUrl || "https://cleanarcade.com/embed/aquario",
        thumbnail_url: imageUrl,
        age_range: slug || "Ages 6–12",
        is_featured: true,
        status,
        publish_at: pubAt,
        updated_at: now,
      };
      data.upsertArcadeGame(item, status, author, pubAt);
    }

    setScheduleOpen(false);
    flash(
      status === "published"
        ? "Saved & Published live to the public website!"
        : status === "scheduled"
          ? `Scheduled for ${scheduleDate.replace("T", " ")}!`
          : "Saved privately as Draft.",
    );
  };

  const isDedicatedNoCode = ["hero_slides", "marquee", "grades", "sponsor_plans", "settings"].includes(collection);

  return (
    <AdminShell
      requiredPermission="cms:manage"
      title={{ en: "100% No-Code Site & Content Studio", ar: "استوديو إدارة الموقع والمحتوى بدون كود" }}
      subtitle={{
        en: "Edit Hero Carousel Slides, Grades, Sponsor & Support Plans, School Stories, Games, Header & Footer without touching code.",
        ar: "تحكم كامل في صور الواجهة، الصفوف، باقات الرعاية والدعم، أخبار المدرسة، الألعاب، والقوائم والتذييل.",
      }}
    >
      {toast && (
        <div role="status" className="rounded-2xl border border-emerald/30 bg-emerald-50 px-5 py-3 text-sm font-bold text-emerald">
          {toast}
        </div>
      )}

      {/* Collection Tabs + Audit Trail */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {COLLECTIONS.map((c) => (
            <button
              key={c.key}
              type="button"
              onClick={() => {
                setCollection(c.key);
                setStatusFilter("all");
                setSelectedId("");
              }}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${
                collection === c.key
                  ? "border-nile bg-nile text-white"
                  : "border-sand bg-surface text-ink-2 hover:border-gold hover:text-nile"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        <Link
          href="/admin/users"
          className="inline-flex h-9 items-center gap-1.5 rounded-full border border-sand bg-surface px-4 text-xs font-semibold text-nile hover:border-gold"
        >
          <History className="size-3.5 text-teal" />
          Global Audit Log →
        </Link>
      </div>

      {/* Dedicated No-Code Visual Editors */}
      {collection === "hero_slides" && <HeroSlidesEditor author={author} onSaved={flash} />}
      {collection === "marquee" && <MarqueeControlsPanel />}
      {collection === "grades" && <GradesEditor author={author} onSaved={flash} />}
      {collection === "sponsor_plans" && <SponsorPlansEditor author={author} onSaved={flash} />}
      {collection === "settings" && <HeaderFooterEditor author={author} onSaved={flash} />}

      {/* 3-State Publishable Content Split-Screen Studio */}
      {!isDedicatedNoCode && (
        <div className="grid gap-6 lg:grid-cols-[310px_1fr]">
          <div className="card flex flex-col p-4">
            <div className="flex items-center justify-between gap-2 pb-3">
              <div className="flex flex-wrap gap-1">
                {(["all", "published", "scheduled", "draft"] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`rounded-full px-2.5 py-1 text-[0.68rem] font-bold capitalize ${
                      statusFilter === st ? "bg-gold text-nile" : "bg-sand-50 text-ink-2"
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
              {collection !== "pages" && collection !== "programs" && (
                <button
                  type="button"
                  onClick={startNew}
                  className="inline-flex size-8 items-center justify-center rounded-full bg-nile text-white hover:bg-gold hover:text-nile"
                  title="Create new item"
                >
                  <Plus className="size-4" />
                </button>
              )}
            </div>

            <div className="max-h-[540px] space-y-2 overflow-y-auto">
              {filteredItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => loadItem(collection, item.id)}
                  className={`w-full rounded-2xl border p-3.5 text-start transition ${
                    selectedId === item.id ? "border-gold bg-gold-100/40" : "border-sand bg-surface hover:border-gold/60"
                  }`}
                >
                  <StatusBadge status={item.status} publishAt={item.publish_at} />
                  <p className="mt-2 line-clamp-2 text-sm font-bold text-nile">{item.title}</p>
                  <p className="mt-0.5 text-[0.7rem] text-ink-2">{item.subtitle}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="card flex flex-col justify-between p-6">
            {!selectedId ? (
              <div className="flex flex-1 flex-col items-center justify-center py-16 text-center">
                <FileEdit className="size-10 text-gold" />
                <p className="mt-3 font-display text-lg font-bold text-nile">
                  {t("Select an item on the left or click + to create", "اختر عنصراً من القائمة أو اضغط + للإضافة")}
                </p>
                {collection === "news" && (
                  <p className="mt-2 max-w-md text-xs leading-relaxed text-ink-2">
                    Tip: Publish a School Story here whenever you want a &ldquo;Read more&rdquo; link from the MailerLite School Newsletter (`https://bcegyptianacademy.org/news?story=your-slug`).
                  </p>
                )}
              </div>
            ) : (
              <div className="space-y-5">
                {collection === "news" && (
                  <div className="rounded-xl border border-teal/25 bg-teal-50/50 px-4 py-2.5 text-xs text-nile">
                    <strong>School Stories (Optional · /news):</strong> Published stories appear below the MailerLite School Newsletter archive and can be linked directly with <code className="font-mono text-teal">/news?story={slug || "your-slug"}</code>.
                  </div>
                )}
                {/* 3-State Workflow Toolbar */}
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-sand bg-canvas p-3">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-nile">
                    <Globe className="size-4 text-gold" /> Bilingual EN / AR Editor
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    <button type="button" onClick={() => saveWithState("draft")} className="inline-flex h-9 items-center gap-1.5 rounded-full border border-sand bg-surface px-4 text-xs font-bold text-nile hover:border-nile">
                      <Save className="size-3.5" /> Save Draft
                    </button>
                    <button type="button" onClick={() => setScheduleOpen((v) => !v)} className="inline-flex h-9 items-center gap-1.5 rounded-full border border-gold bg-gold-100 px-4 text-xs font-bold text-nile hover:bg-gold">
                      <CalendarClock className="size-3.5" /> Schedule
                    </button>
                    <button type="button" onClick={() => saveWithState("published")} className="inline-flex h-9 items-center gap-1.5 rounded-full bg-emerald px-4 text-xs font-bold text-white hover:bg-emerald-600">
                      <Send className="size-3.5" /> Save &amp; Publish Live
                    </button>
                    {collection !== "pages" && collection !== "programs" && (
                      <button
                        type="button"
                        onClick={() => {
                          data.deleteCmsItem(collection, selectedId, titleEn || selectedId, author);
                          setSelectedId("");
                          flash("Item removed.");
                        }}
                        className="inline-flex size-9 items-center justify-center rounded-full border border-danger/30 text-danger hover:bg-danger-50"
                        title="Delete"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    )}
                  </div>
                </div>

                {scheduleOpen && (
                  <div className="flex flex-wrap items-end gap-3 rounded-2xl border border-gold bg-gold-100/50 p-4">
                    <div className="flex-1">
                      <label className="mb-1 block text-xs font-bold text-nile">Schedule Publish Date &amp; Time (PST)</label>
                      <input type="datetime-local" value={scheduleDate} onChange={(e) => setScheduleDate(e.target.value)} className="h-10 w-full rounded-xl border border-sand bg-surface px-3 text-sm" />
                    </div>
                    <button type="button" onClick={() => saveWithState("scheduled")} className="h-10 rounded-full bg-nile px-5 text-xs font-bold text-white">Confirm Schedule</button>
                  </div>
                )}

                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-nile">{collection === "sponsors" ? "Business Name" : "Title (English)"}</label>
                    <input value={titleEn} onChange={(e) => setTitleEn(e.target.value)} className="w-full rounded-xl border border-sand bg-surface px-3.5 py-2.5 text-sm" />
                  </div>
                  <div dir="rtl">
                    <label className="mb-1 block text-xs font-bold text-nile">{collection === "sponsors" ? "Category (الفئة)" : "العنوان (العربية)"}</label>
                    <input value={titleAr} onChange={(e) => setTitleAr(e.target.value)} className="w-full rounded-xl border border-sand bg-surface px-3.5 py-2.5 text-sm" />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-nile">Summary / Excerpt (EN)</label>
                    <textarea rows={3} value={subEn} onChange={(e) => setSubEn(e.target.value)} className="w-full rounded-xl border border-sand bg-surface px-3.5 py-2.5 text-sm" />
                  </div>
                  <div dir="rtl">
                    <label className="mb-1 block text-xs font-bold text-nile">الملخص (العربية)</label>
                    <textarea rows={3} value={subAr} onChange={(e) => setSubAr(e.target.value)} className="w-full rounded-xl border border-sand bg-surface px-3.5 py-2.5 text-sm" />
                  </div>
                  {(collection === "news" || collection === "pages" || collection === "programs" || collection === "sponsors") && (
                    <>
                      <div>
                        <label className="mb-1 block text-xs font-bold text-nile">Body / CTA (EN)</label>
                        <textarea rows={4} value={bodyEn} onChange={(e) => setBodyEn(e.target.value)} className="w-full rounded-xl border border-sand bg-surface px-3.5 py-2.5 text-sm" />
                      </div>
                      <div dir="rtl">
                        <label className="mb-1 block text-xs font-bold text-nile">المحتوى الكامل (العربية)</label>
                        <textarea rows={4} value={bodyAr} onChange={(e) => setBodyAr(e.target.value)} className="w-full rounded-xl border border-sand bg-surface px-3.5 py-2.5 text-sm" />
                      </div>
                    </>
                  )}
                </div>

                {/* Metadata + Global Media Picker Button */}
                <div className="grid gap-4 border-t border-sand pt-4 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-nile">{collection === "arcade_games" ? "Age Range" : "SEO Slug / Date"}</label>
                    <input value={slug} onChange={(e) => setSlug(e.target.value)} className="w-full rounded-xl border border-sand bg-surface px-3 py-2 font-mono text-xs" />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-nile">{collection === "sponsors" ? "Tier (bronze/silver/gold)" : "Category / Track"}</label>
                    <input value={categoryField} onChange={(e) => setCategoryField(e.target.value)} className="w-full rounded-xl border border-sand bg-surface px-3 py-2 text-xs" />
                  </div>
                  {(collection === "sponsors" || collection === "study_packs") && (
                    <div>
                      <label className="mb-1 block text-xs font-bold text-nile">Price / Fee (CAD)</label>
                      <input type="number" value={price} onChange={(e) => setPrice(e.target.value)} className="w-full rounded-xl border border-sand bg-surface px-3 py-2 text-xs" />
                    </div>
                  )}
                  {(collection === "arcade_games" || collection === "sponsors") && (
                    <div className="sm:col-span-3">
                      <label className="mb-1 block text-xs font-bold text-nile">{collection === "arcade_games" ? "CleanArcade.com Embed URL" : "Partner Destination URL"}</label>
                      <input value={extraUrl} onChange={(e) => setExtraUrl(e.target.value)} className="w-full rounded-xl border border-sand bg-surface px-3 py-2 font-mono text-xs" />
                    </div>
                  )}
                  <div className="flex items-center gap-3 sm:col-span-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={imageUrl} alt="" className="size-14 rounded-xl border border-sand object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-nile">Featured / Thumbnail Image</p>
                      <p className="truncate font-mono text-[0.68rem] text-ink-2">{imageUrl}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setPickerOpen(true)}
                      className="inline-flex h-9 items-center gap-1.5 rounded-full bg-teal-50 px-4 text-xs font-bold text-teal hover:bg-teal hover:text-white"
                    >
                      <ImageIcon className="size-3.5" /> Open Media Library
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <MediaPickerModal
        open={pickerOpen}
        currentUrl={imageUrl}
        onSelect={setImageUrl}
        onClose={() => setPickerOpen(false)}
      />
    </AdminShell>
  );
}
