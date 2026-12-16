"use client";

import { useState } from "react";
import { Copy, Printer, ShieldCheck } from "lucide-react";
import { useBrandLibrary } from "@/context/BrandLibraryContext";

interface SocialSpec {
  id: string;
  name: string;
  badge: string;
  audience: string;
  avatar: string;
  banner: string;
  feed: string;
  video: string;
  safeZone: string;
  cadence: string;
  avatarRule: string;
  bestFormats: string[];
  mockupType: "banner" | "tiktok" | "whatsapp" | "feed";
}

const SOCIAL_PLATFORMS: SocialSpec[] = [
  {
    id: "instagram",
    name: "Instagram",
    badge: "Visual Community Hub",
    audience: "Surrey Parents, Youth & Alumni",
    avatar: "320 × 320 px (Circle)",
    banner: "Story Highlights: 1080 × 1920 px",
    feed: "1080 × 1350 px (4:5 Portrait)",
    video: "Reels / Stories: 1080 × 1920 px (9:16)",
    safeZone: "Keep text within center 1080 × 1350 px on Reels (leave 250px top & 380px bottom clear).",
    cadence: "3–4 Feed/Carousel Posts + 2 Reels / week",
    avatarRule: "Official Square EA Crest centered on Pure Ivory (#FFFFFF) circle.",
    bestFormats: [
      "Bilingual 4:5 Carousels (Arabic Word of the Week, Term Registration Guides)",
      "9:16 Reels of Quran Competitions & Graduation Recitations",
      "Warm Alabaster Story Highlight Covers (Programs, BC Credit, Ramadan, Adult Program)",
    ],
    mockupType: "feed",
  },
  {
    id: "facebook",
    name: "Facebook",
    badge: "Surrey Families & Events",
    audience: "Parents, Grandparents & Local Community Groups",
    avatar: "320 × 320 px (Circle)",
    banner: "851 × 315 px (Upload 1640 × 924 px HD)",
    feed: "1080 × 1350 px or 1200 × 630 px",
    video: "Reels: 1080 × 1920 px · Events: 1920 × 1005 px",
    safeZone: "Keep Cover headline & official horizontal logo inside center 640 × 312 px for mobile + desktop parity.",
    cadence: "3–5 Posts / week + Dedicated Event Pages",
    avatarRule: "Official Square EA Crest on Pure Ivory (#FFFFFF); full horizontal logo inside the Cover banner.",
    bestFormats: [
      "Official Event Banners (Fall Registration, Ramadan Community Night, Eid Bazaar)",
      "Full Graduation & Award Photo Albums with clean 3–5 word corner badges",
      "Bilingual Weekly Newsletter summaries & Community Partner acknowledgments",
    ],
    mockupType: "banner",
  },
  {
    id: "youtube",
    name: "YouTube",
    badge: "Recitations & Academic Archive",
    audience: "Students, Families, Educators & Global Arabic Learners",
    avatar: "800 × 800 px (Circle)",
    banner: "2560 × 1440 px (Safe Area: 1546 × 423 px)",
    feed: "Thumbnail: 1280 × 720 px (16:9)",
    video: "Long-Form: 1920 × 1080 px · Shorts: 1080 × 1920 px",
    safeZone: "Place official logo, bilingual tagline, and Surrey Est. 1976 badge strictly within the center 1546 × 423 px band.",
    cadence: "2 Long-Form Videos / month + 2 Shorts / week",
    avatarRule: "Official Square EA Crest on Pure Ivory (#FFFFFF) with generous clear space.",
    bestFormats: [
      "Full Annual Quran Competition & Graduation Ceremony recordings",
      "Structured Arabic Pronunciation & Tashkeel mini-lessons (Plus Jakarta Sans + Readex Pro titles)",
      "60-second YouTube Shorts featuring student achievements & Adult Program highlights",
    ],
    mockupType: "banner",
  },
  {
    id: "tiktok",
    name: "TikTok",
    badge: "Short-Form Bilingual Discovery",
    audience: "High School Credit Teens, Young Families & Adult Learners",
    avatar: "200 × 200 px (Circle)",
    banner: "N/A (Pinned Video Covers: 1080 × 1920 px)",
    feed: "Photo Carousel: 1080 × 1440 px (3:4)",
    video: "Vertical Video: 1080 × 1920 px (9:16)",
    safeZone: "Avoid right 180px (action icons) and bottom 340px (captions/audio bar); place corner pill top-left.",
    cadence: "2–3 Short Educational Clips / week",
    avatarRule: "Official Square EA Crest centered on Pure Ivory (#FFFFFF) for crisp tiny-icon legibility.",
    bestFormats: [
      "“Learn One Arabic Root in 30 Seconds” using IBM Plex Sans Arabic with crisp Tashkeel",
      "Day-in-the-Life of BC High School Credit Arabic classes (dignified, joyful, modest)",
      "Student Quran recitation excerpts with clean English/Arabic on-screen translation",
    ],
    mockupType: "tiktok",
  },
  {
    id: "linkedin",
    name: "LinkedIn",
    badge: "Accreditation & Sponsors",
    audience: "BC Educators, School District Leaders, Board & Business Sponsors",
    avatar: "400 × 400 px (Square)",
    banner: "1128 × 191 px (Ultra-Wide)",
    feed: "1200 × 627 px or PDF Carousel: 1080 × 1350 px",
    video: "Native Video: 1920 × 1080 px or 1080 × 1350 px",
    safeZone: "Keep bottom-left 220px of Company Banner clear where the square profile avatar overlaps on desktop.",
    cadence: "1–2 Executive Posts / week",
    avatarRule: "Official Square EA Crest inside a crisp 400 × 400 px Pure Ivory square.",
    bestFormats: [
      "BC Ministry High School Credit milestones & academic accreditation announcements",
      "“Community Partner” Sponsor Spotlight cards celebrating Surrey business supporters",
      "Faculty appreciation, teacher hiring notices, and Board of Directors annual reports",
    ],
    mockupType: "banner",
  },
  {
    id: "x",
    name: "X (Twitter)",
    badge: "Real-Time Official Notices",
    audience: "Local Surrey Community, Civic Leaders & Quick-Check Parents",
    avatar: "400 × 400 px (Circle)",
    banner: "1500 × 500 px (3:1)",
    feed: "1600 × 900 px (16:9 Single Image)",
    video: "1280 × 720 px or 1080 × 1080 px",
    safeZone: "Leave bottom-left 180 × 180 px of the 1500 × 500 px header clear for the circular avatar overlap.",
    cadence: "2–4 Concise Bilingual Updates / week",
    avatarRule: "Official Square EA Crest on Pure Ivory (#FFFFFF).",
    bestFormats: [
      "Rapid campus alerts (snow-day closures, registration deadlines, exam schedules)",
      "Concise bilingual Eid, Ramadan, and Islamic Heritage Month greetings",
      "Links to new website announcements at https://bcegyptianacademy.org/",
    ],
    mockupType: "banner",
  },
  {
    id: "whatsapp",
    name: "WhatsApp",
    badge: "Direct Parent Broadcast",
    audience: "Enrolled BCEA Families & Adult Program Cohorts",
    avatar: "640 × 640 px (Circle)",
    banner: "Channel / Status Update: 1080 × 1920 px",
    feed: "Broadcast Flyer: 1080 × 1350 px (Mobile-First)",
    video: "Status Clips: 1080 × 1920 px (≤30 sec)",
    safeZone: "Design high-contrast typography readable at 360px phone width; never send dense multi-paragraph flyers.",
    cadence: "1–2 Weekly Digests + Urgent Notices Only",
    avatarRule: "Official Square EA Crest on Pure Ivory (#FFFFFF) for instant recognition in family chats.",
    bestFormats: [
      "Clean mobile-first bilingual reminders (class times, term dates using live tokens)",
      "WhatsApp Channel broadcasts for Ramadan schedules and school calendar milestones",
      "Shareable PDF permission slips and official Academy Letterhead notices",
    ],
    mockupType: "whatsapp",
  },
  {
    id: "threads",
    name: "Threads",
    badge: "Bilingual Reflections & Q&A",
    audience: "Instagram-Linked Parents, Alumni & Arabic Language Enthusiasts",
    avatar: "320 × 320 px (Synced w/ IG)",
    banner: "N/A (Text + Photo Cards)",
    feed: "1080 × 1350 px or 1080 × 1440 px",
    video: "Vertical Clip: 1080 × 1920 px",
    safeZone: "Keep visual quote cards minimal, using Warm Alabaster (#FAF8F3) background with Midnight Navy contrast.",
    cadence: "2–3 Conversational Posts / week",
    avatarRule: "Synced automatically with Instagram (Official Square EA Crest on Pure Ivory).",
    bestFormats: [
      "Short bilingual Arabic proverbs & linguistic gems with Tashkeel",
      "Open community Q&A threads for incoming K–12 & Adult Program families",
      "Behind-the-scenes glimpses of event preparation & student artwork",
    ],
    mockupType: "feed",
  },
];

/**
 * Tab 6 · Complete 2027 Social Media Brand Guide (All 8 Major Platforms)
 * Ported natively from Phase 4 of `bcea_2027_official_brand_guidelines_studio.html`.
 */
export function SocialMediaBrandGuideTab({ onToast }: { onToast: (msg: string) => void }) {
  const { brand } = useBrandLibrary();
  const [activeId, setActiveId] = useState("instagram");
  const active = SOCIAL_PLATFORMS.find((p) => p.id === activeId) ?? SOCIAL_PLATFORMS[0];

  const emailTok = brand.siteTokens.CONTACT_EMAIL || "{{CONTACT_EMAIL}}";
  const phoneTok = brand.siteTokens.ACADEMY_PHONE || "{{ACADEMY_PHONE}}";
  const termTok = brand.siteTokens.TERM_DATES || "{{TERM_DATES}}";
  const campusPhoto =
    brand.media_assets.find((m) => m.folder === "events")?.url ??
    "/assets/bcea/events/community-food-drive.jpg";

  const copy = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      /* ignore */
    }
    onToast(`Copied ${label}`);
  };

  const shortBio = `BC Egyptian Academy · Surrey, BC (Est. 1976)\nK–12 Arabic · BC Credit · Quran · Adult Program\nالأكاديمية المصرية للدراسات العربية والإسلامية\n🌐 bcegyptianacademy.org`;
  const extendedBioEn = `Serving Surrey, BC families since 1976, the BC Egyptian Academy for Arabic and Islamic Studies offers accredited K–12 Arabic Language, BC High School Credit pathways, Quran & Islamic Studies, and our dedicated Adult Program.`;
  const extendedBioAr = `تخدم الأكاديمية المصرية في كولومبيا البريطانية عائلات مدينة ساري منذ عام ١٩٧٦ من خلال برامج معتمدة للغة العربية، الساعات الثانوية المعتمدة، القرآن الكريم والدراسات الإسلامية، وبرنامج الكبار.`;
  const captionTpl = `✨ Registration is open for ${termTok} at BC Egyptian Academy in Surrey, BC: K–12 Arabic, BC High School Credit, Quran & Islamic Studies, and our Adult Program.\n\nالتسجيل مفتوح الآن للفصل الدراسي القادم في الأكاديمية المصرية بساري لبرامج اللغة العربية والقرآن الكريم والدراسات الإسلامية وبرنامج الكبار.\n\n🌐 https://bcegyptianacademy.org/\n📧 ${emailTok} · 📞 ${phoneTok}\n\n#BCEgyptianAcademy #SurreyBC #ArabicEducation #BCHighSchoolCredit #الأكاديمية_المصرية`;

  return (
    <div className="space-y-6">
      {/* Executive Header */}
      <div className="geo-pattern-dark flex flex-wrap items-center justify-between gap-5 rounded-[18px] p-6 text-white md:p-8">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 text-[0.68rem] font-bold uppercase tracking-[0.18em] text-gold">
            <span className="size-2 rounded-full bg-leaf" />
            Phase 4 · Cross-Platform Digital Standards
          </div>
          <h2 className="mt-1.5 font-display text-2xl font-extrabold text-white md:text-3xl">
            Official 2027 Social Media Brand Guide (8 Platforms)
          </h2>
          <p lang="ar" dir="rtl" className="font-ar mt-1 text-base font-bold text-gold">
            الدليل الرسمي لمنصات التواصل الاجتماعي · الأكاديمية المصرية
          </p>
          <p className="mt-2 text-xs leading-relaxed text-white/80">
            Unified dimensions, safe zones, avatar lockups, bilingual voice, and ethical publishing standards across all 8 major platforms.
          </p>
        </div>

        <div className="flex flex-col items-start gap-2.5 lg:items-end">
          <span className="rounded-xl bg-white px-3.5 py-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={brand.logos.main} alt="Official BCEA Logo" className="h-8 w-auto object-contain" />
          </span>
          <button
            type="button"
            onClick={() => window.print()}
            className="no-print inline-flex h-9 items-center gap-1.5 rounded-xl bg-gold px-4 text-xs font-bold text-nile hover:bg-white"
          >
            <Printer className="size-3.5" />
            Print / Export Social Guide PDF
          </button>
        </div>
      </div>

      {/* Interactive 8-Platform Selector + Live Branded Mockup */}
      <div className="card space-y-5 p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sand pb-3.5">
          <div>
            <p className="text-[0.65rem] font-bold uppercase tracking-[0.15em] text-teal">
              Interactive Platform Specs &amp; Live Lockup Preview
            </p>
            <h3 className="font-display text-lg font-extrabold text-nile">
              Select a Platform to Inspect Rules &amp; Live Branded Preview
            </h3>
          </div>
          <span className="text-xs text-ink-2">Click any dimension card to copy Canva specs</span>
        </div>

        {/* 8 Platform Selector Pills */}
        <div className="flex flex-wrap gap-2">
          {SOCIAL_PLATFORMS.map((p) => {
            const on = p.id === active.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setActiveId(p.id)}
                className={`rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                  on
                    ? "border-nile bg-nile text-gold shadow-sm"
                    : "border-sand bg-canvas text-nile hover:border-gold"
                }`}
              >
                {p.name}
              </button>
            );
          })}
        </div>

        {/* Detail + Live Mockup Split */}
        <div className="grid items-start gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <div>
              <span className="inline-block rounded-full bg-gold-100 px-2.5 py-0.5 text-[0.65rem] font-bold uppercase tracking-wider text-nile">
                {active.badge}
              </span>
              <h4 className="mt-1 font-display text-xl font-extrabold text-nile">
                {active.name} Brand Standards
              </h4>
              <p className="text-xs text-ink-2">
                Audience: <strong className="text-nile">{active.audience}</strong> · Cadence:{" "}
                <strong className="text-teal">{active.cadence}</strong>
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {[
                { label: "Profile Avatar", val: active.avatar },
                { label: "Cover / Banner", val: active.banner },
                { label: "Primary Feed / Post", val: active.feed },
                { label: "Video / Reel / Short", val: active.video },
              ].map((spec) => (
                <button
                  key={spec.label}
                  type="button"
                  onClick={() => copy(spec.val, `${active.name} ${spec.label}`)}
                  className="rounded-xl border border-sand bg-canvas p-3 text-start transition hover:border-gold"
                >
                  <p className="text-[0.65rem] font-bold uppercase tracking-wider text-teal">{spec.label}</p>
                  <p className="mt-0.5 font-mono text-xs font-bold text-nile">{spec.val}</p>
                </button>
              ))}
            </div>

            <div className="space-y-1.5 rounded-xl border border-sand bg-surface p-4 text-xs">
              <p><strong className="text-nile">Logo Lockup Rule:</strong> <span className="text-ink-2">{active.avatarRule}</span></p>
              <p><strong className="text-teal">Safe-Zone Rule:</strong> <span className="text-ink-2">{active.safeZone}</span></p>
            </div>

            <div className="rounded-xl border border-sand bg-canvas p-4">
              <p className="mb-2 text-[0.65rem] font-bold uppercase tracking-wider text-gold-600">
                Recommended BCEA Formats for {active.name}
              </p>
              <ul className="space-y-1.5 text-xs text-ink">
                {active.bestFormats.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <span className="font-bold text-emerald">•</span>
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Live Platform Mockup Preview */}
          <div className="lg:col-span-5">
            <p className="mb-2 text-center text-[0.65rem] font-bold uppercase tracking-wider text-ink-2">
              Live {active.name} Branded Preview
            </p>

            {active.mockupType === "banner" && (
              <div className="overflow-hidden rounded-2xl border border-sand bg-white shadow-lg">
                <div className={`geo-pattern-dark flex items-center justify-between px-4 py-4 text-white ${active.id === "linkedin" ? "h-24" : "h-32"}`}>
                  <span className="rounded-lg bg-white px-2.5 py-1">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={brand.logos.main} alt="BCEA" className="h-5 w-auto object-contain" />
                  </span>
                  <div className="text-end">
                    <p className="text-[0.58rem] font-bold uppercase tracking-wider text-gold">{active.banner}</p>
                    <p className="font-display text-xs font-extrabold">Surrey, BC · Est. 1976</p>
                    <p lang="ar" dir="rtl" className="font-ar text-[0.68rem] text-white/85">الأكاديمية المصرية للدراسات العربية</p>
                  </div>
                </div>
                <div className="px-4 pb-4">
                  <div className="relative z-10 -mt-7 mb-2.5 flex items-end justify-between">
                    <div className={`grid size-14 place-items-center border-4 border-white bg-white p-1 shadow-md ${active.id === "linkedin" ? "rounded-xl" : "rounded-full"}`}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={brand.logos.crest} alt="EA Crest" className="size-9 object-contain" />
                    </div>
                    <span className="rounded-full bg-gold px-3 py-1 text-[0.65rem] font-bold text-nile">
                      {active.name} Official
                    </span>
                  </div>
                  <p className="font-display text-sm font-extrabold text-nile">BC Egyptian Academy for Arabic &amp; Islamic Studies</p>
                  <p className="mt-0.5 text-[0.7rem] text-ink-2">K–12 Arabic · BC High School Credit · Quran · Adult Program</p>
                  <div className="mt-3 flex items-center justify-between rounded-xl border border-sand bg-canvas px-3 py-2 text-[0.68rem]">
                    <span>Term <strong>{termTok}</strong></span>
                    <span className="font-bold text-teal">bcegyptianacademy.org</span>
                  </div>
                </div>
              </div>
            )}

            {active.mockupType === "tiktok" && (
              <div className="relative mx-auto flex aspect-[9/16] max-w-[240px] flex-col justify-between overflow-hidden rounded-[24px] border-4 border-nile bg-nile text-white shadow-xl">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={campusPhoto} alt="Vertical frame" className="absolute inset-0 h-full w-full object-cover opacity-55" />
                <div className="relative z-10 flex items-center justify-between bg-gradient-to-b from-nile/90 to-transparent p-3">
                  <span className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-nile/80 px-2.5 py-0.5 text-[0.6rem] font-semibold">
                    <span className="size-1.5 rounded-full bg-leaf" />
                    Arabic Root · 30s
                  </span>
                  <span className="text-[0.6rem] font-bold text-gold">9:16 Safe</span>
                </div>
                <div className="relative z-10 my-auto px-4 text-center">
                  <div className="rounded-xl border border-gold/40 bg-nile/80 p-3 backdrop-blur-sm">
                    <p lang="ar" dir="rtl" className="font-ar text-lg font-bold text-gold">عِلْمٌ نَافِعٌ</p>
                    <p className="mt-0.5 font-display text-xs font-bold">Beneficial Knowledge</p>
                    <p className="mt-0.5 text-[0.62rem] text-white/75">Center Safe Zone · Unobstructed</p>
                  </div>
                </div>
                <div className="relative z-10 flex items-end justify-between gap-2 bg-gradient-to-t from-nile via-nile/85 to-transparent p-3">
                  <div className="text-[0.65rem]">
                    <p className="font-bold">@bcegyptianacademy</p>
                    <p className="text-white/80">K–12 Arabic &amp; Adult Program</p>
                  </div>
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-white p-1">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={brand.logos.crest} alt="EA Crest" className="size-6 object-contain" />
                  </span>
                </div>
              </div>
            )}

            {active.mockupType === "whatsapp" && (
              <div className="overflow-hidden rounded-2xl border border-sand bg-[#EFEAE2] shadow-lg">
                <div className="flex items-center gap-3 bg-emerald px-4 py-3 text-white">
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-white p-1">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={brand.logos.crest} alt="EA Crest" className="size-6 object-contain" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-display text-xs font-bold">BC Egyptian Academy · Official Channel</p>
                    <p className="text-[0.65rem] text-white/80">Surrey, BC · Verified Family Updates</p>
                  </div>
                </div>
                <div className="p-4">
                  <div className="space-y-2 rounded-xl border border-sand bg-white p-3.5 text-xs shadow-xs">
                    <div className="flex items-center justify-between">
                      <span className="rounded-full bg-gold-100 px-2 py-0.5 text-[0.6rem] font-bold text-nile">Family Notice</span>
                      <span className="text-[0.62rem] text-ink-2">Mobile-First 4:5</span>
                    </div>
                    <p className="font-display font-bold text-nile">Registration Open · {termTok}</p>
                    <p lang="ar" dir="rtl" className="font-ar text-xs text-ink-2">
                      التسجيل مفتوح لبرامج اللغة العربية والقرآن الكريم وبرنامج الكبار.
                    </p>
                    <p className="border-t border-sand pt-2 text-[0.68rem] font-semibold text-teal">
                      bcegyptianacademy.org · {phoneTok}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {active.mockupType === "feed" && (
              <div className="mx-auto max-w-[310px] overflow-hidden rounded-2xl border border-sand bg-white shadow-lg">
                <div className="flex items-center justify-between border-b border-sand px-3.5 py-2.5">
                  <div className="flex items-center gap-2">
                    <span className="grid size-8 place-items-center rounded-full border border-gold/60 bg-white p-1">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={brand.logos.crest} alt="EA Crest" className="size-5 object-contain" />
                    </span>
                    <div>
                      <p className="font-display text-xs font-bold leading-none text-nile">BC Egyptian Academy</p>
                      <p className="mt-0.5 text-[0.62rem] text-ink-2">Surrey, BC · {active.name}</p>
                    </div>
                  </div>
                  <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[0.62rem] font-bold text-emerald">4:5</span>
                </div>
                <div className="geo-pattern-dark relative flex aspect-[4/4.2] flex-col justify-between overflow-hidden p-4 text-white">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={campusPhoto} alt="Campus" className="absolute inset-0 h-full w-full object-cover opacity-45" />
                  <div className="relative z-10 flex items-center justify-between">
                    <span className="rounded bg-white px-2 py-0.5">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={brand.logos.main} alt="BCEA" className="h-4 w-auto object-contain" />
                    </span>
                    <span className="rounded-full bg-gold px-2 py-0.5 text-[0.58rem] font-bold text-nile">Est. 1976</span>
                  </div>
                  <div className="relative z-10 mt-auto">
                    <span className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-nile/80 px-2.5 py-0.5 text-[0.62rem] font-semibold">
                      <span className="size-1.5 rounded-full bg-leaf" />
                      BCEA Surrey · 2027
                    </span>
                    <p className="mt-1.5 font-display text-base font-extrabold leading-tight">
                      Accredited Arabic &amp; Islamic Excellence
                    </p>
                    <p lang="ar" dir="rtl" className="font-ar mt-0.5 text-xs font-bold text-gold">
                      التميز الأكاديمي والهوية العربية الأصيلة
                    </p>
                  </div>
                </div>
                <div className="bg-canvas p-3 text-[0.68rem] text-ink-2">
                  <strong className="text-nile">bcegyptianacademy</strong> K–12 Arabic, BC High School Credit, Quran &amp; Adult Program. Term: {termTok}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Master 8-Platform Spec Matrix */}
      <div className="card p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-[0.65rem] font-bold uppercase tracking-[0.15em] text-gold-600">Canva Custom-Size Cheat Sheet</p>
            <h3 className="font-display text-lg font-extrabold text-nile">
              All 8 Social Media Platforms · Master Spec Matrix
            </h3>
          </div>
          <button
            type="button"
            onClick={() =>
              copy(
                SOCIAL_PLATFORMS.map(
                  (p) => `${p.name}: Avatar ${p.avatar} | Banner ${p.banner} | Feed ${p.feed} | Video ${p.video}`,
                ).join("\n"),
                "All 8 Platform Dimensions",
              )
            }
            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-nile px-3.5 text-xs font-bold text-white hover:bg-teal"
          >
            <Copy className="size-3.5" />
            Copy All Dimensions
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-start text-xs">
            <thead>
              <tr className="border-b border-sand bg-canvas text-[0.65rem] uppercase tracking-wider text-teal">
                <th className="px-3 py-2.5 text-start">Platform</th>
                <th className="px-3 py-2.5 text-start">Profile Avatar</th>
                <th className="px-3 py-2.5 text-start">Cover / Banner</th>
                <th className="px-3 py-2.5 text-start">Primary Feed Post</th>
                <th className="px-3 py-2.5 text-start">Video / Reel / Story</th>
                <th className="px-3 py-2.5 text-start">Primary BCEA Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sand text-[0.74rem]">
              {SOCIAL_PLATFORMS.map((p) => (
                <tr
                  key={p.id}
                  onClick={() => setActiveId(p.id)}
                  className={`cursor-pointer transition hover:bg-canvas/80 ${p.id === active.id ? "bg-teal-50/50" : ""}`}
                >
                  <td className="whitespace-nowrap px-3 py-2.5 font-display font-bold text-nile">
                    <span className={`me-1.5 inline-block size-2 rounded-full ${p.id === active.id ? "bg-gold" : "bg-teal/50"}`} />
                    {p.name}
                  </td>
                  <td className="px-3 py-2.5 font-mono text-[0.7rem]">{p.avatar}</td>
                  <td className="px-3 py-2.5 font-mono text-[0.7rem]">{p.banner}</td>
                  <td className="px-3 py-2.5 font-mono text-[0.7rem] font-semibold text-teal">{p.feed}</td>
                  <td className="px-3 py-2.5 font-mono text-[0.7rem]">{p.video}</td>
                  <td className="px-3 py-2.5 text-ink-2">{p.badge}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bilingual Bios + Caption Blueprint + Hashtag Bank */}
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="card space-y-4 p-6">
          <div className="flex items-center justify-between">
            <span className="text-[0.68rem] font-bold uppercase tracking-[0.15em] text-teal">Copy-Paste Profile Bios</span>
            <span lang="ar" dir="rtl" className="font-ar text-xs font-bold text-nile">التعريف الرسمي للحسابات</span>
          </div>

          <div className="rounded-xl border border-sand bg-canvas p-4">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-bold text-nile">Short Bio (Instagram · TikTok · X · Threads)</span>
              <button
                type="button"
                onClick={() => copy(shortBio, "Short Bilingual Bio")}
                className="rounded-lg border border-sand bg-white px-2.5 py-1 text-[0.68rem] font-bold text-teal hover:border-gold"
              >
                Copy Bio
              </button>
            </div>
            <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed text-ink">{shortBio}</pre>
          </div>

          <div className="rounded-xl border border-sand bg-canvas p-4">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-bold text-nile">Extended Bio (Facebook · LinkedIn · YouTube · WhatsApp)</span>
              <button
                type="button"
                onClick={() => copy(`${extendedBioEn}\n\n${extendedBioAr}`, "Extended Bilingual Bio")}
                className="rounded-lg border border-sand bg-white px-2.5 py-1 text-[0.68rem] font-bold text-teal hover:border-gold"
              >
                Copy Bio
              </button>
            </div>
            <p className="text-xs leading-relaxed text-ink">{extendedBioEn}</p>
            <p lang="ar" dir="rtl" className="font-ar mt-2 border-t border-sand pt-2 text-xs text-nile">
              {extendedBioAr}
            </p>
          </div>
        </div>

        <div className="card flex flex-col justify-between space-y-4 p-6">
          <div>
            <div className="mb-3 flex items-center justify-between">
              <span className="text-[0.68rem] font-bold uppercase tracking-[0.15em] text-gold-600">Bilingual Caption Architecture</span>
              <button
                type="button"
                onClick={() => copy(captionTpl, "Bilingual Caption Template")}
                className="rounded-lg border border-sand bg-canvas px-2.5 py-1 text-[0.68rem] font-bold text-nile hover:border-gold"
              >
                Copy Template
              </button>
            </div>
            <div className="space-y-2.5 rounded-xl border border-sand bg-canvas p-4 text-xs">
              <div>
                <p className="text-[0.65rem] font-bold uppercase text-teal">1. English Hook + Core Details</p>
                <p className="mt-0.5 text-ink">
                  ✨ Registration is open for <strong>{termTok}</strong> at BC Egyptian Academy in Surrey, BC: K–12 Arabic, BC High School Credit, Quran &amp; Islamic Studies, and our Adult Program.
                </p>
              </div>
              <div className="border-t border-sand pt-2" dir="rtl" lang="ar">
                <p className="font-ar text-[0.68rem] font-bold text-teal">٢. النص العربي المتوازن</p>
                <p className="font-ar mt-0.5 text-ink">
                  التسجيل مفتوح الآن للفصل الدراسي القادم في الأكاديمية المصرية بساري لبرامج اللغة العربية والقرآن الكريم والدراسات الإسلامية وبرنامج الكبار.
                </p>
              </div>
              <div className="border-t border-sand pt-2 text-[0.72rem] text-ink-2">
                <strong>3. Verified Contact Footer:</strong> https://bcegyptianacademy.org/ · {emailTok} · {phoneTok}
              </div>
            </div>
          </div>

          <div className="geo-pattern-dark rounded-xl p-4 text-white">
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="text-[0.65rem] font-bold uppercase tracking-[0.15em] text-gold">
                Approved Hashtag Bank (Use 3–5 per Post)
              </span>
              <button
                type="button"
                onClick={() =>
                  copy(
                    "#BCEgyptianAcademy #SurreyBC #ArabicEducation #QuranStudies #BCHighSchoolCredit #الأكاديمية_المصرية #تعليم_العربية",
                    "Approved Hashtags",
                  )
                }
                className="text-[0.68rem] font-semibold text-white/80 hover:text-gold"
              >
                Copy All
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5 text-[0.7rem]">
              {["#BCEgyptianAcademy", "#SurreyBC", "#ArabicEducation", "#BCHighSchoolCredit", "#QuranStudies"].map((h) => (
                <span key={h} className="rounded-full bg-white/10 px-2.5 py-1 text-white">{h}</span>
              ))}
              {["#الأكاديمية_المصرية", "#تعليم_العربية"].map((h) => (
                <span key={h} lang="ar" className="font-ar rounded-full bg-gold/20 px-2.5 py-1 text-gold">{h}</span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 40/30/20/10 Weekly Cadence + Mandatory Social Guardrails */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="card p-6 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <p className="text-[0.65rem] font-bold uppercase tracking-[0.15em] text-teal">Recommended Weekly Content Mix</p>
              <h3 className="font-display text-base font-extrabold text-nile">Balanced Community &amp; Academic Cadence</h3>
            </div>
            <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald">
              40 / 30 / 20 / 10 Rule
            </span>
          </div>
          <div className="grid gap-3 text-xs sm:grid-cols-2">
            {[
              { title: "40% · Student & Academic Pride", day: "Tue / Thu", tone: "text-teal", body: "Quran competition highlights, Arabic calligraphy milestones, BC Credit graduations, and classroom dignity." },
              { title: "30% · Arabic & Islamic Micro-Learning", day: "Fri (Jumu’ah)", tone: "text-emerald", body: "Bilingual Quranic reflections, Tashkeel word-of-the-week carousels, and short vertical recitation clips." },
              { title: "20% · Family Notices & Registration", day: "Sun / Mon", tone: "text-gold-600", body: "Term calendars, Adult Program schedules, weather alerts, and Ramadan/Eid flyers synced to WhatsApp." },
              { title: "10% · Community Partner Spotlights", day: "Monthly", tone: "text-nile", body: "Dignified “Community Partner” gratitude posts honoring local Surrey business supporters." },
            ].map((item) => (
              <div key={item.title} className="rounded-xl border border-sand bg-canvas p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display font-bold text-nile">{item.title}</span>
                  <span className={`font-bold ${item.tone}`}>{item.day}</span>
                </div>
                <p className="mt-1.5 leading-relaxed text-ink-2">{item.body}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="geo-pattern-dark flex flex-col justify-between rounded-[18px] p-6 text-white lg:col-span-5">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-gold/15 px-3 py-1 text-[0.65rem] font-bold uppercase tracking-[0.15em] text-gold">
              <ShieldCheck className="size-3.5" />
              Mandatory Social Media Guardrails
            </span>
            <h3 className="mt-3 font-display text-lg font-bold">Modesty, Privacy &amp; Audio Standards</h3>
            <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-white/85">
              <li>✓ <strong className="text-white">Avatar Integrity:</strong> Always crop only the official geometric green EA crest inside an Ivory circle.</li>
              <li>✓ <strong className="text-white">Parental Consent &amp; Modesty:</strong> Publish only verified-consent media with modest attire and dignified classroom framing.</li>
              <li>✓ <strong className="text-white">Respectful Audio:</strong> Use authentic student Quran recitations, bilingual narration, or soft acoustic/nasheed beds.</li>
              <li>✓ <strong className="text-white">Safe Zones &amp; Nomenclature:</strong> Keep a single 3–5 word corner pill inside safe zones and always write <strong>“Adult Program”</strong>.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
