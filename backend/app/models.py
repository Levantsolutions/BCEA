"""Strictly typed Pydantic v2 domain, CMS, RBAC, Board Portal, Event Planner & Arcade contracts.

Mirrored in TypeScript at `web/src/types/bcea.ts` and `web/src/lib/schemas.ts`.
"""

from __future__ import annotations

from datetime import date, datetime
from enum import Enum
from typing import Literal, Optional

from pydantic import BaseModel, EmailStr, Field, HttpUrl


class Locale(str, Enum):
    EN = "en"
    AR = "ar"


class BilingualText(BaseModel):
    en: str = Field(..., min_length=1)
    ar: str = Field(..., min_length=1)


# --- 1. RBAC & AUTHENTICATION ---


class Role(str, Enum):
    SUPER_ADMIN = "super_admin"
    WEBSITE_MANAGER = "website_manager"
    EVENTS_COORDINATOR = "events_coordinator"
    BOARD_MEMBER = "board_member"


class AdminUser(BaseModel):
    id: str
    full_name: str = Field(..., min_length=2)
    email: EmailStr
    role: Role
    title: str
    is_active: bool = True
    created_at: datetime
    last_login_at: Optional[datetime] = None


# --- 2. CMS 3-STATE PUBLISHING & BRAND LIBRARY ---


class PublishStatus(str, Enum):
    DRAFT = "draft"
    SCHEDULED = "scheduled"
    PUBLISHED = "published"


class ContentAuditEntry(BaseModel):
    id: str
    collection: Literal["news", "pages", "programs", "gallery", "sponsors", "study_packs", "arcade_games"]
    item_id: str
    item_title: str
    action: Literal["saved_draft", "scheduled", "published", "unpublished", "deleted", "event_synced"]
    author_name: str
    author_role: Role
    timestamp: datetime
    note: Optional[str] = None


class BrandMediaAsset(BaseModel):
    id: str
    label: str
    url: str
    folder: Literal["logos", "campus", "events", "team"]
    tags: list[str] = Field(default_factory=list)
    added_at: datetime


class BrandLibraryConfig(BaseModel):
    logos: dict[str, str]
    colors: dict[str, str]
    typography: dict[str, str]
    media_assets: list[BrandMediaAsset] = Field(default_factory=list)


# --- 3. KIDS EDUCATIONAL ARCADE (CLEANARCADE.COM) ---


class CleanArcadeGame(BaseModel):
    id: str
    title_en: str
    title_ar: str
    description_en: str = ""
    description_ar: str = ""
    category: Literal["arabic", "islamic", "math"]
    embed_url: HttpUrl
    thumbnail_url: str
    age_range: str
    is_featured: bool = False
    status: PublishStatus = PublishStatus.PUBLISHED
    publish_at: Optional[datetime] = None
    published_at: Optional[datetime] = None


# --- 4. BOARD MEMBERS PORTAL ---


class BoardAttendee(BaseModel):
    id: str
    name: str
    title: Literal["President", "Vice President", "Treasurer", "Secretary", "Director", "School Supervisor"]
    status: Literal["present", "excused", "absent"]


class BoardResolution(BaseModel):
    id: str
    code: str
    motion: str
    moved_by: str
    seconded_by: str
    outcome: Literal["passed", "tabled", "defeated"]


class BoardActionItem(BaseModel):
    id: str
    title: str
    owner: str
    due_date: date
    status: Literal["open", "in_progress", "completed"]


class BoardMeeting(BaseModel):
    id: str
    academic_year: Literal["2026–2027", "2025–2026", "2024–2025", "Archive"]
    title: str
    meeting_date: date
    meeting_time: str
    location: str
    zoom_link: Optional[HttpUrl] = None
    quorum_required: int = Field(default=4, ge=1)
    attendees: list[BoardAttendee]
    minutes: dict[str, str]
    resolutions: list[BoardResolution] = Field(default_factory=list)
    action_items: list[BoardActionItem] = Field(default_factory=list)
    is_published: bool = True


# --- 5. SCHOOL EVENT PLANNER ---


class EventTask(BaseModel):
    id: str
    phase: Literal["pre_event", "day_of", "post_event"]
    title: str
    assignee: str
    due_date: date
    done: bool = False


class EventBudgetItem(BaseModel):
    id: str
    category: str
    description: str
    kind: Literal["expense", "revenue"]
    estimated_cad: float = Field(..., ge=0.0)
    actual_cad: float = Field(default=0.0, ge=0.0)


class BazaarVendorBooth(BaseModel):
    id: str
    booth_number: str
    vendor_name: str
    category: str
    fee_cad: float = Field(..., ge=0.0)
    paid: bool = False


class VolunteerShift(BaseModel):
    id: str
    volunteer_name: str
    role: Literal["Registration Desk", "Hospitality", "Stage & AV", "Kids Zone", "Security & Parking"]
    shift_time: str
    confirmed: bool = False


class SchoolEventPlan(BaseModel):
    id: str
    title_en: str
    title_ar: str
    description_en: str
    description_ar: str
    status: Literal["planning", "registration_open", "completed"]
    event_date: date
    start_time: str
    end_time: str
    venue: str
    target_attendance: int = Field(..., ge=1)
    current_rsvps: int = Field(default=0, ge=0)
    cover_image: str
    published_to_public: bool = False
    tasks: list[EventTask] = Field(default_factory=list)
    budget_items: list[EventBudgetItem] = Field(default_factory=list)
    vendor_booths: list[BazaarVendorBooth] = Field(default_factory=list)
    volunteer_shifts: list[VolunteerShift] = Field(default_factory=list)


# --- 6. INSTITUTIONAL & LEGACY PARITY MODELS ---


class FacultyMember(BaseModel):
    member_id: str
    full_name: str
    role_title: BilingualText
    department: Literal["leadership", "k12_arabic", "bc_credit", "islamic_studies", "adult_arabic"]
    bio: BilingualText
    credentials: list[str] = Field(default_factory=list)
    languages: list[str] = Field(default_factory=lambda: ["English", "Arabic"])
    photo_url: Optional[HttpUrl] = None
    display_order: int = 0


class CurriculumModule(BaseModel):
    module_id: str
    track: Literal["k12_elementary", "k12_middle", "bc_high_school_credit", "islamic_studies", "adult_arabic"]
    title: BilingualText
    summary: BilingualText
    learning_outcomes: list[BilingualText]
    recommended_age_or_grade: str
    downloadable_syllabus_url: Optional[HttpUrl] = None


class GalleryItem(BaseModel):
    item_id: str
    title: BilingualText
    caption: BilingualText
    category: Literal["graduation", "classroom", "ramadan_eid", "cultural_showcase", "student_art"]
    media_type: Literal["image", "video"] = "image"
    media_url: HttpUrl
    thumbnail_url: HttpUrl
    event_date: date
    media_consent_verified: bool = True


class CalendarEvent(BaseModel):
    event_id: str
    title: BilingualText
    description: BilingualText
    category: Literal["term_date", "bc_credit_exam", "holiday", "parent_meeting", "community_event"]
    start_datetime: datetime
    end_datetime: datetime
    location: str = "Invergarry Adult Education Centre, Surrey, BC"
    sponsor_id: Optional[str] = None


class StudentRegistrationApplication(BaseModel):
    application_id: str
    program_track: Literal["k12_arabic", "bc_high_school_credit", "islamic_studies", "adult_arabic"]
    student_full_name: str = Field(..., min_length=2)
    student_dob: date
    current_grade_or_level: str
    arabic_proficiency: Literal["beginner", "developing", "intermediate", "advanced"]
    guardian_full_name: Optional[str] = None
    email: EmailStr
    phone_number: str
    emergency_contact_name: str
    emergency_contact_phone: str
    has_siblings_enrolled: bool = False
    confidentiality_policy_accepted: Literal[True]
    media_photo_consent: bool = False
    newsletter_opt_in: bool = True
    submitted_at: datetime


class CareerApplication(BaseModel):
    applicant_id: str
    full_name: str = Field(..., min_length=2)
    email: EmailStr
    phone_number: str
    position_applied: str
    bc_teaching_certified: bool = False
    years_experience: int = Field(..., ge=0)
    resume_file_url: HttpUrl
    cover_note: str = Field(..., max_length=3000)
    submitted_at: datetime


class ContactInquiry(BaseModel):
    inquiry_id: str
    topic: Literal[
        "admissions",
        "bc_high_school_credit",
        "sponsorship_advertising",
        "careers_volunteering",
        "general_office",
    ]
    full_name: str = Field(..., min_length=2)
    email: EmailStr
    phone_number: Optional[str] = None
    message: str = Field(..., min_length=10, max_length=4000)
    preferred_locale: Locale = Locale.EN
    submitted_at: datetime


# --- 7. NEWSROOM, NEWSLETTER, ANALYTICS & MONETIZATION ---


class NewsArticle(BaseModel):
    slug: str
    title: BilingualText
    excerpt: BilingualText
    body_markdown: BilingualText
    category: Literal["academy_news", "student_spotlight", "bc_credit_updates", "community_events"]
    published_at: datetime
    reading_time_minutes: int = Field(..., ge=1)
    featured_image_url: HttpUrl
    is_featured: bool = False
    status: PublishStatus = PublishStatus.PUBLISHED
    publish_at: Optional[datetime] = None
    sponsor_override_id: Optional[str] = None


class NewsletterSubscriber(BaseModel):
    email: EmailStr
    full_name: Optional[str] = None
    preferred_locale: Locale = Locale.EN
    segments: list[Literal["parent_k12", "hs_credit_student", "adult_learner", "community_sponsor"]]
    source_widget: str
    consented_at: datetime


class DailyArabicWord(BaseModel):
    publish_date: date
    arabic_voweled: str
    transliteration: str
    english_meaning: str
    example_sentence: BilingualText
    cultural_note: BilingualText
    audio_url: Optional[HttpUrl] = None
    sponsor_id: Optional[str] = None


class SponsorTier(str, Enum):
    BRONZE = "bronze"
    SILVER = "silver"
    GOLD = "gold"


class AdZone(str, Enum):
    HOMEPAGE_RIBBON = "homepage_partner_ribbon"
    NEWSROOM_NATIVE = "newsroom_native_card"
    INTERACTIVE_RESULT = "interactive_result_spotlight"
    NEWSLETTER_HEADER = "newsletter_presented_by"
    CALENDAR_EVENT = "calendar_event_spotlight"
    DIRECTORY = "partner_directory"


class SponsorCampaign(BaseModel):
    sponsor_id: str
    business_name: str
    category: str
    tier: SponsorTier
    tagline: BilingualText
    cta_label: BilingualText
    destination_url: HttpUrl
    logo_url: HttpUrl
    allowed_zones: list[AdZone]
    start_date: date
    end_date: date
    is_active: bool = True
    monthly_fee_cad: float = Field(..., ge=0.0)
    impressions_count: int = Field(default=0, ge=0)
    clicks_count: int = Field(default=0, ge=0)

    @property
    def ctr_percent(self) -> float:
        return round((self.clicks_count / self.impressions_count) * 100, 2) if self.impressions_count else 0.0


class DigitalResourceProduct(BaseModel):
    product_id: str
    title: BilingualText
    description: BilingualText
    resource_type: Literal["free_lead_magnet", "paid_study_pack"]
    price_cad: float = Field(default=0.0, ge=0.0)
    target_track: Literal["k12_arabic", "bc_credit", "islamic_studies", "adult_arabic"]
    stripe_checkout_url: Optional[HttpUrl] = None
    preview_pdf_url: Optional[HttpUrl] = None


class CommunityBulletinListing(BaseModel):
    listing_id: str
    title: BilingualText
    description: BilingualText
    category: Literal["tutoring", "halal_food_catering", "family_services", "youth_sports", "bazaar_vendor"]
    contact_name: str
    contact_email: EmailStr
    contact_phone: Optional[str] = None
    listing_fee_cad: float = Field(default=25.0, ge=0.0)
    approved_by_admin: bool = False
    expires_on: date


class GranularAnalyticsSnapshot(BaseModel):
    range: Literal["today", "7d", "30d", "term", "custom"]
    pageviews: int
    unique_visitors: int
    avg_dwell_seconds: int
    bounce_rate_pct: float
    scroll_depth: dict[str, int]
    locale_split: dict[str, float]
    device_split: dict[str, float]
    interactive_metrics: dict[str, float]
    revenue_cad: dict[str, float]


# --- 9. MARQUEE DISPLAY & PUBLIC AI ASSISTANT SUPPORT TICKETS ---


class MarqueeDisplayConfig(BaseModel):
    enabled: bool = True
    heightPreset: Literal["compact", "standard", "showcase", "large"] = "standard"
    logoHeightPx: int = Field(default=40, ge=24, le=84)
    cardScale: float = Field(default=1.0, ge=0.75, le=1.5)
    speedSeconds: int = Field(default=32, ge=12, le=80)
    pauseOnHover: bool = True


class BotChatLink(BaseModel):
    label: str
    href: str


class BotChatMessage(BaseModel):
    id: str
    sender: Literal["visitor", "assistant"]
    text: str
    links: Optional[list[BotChatLink]] = None
    timestamp: str


class TicketStaffNote(BaseModel):
    id: str
    author: str
    role: str
    text: str
    type: Literal["reply", "internal_note"]
    createdAt: str


class VisitorSupportTicket(BaseModel):
    ticketId: str
    visitorName: str = Field(..., min_length=2)
    visitorEmail: EmailStr
    visitorPhone: Optional[str] = None
    preferredLocale: Literal["en", "ar"] = "en"
    topic: str
    subject: str
    question: str
    sourcePage: str = "/"
    chatTranscript: list[BotChatMessage] = Field(default_factory=list)
    status: Literal["open", "in_progress", "waiting_on_family", "resolved"] = "open"
    priority: Literal["normal", "high"] = "normal"
    assignedTo: Optional[str] = None
    staffNotes: list[TicketStaffNote] = Field(default_factory=list)
    createdAt: str
    updatedAt: str


class FooterCreditConfig(BaseModel):
    enabled: bool = True
    labelEn: str = "Developed & designed by"
    labelAr: str = "تم التصميم والتطوير بواسطة"
    agencyName: str = "Levant Digital Solutions"
    agencyUrl: str = "https://ldsolutions.ai"


class GlobalAuditEvent(BaseModel):
    id: str
    module: Literal["cms", "brand", "seo", "users", "integrations", "tickets", "events", "board"]
    action: str
    summary: str
    actorName: str
    actorEmail: str
    actorRole: str
    timestamp: str
    before: Optional[dict[str, object]] = None
    after: Optional[dict[str, object]] = None
