/**
 * Zod mirrors of the Python (Pydantic v2) domain contracts in
 * `backend/app/models.py`. Keep both files in lock-step: every field name,
 * literal and constraint here matches the Python source of truth.
 */
import { z } from "zod";

// ---------------------------------------------------------------------------
// Primitives
// ---------------------------------------------------------------------------
export const LocaleSchema = z.enum(["en", "ar"]);
export type LocaleCode = z.infer<typeof LocaleSchema>;

export const BilingualTextSchema = z.object({
  en: z.string().min(1),
  ar: z.string().min(1),
});

/** Accepts absolute http(s) URLs or site-relative paths (e.g. `/images/x.jpg`). */
const UrlOrPath = z.union([z.url({ protocol: /^https?$/ }), z.string().regex(/^\/[^\s]*$/)]);
const IsoDate = z.iso.date();
const IsoDateTime = z.iso.datetime({ offset: true });

/** North-American friendly phone validation (digits, spaces, +, -, (, ), .). */
export const PhoneSchema = z
  .string()
  .trim()
  .regex(/^\+?[\d\s().-]{7,20}$/, { message: "invalid_phone" });

// ---------------------------------------------------------------------------
// 1. Institutional & legacy parity
// ---------------------------------------------------------------------------
export const DepartmentSchema = z.enum(["leadership", "k12_arabic", "bc_credit", "islamic_studies", "adult_arabic"]);

export const FacultyMemberSchema = z.object({
  member_id: z.string(),
  full_name: z.string(),
  role_title: BilingualTextSchema,
  department: DepartmentSchema,
  bio: BilingualTextSchema,
  credentials: z.array(z.string()).default([]),
  languages: z.array(z.string()).default(["English", "Arabic"]),
  photo_url: UrlOrPath.nullable().optional(),
  display_order: z.number().int().default(0),
});
export type FacultyMember = z.infer<typeof FacultyMemberSchema>;

export const CurriculumTrackSchema = z.enum([
  "k12_elementary",
  "k12_middle",
  "bc_high_school_credit",
  "islamic_studies",
  "adult_arabic",
]);
export const CurriculumModuleSchema = z.object({
  module_id: z.string(),
  track: CurriculumTrackSchema,
  title: BilingualTextSchema,
  summary: BilingualTextSchema,
  learning_outcomes: z.array(BilingualTextSchema),
  recommended_age_or_grade: z.string(),
  downloadable_syllabus_url: UrlOrPath.nullable().optional(),
});
export type CurriculumModule = z.infer<typeof CurriculumModuleSchema>;

export const GalleryCategorySchema = z.enum(["graduation", "classroom", "ramadan_eid", "cultural_showcase", "student_art"]);
export const GalleryItemSchema = z.object({
  item_id: z.string(),
  title: BilingualTextSchema,
  caption: BilingualTextSchema,
  category: GalleryCategorySchema,
  media_type: z.enum(["image", "video"]).default("image"),
  media_url: UrlOrPath,
  thumbnail_url: UrlOrPath,
  event_date: IsoDate,
  media_consent_verified: z.boolean().default(true),
});
export type GalleryItem = z.infer<typeof GalleryItemSchema>;

export const CalendarCategorySchema = z.enum(["term_date", "bc_credit_exam", "holiday", "parent_meeting", "community_event"]);
export const CalendarEventSchema = z.object({
  event_id: z.string(),
  title: BilingualTextSchema,
  description: BilingualTextSchema,
  category: CalendarCategorySchema,
  start_datetime: IsoDateTime,
  end_datetime: IsoDateTime,
  location: z.string().default("Invergarry Adult Education Centre, Surrey, BC"),
  sponsor_id: z.string().nullable().optional(),
});
export type CalendarEvent = z.infer<typeof CalendarEventSchema>;

export const ProgramTrackSchema = z.enum(["k12_arabic", "bc_high_school_credit", "islamic_studies", "adult_arabic"]);
export type ProgramTrack = z.infer<typeof ProgramTrackSchema>;
export const ArabicProficiencySchema = z.enum(["beginner", "developing", "intermediate", "advanced"]);

export const RegistrationParentSchema = z.object({
  full_name: z.string().trim().min(2),
  relationship: z.string().trim().min(1),
  email: z.email(),
  phone_number: PhoneSchema,
});
export type RegistrationParent = z.infer<typeof RegistrationParentSchema>;

export const RegistrationOptionalParentSchema = z.object({
  full_name: z.string().trim().optional(),
  relationship: z.string().trim().optional(),
  email: z.string().trim().optional(),
  phone_number: z.string().trim().optional(),
});

export const RegistrationAddressSchema = z.object({
  street: z.string().trim().min(3),
  city: z.string().trim().min(2),
  province: z.string().trim().min(2),
  postal_code: z.string().trim().min(3).max(16),
});
export type RegistrationAddress = z.infer<typeof RegistrationAddressSchema>;

export const RegistrationPickupAdultSchema = z.object({
  full_name: z.string().trim().min(2),
  relationship: z.string().trim().min(1),
  phone_number: PhoneSchema,
});
export type RegistrationPickupAdult = z.infer<typeof RegistrationPickupAdultSchema>;

export const RegistrationChildSchema = z.object({
  full_name: z.string().trim().min(2),
  dob: IsoDate,
  program_track: ProgramTrackSchema,
  current_grade_or_level: z.string().trim().min(1),
  arabic_proficiency: ArabicProficiencySchema,
  school_attending: z.string().trim().max(120).optional(),
  medical_or_allergy_notes: z.string().trim().max(1000),
  no_known_medical_conditions: z.boolean(),
  photo_consent: z.enum(["yes", "no"]),
});
export type RegistrationChild = z.infer<typeof RegistrationChildSchema>;

export const MultiChildRegistrationSubmissionSchema = z
  .object({
    preferred_locale: LocaleSchema,
    parent1: RegistrationParentSchema,
    is_single_parent: z.boolean(),
    parent2: RegistrationOptionalParentSchema.nullable().optional(),
    address: RegistrationAddressSchema,
    pickup_adults: z.array(RegistrationPickupAdultSchema).length(2),
    children: z.array(RegistrationChildSchema).min(1),
    confidentiality_policy_accepted: z.literal(true),
    eces_waiver_accepted: z.literal(true),
    emergency_medical_consent: z.literal(true),
    payment_acknowledgment: z.literal(true),
    newsletter_opt_in: z.boolean(),
    company_website: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (!data.is_single_parent) {
      const p2 = RegistrationParentSchema.safeParse(data.parent2 ?? {});
      if (!p2.success) {
        for (const issue of p2.error.issues) {
          ctx.addIssue({
            code: "custom",
            path: ["parent2", ...issue.path],
            message: issue.message,
          });
        }
      }
    }
    data.children.forEach((child, idx) => {
      if (!child.no_known_medical_conditions && child.medical_or_allergy_notes.trim().length === 0) {
        ctx.addIssue({
          code: "custom",
          path: ["children", idx, "medical_or_allergy_notes"],
          message: "medical_notes_required",
        });
      }
    });
  });
export type MultiChildRegistrationSubmission = z.infer<typeof MultiChildRegistrationSubmissionSchema>;

export const StudentRegistrationApplicationSchema = z.object({
  application_id: z.string(),
  program_track: ProgramTrackSchema,
  student_full_name: z.string().trim().min(2),
  student_dob: IsoDate,
  current_grade_or_level: z.string().trim().min(1),
  arabic_proficiency: ArabicProficiencySchema,
  guardian_full_name: z.string().trim().nullable().optional(),
  email: z.email(),
  phone_number: PhoneSchema,
  emergency_contact_name: z.string().trim().min(2),
  emergency_contact_phone: PhoneSchema,
  has_siblings_enrolled: z.boolean().default(false),
  confidentiality_policy_accepted: z.literal(true),
  media_photo_consent: z.boolean().default(false),
  newsletter_opt_in: z.boolean().default(true),
  submitted_at: IsoDateTime,
});
export type StudentRegistrationApplication = z.infer<typeof StudentRegistrationApplicationSchema>;

/** Client payload: server assigns `application_id` and `submitted_at`. */
export const RegistrationSubmissionSchema = StudentRegistrationApplicationSchema.omit({
  application_id: true,
  submitted_at: true,
}).extend({
  school_attending: z.string().trim().max(120).optional(),
  sibling_names: z.string().trim().max(300).optional(),
});
export type RegistrationSubmission = z.infer<typeof RegistrationSubmissionSchema>;

export const CareerApplicationSchema = z.object({
  applicant_id: z.string(),
  full_name: z.string().trim().min(2),
  email: z.email(),
  phone_number: PhoneSchema,
  position_applied: z.string().min(1),
  bc_teaching_certified: z.boolean().default(false),
  years_experience: z.number().int().min(0),
  resume_file_url: UrlOrPath,
  cover_note: z.string().max(3000),
  submitted_at: IsoDateTime,
});
export type CareerApplication = z.infer<typeof CareerApplicationSchema>;

export const CareerSubmissionSchema = CareerApplicationSchema.omit({
  applicant_id: true,
  submitted_at: true,
  resume_file_url: true,
});
export type CareerSubmission = z.infer<typeof CareerSubmissionSchema>;

export const RESUME_MAX_BYTES = 5 * 1024 * 1024;
export const RESUME_MIME_TYPES = [
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/msword",
] as const;

export const ContactTopicSchema = z.enum([
  "admissions",
  "bc_high_school_credit",
  "sponsorship_advertising",
  "careers_volunteering",
  "general_office",
]);
export type ContactTopic = z.infer<typeof ContactTopicSchema>;

export const ContactInquirySchema = z.object({
  inquiry_id: z.string(),
  topic: ContactTopicSchema,
  full_name: z.string().trim().min(2),
  email: z.email(),
  phone_number: PhoneSchema.nullable().optional(),
  message: z.string().trim().min(10).max(4000),
  preferred_locale: LocaleSchema.default("en"),
  submitted_at: IsoDateTime,
});
export type ContactInquiry = z.infer<typeof ContactInquirySchema>;
export const ContactSubmissionSchema = ContactInquirySchema.omit({ inquiry_id: true, submitted_at: true });
export type ContactSubmission = z.infer<typeof ContactSubmissionSchema>;

export const ContactTicketSchema = z.object({
  topic: z.string().trim().min(1),
  full_name: z.string().trim().min(2),
  email: z.email(),
  phone_number: PhoneSchema.nullable().optional(),
  subject: z.string().trim().max(200).optional(),
  message: z.string().trim().min(10).max(4000),
  preferred_locale: LocaleSchema.default("en"),
  source_page: z.string().max(200).optional(),
  company_website: z.string().optional(),
});
export type ContactTicket = z.infer<typeof ContactTicketSchema>;

// ---------------------------------------------------------------------------
// 2. Newsroom, newsletter & interactive traffic
// ---------------------------------------------------------------------------
export const NewsCategorySchema = z.enum(["academy_news", "student_spotlight", "bc_credit_updates", "community_events"]);
export type NewsCategory = z.infer<typeof NewsCategorySchema>;

export const NewsArticleSchema = z.object({
  slug: z.string(),
  title: BilingualTextSchema,
  excerpt: BilingualTextSchema,
  body_markdown: BilingualTextSchema,
  category: NewsCategorySchema,
  published_at: IsoDateTime,
  reading_time_minutes: z.number().int().min(1),
  featured_image_url: UrlOrPath,
  is_featured: z.boolean().default(false),
  sponsor_override_id: z.string().nullable().optional(),
});
export type NewsArticle = z.infer<typeof NewsArticleSchema>;

export const SubscriberSegmentSchema = z.enum(["parent_k12", "hs_credit_student", "adult_learner", "community_sponsor"]);
export type SubscriberSegment = z.infer<typeof SubscriberSegmentSchema>;

export const NewsletterSubscriberSchema = z.object({
  email: z.email(),
  full_name: z.string().trim().nullable().optional(),
  preferred_locale: LocaleSchema.default("en"),
  segments: z.array(SubscriberSegmentSchema),
  source_widget: z.string().min(1),
  consented_at: IsoDateTime,
});
export type NewsletterSubscriber = z.infer<typeof NewsletterSubscriberSchema>;
export const NewsletterSubmissionSchema = NewsletterSubscriberSchema.omit({ consented_at: true }).extend({
  segments: z.array(SubscriberSegmentSchema).min(1),
});
export type NewsletterSubmission = z.infer<typeof NewsletterSubmissionSchema>;

export const NewsletterSubscribeSchema = z.object({
  email: z.email(),
  full_name: z.string().trim().max(120).nullable().optional(),
  preferred_locale: LocaleSchema.optional(),
  segments: z.array(SubscriberSegmentSchema).optional(),
  source_widget: z.string().max(120).optional(),
  company_website: z.string().optional(),
});
export type NewsletterSubscribe = z.infer<typeof NewsletterSubscribeSchema>;

export const DailyArabicWordSchema = z.object({
  publish_date: IsoDate,
  arabic_voweled: z.string(),
  transliteration: z.string(),
  english_meaning: z.string(),
  example_sentence: BilingualTextSchema,
  cultural_note: BilingualTextSchema,
  audio_url: UrlOrPath.nullable().optional(),
  sponsor_id: z.string().nullable().optional(),
});
export type DailyArabicWord = z.infer<typeof DailyArabicWordSchema>;

// ---------------------------------------------------------------------------
// 3. Monetization & sponsorship engine
// ---------------------------------------------------------------------------
export const SponsorTierSchema = z.enum(["bronze", "silver", "gold"]);
export type SponsorTier = z.infer<typeof SponsorTierSchema>;

export const AdZoneSchema = z.enum([
  "homepage_partner_ribbon",
  "newsroom_native_card",
  "interactive_result_spotlight",
  "newsletter_presented_by",
  "calendar_event_spotlight",
  "partner_directory",
]);
export type AdZone = z.infer<typeof AdZoneSchema>;

export const SponsorCampaignSchema = z.object({
  sponsor_id: z.string(),
  business_name: z.string(),
  category: z.string(),
  tier: SponsorTierSchema,
  tagline: BilingualTextSchema,
  cta_label: BilingualTextSchema,
  destination_url: UrlOrPath,
  logo_url: UrlOrPath,
  allowed_zones: z.array(AdZoneSchema),
  start_date: IsoDate,
  end_date: IsoDate,
  is_active: z.boolean().default(true),
  monthly_fee_cad: z.number().min(0),
  impressions_count: z.number().int().min(0).default(0),
  clicks_count: z.number().int().min(0).default(0),
});
export type SponsorCampaign = z.infer<typeof SponsorCampaignSchema>;

export const ctrPercent = (c: Pick<SponsorCampaign, "clicks_count" | "impressions_count">): number =>
  c.impressions_count ? Math.round((c.clicks_count / c.impressions_count) * 10000) / 100 : 0;

export const SponsorReservationSchema = z.object({
  business_name: z.string().trim().min(2),
  contact_name: z.string().trim().min(2),
  email: z.email(),
  phone_number: PhoneSchema.nullable().optional(),
  tier: SponsorTierSchema,
  business_category: z.string().trim().min(2),
  website_url: z.union([z.url(), z.literal("")]).optional(),
  preferred_start_month: z.string().regex(/^\d{4}-\d{2}$/),
  message: z.string().max(2000).optional(),
});
export type SponsorReservation = z.infer<typeof SponsorReservationSchema>;

export const ResourceTrackSchema = z.enum(["k12_arabic", "bc_credit", "islamic_studies", "adult_arabic"]);
export const DigitalResourceProductSchema = z.object({
  product_id: z.string(),
  title: BilingualTextSchema,
  description: BilingualTextSchema,
  resource_type: z.enum(["free_lead_magnet", "paid_study_pack"]),
  price_cad: z.number().min(0).default(0),
  target_track: ResourceTrackSchema,
  stripe_checkout_url: UrlOrPath.nullable().optional(),
  preview_pdf_url: UrlOrPath.nullable().optional(),
});
export type DigitalResourceProduct = z.infer<typeof DigitalResourceProductSchema>;

export const BulletinCategorySchema = z.enum(["tutoring", "halal_food_catering", "family_services", "youth_sports", "bazaar_vendor"]);
export type BulletinCategory = z.infer<typeof BulletinCategorySchema>;
export const CommunityBulletinListingSchema = z.object({
  listing_id: z.string(),
  title: BilingualTextSchema,
  description: BilingualTextSchema,
  category: BulletinCategorySchema,
  contact_name: z.string(),
  contact_email: z.email(),
  contact_phone: z.string().nullable().optional(),
  listing_fee_cad: z.number().min(0).default(25),
  approved_by_admin: z.boolean().default(false),
  expires_on: IsoDate,
});
export type CommunityBulletinListing = z.infer<typeof CommunityBulletinListingSchema>;

export const BulletinSubmissionSchema = z.object({
  title: z.string().trim().min(4).max(90),
  description: z.string().trim().min(20).max(600),
  category: BulletinCategorySchema,
  contact_name: z.string().trim().min(2),
  contact_email: z.email(),
  contact_phone: PhoneSchema.nullable().optional(),
  duration_days: z.union([z.literal(30), z.literal(60)]),
});
export type BulletinSubmission = z.infer<typeof BulletinSubmissionSchema>;

export const WorkshopRegistrationSchema = z.object({
  workshop_id: z.string().min(1),
  full_name: z.string().trim().min(2),
  email: z.email(),
  phone_number: PhoneSchema.nullable().optional(),
  attendees: z.number().int().min(1).max(8),
});
export type WorkshopRegistration = z.infer<typeof WorkshopRegistrationSchema>;

// ---------------------------------------------------------------------------
// Analytics (cookie-free, aggregate only)
// ---------------------------------------------------------------------------
export const AdEventSchema = z.object({
  type: z.enum(["impression", "click"]),
  zone: AdZoneSchema,
  sponsor_id: z.string().min(1),
  path: z.string().max(300),
});
export type AdEvent = z.infer<typeof AdEventSchema>;

/** Standard API envelope returned by every form route. */
export type ApiResult<T = Record<string, unknown>> =
  | ({ ok: true } & T)
  | { ok: false; error: string; fieldErrors?: Record<string, string[]> };
