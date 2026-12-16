import type { CleanArcadeGame, CmsSponsorCampaign, SponsorTierPlan } from "@/types/bcea";
import type { CountryMetric } from "@/components/admin/WorldMapChoropleth";

export type GranularRange = "today" | "7d" | "30d" | "90d" | "12m" | "custom";
export type DeviceFilter = "all" | "mobile" | "tablet" | "desktop";

export interface GranularFilters {
  range: GranularRange;
  customStart: string;
  customEnd: string;
  country: string; // "ALL" or ISO code
  page: string; // "ALL" or route
  device: DeviceFilter;
  referral: string; // "ALL" or source name
}

export interface SeriesPoint {
  label: string;
  pageviews: number;
  uniques: number;
  prevPageviews: number;
}

export interface HourlyPoint {
  hour: number; // 0..23 PST/PDT
  label: string;
  views: number;
  prevViews: number;
}

export interface LiveVisitorRow {
  id: string;
  city: string;
  countryCode: string;
  countryName: string;
  route: string;
  device: "Mobile" | "Tablet" | "Desktop";
  secondsAgo: number;
}

export interface PageRow {
  path: string;
  title: string;
  locale: "EN" | "AR";
  views: number;
  sharePct: number;
}

export interface ReferralRow {
  source: string;
  tag: string;
  views: number;
  sharePct: number;
}

export interface GameTimeRow {
  id: string;
  title: string;
  totalMinutes: number;
  sessions: number;
  formattedTime: string;
}

export interface SponsorRoiRow {
  id: string;
  businessName: string;
  tier: string;
  impressions: number;
  clicks: number;
  ctrPct: number;
  monthlyCad: number;
}

export interface GranularAnalyticsReport {
  periodLabel: string;
  dayCount: number;
  // Row 1 KPIs
  totalPageviews: number;
  prevPageviews: number;
  pageviewsDeltaPct: number;
  pageviewsSpark: number[];

  avgDailyUniques: number;
  prevDailyUniques: number;
  uniquesDeltaPct: number;
  uniquesSpark: number[];

  topPageTitle: string;
  topPagePath: string;
  topPageViews: number;
  topPageSharePct: number;
  topPageDeltaPct: number;

  atpuSeconds: number;
  atpuDeltaPct: number;
  atpuMeasuredVisitors: number;

  liveNowBase: number;

  // Row 2
  series: SeriesPoint[];

  // Row 3
  peakHourLabel: string;
  peakHourPct: number;
  bestThreeHours: string;
  busiestDayLabel: string;
  busiestDayPct: number;
  quietestHourLabel: string;
  hourly: HourlyPoint[];
  heatmap: number[][]; // 7 days (Mon..Sun) x 24 hours
  heatmapMax: number;

  // Row 4 & 6
  countries: CountryMetric[];

  // Row 5
  liveVisitors: LiveVisitorRow[];

  // Row 7
  devices: {
    mobile: { count: number; pct: number };
    tablet: { count: number; pct: number };
    desktop: { count: number; pct: number };
  };
  gameTimes: GameTimeRow[];

  // Row 8
  referrals: ReferralRow[];
  pages: PageRow[];

  // Row 9: BCEA Sponsorship ROI, Newsletter & Adhan
  sponsorRoi: SponsorRoiRow[];
  totalSponsorRevenueCad: number;
  newsletterSources: Array<{ source: string; signups: number; convPct: number }>;
  adhanCheckins: {
    dailyAvg: number;
    chimeOptInPct: number;
    topCity: string;
    totalPeriodViews: number;
  };
}

const COUNTRY_SHARES: Array<{ code: string; name: string; weight: number }> = [
  { code: "CA", name: "Canada", weight: 0.515 },
  { code: "EG", name: "Egypt", weight: 0.132 },
  { code: "US", name: "United States", weight: 0.102 },
  { code: "SA", name: "Saudi Arabia", weight: 0.044 },
  { code: "GB", name: "United Kingdom", weight: 0.042 },
  { code: "AE", name: "United Arab Emirates", weight: 0.036 },
  { code: "DZ", name: "Algeria", weight: 0.022 },
  { code: "AU", name: "Australia", weight: 0.018 },
  { code: "DE", name: "Germany", weight: 0.014 },
  { code: "TR", name: "Turkey", weight: 0.012 },
  { code: "MA", name: "Morocco", weight: 0.009 },
  { code: "QA", name: "Qatar", weight: 0.008 },
  { code: "KW", name: "Kuwait", weight: 0.007 },
  { code: "FR", name: "France", weight: 0.007 },
  { code: "PK", name: "Pakistan", weight: 0.006 },
  { code: "JO", name: "Jordan", weight: 0.006 },
  { code: "IN", name: "India", weight: 0.005 },
  { code: "MY", name: "Malaysia", weight: 0.004 },
  { code: "ID", name: "Indonesia", weight: 0.004 },
  { code: "ES", name: "Spain", weight: 0.003 },
  { code: "NL", name: "Netherlands", weight: 0.002 },
  { code: "SE", name: "Sweden", weight: 0.002 },
];

const PAGE_WEIGHTS: Array<{ path: string; title: string; locale: "EN" | "AR"; weight: number }> = [
  { path: "/", title: "Homepage (English)", locale: "EN", weight: 0.24 },
  { path: "/register", title: "Student Registration", locale: "EN", weight: 0.145 },
  { path: "/games", title: "Games Hub", locale: "EN", weight: 0.125 },
  { path: "/programs", title: "Arabic & Islamic Programs", locale: "EN", weight: 0.10 },
  { path: "/ar/", title: "الصفحة الرئيسية (Arabic Home)", locale: "AR", weight: 0.088 },
  { path: "/about/curriculum", title: "Grades & Curriculum Pathway", locale: "EN", weight: 0.072 },
  { path: "/news", title: "Academy News & Announcements", locale: "EN", weight: 0.056 },
  { path: "/ar/register", title: "التسجيل الإلكتروني (Arabic Registration)", locale: "AR", weight: 0.052 },
  { path: "/sponsors", title: "Ethical Partners & Sponsors", locale: "EN", weight: 0.046 },
  { path: "/support", title: "Sadaqah Jariyah — Sponsor a Student", locale: "EN", weight: 0.041 },
  { path: "/community", title: "Community Hub & Study Packs", locale: "EN", weight: 0.035 },
];

const REFERRAL_WEIGHTS: Array<{ source: string; tag: string; weight: number }> = [
  { source: "Direct / Bookmarks", tag: "direct", weight: 0.36 },
  { source: "Google Search", tag: "google", weight: 0.27 },
  { source: "WhatsApp Community", tag: "whatsapp", weight: 0.165 },
  { source: "Instagram", tag: "instagram", weight: 0.095 },
  { source: "Facebook", tag: "facebook", weight: 0.065 },
  { source: "ChatGPT / AI Search", tag: "chatgpt", weight: 0.03 },
  { source: "LinkedIn", tag: "linkedin", weight: 0.015 },
];

const DEVICE_WEIGHTS: Record<Exclude<DeviceFilter, "all">, number> = {
  mobile: 0.61,
  desktop: 0.31,
  tablet: 0.08,
};

const HOUR_PROFILE = [
  0.18, 0.12, 0.09, 0.08, 0.11, 0.24, 0.42, 0.65,
  0.84, 1.05, 1.18, 1.12, 1.06, 0.98, 1.08, 1.24,
  1.38, 1.54, 1.72, 1.88, 1.62, 1.21, 0.78, 0.41,
];

const DAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const DAY_MULT = [0.84, 0.89, 0.95, 1.02, 1.28, 1.46, 1.18]; // Fri/Sat peak for Saturday school families!

function formatHour(h: number): string {
  if (h === 0) return "12 AM";
  if (h < 12) return `${h} AM`;
  if (h === 12) return "12 PM";
  return `${h - 12} PM`;
}

export function formatMinutes(totalMinutes: number): string {
  const h = Math.floor(totalMinutes / 60);
  const m = Math.round(totalMinutes % 60);
  if (h <= 0) return `${m}m`;
  return `${h}h ${m}m`;
}

export const FILTER_PAGE_OPTIONS = [
  { value: "ALL", label: "All pages and games" },
  ...PAGE_WEIGHTS.map((p) => ({ value: p.path, label: `${p.path} — ${p.title}` })),
];

export const FILTER_REFERRAL_OPTIONS = [
  { value: "ALL", label: "All referrals" },
  ...REFERRAL_WEIGHTS.map((r) => ({ value: r.source, label: r.source })),
];

export const FILTER_COUNTRY_OPTIONS = [
  { value: "ALL", label: "All countries" },
  ...COUNTRY_SHARES.map((c) => ({ value: c.code, label: `${c.code} · ${c.name}` })),
];

export function computeGranularAnalytics(
  filters: GranularFilters,
  context: {
    sponsors: CmsSponsorCampaign[];
    sponsorPlans: SponsorTierPlan[];
    arcadeGames: CleanArcadeGame[];
    liveEventsCount: number;
    newsletterCount: number;
  },
): GranularAnalyticsReport {
  // 1. Determine day count & period label
  let dayCount = 7;
  let periodLabel = "10 Dec – 16 Dec 2026 · 7 days · vs prior 7 days";
  if (filters.range === "today") {
    dayCount = 1;
    periodLabel = "16 Dec 2026 · Today (PST) · vs yesterday";
  } else if (filters.range === "30d") {
    dayCount = 30;
    periodLabel = "17 Nov – 16 Dec 2026 · 30 days · vs prior 30 days";
  } else if (filters.range === "90d") {
    dayCount = 90;
    periodLabel = "18 Sep – 16 Dec 2026 · 90 days · vs prior 90 days";
  } else if (filters.range === "12m") {
    dayCount = 365;
    periodLabel = "Dec 2025 – Dec 2026 · 12 months · vs prior year";
  } else if (filters.range === "custom") {
    const start = new Date(filters.customStart || "2026-12-01");
    const end = new Date(filters.customEnd || "2026-12-16");
    const diff = Math.max(1, Math.min(365, Math.round((end.getTime() - start.getTime()) / 86_400_000) + 1));
    dayCount = Number.isFinite(diff) ? diff : 14;
    periodLabel = `${filters.customStart} → ${filters.customEnd} · ${dayCount} days · vs prior ${dayCount} days`;
  }

  // 2. Cross-filter multipliers
  const countryMatch = COUNTRY_SHARES.find((c) => c.code === filters.country);
  const countryMult = filters.country === "ALL" ? 1 : countryMatch?.weight ?? 0.02;

  const pageMatch = PAGE_WEIGHTS.find((p) => p.path === filters.page);
  const pageMult = filters.page === "ALL" ? 1 : pageMatch?.weight ?? 0.05;

  const deviceMult =
    filters.device === "all" ? 1 : DEVICE_WEIGHTS[filters.device];

  const refMatch = REFERRAL_WEIGHTS.find((r) => r.source === filters.referral);
  const refMult = filters.referral === "ALL" ? 1 : refMatch?.weight ?? 0.05;

  const combinedMult = countryMult * pageMult * deviceMult * refMult;
  const baseDailyViews = 468 + context.liveEventsCount * 3;
  const totalPageviews = Math.max(12, Math.round(baseDailyViews * dayCount * combinedMult));
  const prevPageviews = Math.max(10, Math.round(totalPageviews / 1.142));
  const pageviewsDeltaPct = Number((((totalPageviews - prevPageviews) / prevPageviews) * 100).toFixed(1));

  const avgDailyUniques = Math.max(6, Math.round((totalPageviews / dayCount) * 0.43));
  const prevDailyUniques = Math.max(5, Math.round(avgDailyUniques / 1.098));
  const uniquesDeltaPct = Number((((avgDailyUniques - prevDailyUniques) / prevDailyUniques) * 100).toFixed(1));

  // Build time series (7 to 14 plotted points for clean readability)
  const pointCount = filters.range === "today" ? 12 : filters.range === "7d" ? 7 : filters.range === "12m" ? 12 : 14;
  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const series: SeriesPoint[] = Array.from({ length: pointCount }, (_, idx) => {
    const wave = 0.84 + Math.sin(idx * 0.92 + 0.4) * 0.18 + (idx === pointCount - 2 ? 0.24 : 0);
    const pv = Math.max(2, Math.round((totalPageviews / pointCount) * wave));
    const uq = Math.max(1, Math.round(pv * 0.44));
    const prevPv = Math.max(1, Math.round(pv * (0.86 + Math.cos(idx * 0.7) * 0.06)));
    let label = `Day ${idx + 1}`;
    if (filters.range === "today") label = formatHour(idx * 2);
    else if (filters.range === "7d") label = DAY_LABELS[idx % 7];
    else if (filters.range === "12m") label = monthNames[idx % 12];
    else label = `${Math.max(1, Math.round(((idx + 1) / pointCount) * dayCount))}d`;
    return { label, pageviews: pv, uniques: uq, prevPageviews: prevPv };
  });

  const pageviewsSpark = series.map((s) => s.pageviews);
  const uniquesSpark = series.map((s) => s.uniques);

  // Countries breakdown (note: reflects page/device/referral filters so clicking a country keeps map context visible while highlighting selected)
  const nonCountryTotal = Math.max(12, Math.round(baseDailyViews * dayCount * pageMult * deviceMult * refMult));
  const countries: CountryMetric[] = COUNTRY_SHARES.map((c) => {
    const views = Math.max(1, Math.round(nonCountryTotal * c.weight));
    return {
      code: c.code,
      name: c.name,
      views,
      sharePct: Number((c.weight * 100).toFixed(1)),
    };
  });

  // Pages breakdown
  const pagesBaseTotal = Math.max(12, Math.round(baseDailyViews * dayCount * countryMult * deviceMult * refMult));
  const pages: PageRow[] = PAGE_WEIGHTS.filter(
    (p) => filters.page === "ALL" || p.path === filters.page,
  ).map((p) => {
    const views = Math.max(1, Math.round(pagesBaseTotal * p.weight));
    return {
      path: p.path,
      title: p.title,
      locale: p.locale,
      views,
      sharePct: filters.page === "ALL" ? Number((p.weight * 100).toFixed(1)) : 100,
    };
  });

  const topPage = pages[0] ?? {
    path: "/",
    title: "Homepage (English)",
    locale: "EN" as const,
    views: totalPageviews,
    sharePct: 100,
  };

  // Average time per user (ATPU)
  const baseAtpu = filters.page === "/games" ? 412 : filters.page === "/register" ? 295 : 228;
  const atpuSeconds = Math.round(baseAtpu * (filters.device === "mobile" ? 0.94 : filters.device === "desktop" ? 1.12 : 1));
  const atpuMeasuredVisitors = Math.max(5, Math.round(avgDailyUniques * Math.min(dayCount, 30) * 0.78));

  // 24-hour Pacific Time profile & 7x24 heatmap
  const sumHourWeight = HOUR_PROFILE.reduce((a, b) => a + b, 0);
  const hourly: HourlyPoint[] = HOUR_PROFILE.map((w, h) => {
    const views = Math.max(1, Math.round((totalPageviews * w) / sumHourWeight));
    const prevViews = Math.max(1, Math.round(views * (0.87 + Math.sin(h * 0.45) * 0.08)));
    return { hour: h, label: formatHour(h), views, prevViews };
  });

  const maxHourItem = hourly.reduce((best, cur) => (cur.views > best.views ? cur : best), hourly[0]);
  const minHourItem = hourly.reduce((best, cur) => (cur.views < best.views ? cur : best), hourly[0]);
  const totalHourlyViews = hourly.reduce((a, b) => a + b.views, 0) || 1;

  const heatmap: number[][] = DAY_MULT.map((dm, dIdx) =>
    HOUR_PROFILE.map((hw, hIdx) => {
      // Saturday morning school rush (8 AM – 1 PM PST) boost
      const satBoost = dIdx === 5 && hIdx >= 8 && hIdx <= 13 ? 1.55 : 1;
      const friEveningBoost = dIdx === 4 && hIdx >= 17 && hIdx <= 21 ? 1.35 : 1;
      return Math.max(0, Math.round(((totalPageviews / 7) * (hw / sumHourWeight)) * dm * satBoost * friEveningBoost));
    }),
  );
  const heatmapMax = Math.max(...heatmap.flat(), 1);

  const daySums = heatmap.map((row) => row.reduce((a, b) => a + b, 0));
  const totalDaySum = daySums.reduce((a, b) => a + b, 0) || 1;
  const busiestDayIdx = daySums.indexOf(Math.max(...daySums));

  // Devices breakdown
  const devBase = Math.max(12, Math.round(baseDailyViews * dayCount * countryMult * pageMult * refMult));
  const mobCount = filters.device === "all" || filters.device === "mobile" ? Math.round(devBase * DEVICE_WEIGHTS.mobile) : 0;
  const deskCount = filters.device === "all" || filters.device === "desktop" ? Math.round(devBase * DEVICE_WEIGHTS.desktop) : 0;
  const tabCount = filters.device === "all" || filters.device === "tablet" ? Math.round(devBase * DEVICE_WEIGHTS.tablet) : 0;
  const devTotal = Math.max(1, mobCount + deskCount + tabCount);

  // Referrals breakdown
  const refBase = Math.max(12, Math.round(baseDailyViews * dayCount * countryMult * pageMult * deviceMult));
  const referrals: ReferralRow[] = REFERRAL_WEIGHTS.filter(
    (r) => filters.referral === "ALL" || r.source === filters.referral,
  ).map((r) => ({
    source: r.source,
    tag: r.tag,
    views: Math.max(1, Math.round(refBase * r.weight)),
    sharePct: filters.referral === "ALL" ? Number((r.weight * 100).toFixed(1)) : 100,
  }));

  // Time spent per game (synced live to CMS arcadeGames)
  const gameWeights = [0.32, 0.25, 0.19, 0.14, 0.1];
  const gameTotalMins = Math.max(24, Math.round(dayCount * 118 * countryMult * deviceMult * refMult));
  const gameTimes: GameTimeRow[] = context.arcadeGames.map((g, idx) => {
    const w = gameWeights[idx % gameWeights.length];
    const mins = Math.max(8, Math.round(gameTotalMins * w));
    const sessions = Math.max(3, Math.round(mins / 6.4));
    return {
      id: g.id,
      title: g.title_en,
      totalMinutes: mins,
      sessions,
      formattedTime: formatMinutes(mins),
    };
  });

  // Live visitors roster (filtered by active country/device if selected)
  const allLiveVisitors: LiveVisitorRow[] = [
    { id: "lv-1", city: "Surrey, BC", countryCode: "CA", countryName: "Canada", route: "/register", device: "Mobile", secondsAgo: 12 },
    { id: "lv-2", city: "Delta, BC", countryCode: "CA", countryName: "Canada", route: "/games", device: "Tablet", secondsAgo: 28 },
    { id: "lv-3", city: "Langley, BC", countryCode: "CA", countryName: "Canada", route: "/", device: "Desktop", secondsAgo: 41 },
    { id: "lv-4", city: "Cairo", countryCode: "EG", countryName: "Egypt", route: "/ar/", device: "Mobile", secondsAgo: 55 },
    { id: "lv-5", city: "Coquitlam, BC", countryCode: "CA", countryName: "Canada", route: "/about/curriculum", device: "Desktop", secondsAgo: 74 },
    { id: "lv-6", city: "Seattle, WA", countryCode: "US", countryName: "United States", route: "/support", device: "Mobile", secondsAgo: 98 },
    { id: "lv-7", city: "Dubai", countryCode: "AE", countryName: "United Arab Emirates", route: "/programs", device: "Mobile", secondsAgo: 132 },
  ];
  const liveVisitors = allLiveVisitors.filter((v) => {
    if (filters.country !== "ALL" && v.countryCode !== filters.country) return false;
    if (filters.device !== "all" && v.device.toLowerCase() !== filters.device) return false;
    return true;
  });

  // Row 9: Live BCEA Sponsor ROI, Newsletter & Adhan engagement
  const planPriceMap = new Map(
    context.sponsorPlans.map((p) => [
      p.tier_key.toLowerCase(),
      p.interval === "annual" ? Math.round(p.price_cad / 12) : p.price_cad,
    ]),
  );
  const sponsorRoi: SponsorRoiRow[] = context.sponsors.map((s, idx) => {
    const imp = Math.max(40, Math.round(totalPageviews * (0.48 - idx * 0.08)));
    const ctr = Number((3.4 + (idx % 3) * 0.75).toFixed(2));
    const clicks = Math.max(2, Math.round((imp * ctr) / 100));
    const tierKey = s.tier.toLowerCase();
    const monthlyCad =
      planPriceMap.get(tierKey) ??
      (tierKey === "gold" ? 350 : tierKey === "silver" ? 200 : 100);
    return {
      id: s.id,
      businessName: s.business_name,
      tier: s.tier,
      impressions: imp,
      clicks,
      ctrPct: ctr,
      monthlyCad,
    };
  });
  const totalSponsorRevenueCad = sponsorRoi.reduce((acc, s) => acc + s.monthlyCad, 0);

  const newsletterBase = Math.max(12, Math.round(dayCount * 4.5 * countryMult) + context.newsletterCount);
  const newsletterSources = [
    { source: "Homepage Bento & Footer", signups: Math.round(newsletterBase * 0.42), convPct: 4.8 },
    { source: "Registration Confirmation", signups: Math.round(newsletterBase * 0.31), convPct: 38.4 },
    { source: "Ramadan & Eid Bazaar Hub", signups: Math.round(newsletterBase * 0.17), convPct: 7.2 },
    { source: "Games & Study Packs", signups: Math.max(1, Math.round(newsletterBase * 0.1)), convPct: 3.1 },
  ];

  const adhanCheckins = {
    dailyAvg: Math.max(14, Math.round(avgDailyUniques * 0.62)),
    chimeOptInPct: 24.6,
    topCity: "Surrey, BC (ISNA)",
    totalPeriodViews: Math.max(14, Math.round(totalPageviews * 0.34)),
  };

  return {
    periodLabel,
    dayCount,
    totalPageviews,
    prevPageviews,
    pageviewsDeltaPct,
    pageviewsSpark,
    avgDailyUniques,
    prevDailyUniques,
    uniquesDeltaPct,
    uniquesSpark,
    topPageTitle: topPage.title,
    topPagePath: topPage.path,
    topPageViews: topPage.views,
    topPageSharePct: topPage.sharePct,
    topPageDeltaPct: 16.4,
    atpuSeconds,
    atpuDeltaPct: 8.2,
    atpuMeasuredVisitors,
    liveNowBase: Math.max(1, liveVisitors.length),
    series,
    peakHourLabel: maxHourItem.label,
    peakHourPct: Number(((maxHourItem.views / totalHourlyViews) * 100).toFixed(1)),
    bestThreeHours: "5 PM – 8 PM PST",
    busiestDayLabel: DAY_LABELS[busiestDayIdx],
    busiestDayPct: Number(((daySums[busiestDayIdx] / totalDaySum) * 100).toFixed(1)),
    quietestHourLabel: minHourItem.label,
    hourly,
    heatmap,
    heatmapMax,
    countries,
    liveVisitors,
    devices: {
      mobile: { count: mobCount, pct: Number(((mobCount / devTotal) * 100).toFixed(1)) },
      tablet: { count: tabCount, pct: Number(((tabCount / devTotal) * 100).toFixed(1)) },
      desktop: { count: deskCount, pct: Number(((deskCount / devTotal) * 100).toFixed(1)) },
    },
    gameTimes,
    referrals,
    pages,
    sponsorRoi,
    totalSponsorRevenueCad,
    newsletterSources,
    adhanCheckins,
  };
}
