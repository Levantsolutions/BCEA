"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type {
  AcademicGradeLevel,
  AnalyticsRange,
  AnalyticsTelemetryEvent,
  BoardMeeting,
  CleanArcadeGame,
  CmsArticle,
  CmsCollectionKey,
  CmsGalleryItem,
  CmsHeroPageConfig,
  CmsProgramItem,
  CmsSponsorCampaign,
  CmsStudyPack,
  ContentAuditEntry,
  GranularAnalyticsSnapshot,
  HeroSlide,
  PublishStatus,
  Role,
  SadaqahTier,
  SchoolEventPlan,
  SocialLinkItem,
  SponsorTierPlan,
  TicketPriority,
  TicketStaffNote,
  TicketStatus,
  VisitorSupportTicket,
} from "@/types/bcea";
import type { CalendarEvent } from "@/lib/schemas";
import { CALENDAR_EVENTS } from "@/data/calendar";
import {
  SEED_ARCADE_GAMES,
  SEED_AUDIT_LOG,
  SEED_BOARD_MEETINGS,
  SEED_CMS_ARTICLES,
  SEED_CMS_GALLERY,
  SEED_CMS_PAGES,
  SEED_CMS_PROGRAMS,
  SEED_CMS_SPONSORS,
  SEED_CMS_STUDY_PACKS,
  SEED_EVENT_PLANS,
} from "@/data/seedEnterprise";
import {
  SEED_GRADE_LEVELS,
  SEED_HERO_SLIDES,
  SEED_SADAQAH_TIERS,
  SEED_SOCIAL_LINKS,
  SEED_SPONSOR_PLANS,
  SEED_SUPPORT_TICKETS,
} from "@/data/seedNoCode";
import { recordAuditEvent } from "@/lib/globalAuditLog";
import { containsLegacyCopy, sanitizeEmDashesDeep } from "@/lib/sanitizeCopy";

const STORE_KEY = "bcea_platform_data_v4";
const LEGACY_STORE_KEY = "bcea_platform_data_v3";

const LEGACY_SAMPLE_ARTICLE_IDS = new Set([
  "art-1",
  "art-2",
  "art-3",
  "art-4",
  "art-5",
  "art-6",
  "art-scheduled-1",
  "art-draft-1",
]);
const LEGACY_SAMPLE_SPONSOR_IDS = new Set(["sp-founding-gold", "sp-founding-silver"]);
const SEED_EVENT_IDS = new Set(SEED_EVENT_PLANS.map((e) => e.id));
const SEED_TICKET_IDS = new Set(SEED_SUPPORT_TICKETS.map((t) => t.ticketId));
const STALE_BOARD_MEMBER_RE = /Mervat|Nagat|Mona Malash|Hala Ahmed|Taher Morsi|Gihad Nassar|Fatma Taha/i;

function sanitizeBoardMeetings(meetings: BoardMeeting[] | undefined): BoardMeeting[] {
  if (!Array.isArray(meetings)) return [];
  return meetings.filter((m) => !STALE_BOARD_MEMBER_RE.test(JSON.stringify(m)));
}

type PersistedState = {
  heroSlides: HeroSlide[];
  gradeLevels: AcademicGradeLevel[];
  sponsorPlans: SponsorTierPlan[];
  sadaqahTiers: SadaqahTier[];
  socialLinks: SocialLinkItem[];
  articles: CmsArticle[];
  pages: CmsHeroPageConfig[];
  programs: CmsProgramItem[];
  gallery: CmsGalleryItem[];
  sponsors: CmsSponsorCampaign[];
  studyPacks: CmsStudyPack[];
  arcadeGames: CleanArcadeGame[];
  boardMeetings: BoardMeeting[];
  eventPlans: SchoolEventPlan[];
  publicCalendar: CalendarEvent[];
  tickets: VisitorSupportTicket[];
  auditLog: ContentAuditEntry[];
  telemetry: AnalyticsTelemetryEvent[];
};

const INITIAL_STATE: PersistedState = {
  heroSlides: SEED_HERO_SLIDES,
  gradeLevels: SEED_GRADE_LEVELS,
  sponsorPlans: SEED_SPONSOR_PLANS,
  sadaqahTiers: SEED_SADAQAH_TIERS,
  socialLinks: SEED_SOCIAL_LINKS,
  articles: SEED_CMS_ARTICLES,
  pages: SEED_CMS_PAGES,
  programs: SEED_CMS_PROGRAMS,
  gallery: SEED_CMS_GALLERY,
  sponsors: SEED_CMS_SPONSORS,
  studyPacks: SEED_CMS_STUDY_PACKS,
  arcadeGames: SEED_ARCADE_GAMES,
  boardMeetings: SEED_BOARD_MEETINGS,
  eventPlans: SEED_EVENT_PLANS,
  publicCalendar: CALENDAR_EVENTS,
  tickets: SEED_SUPPORT_TICKETS,
  auditLog: SEED_AUDIT_LOG,
  telemetry: [],
};

type AuthorMeta = { name: string; role: Role };

type PlatformDataContextValue = PersistedState & {
  setHeroSlides: (slides: HeroSlide[], author?: AuthorMeta) => void;
  setGradeLevels: (grades: AcademicGradeLevel[], author?: AuthorMeta) => void;
  setSponsorPlans: (plans: SponsorTierPlan[], author?: AuthorMeta) => void;
  setSadaqahTiers: (tiers: SadaqahTier[], author?: AuthorMeta) => void;
  setSocialLinks: (links: SocialLinkItem[], author?: AuthorMeta) => void;
  replaceImageUrlEverywhere: (oldUrl: string, newUrl: string) => void;
  findAssetUsages: (url: string) => string[];
  upsertArticle: (item: CmsArticle, action: PublishStatus, author: AuthorMeta, publishAt?: string | null) => void;
  upsertPage: (item: CmsHeroPageConfig, action: PublishStatus, author: AuthorMeta, publishAt?: string | null) => void;
  upsertProgram: (item: CmsProgramItem, action: PublishStatus, author: AuthorMeta, publishAt?: string | null) => void;
  upsertGallery: (item: CmsGalleryItem, action: PublishStatus, author: AuthorMeta, publishAt?: string | null) => void;
  upsertSponsor: (item: CmsSponsorCampaign, action: PublishStatus, author: AuthorMeta, publishAt?: string | null) => void;
  upsertStudyPack: (item: CmsStudyPack, action: PublishStatus, author: AuthorMeta, publishAt?: string | null) => void;
  upsertArcadeGame: (item: CleanArcadeGame, action: PublishStatus, author: AuthorMeta, publishAt?: string | null) => void;
  deleteCmsItem: (collection: CmsCollectionKey, id: string, title: string, author: AuthorMeta) => void;
  upsertBoardMeeting: (meeting: BoardMeeting) => void;
  upsertEventPlan: (plan: SchoolEventPlan) => void;
  publishEventToPublic: (eventId: string, author: AuthorMeta) => void;
  createTicket: (
    input: Omit<VisitorSupportTicket, "ticketId" | "status" | "priority" | "staffNotes" | "createdAt" | "updatedAt">,
  ) => VisitorSupportTicket;
  updateTicket: (
    ticketId: string,
    patch: Partial<{ status: TicketStatus; priority: TicketPriority; assignedTo?: string }>,
  ) => void;
  addTicketNote: (
    ticketId: string,
    note: Omit<TicketStaffNote, "id" | "createdAt">,
  ) => void;
  recordTelemetry: (type: AnalyticsTelemetryEvent["type"], meta?: Record<string, string | number>) => void;
  getAnalyticsSnapshot: (range: AnalyticsRange) => GranularAnalyticsSnapshot;
  resetAllDemoData: () => void;
};

const PlatformDataContext = createContext<PlatformDataContextValue | null>(null);

function makeAudit(
  collection: CmsCollectionKey,
  item_id: string,
  item_title: string,
  status: PublishStatus | "deleted" | "event_synced",
  author: AuthorMeta,
  note?: string,
): ContentAuditEntry {
  const actionMap = {
    draft: "saved_draft",
    scheduled: "scheduled",
    published: "published",
    deleted: "deleted",
    event_synced: "event_synced",
  } as const;
  const globalActionMap = {
    draft: "draft_saved",
    scheduled: "content_scheduled",
    published: "published_live",
    deleted: "deleted",
    event_synced: "event_published_to_calendar",
  } as const;
  recordAuditEvent({
    module: status === "event_synced" ? "events" : "cms",
    action: globalActionMap[status],
    summary: `[${collection}] ${item_title}${note ? ` · ${note}` : ""}`,
    actorName: author.name,
    actorRole: author.role,
    after: { collection, item_id, status },
  });
  return {
    id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    collection,
    item_id,
    item_title,
    action: actionMap[status],
    author_name: author.name,
    author_role: author.role,
    timestamp: new Date().toISOString(),
    note,
  };
}

export function PlatformDataProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PersistedState>(INITIAL_STATE);
  const hydratedRef = useRef(false);

  useEffect(() => {
    const id = window.setTimeout(() => {
      hydratedRef.current = true;
      try {
        const legacyRaw = localStorage.getItem(LEGACY_STORE_KEY);
        if (legacyRaw !== null) {
          localStorage.removeItem(LEGACY_STORE_KEY);
        }
        const raw = localStorage.getItem(STORE_KEY);
        const rawTickets = localStorage.getItem("bcea_support_tickets_v1");
        const savedTickets = rawTickets ? (JSON.parse(rawTickets) as VisitorSupportTicket[]) : null;

        if (raw || legacyRaw || savedTickets) {
          let parsed: Partial<PersistedState> = {};
          if (raw) {
            const cleanedParsed = sanitizeEmDashesDeep(JSON.parse(raw) as Partial<PersistedState>);
            parsed = {
              ...cleanedParsed,
              boardMeetings: sanitizeBoardMeetings(cleanedParsed.boardMeetings),
            };
          } else if (legacyRaw) {
            const legacy = sanitizeEmDashesDeep(JSON.parse(legacyRaw) as Partial<PersistedState>);
            const customTickets = Array.isArray(legacy.tickets)
              ? legacy.tickets.filter((t) => !SEED_TICKET_IDS.has(t.ticketId))
              : [];
            const customEvents = Array.isArray(legacy.eventPlans)
              ? legacy.eventPlans.filter((e) => !SEED_EVENT_IDS.has(e.id))
              : [];
            const customArticles = Array.isArray(legacy.articles)
              ? legacy.articles.filter((a) => !LEGACY_SAMPLE_ARTICLE_IDS.has(a.id))
              : [];
            const customSponsors = Array.isArray(legacy.sponsors)
              ? legacy.sponsors.filter((s) => !LEGACY_SAMPLE_SPONSOR_IDS.has(s.id))
              : [];
            parsed = {
              tickets: customTickets.length > 0 ? [...customTickets, ...SEED_SUPPORT_TICKETS] : SEED_SUPPORT_TICKETS,
              eventPlans: customEvents.length > 0 ? [...customEvents, ...SEED_EVENT_PLANS] : SEED_EVENT_PLANS,
              articles: customArticles,
              sponsors: customSponsors,
              boardMeetings: [],
            };
          }

          const cleanTickets = savedTickets ? sanitizeEmDashesDeep(savedTickets) : null;
          setState((prev) => {
            const nextState: PersistedState = {
              ...prev,
              ...parsed,
              tickets:
                cleanTickets && Array.isArray(cleanTickets) && cleanTickets.length > 0
                  ? cleanTickets
                  : parsed.tickets ?? prev.tickets,
              telemetry: [...(parsed.telemetry ?? []), ...prev.telemetry].slice(0, 600),
            };
            if (legacyRaw || containsLegacyCopy(raw) || containsLegacyCopy(rawTickets)) {
              try {
                localStorage.setItem(STORE_KEY, JSON.stringify(nextState));
                localStorage.setItem("bcea_support_tickets_v1", JSON.stringify(nextState.tickets));
              } catch {
                /* ignore */
              }
            }
            return nextState;
          });
        }
      } catch {
        /* ignore */
      }
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  const commit = useCallback((updater: (prev: PersistedState) => PersistedState) => {
    setState((prev) => {
      let base = prev;
      if (!hydratedRef.current && typeof window !== "undefined") {
        try {
          const raw = localStorage.getItem(STORE_KEY);
          if (raw) {
            base = { ...prev, ...sanitizeEmDashesDeep(JSON.parse(raw) as Partial<PersistedState>) };
          }
          const rawTickets = localStorage.getItem("bcea_support_tickets_v1");
          if (rawTickets) {
            const savedTickets = sanitizeEmDashesDeep(JSON.parse(rawTickets) as VisitorSupportTicket[]);
            if (Array.isArray(savedTickets) && savedTickets.length > 0) {
              base = { ...base, tickets: savedTickets };
            }
          }
          hydratedRef.current = true;
        } catch {
          /* ignore */
        }
      }
      const next = updater(base);
      try {
        localStorage.setItem(STORE_KEY, JSON.stringify(next));
        localStorage.setItem("bcea_support_tickets_v1", JSON.stringify(next.tickets));
      } catch {
        /* ignore */
      }
      return next;
    });
  }, []);

  const withStatus = <T extends { status: PublishStatus; publish_at?: string | null; published_at?: string | null; updated_at: string }>(
    item: T,
    status: PublishStatus,
    publishAt?: string | null,
  ): T => {
    const now = new Date().toISOString();
    return {
      ...item,
      status,
      publish_at: status === "scheduled" ? (publishAt ?? item.publish_at ?? now) : null,
      published_at: status === "published" ? (item.published_at ?? now) : item.published_at,
      updated_at: now,
    };
  };

  const setHeroSlides = useCallback(
    (heroSlides: HeroSlide[], author?: AuthorMeta) => {
      commit((prev) => ({
        ...prev,
        heroSlides,
        auditLog: author
          ? [makeAudit("hero_slides", "hero-slides", `Updated Hero Carousel (${heroSlides.length} slides)`, "published", author), ...prev.auditLog].slice(0, 60)
          : prev.auditLog,
      }));
    },
    [commit],
  );

  const setGradeLevels = useCallback(
    (gradeLevels: AcademicGradeLevel[], author?: AuthorMeta) => {
      commit((prev) => ({
        ...prev,
        gradeLevels,
        auditLog: author
          ? [makeAudit("grades", "grade-levels", `Updated Academic Grades (${gradeLevels.length} levels)`, "published", author), ...prev.auditLog].slice(0, 60)
          : prev.auditLog,
      }));
    },
    [commit],
  );

  const setSponsorPlans = useCallback(
    (sponsorPlans: SponsorTierPlan[], author?: AuthorMeta) => {
      commit((prev) => ({
        ...prev,
        sponsorPlans,
        auditLog: author
          ? [makeAudit("sponsor_plans", "sponsor-plans", `Updated Sponsorship Tiers (${sponsorPlans.length} plans)`, "published", author), ...prev.auditLog].slice(0, 60)
          : prev.auditLog,
      }));
    },
    [commit],
  );

  const setSadaqahTiers = useCallback(
    (sadaqahTiers: SadaqahTier[], author?: AuthorMeta) => {
      commit((prev) => ({
        ...prev,
        sadaqahTiers,
        auditLog: author
          ? [makeAudit("sadaqah", "sadaqah-tiers", `Updated School Support Tiers (${sadaqahTiers.length})`, "published", author), ...prev.auditLog].slice(0, 60)
          : prev.auditLog,
      }));
    },
    [commit],
  );

  const setSocialLinks = useCallback(
    (socialLinks: SocialLinkItem[], author?: AuthorMeta) => {
      commit((prev) => ({
        ...prev,
        socialLinks,
        auditLog: author
          ? [makeAudit("settings", "social-links", "Updated Footer Social Media Links", "published", author), ...prev.auditLog].slice(0, 60)
          : prev.auditLog,
      }));
    },
    [commit],
  );

  const replaceImageUrlEverywhere = useCallback(
    (oldUrl: string, newUrl: string) => {
      commit((prev) => ({
        ...prev,
        heroSlides: prev.heroSlides.map((s) => (s.image_url === oldUrl ? { ...s, image_url: newUrl } : s)),
        articles: prev.articles.map((a) => (a.featured_image_url === oldUrl ? { ...a, featured_image_url: newUrl } : a)),
        programs: prev.programs.map((p) => (p.image === oldUrl ? { ...p, image: newUrl } : p)),
        gallery: prev.gallery.map((g) => (g.media_url === oldUrl ? { ...g, media_url: newUrl } : g)),
        sponsors: prev.sponsors.map((s) => (s.logo_url === oldUrl ? { ...s, logo_url: newUrl } : s)),
        arcadeGames: prev.arcadeGames.map((g) => (g.thumbnail_url === oldUrl ? { ...g, thumbnail_url: newUrl } : g)),
      }));
    },
    [commit],
  );

  const findAssetUsages = useCallback(
    (url: string): string[] => {
      const places: string[] = [];
      state.heroSlides.forEach((s) => s.image_url === url && places.push(`Hero Slide: ${s.badge_en}`));
      state.articles.forEach((a) => a.featured_image_url === url && places.push(`News: ${a.title.en}`));
      state.programs.forEach((p) => p.image === url && places.push(`Program: ${p.shortTitle.en}`));
      state.gallery.forEach((g) => g.media_url === url && places.push(`Gallery: ${g.title.en}`));
      state.sponsors.forEach((s) => s.logo_url === url && places.push(`Sponsor: ${s.business_name}`));
      state.arcadeGames.forEach((g) => g.thumbnail_url === url && places.push(`Game: ${g.title_en}`));
      return places;
    },
    [state],
  );

  const upsertArticle = useCallback(
    (item: CmsArticle, status: PublishStatus, author: AuthorMeta, publishAt?: string | null) => {
      const updated = withStatus(item, status, publishAt);
      commit((prev) => ({
        ...prev,
        articles: prev.articles.some((x) => x.id === updated.id)
          ? prev.articles.map((x) => (x.id === updated.id ? updated : x))
          : [updated, ...prev.articles],
        auditLog: [makeAudit("news", updated.id, updated.title.en, status, author), ...prev.auditLog].slice(0, 60),
      }));
    },
    [commit],
  );

  const upsertPage = useCallback(
    (item: CmsHeroPageConfig, status: PublishStatus, author: AuthorMeta, publishAt?: string | null) => {
      const updated = withStatus(item, status, publishAt);
      commit((prev) => ({
        ...prev,
        pages: prev.pages.some((x) => x.id === updated.id)
          ? prev.pages.map((x) => (x.id === updated.id ? updated : x))
          : [updated, ...prev.pages],
        auditLog: [makeAudit("pages", updated.id, updated.title.en, status, author), ...prev.auditLog].slice(0, 60),
      }));
    },
    [commit],
  );

  const upsertProgram = useCallback(
    (item: CmsProgramItem, status: PublishStatus, author: AuthorMeta, publishAt?: string | null) => {
      const updated = withStatus(item, status, publishAt);
      commit((prev) => ({
        ...prev,
        programs: prev.programs.map((x) => (x.id === updated.id ? updated : x)),
        auditLog: [makeAudit("programs", updated.id, updated.title.en, status, author), ...prev.auditLog].slice(0, 60),
      }));
    },
    [commit],
  );

  const upsertGallery = useCallback(
    (item: CmsGalleryItem, status: PublishStatus, author: AuthorMeta, publishAt?: string | null) => {
      const updated = withStatus(item, status, publishAt);
      commit((prev) => ({
        ...prev,
        gallery: prev.gallery.some((x) => x.id === updated.id)
          ? prev.gallery.map((x) => (x.id === updated.id ? updated : x))
          : [updated, ...prev.gallery],
        auditLog: [makeAudit("gallery", updated.id, updated.title.en, status, author), ...prev.auditLog].slice(0, 60),
      }));
    },
    [commit],
  );

  const upsertSponsor = useCallback(
    (item: CmsSponsorCampaign, status: PublishStatus, author: AuthorMeta, publishAt?: string | null) => {
      const updated = withStatus(item, status, publishAt);
      commit((prev) => ({
        ...prev,
        sponsors: prev.sponsors.some((x) => x.id === updated.id)
          ? prev.sponsors.map((x) => (x.id === updated.id ? updated : x))
          : [updated, ...prev.sponsors],
        auditLog: [makeAudit("sponsors", updated.id, updated.business_name, status, author), ...prev.auditLog].slice(0, 60),
      }));
    },
    [commit],
  );

  const upsertStudyPack = useCallback(
    (item: CmsStudyPack, status: PublishStatus, author: AuthorMeta, publishAt?: string | null) => {
      const updated = withStatus(item, status, publishAt);
      commit((prev) => ({
        ...prev,
        studyPacks: prev.studyPacks.some((x) => x.id === updated.id)
          ? prev.studyPacks.map((x) => (x.id === updated.id ? updated : x))
          : [updated, ...prev.studyPacks],
        auditLog: [makeAudit("study_packs", updated.id, updated.title.en, status, author), ...prev.auditLog].slice(0, 60),
      }));
    },
    [commit],
  );

  const upsertArcadeGame = useCallback(
    (item: CleanArcadeGame, status: PublishStatus, author: AuthorMeta, publishAt?: string | null) => {
      const updated = withStatus(item, status, publishAt);
      commit((prev) => ({
        ...prev,
        arcadeGames: prev.arcadeGames.some((x) => x.id === updated.id)
          ? prev.arcadeGames.map((x) => (x.id === updated.id ? updated : x))
          : [updated, ...prev.arcadeGames],
        auditLog: [makeAudit("arcade_games", updated.id, updated.title_en, status, author), ...prev.auditLog].slice(0, 60),
      }));
    },
    [commit],
  );

  const deleteCmsItem = useCallback(
    (collection: CmsCollectionKey, id: string, title: string, author: AuthorMeta) => {
      commit((prev) => ({
        ...prev,
        articles: collection === "news" ? prev.articles.filter((x) => x.id !== id) : prev.articles,
        gallery: collection === "gallery" ? prev.gallery.filter((x) => x.id !== id) : prev.gallery,
        sponsors: collection === "sponsors" ? prev.sponsors.filter((x) => x.id !== id) : prev.sponsors,
        studyPacks: collection === "study_packs" ? prev.studyPacks.filter((x) => x.id !== id) : prev.studyPacks,
        arcadeGames: collection === "arcade_games" ? prev.arcadeGames.filter((x) => x.id !== id) : prev.arcadeGames,
        auditLog: [makeAudit(collection, id, title, "deleted", author), ...prev.auditLog].slice(0, 60),
      }));
    },
    [commit],
  );

  const upsertBoardMeeting = useCallback(
    (meeting: BoardMeeting) => {
      commit((prev) => ({
        ...prev,
        boardMeetings: prev.boardMeetings.some((m) => m.id === meeting.id)
          ? prev.boardMeetings.map((m) => (m.id === meeting.id ? meeting : m))
          : [meeting, ...prev.boardMeetings],
      }));
      recordAuditEvent({
        module: "board",
        action: meeting.is_published ? "minutes_published" : "board_meeting_created",
        summary: `${meeting.is_published ? "Published" : "Saved"} Board Meeting: ${meeting.title} (${meeting.meeting_date})`,
        after: { id: meeting.id, academic_year: meeting.academic_year, is_published: meeting.is_published },
      });
    },
    [commit],
  );

  const upsertEventPlan = useCallback(
    (plan: SchoolEventPlan) => {
      commit((prev) => ({
        ...prev,
        eventPlans: prev.eventPlans.some((e) => e.id === plan.id)
          ? prev.eventPlans.map((e) => (e.id === plan.id ? plan : e))
          : [plan, ...prev.eventPlans],
      }));
      recordAuditEvent({
        module: "events",
        action: "event_created",
        summary: `Saved School Event Plan: ${plan.title_en} (${plan.event_date})`,
        after: { id: plan.id, venue: plan.venue, target_attendance: plan.target_attendance },
      });
    },
    [commit],
  );

  const publishEventToPublic = useCallback(
    (eventId: string, author: AuthorMeta) => {
      commit((prev) => {
        const plan = prev.eventPlans.find((e) => e.id === eventId);
        if (!plan) return prev;
        const calEvent: CalendarEvent = {
          event_id: `evp-cal-${plan.id}`,
          title: { en: plan.title_en, ar: plan.title_ar },
          description: { en: plan.description_en, ar: plan.description_ar },
          category: "community_event",
          start_datetime: `${plan.event_date}T${plan.start_time}:00-08:00`,
          end_datetime: `${plan.event_date}T${plan.end_time}:00-08:00`,
          location: plan.venue,
        };
        const newsSlug = `event-${plan.id}`;
        const newsArticle: CmsArticle = {
          id: `art-evp-${plan.id}`,
          slug: newsSlug,
          title: { en: plan.title_en, ar: plan.title_ar },
          excerpt: { en: plan.description_en, ar: plan.description_ar },
          body_markdown: {
            en: `${plan.description_en}\n\nDate: ${plan.event_date} (${plan.start_time} – ${plan.end_time})\nVenue: ${plan.venue}\nTarget Attendance: ${plan.target_attendance} guests.`,
            ar: `${plan.description_ar}\n\nالتاريخ: ${plan.event_date}\nالمكان: ${plan.venue}`,
          },
          category: "community_events",
          reading_time_minutes: 2,
          featured_image_url: plan.cover_image,
          is_featured: false,
          status: "published",
          published_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          seo_slug: newsSlug,
          seo_description: plan.description_en,
        };
        return {
          ...prev,
          eventPlans: prev.eventPlans.map((e) => (e.id === eventId ? { ...e, published_to_public: true } : e)),
          publicCalendar: prev.publicCalendar.some((c) => c.event_id === calEvent.event_id)
            ? prev.publicCalendar.map((c) => (c.event_id === calEvent.event_id ? calEvent : c))
            : [calEvent, ...prev.publicCalendar],
          articles: prev.articles.some((a) => a.id === newsArticle.id)
            ? prev.articles.map((a) => (a.id === newsArticle.id ? newsArticle : a))
            : [newsArticle, ...prev.articles],
          auditLog: [
            makeAudit("news", newsArticle.id, plan.title_en, "event_synced", author, "Published to Public Calendar & Newsroom"),
            ...prev.auditLog,
          ].slice(0, 60),
        };
      });
    },
    [commit],
  );

  const recordTelemetry = useCallback(
    (type: AnalyticsTelemetryEvent["type"], meta?: Record<string, string | number>) => {
      if (typeof window === "undefined") return;
      const ev: AnalyticsTelemetryEvent = {
        id: `tel-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        type,
        path: window.location.pathname,
        locale: document.documentElement.lang === "ar" ? "ar" : "en",
        device: window.innerWidth < 768 ? "mobile" : "desktop",
        meta,
        ts: new Date().toISOString(),
      };
      commit((prev) => {
        let sponsors = prev.sponsors;
        if ((type === "ad_impression" || type === "ad_click") && meta?.sponsor_id) {
          sponsors = prev.sponsors.map((s) =>
            s.id === meta.sponsor_id
              ? {
                  ...s,
                  impressions_count: s.impressions_count + (type === "ad_impression" ? 1 : 0),
                  clicks_count: s.clicks_count + (type === "ad_click" ? 1 : 0),
                }
              : s,
          );
        }
        return { ...prev, sponsors, telemetry: [ev, ...prev.telemetry].slice(0, 500) };
      });
    },
    [commit],
  );

  const getAnalyticsSnapshot = useCallback(
    (range: AnalyticsRange): GranularAnalyticsSnapshot => {
      const mult = range === "today" ? 0.14 : range === "7d" ? 0.45 : range === "30d" ? 1 : 2.8;
      const liveViews = state.telemetry.filter((t) => t.type === "pageview").length;
      const liveArcade = state.telemetry.filter((t) => t.type === "arcade_launch").length;
      const liveWords = state.telemetry.filter((t) => t.type === "daily_word_share").length;
      const liveMatcher = state.telemetry.filter((t) => t.type === "matcher_complete").length;
      const liveTrivia = state.telemetry.filter((t) => t.type === "trivia_play").length;
      const liveNewsletter = state.telemetry.filter((t) => t.type === "newsletter_signup").length;

      const activeMrr = state.sponsors
        .filter((s) => s.status === "published")
        .reduce((acc, s) => acc + s.monthly_fee_cad, 0);

      const pageviews = Math.round(6420 * mult) + liveViews;
      const unique_visitors = Math.round(2840 * mult) + Math.min(liveViews, 1);

      const baseSeries =
        range === "today"
          ? ["9 AM", "11 AM", "1 PM", "3 PM", "5 PM", "7 PM"]
          : range === "7d"
            ? ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
            : ["Wk 1", "Wk 2", "Wk 3", "Wk 4", "Wk 5", "Wk 6"];
      const weights = [0.72, 0.85, 0.94, 1.18, 1.05, 1.32, 1.48];
      const timeseries = baseSeries.map((label, i) => ({
        label,
        visitors: Math.round((unique_visitors / baseSeries.length) * weights[i % weights.length]),
        sponsor_impressions: Math.round(((4200 * mult) / baseSeries.length) * weights[i % weights.length]),
        arcade_sessions: Math.round(((540 * mult + liveArcade) / baseSeries.length) * weights[i % weights.length]),
      }));

      return {
        range,
        pageviews,
        unique_visitors,
        avg_dwell_seconds: 214,
        bounce_rate_pct: 28.4,
        scroll_depth: { p25: 94, p50: 78, p75: 56, p100: 34 },
        locale_split: { en_pct: 64, ar_pct: 36 },
        device_split: { mobile_pct: 68, desktop_pct: 32 },
        interactive_metrics: {
          daily_word_shares: Math.round(312 * mult) + liveWords,
          matcher_completions: Math.round(186 * mult) + liveMatcher,
          trivia_plays: Math.round(428 * mult) + liveTrivia,
          arcade_sessions: Math.round(615 * mult) + liveArcade,
          arcade_avg_minutes: 8.4,
        },
        sponsor_zones: [
          { zone: "Homepage Marquee", impressions: Math.round(1840 * mult), clicks: Math.round(89 * mult), ctr_pct: 4.84 },
          { zone: "Newsroom Native", impressions: Math.round(1260 * mult), clicks: Math.round(54 * mult), ctr_pct: 4.29 },
          { zone: "Quiz Result Spotlight", impressions: Math.round(640 * mult), clicks: Math.round(39 * mult), ctr_pct: 6.09 },
          { zone: "Newsletter Header", impressions: Math.round(920 * mult), clicks: Math.round(62 * mult), ctr_pct: 6.74 },
          { zone: "Games Banner", impressions: Math.round(780 * mult) + liveArcade, clicks: Math.round(31 * mult), ctr_pct: 3.97 },
        ],
        revenue_cad: {
          sponsor_mrr: activeMrr,
          study_packs: Math.round(485 * mult),
          bulletin_listings: Math.round(275 * mult),
        },
        newsletter_sources: [
          { source: "Hero Quick Bar", signups: Math.round(142 * mult) + liveNewsletter, conversion_pct: 6.8 },
          { source: "60-Sec Matcher", signups: Math.round(94 * mult), conversion_pct: 14.2 },
          { source: "Newsroom Hub", signups: Math.round(78 * mult), conversion_pct: 5.4 },
          { source: "Free Study Packs", signups: Math.round(115 * mult), conversion_pct: 22.1 },
        ],
        registration_funnel: [
          { step: "Step 1 · Track", users: Math.round(210 * mult), dropoff_pct: 0 },
          { step: "Step 2 · Student", users: Math.round(176 * mult), dropoff_pct: 16.2 },
          { step: "Step 3 · Parent", users: Math.round(154 * mult), dropoff_pct: 12.5 },
          { step: "Step 4 · Submitted", users: Math.round(141 * mult), dropoff_pct: 8.4 },
        ],
        timeseries,
      };
    },
    [state.sponsors, state.telemetry],
  );

  const createTicket = useCallback(
    (
      input: Omit<VisitorSupportTicket, "ticketId" | "status" | "priority" | "staffNotes" | "createdAt" | "updatedAt">,
    ): VisitorSupportTicket => {
      const now = new Date().toISOString();
      const seq = 105 + Math.floor(Math.random() * 890);
      const ticket: VisitorSupportTicket = {
        ...input,
        ticketId: `BCEA-2027-${String(seq).padStart(4, "0")}`,
        status: "open",
        priority: input.topic === "BC High School Credit" || input.topic === "Sponsorship & Partners" ? "high" : "normal",
        assignedTo:
          input.topic === "Events & Bazaar"
            ? "Surrey Events Coordinator"
            : input.topic === "Sponsorship & Partners"
              ? "Web & Editorial Manager"
              : "Academy Super Admin",
        staffNotes: [],
        createdAt: now,
        updatedAt: now,
      };
      commit((prev) => ({
        ...prev,
        tickets: [ticket, ...prev.tickets],
      }));
      return ticket;
    },
    [commit],
  );

  const updateTicket = useCallback(
    (
      ticketId: string,
      patch: Partial<{ status: TicketStatus; priority: TicketPriority; assignedTo?: string }>,
    ) => {
      const now = new Date().toISOString();
      commit((prev) => ({
        ...prev,
        tickets: prev.tickets.map((tk) =>
          tk.ticketId === ticketId ? { ...tk, ...patch, updatedAt: now } : tk,
        ),
      }));
      recordAuditEvent({
        module: "tickets",
        action: patch.assignedTo ? "ticket_assigned" : "ticket_status_changed",
        summary: `Updated ticket ${ticketId}${patch.status ? ` → ${patch.status}` : ""}${patch.assignedTo ? ` (assigned to ${patch.assignedTo})` : ""}`,
        after: { ticketId, ...patch },
      });
    },
    [commit],
  );

  const addTicketNote = useCallback(
    (ticketId: string, note: Omit<TicketStaffNote, "id" | "createdAt">) => {
      const now = new Date().toISOString();
      const entry: TicketStaffNote = {
        ...note,
        id: `note-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        createdAt: now,
      };
      commit((prev) => ({
        ...prev,
        tickets: prev.tickets.map((tk) =>
          tk.ticketId === ticketId
            ? {
                ...tk,
                status: note.type === "reply" && tk.status === "open" ? "waiting_on_family" : tk.status,
                staffNotes: [...tk.staffNotes, entry],
                updatedAt: now,
              }
            : tk,
        ),
      }));
      recordAuditEvent({
        module: "tickets",
        action: "staff_reply_logged",
        summary: `Logged ${note.type === "reply" ? "staff reply" : "internal note"} on ticket ${ticketId}`,
        actorName: note.author,
        actorRole: note.role,
        after: { ticketId, noteType: note.type },
      });
    },
    [commit],
  );

  const resetAllDemoData = useCallback(() => {
    setState(INITIAL_STATE);
    try {
      localStorage.removeItem(STORE_KEY);
      localStorage.removeItem(LEGACY_STORE_KEY);
    } catch {
      /* ignore */
    }
  }, []);

  const value = useMemo(
    () => ({
      ...state,
      setHeroSlides,
      setGradeLevels,
      setSponsorPlans,
      setSadaqahTiers,
      setSocialLinks,
      replaceImageUrlEverywhere,
      findAssetUsages,
      upsertArticle,
      upsertPage,
      upsertProgram,
      upsertGallery,
      upsertSponsor,
      upsertStudyPack,
      upsertArcadeGame,
      deleteCmsItem,
      upsertBoardMeeting,
      upsertEventPlan,
      publishEventToPublic,
      createTicket,
      updateTicket,
      addTicketNote,
      recordTelemetry,
      getAnalyticsSnapshot,
      resetAllDemoData,
    }),
    [
      state,
      setHeroSlides,
      setGradeLevels,
      setSponsorPlans,
      setSadaqahTiers,
      setSocialLinks,
      replaceImageUrlEverywhere,
      findAssetUsages,
      upsertArticle,
      upsertPage,
      upsertProgram,
      upsertGallery,
      upsertSponsor,
      upsertStudyPack,
      upsertArcadeGame,
      deleteCmsItem,
      upsertBoardMeeting,
      upsertEventPlan,
      publishEventToPublic,
      createTicket,
      updateTicket,
      addTicketNote,
      recordTelemetry,
      getAnalyticsSnapshot,
      resetAllDemoData,
    ],
  );

  return <PlatformDataContext.Provider value={value}>{children}</PlatformDataContext.Provider>;
}

export function usePlatformData() {
  const ctx = useContext(PlatformDataContext);
  if (!ctx) throw new Error("usePlatformData must be used inside <PlatformDataProvider>");
  return ctx;
}
