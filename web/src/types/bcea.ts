/**
 * Synchronized TypeScript domain contracts for the BCEA 2027 Platform.
 * Mirrored in Python Pydantic v2 at `backend/app/models.py`.
 */
import type { BilingualText } from "@/lib/i18n/locale";
import type { AdZone, CalendarEvent, ProgramTrack, SponsorTier } from "@/lib/schemas";

// ---------------------------------------------------------------------------
// 1. RBAC & Authentication
// ---------------------------------------------------------------------------
export type Role =
  | "super_admin"
  | "website_manager"
  | "events_coordinator"
  | "board_member"
  | "custom";

export type GranularPermissionKey =
  | "homepage_layout"
  | "pages_menus"
  | "programs_grades"
  | "newsroom_newsletter"
  | "events_calendar"
  | "sponsors_support"
  | "tickets_inbox"
  | "board_portal"
  | "brand_media"
  | "theme_colors"
  | "seo_meta"
  | "site_text_faq"
  | "publishing"
  | "integrations_workflows"
  | "ai_connectors"
  | "analytics_reports"
  | "users_access"
  | "audit_log";

export type AdminPermission =
  | "analytics:read"
  | "analytics:export"
  | "cms:manage"
  | "events:manage"
  | "tickets:manage"
  | "integrations:manage"
  | "board:read"
  | "board:write"
  | "brand:manage"
  | "users:manage"
  | "audit:read";

export interface AdminUser {
  id: string;
  full_name: string;
  email: string;
  password: string; // Local demo auth; hashed server-side when connected to FastAPI
  role: Role;
  title: string;
  is_active: boolean;
  is_primary_admin?: boolean;
  must_change_password?: boolean;
  granular_permissions?: GranularPermissionKey[];
  created_at: string;
  last_login_at?: string | null;
}

export type GlobalAuditModule =
  | "cms"
  | "brand"
  | "seo"
  | "users"
  | "integrations"
  | "tickets"
  | "events"
  | "board";

export interface GlobalAuditEvent {
  id: string;
  module: GlobalAuditModule;
  action: string;
  summary: string;
  actorName: string;
  actorEmail: string;
  actorRole: string;
  timestamp: string;
  before?: Record<string, unknown>;
  after?: Record<string, unknown>;
}

// ---------------------------------------------------------------------------
// 2. CMS 3-State Publishing & Audit Log
// ---------------------------------------------------------------------------
export type PublishStatus = "draft" | "scheduled" | "published";

export type CmsCollectionKey =
  | "hero_slides"
  | "grades"
  | "marquee"
  | "news"
  | "pages"
  | "programs"
  | "gallery"
  | "sponsor_plans"
  | "sponsors"
  | "sadaqah"
  | "study_packs"
  | "arcade_games"
  | "settings";

export interface ContentAuditEntry {
  id: string;
  collection: CmsCollectionKey;
  item_id: string;
  item_title: string;
  action: "saved_draft" | "scheduled" | "published" | "unpublished" | "deleted" | "event_synced";
  author_name: string;
  author_role: Role;
  timestamp: string;
  note?: string;
}

export interface PublishableMeta {
  status: PublishStatus;
  publish_at?: string | null; // ISO timestamp for scheduled items
  published_at?: string | null;
  updated_at: string;
  seo_slug?: string;
  seo_description?: string;
}

// ---------------------------------------------------------------------------
// 3. Centralized Brand & Asset Library
// ---------------------------------------------------------------------------
export interface BrandMediaAsset {
  id: string;
  label: string;
  alt_en: string;
  alt_ar: string;
  url: string;
  folder: "logos" | "hero" | "gallery" | "campus" | "events" | "team" | "sponsors" | "games";
  tags: string[];
  added_at: string;
}

export interface MarqueeDisplayConfig {
  enabled: boolean;
  heightPreset: "compact" | "standard" | "showcase" | "large";
  logoHeightPx: number;
  cardScale: number;
  speedSeconds: number;
  pauseOnHover: boolean;
}

export interface FooterCreditConfig {
  enabled: boolean;
  labelEn: string;
  labelAr: string;
  agencyName: string;
  agencyUrl: string;
}

export interface SiteHeaderNavConfigItem {
  id: string;
  labelEn: string;
  labelAr: string;
  href: string;
  visible: boolean;
  order: number;
}

export interface SiteHeaderConfig {
  campusBadgeEn: string;
  campusBadgeAr: string;
  termStatusEn: string;
  termStatusAr: string;
  sponsorLinkLabelEn: string;
  sponsorLinkLabelAr: string;
  sponsorLinkUrl: string;
  showSponsorLink: boolean;
  loginLabelEn: string;
  loginLabelAr: string;
  primaryCtaLabelEn: string;
  primaryCtaLabelAr: string;
  primaryCtaUrl: string;
  navItems: SiteHeaderNavConfigItem[];
}

export interface SiteFooterLinkItem {
  id: string;
  labelEn: string;
  labelAr: string;
  href: string;
  accent?: boolean;
}

export interface SiteFooterColumnConfig {
  id: string;
  titleEn: string;
  titleAr: string;
  links: SiteFooterLinkItem[];
}

export interface SiteFooterConfig {
  missionEn: string;
  missionAr: string;
  addressEn: string;
  addressAr: string;
  contactEmail: string;
  contactPhone: string;
  socialHeadingEn: string;
  socialHeadingAr: string;
  columns: SiteFooterColumnConfig[];
  copyrightEn: string;
  copyrightAr: string;
  confidentialityLabelEn: string;
  confidentialityLabelAr: string;
  confidentialityUrl: string;
  privacyNoticeEn: string;
  privacyNoticeAr: string;
}

export interface SeoPageOverride {
  titleEn: string;
  titleAr: string;
  descriptionEn: string;
  descriptionAr: string;
  noindex: boolean;
}

export interface SeoMetaConfig {
  titleTemplateEn: string;
  titleTemplateAr: string;
  defaultDescriptionEn: string;
  defaultDescriptionAr: string;
  focusKeywords: string[];
  canonicalBaseUrl: string;
  ogImageUrl: string;
  pageOverrides: Record<string, SeoPageOverride>;
  schemaOrg: {
    officialName: string;
    foundingYear: string;
    streetAddress: string;
    locality: string;
    region: string;
    postalCode: string;
    lat: string;
    lng: string;
    sameAs: string[];
  };
}

export type WorkflowNodeCategory = "trigger" | "condition" | "action";
export type WorkflowPort = "out" | "yes" | "no";

export type WorkflowBlockType =
  // 11 TRIGGERS (WHEN) · 100% BCEA school operations, zero game triggers
  | "trigger_registration_submitted"
  | "trigger_ai_ticket_created"
  | "trigger_newsletter_subscribed"
  | "trigger_contact_submitted"
  | "trigger_career_submitted"
  | "trigger_sponsor_inquiry"
  | "trigger_news_published"
  | "trigger_event_published"
  | "trigger_page_opened"
  | "trigger_time_of_day"
  | "trigger_custom_webhook"
  // 7 CONDITIONS (IF)
  | "cond_program_track"
  | "cond_language"
  | "cond_ticket_topic"
  | "cond_newsletter_segment"
  | "cond_device"
  | "cond_country"
  | "cond_time_between"
  // 7 ACTIONS (THEN)
  | "action_email_admin"
  | "action_email_visitor"
  | "action_assign_ticket"
  | "action_summarize_ai"
  | "action_newsletter_webhook"
  | "action_publish_notice"
  | "action_custom_webhook";

export interface VisualWorkflowNode {
  id: string;
  blockType: WorkflowBlockType;
  category: WorkflowNodeCategory;
  label: string;
  x: number;
  y: number;
  config: Record<string, string>;
}

export interface VisualWorkflowEdge {
  id: string;
  sourceId: string;
  sourcePort: WorkflowPort;
  targetId: string;
}

export interface VisualWorkflow {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  updatedAt: string;
  nodes: VisualWorkflowNode[];
  edges: VisualWorkflowEdge[];
}

export interface IntegrationsConfig {
  useLiveLlmForAssistant: boolean;
  assistantSystemInstructions: string;
  activeAiProvider: "builtin" | "anthropic" | "openai" | "gemini" | "custom";
  ai: {
    anthropic: {
      enabled: boolean;
      apiKey: string;
      model: string;
      temperature: number;
      maxTokens: number;
    };
    openai: {
      enabled: boolean;
      apiKey: string;
      model: string;
      orgId: string;
      temperature: number;
      maxTokens: number;
    };
    gemini: {
      enabled: boolean;
      apiKey: string;
      model: string;
      temperature: number;
      maxTokens: number;
    };
    custom: {
      enabled: boolean;
      providerName: string;
      baseUrl: string;
      authHeader: string;
      apiKey: string;
      model: string;
      customHeadersJson: string;
    };
  };
  activeEmailProvider: "none" | "resend" | "emailjs";
  email: {
    resend: {
      enabled: boolean;
      apiKey: string;
      fromEmail: string;
      fromName: string;
      replyTo: string;
    };
    emailjs: {
      enabled: boolean;
      publicKey: string;
      serviceId: string;
      privateKey: string;
      templates: {
        registration: string;
        contact: string;
        ticketFollowUp: string;
        newsletterWelcome: string;
      };
    };
  };
  externalApis: {
    newsletterWebhookUrl: string;
    stripeStudyPacksUrl: string;
    stripeSadaqahUrl: string;
    netlifyAnalyticsSiteId: string;
    staffWebmailUrl: string;
    calendarIcsFeedPath: string;
  };
  workflows: Array<{
    id: string;
    title: string;
    description: string;
    trigger: string;
    action: string;
    enabled: boolean;
  }>;
  visualWorkflows: VisualWorkflow[];
}

export interface BrandLibraryConfig {
  logos: {
    main: string; // Light-bg horizontal official BCEA logo
    light: string; // Dark-bg horizontal official BCEA logo
    crest: string; // Square/stacked official BCEA crest
    favicon: string; // Browser favicon
  };
  colors: {
    primary: string; // BCEA Midnight Navy (#0B1F3A)
    secondary: string; // BCEA Deep Teal (#0D646B)
    leaf: string; // Alexandria Leaf (#6EB43F)
    accent: string; // Burnished Gold (#C6922C)
    emerald: string; // Oasis Emerald (#13735E)
    canvas: string; // Warm Alabaster (#FAF8F3)
    surface: string; // Pure Ivory White (#FFFFFF)
    sandstone: string; // Sandstone Hairline (#E6DFD1)
    ink: string; // Obsidian Charcoal (#141D26)
  };
  marquee: MarqueeDisplayConfig;
  headerConfig: SiteHeaderConfig;
  footerConfig: SiteFooterConfig;
  footerCredit: FooterCreditConfig;
  seoMeta: SeoMetaConfig;
  integrations: IntegrationsConfig;
  typography: {
    preset: "alexandrian_editorial" | "modern_executive" | "heritage_serif";
    voice_tagline_en: string;
    voice_tagline_ar: string;
  };
  /** Editable site tokens · never fabricated, editable live in Control Panel */
  siteTokens: {
    PRINCIPAL_NAME: string;
    TERM_DATES: string;
    TUITION_K12_ANNUAL: string;
    TUITION_BC_CREDIT: string;
    TUITION_ISLAMIC: string;
    TUITION_ADULT: string;
    CLASS_SCHEDULE_HOURS: string;
    NEXT_TERM_STATUS: string;
    ACADEMY_PHONE: string;
    CONTACT_EMAIL: string;
    SITE_MONTHLY_VISITS: string;
    NEWSLETTER_SUBSCRIBERS: string;
    NEWSLETTER_OPEN_RATE: string;
    FAMILIES_REACHED: string;
  };
  media_assets: BrandMediaAsset[];
}

// ---------------------------------------------------------------------------
// 4. Kids Educational Arcade (CleanArcade.com)
// ---------------------------------------------------------------------------
export type ArcadeCategory = "arabic" | "islamic" | "math";

export interface CleanArcadeGame extends PublishableMeta {
  id: string;
  title_en: string;
  title_ar: string;
  description_en: string;
  description_ar: string;
  category: ArcadeCategory;
  embed_url: string;
  thumbnail_url: string;
  age_range: string;
  is_featured: boolean;
}

// ---------------------------------------------------------------------------
// 5. CMS Content Collections
// ---------------------------------------------------------------------------
export interface CmsArticle extends PublishableMeta {
  id: string;
  slug: string;
  title: BilingualText;
  excerpt: BilingualText;
  body_markdown: BilingualText;
  category: "academy_news" | "student_spotlight" | "bc_credit_updates" | "community_events";
  reading_time_minutes: number;
  featured_image_url: string;
  is_featured: boolean;
  sponsor_override_id?: string | null;
}

export interface CmsHeroPageConfig extends PublishableMeta {
  id: string;
  slug: string;
  title: BilingualText;
  headline: BilingualText;
  subheadline: BilingualText;
  announcement_pill: BilingualText;
}

export interface CmsProgramItem extends PublishableMeta {
  id: ProgramTrack;
  badge: BilingualText;
  title: BilingualText;
  shortTitle: BilingualText;
  summary: BilingualText;
  ageOrGrade: BilingualText;
  focusAreas: BilingualText[];
  credential: BilingualText;
  image: string;
}

export interface CmsGalleryItem extends PublishableMeta {
  id: string;
  title: BilingualText;
  caption: BilingualText;
  category: "graduation" | "classroom" | "ramadan_eid" | "cultural_showcase" | "student_art";
  media_url: string;
  event_date: string;
  media_consent_verified: boolean;
}

export interface CmsSponsorCampaign extends PublishableMeta {
  id: string;
  business_name: string;
  category: string;
  tier: SponsorTier;
  tagline: BilingualText;
  cta_label: BilingualText;
  destination_url: string;
  logo_url: string;
  allowed_zones: AdZone[];
  start_date: string;
  end_date: string;
  monthly_fee_cad: number;
  impressions_count: number;
  clicks_count: number;
}

export interface CmsStudyPack extends PublishableMeta {
  id: string;
  title: BilingualText;
  description: BilingualText;
  resource_type: "free_lead_magnet" | "paid_study_pack";
  price_cad: number;
  target_track: "k12_arabic" | "bc_credit" | "islamic_studies" | "adult_arabic";
  stripe_checkout_url?: string | null;
}

// ---------------------------------------------------------------------------
// 6. Historical Board Members Portal
// ---------------------------------------------------------------------------
export type AttendanceStatus = "present" | "excused" | "absent";

export interface BoardAttendee {
  id: string;
  name: string;
  title: "President" | "Vice President" | "Treasurer" | "Secretary" | "Director" | "School Supervisor";
  status: AttendanceStatus;
}

export interface BoardResolution {
  id: string;
  code: string;
  motion: string;
  moved_by: string;
  seconded_by: string;
  outcome: "passed" | "tabled" | "defeated";
}

export interface BoardActionItem {
  id: string;
  title: string;
  owner: string;
  due_date: string;
  status: "open" | "in_progress" | "completed";
}

export interface BoardMeeting {
  id: string;
  academic_year: "2026–2027" | "2025–2026" | "2024–2025" | "Archive";
  title: string;
  meeting_date: string; // YYYY-MM-DD
  meeting_time: string;
  location: string;
  zoom_link?: string;
  quorum_required: number;
  attendees: BoardAttendee[];
  minutes: {
    call_to_order: string;
    previous_minutes_approval: string;
    principals_report: string;
    financial_sponsorship_update: string;
    adjournment: string;
  };
  resolutions: BoardResolution[];
  action_items: BoardActionItem[];
  is_published: boolean;
}

// ---------------------------------------------------------------------------
// 7. School Event Planner
// ---------------------------------------------------------------------------
export interface EventTask {
  id: string;
  phase: "pre_event" | "day_of" | "post_event";
  title: string;
  assignee: string;
  due_date: string;
  done: boolean;
}

export interface EventBudgetItem {
  id: string;
  category: string;
  description: string;
  kind: "expense" | "revenue";
  estimated_cad: number;
  actual_cad: number;
}

export interface BazaarVendorBooth {
  id: string;
  booth_number: string;
  vendor_name: string;
  category: string;
  fee_cad: number;
  paid: boolean;
}

export interface VolunteerShift {
  id: string;
  volunteer_name: string;
  role: "Registration Desk" | "Hospitality" | "Stage & AV" | "Kids Zone" | "Security & Parking";
  shift_time: string;
  confirmed: boolean;
}

export interface SchoolEventPlan {
  id: string;
  title_en: string;
  title_ar: string;
  description_en: string;
  description_ar: string;
  status: "planning" | "registration_open" | "completed";
  event_date: string; // YYYY-MM-DD
  start_time: string;
  end_time: string;
  venue: string;
  target_attendance: number;
  current_rsvps: number;
  cover_image: string;
  published_to_public: boolean;
  tasks: EventTask[];
  budget_items: EventBudgetItem[];
  vendor_booths: BazaarVendorBooth[];
  volunteer_shifts: VolunteerShift[];
}

// ---------------------------------------------------------------------------
// 8. Granular Analytics Snapshot
// ---------------------------------------------------------------------------
export type AnalyticsRange = "today" | "7d" | "30d" | "term" | "custom";

export interface AnalyticsTelemetryEvent {
  id: string;
  type:
    | "pageview"
    | "scroll_depth"
    | "daily_word_share"
    | "matcher_complete"
    | "trivia_play"
    | "arcade_launch"
    | "ad_impression"
    | "ad_click"
    | "newsletter_signup"
    | "registration_step"
    | "registration_complete";
  path: string;
  locale: "en" | "ar";
  device: "mobile" | "desktop";
  meta?: Record<string, string | number>;
  ts: string;
}

export interface GranularAnalyticsSnapshot {
  range: AnalyticsRange;
  pageviews: number;
  unique_visitors: number;
  avg_dwell_seconds: number;
  bounce_rate_pct: number;
  scroll_depth: { p25: number; p50: number; p75: number; p100: number };
  locale_split: { en_pct: number; ar_pct: number };
  device_split: { mobile_pct: number; desktop_pct: number };
  interactive_metrics: {
    daily_word_shares: number;
    matcher_completions: number;
    trivia_plays: number;
    arcade_sessions: number;
    arcade_avg_minutes: number;
  };
  sponsor_zones: Array<{
    zone: string;
    impressions: number;
    clicks: number;
    ctr_pct: number;
  }>;
  revenue_cad: {
    sponsor_mrr: number;
    study_packs: number;
    bulletin_listings: number;
  };
  newsletter_sources: Array<{ source: string; signups: number; conversion_pct: number }>;
  registration_funnel: Array<{ step: string; users: number; dropoff_pct: number }>;
  timeseries: Array<{ label: string; visitors: number; sponsor_impressions: number; arcade_sessions: number }>;
}

export interface HeroSlide {
  id: string;
  image_url: string;
  badge_en: string; // Minimal 3–5 word label
  badge_ar: string;
  order: number;
  active: boolean;
}

export interface AcademicGradeLevel {
  id: string;
  order: number;
  title_en: string;
  title_ar: string;
  age_label_en: string;
  age_label_ar: string;
  summary_en: string;
  summary_ar: string;
  highlights: BilingualText[];
  target_track: ProgramTrack;
  curriculum_tab: "k12_elementary" | "k12_middle" | "bc_high_school_credit" | "islamic_studies" | "adult_arabic";
  active: boolean;
}

export interface SponsorTierPlan {
  id: string;
  tier_key: string;
  name_en: string;
  name_ar: string;
  price_cad: number;
  interval: "monthly" | "annual";
  features: BilingualText[];
  highlighted: boolean;
  max_slots: number;
  cta_label_en: string;
  cta_label_ar: string;
  cta_url: string;
  active: boolean;
}

export interface SadaqahTier {
  id: string;
  title_en: string;
  title_ar: string;
  description_en: string;
  description_ar: string;
  suggested_cad: number;
  frequency: "one_time" | "monthly";
  payment_url: string;
  active: boolean;
}

export type SocialPlatform = "facebook" | "instagram" | "youtube" | "whatsapp" | "linkedin" | "x";

export interface SocialLinkItem {
  id: string;
  platform: SocialPlatform;
  label: string;
  handle: string;
  url: string;
  active: boolean;
}

export interface AdhanConfig {
  city: string;
  country: string;
  method: number; // 2 = ISNA, 3 = MWL, 4 = Umm al-Qura, 5 = Egyptian
  show_header_pill: boolean;
}

// ---------------------------------------------------------------------------
// 9. Public AI Assistant & Control Panel Visitor Support Tickets
// ---------------------------------------------------------------------------
export interface BotChatMessage {
  id: string;
  sender: "visitor" | "assistant";
  text: string;
  links?: { label: string; href: string }[];
  timestamp: string;
}

export interface TicketStaffNote {
  id: string;
  author: string;
  role: string;
  text: string;
  type: "reply" | "internal_note";
  createdAt: string;
}

export type TicketStatus = "open" | "in_progress" | "waiting_on_family" | "resolved";
export type TicketPriority = "normal" | "high";

export interface VisitorSupportTicket {
  ticketId: string;
  visitorName: string;
  visitorEmail: string;
  visitorPhone?: string;
  preferredLocale: "en" | "ar";
  topic: string;
  subject: string;
  question: string;
  sourcePage: string;
  chatTranscript: BotChatMessage[];
  status: TicketStatus;
  priority: TicketPriority;
  assignedTo?: string;
  staffNotes: TicketStaffNote[];
  createdAt: string;
  updatedAt: string;
}

export type PublicCalendarEvent = CalendarEvent;
