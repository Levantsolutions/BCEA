"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Activity,
  ChevronRight,
  Clock,
  Compass,
  Download,
  FilterX,
  Gamepad2,
  Handshake,
  Mail,
  Monitor,
  Printer,
  Smartphone,
  Tablet,
  TrendingUp,
} from "lucide-react";
import { usePlatformData } from "@/context/PlatformDataContext";
import { useAuth } from "@/context/AuthContext";
import { AdminShell } from "@/components/admin/AdminShell";
import { WorldMapChoropleth } from "@/components/admin/WorldMapChoropleth";
import {
  computeGranularAnalytics,
  FILTER_COUNTRY_OPTIONS,
  FILTER_PAGE_OPTIONS,
  FILTER_REFERRAL_OPTIONS,
  type DeviceFilter,
  type GranularRange,
} from "@/data/analyticsGranular";

const QUICK_RANGES: Array<{ id: Exclude<GranularRange, "custom">; label: string }> = [
  { id: "today", label: "Today" },
  { id: "7d", label: "7 days" },
  { id: "30d", label: "30 days" },
  { id: "90d", label: "90 days" },
  { id: "12m", label: "12 months" },
];

const DAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function buildSmoothPath(points: Array<{ x: number; y: number }>): string {
  if (points.length === 0) return "";
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const midX = ((p0.x + p1.x) / 2).toFixed(1);
    d += ` C ${midX} ${p0.y.toFixed(1)}, ${midX} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
  }
  return d;
}

function MiniSparkline({
  values,
  color = "#0D646B",
  fillId,
}: {
  values: number[];
  color?: string;
  fillId: string;
}) {
  const max = Math.max(...values, 1);
  const min = Math.min(...values, 0);
  const span = Math.max(1, max - min);
  const w = 140;
  const h = 34;
  const pts = values.map((v, i) => ({
    x: values.length <= 1 ? w / 2 : (i / (values.length - 1)) * w,
    y: h - 3 - ((v - min) / span) * (h - 7),
  }));
  const line = buildSmoothPath(pts);
  const area = `${line} L ${w} ${h} L 0 ${h} Z`;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-9 w-full overflow-visible" aria-hidden>
      <defs>
        <linearGradient id={fillId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.28" />
          <stop offset="100%" stopColor={color} stopOpacity="0.02" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#${fillId})`} />
      <path d={line} fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" />
    </svg>
  );
}

function heatCellBg(value: number, max: number): string {
  if (value <= 0 || max <= 0) return "#F2EFE8";
  const r = value / max;
  if (r > 0.78) return "#0D646B";
  if (r > 0.56) return "#1F8388";
  if (r > 0.36) return "#4CA7A9";
  if (r > 0.18) return "#8ECBC9";
  return "#CFEAE8";
}

function formatClock(d: Date): string {
  return d.toLocaleTimeString("en-CA", {
    hour12: false,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

function useContainerWidth(
  ref: React.RefObject<HTMLDivElement | null>,
  fallback = 1020,
): number {
  const [width, setWidth] = useState(fallback);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const next = Math.floor(el.getBoundingClientRect().width);
      if (next > 160) setWidth(next);
    };
    const raf = window.requestAnimationFrame(measure);
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", measure);
      return () => {
        window.cancelAnimationFrame(raf);
        window.removeEventListener("resize", measure);
      };
    }
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => {
      window.cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [ref]);
  return width;
}

export default function GranularAnalyticsPage() {
  const { can } = useAuth();
  const { sponsors, sponsorPlans, arcadeGames, telemetry } = usePlatformData();

  // Filter state
  const [range, setRange] = useState<GranularRange>("7d");
  const [draftStart, setDraftStart] = useState("2026-12-01");
  const [draftEnd, setDraftEnd] = useState("2026-12-16");
  const [appliedStart, setAppliedStart] = useState("2026-12-01");
  const [appliedEnd, setAppliedEnd] = useState("2026-12-16");
  const [country, setCountry] = useState("ALL");
  const [pageFilter, setPageFilter] = useState("ALL");
  const [deviceFilter, setDeviceFilter] = useState<DeviceFilter>("all");
  const [referralFilter, setReferralFilter] = useState("ALL");

  // Interactive hover state
  const [hoveredSeriesIdx, setHoveredSeriesIdx] = useState<number | null>(null);
  const [hoveredHourIdx, setHoveredHourIdx] = useState<number | null>(null);
  const [hoveredCell, setHoveredCell] = useState<{ day: number; hour: number; views: number } | null>(
    null,
  );

  // Live 10-second heartbeat sparkline & clock
  const [liveTrend, setLiveTrend] = useState<number[]>([5, 6, 5, 7, 6, 8, 7, 6, 7, 7]);
  const [lastUpdated, setLastUpdated] = useState<string>(() => formatClock(new Date()));

  useEffect(() => {
    const id = window.setInterval(() => {
      setLiveTrend((prev) => {
        const last = prev[prev.length - 1] ?? 6;
        const delta = Math.random() > 0.52 ? 1 : Math.random() > 0.45 ? 0 : -1;
        const next = Math.max(2, Math.min(18, last + delta));
        return [...prev.slice(1), next];
      });
      setLastUpdated(formatClock(new Date()));
    }, 10_000);
    return () => window.clearInterval(id);
  }, []);

  const report = useMemo(
    () =>
      computeGranularAnalytics(
        {
          range,
          customStart: appliedStart,
          customEnd: appliedEnd,
          country,
          page: pageFilter,
          device: deviceFilter,
          referral: referralFilter,
        },
        {
          sponsors,
          sponsorPlans,
          arcadeGames,
          liveEventsCount: telemetry.length,
          newsletterCount: telemetry.filter((e) => e.type === "newsletter_signup").length,
        },
      ),
    [
      range,
      appliedStart,
      appliedEnd,
      country,
      pageFilter,
      deviceFilter,
      referralFilter,
      sponsors,
      sponsorPlans,
      arcadeGames,
      telemetry,
    ],
  );

  const liveNowCount = Math.max(
    1,
    Math.round(
      ((liveTrend[liveTrend.length - 1] ?? 6) / 7) * report.liveNowBase,
    ),
  );

  const hasActiveCrossFilter =
    country !== "ALL" ||
    pageFilter !== "ALL" ||
    deviceFilter !== "all" ||
    referralFilter !== "ALL";

  const resetCrossFilters = () => {
    setCountry("ALL");
    setPageFilter("ALL");
    setDeviceFilter("all");
    setReferralFilter("ALL");
  };

  // Exports
  const exportCsv = () => {
    const lines = [
      ["Section", "Label", "Metric 1", "Metric 2"],
      ["Summary", "Period", report.periodLabel, ""],
      ["Summary", "Total Pageviews", String(report.totalPageviews), `${report.pageviewsDeltaPct}% vs prior`],
      ["Summary", "Avg Daily Uniques", String(report.avgDailyUniques), `${report.uniquesDeltaPct}% vs prior`],
      ["Summary", "ATPU (seconds)", String(report.atpuSeconds), `${report.atpuMeasuredVisitors} measured`],
      ...report.countries.map((c) => ["Country", `${c.code} ${c.name}`, String(c.views), `${c.sharePct}%`]),
      ...report.pages.map((p) => ["Page", `${p.path} (${p.locale})`, String(p.views), `${p.sharePct}%`]),
      ...report.sponsorRoi.map((s) => [
        "Sponsor ROI",
        s.businessName,
        `${s.impressions} imp / ${s.clicks} clicks`,
        `$${s.monthlyCad} CAD/mo`,
      ]),
    ];
    const csv = lines
      .map((row) => row.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `bcea-analytics-${range}-${country.toLowerCase()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `bcea-analytics-${range}-${country.toLowerCase()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Responsive container width measurement (full-bleed edge-to-edge charts, 1:1 pixel ratio)
  const primaryChartRef = useRef<HTMLDivElement | null>(null);
  const hourlyChartRef = useRef<HTMLDivElement | null>(null);
  const measuredPrimaryW = useContainerWidth(primaryChartRef, 1040);
  const measuredHourlyW = useContainerWidth(hourlyChartRef, 1040);

  // Primary Chart geometry (Row 2)
  const chartW = Math.max(540, measuredPrimaryW);
  const chartH = 240;
  const padL = 46;
  const padR = 22;
  const padT = 18;
  const padB = 30;
  const plotW = chartW - padL - padR;
  const plotH = chartH - padT - padB;
  const maxSeriesVal = Math.max(
    ...report.series.flatMap((p) => [p.pageviews, p.prevPageviews, p.uniques]),
    10,
  );
  const toChartX = (idx: number) =>
    report.series.length <= 1
      ? padL + plotW / 2
      : padL + (idx / (report.series.length - 1)) * plotW;
  const toChartY = (val: number) => padT + plotH - (val / maxSeriesVal) * plotH;

  const pvPts = report.series.map((p, i) => ({ x: toChartX(i), y: toChartY(p.pageviews) }));
  const uqPts = report.series.map((p, i) => ({ x: toChartX(i), y: toChartY(p.uniques) }));
  const prevPts = report.series.map((p, i) => ({ x: toChartX(i), y: toChartY(p.prevPageviews) }));

  const pvLine = buildSmoothPath(pvPts);
  const pvArea = `${pvLine} L ${toChartX(report.series.length - 1).toFixed(1)} ${(padT + plotH).toFixed(1)} L ${padL} ${(padT + plotH).toFixed(1)} Z`;
  const uqLine = buildSmoothPath(uqPts);
  const prevLine = buildSmoothPath(prevPts);

  // 24-Hour Curve geometry (Row 3)
  const hW = Math.max(540, measuredHourlyW);
  const hH = 176;
  const hPadL = 38;
  const hPadR = 24;
  const hPadT = 22;
  const hPadB = 26;
  const hPlotW = hW - hPadL - hPadR;
  const hPlotH = hH - hPadT - hPadB;
  const maxHourVal = Math.max(...report.hourly.flatMap((h) => [h.views, h.prevViews]), 5);
  const toHourX = (h: number) => hPadL + (h / 23) * hPlotW;
  const toHourY = (v: number) => hPadT + hPlotH - (v / maxHourVal) * hPlotH;
  const hourPts = report.hourly.map((pt) => ({ x: toHourX(pt.hour), y: toHourY(pt.views) }));
  const hourPrevPts = report.hourly.map((pt) => ({ x: toHourX(pt.hour), y: toHourY(pt.prevViews) }));
  const hourLine = buildSmoothPath(hourPts);
  const hourArea = `${hourLine} L ${toHourX(23).toFixed(1)} ${(hPadT + hPlotH).toFixed(1)} L ${hPadL} ${(hPadT + hPlotH).toFixed(1)} Z`;
  const hourPrevLine = buildSmoothPath(hourPrevPts);
  const peakHourObj = report.hourly.reduce((a, b) => (b.views > a.views ? b : a), report.hourly[0]);

  const maxCountryViews = Math.max(...report.countries.map((c) => c.views), 1);
  const maxGameMins = Math.max(...report.gameTimes.map((g) => g.totalMinutes), 1);
  const maxReferralViews = Math.max(...report.referrals.map((r) => r.views), 1);
  const maxPageViews = Math.max(...report.pages.map((p) => p.views), 1);

  return (
    <AdminShell
      requiredPermission="analytics:read"
      title={{ en: "Granular Analytics", ar: "التحليلات التفصيلية الشاملة" }}
      subtitle={{
        en: "Privacy-first, cookie-free telemetry across BCEA pages, Games, Arabic/English routes, Ethical Sponsors, and Adhan check-ins.",
        ar: "قياسات دقيقة خالية من ملفات التتبع لجميع الصفحات والألعاب والرعاة ومواقيت الصلاة.",
      }}
    >
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs font-medium text-ink-2">
        <Link href="/admin/cms" className="hover:text-teal">
          Admin
        </Link>
        <ChevronRight className="size-3.5" />
        <span className="font-semibold text-nile">Analytics</span>
      </nav>

      {/* Sticky Multi-Filter Control Bar */}
      <div className="sticky top-16 z-20 rounded-2xl border border-sand bg-surface/95 p-3.5 shadow-sm backdrop-blur-md">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          {/* Quick range pills */}
          <div className="flex flex-wrap items-center gap-1 rounded-full border border-sand bg-canvas p-1">
            {QUICK_RANGES.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setRange(r.id)}
                className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                  range === r.id
                    ? "bg-nile text-white shadow-xs"
                    : "text-ink-2 hover:text-nile"
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>

          {/* Custom Date Range + Apply */}
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <input
              type="date"
              aria-label="Start date"
              value={draftStart}
              onChange={(e) => setDraftStart(e.target.value)}
              className="tabular h-8 rounded-lg border border-sand bg-canvas px-2 text-xs font-medium text-nile"
            />
            <span className="text-ink-2">→</span>
            <input
              type="date"
              aria-label="End date"
              value={draftEnd}
              onChange={(e) => setDraftEnd(e.target.value)}
              className="tabular h-8 rounded-lg border border-sand bg-canvas px-2 text-xs font-medium text-nile"
            />
            <button
              type="button"
              onClick={() => {
                setAppliedStart(draftStart);
                setAppliedEnd(draftEnd);
                setRange("custom");
              }}
              className={`h-8 rounded-lg px-3 text-xs font-bold transition ${
                range === "custom"
                  ? "bg-teal text-white"
                  : "border border-sand bg-surface text-nile hover:border-teal"
              }`}
            >
              Apply
            </button>
          </div>

          {/* Export Actions */}
          {can("analytics:export") && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={exportCsv}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-sand bg-surface px-2.5 text-xs font-semibold text-nile hover:border-teal"
              >
                <Download className="size-3.5 text-teal" />
                CSV
              </button>
              <button
                type="button"
                onClick={exportJson}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-sand bg-surface px-2.5 text-xs font-semibold text-nile hover:border-teal"
              >
                <Download className="size-3.5 text-gold" />
                JSON
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-nile px-3 text-xs font-semibold text-white hover:bg-teal"
              >
                <Printer className="size-3.5" />
                Print / PDF
              </button>
            </div>
          )}
        </div>

        {/* 4 Cross-Filter Dropdowns + Comparison Period Subtitle */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-sand/70 pt-3">
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter by country"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="h-8 rounded-lg border border-sand bg-canvas px-2.5 text-xs font-semibold text-nile focus:border-teal focus:outline-none"
            >
              {FILTER_COUNTRY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by page or game"
              value={pageFilter}
              onChange={(e) => setPageFilter(e.target.value)}
              className="h-8 max-w-[220px] rounded-lg border border-sand bg-canvas px-2.5 text-xs font-semibold text-nile focus:border-teal focus:outline-none"
            >
              {FILTER_PAGE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by device"
              value={deviceFilter}
              onChange={(e) => setDeviceFilter(e.target.value as DeviceFilter)}
              className="h-8 rounded-lg border border-sand bg-canvas px-2.5 text-xs font-semibold text-nile focus:border-teal focus:outline-none"
            >
              <option value="all">All devices</option>
              <option value="mobile">Mobile</option>
              <option value="tablet">Tablet</option>
              <option value="desktop">Web browser (desktop)</option>
            </select>

            <select
              aria-label="Filter by referral source"
              value={referralFilter}
              onChange={(e) => setReferralFilter(e.target.value)}
              className="h-8 rounded-lg border border-sand bg-canvas px-2.5 text-xs font-semibold text-nile focus:border-teal focus:outline-none"
            >
              {FILTER_REFERRAL_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>

            {hasActiveCrossFilter && (
              <button
                type="button"
                onClick={resetCrossFilters}
                className="inline-flex h-8 items-center gap-1 rounded-lg bg-gold-100 px-2.5 text-xs font-bold text-nile hover:bg-gold"
              >
                <FilterX className="size-3.5" />
                Reset filters
              </button>
            )}
          </div>

          <p className="tabular text-[0.73rem] font-medium text-ink-2">
            {report.periodLabel}
          </p>
        </div>
      </div>

      {/* ROW 1 · 5 Executive Sparkline KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {/* 1. Total pageviews */}
        <div className="card flex flex-col justify-between p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-ink-2">Total pageviews</span>
            <span className="tabular rounded-full bg-emerald-50 px-2 py-0.5 text-[0.68rem] font-bold text-emerald">
              +{report.pageviewsDeltaPct}%
            </span>
          </div>
          <p className="tabular mt-1.5 font-display text-2xl font-extrabold text-nile">
            {report.totalPageviews.toLocaleString()}
          </p>
          <div className="my-1.5">
            <MiniSparkline values={report.pageviewsSpark} color="#0D646B" fillId="spark-pv" />
          </div>
          <p className="tabular text-[0.7rem] text-ink-2">
            Prior period: {report.prevPageviews.toLocaleString()}
          </p>
        </div>

        {/* 2. Unique visitors (per day) */}
        <div className="card flex flex-col justify-between p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-ink-2">Unique visitors (per day)</span>
            <span className="tabular rounded-full bg-emerald-50 px-2 py-0.5 text-[0.68rem] font-bold text-emerald">
              +{report.uniquesDeltaPct}%
            </span>
          </div>
          <p className="tabular mt-1.5 font-display text-2xl font-extrabold text-nile">
            {report.avgDailyUniques.toLocaleString()}
          </p>
          <div className="my-1.5">
            <MiniSparkline values={report.uniquesSpark} color="#C6922C" fillId="spark-uq" />
          </div>
          <p className="tabular text-[0.7rem] text-ink-2">
            Prior avg: {report.prevDailyUniques.toLocaleString()}/day
          </p>
        </div>

        {/* 3. Most visited page */}
        <div className="card flex flex-col justify-between p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-ink-2">Most visited page</span>
            <span className="tabular rounded-full bg-emerald-50 px-2 py-0.5 text-[0.68rem] font-bold text-emerald">
              +{report.topPageDeltaPct}%
            </span>
          </div>
          <div className="mt-1.5">
            <p className="truncate font-display text-base font-extrabold text-nile" title={report.topPageTitle}>
              {report.topPageTitle}
            </p>
            <p className="truncate font-mono text-[0.7rem] text-teal">{report.topPagePath}</p>
          </div>
          <div className="my-2.5 h-2 w-full overflow-hidden rounded-full bg-sand-50">
            <div
              className="h-full rounded-full bg-gradient-to-r from-teal to-leaf"
              style={{ width: `${Math.min(100, Math.max(8, report.topPageSharePct))}%` }}
            />
          </div>
          <p className="tabular text-[0.7rem] text-ink-2">
            {report.topPageViews.toLocaleString()} views · {report.topPageSharePct}% of all
          </p>
        </div>

        {/* 4. Average time per user (ATPU) */}
        <div className="card flex flex-col justify-between p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-ink-2">Avg. time per user (ATPU)</span>
            <span className="tabular rounded-full bg-emerald-50 px-2 py-0.5 text-[0.68rem] font-bold text-emerald">
              +{report.atpuDeltaPct}%
            </span>
          </div>
          <p className="tabular mt-1.5 font-display text-2xl font-extrabold text-nile">
            {Math.floor(report.atpuSeconds / 60)}m {report.atpuSeconds % 60}s
          </p>
          <div className="my-2 flex items-center gap-1.5 text-[0.72rem] text-teal">
            <Clock className="size-3.5" />
            <span>Active visible engagement</span>
          </div>
          <p className="tabular text-[0.7rem] text-ink-2">
            {report.atpuMeasuredVisitors.toLocaleString()} visitors measured
          </p>
        </div>

        {/* 5. Live now */}
        <div className="card flex flex-col justify-between border-teal/30 bg-gradient-to-br from-white to-teal-50/40 p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-ink-2">Live now</span>
            <span className="inline-flex items-center gap-1.5 text-[0.68rem] font-bold text-emerald">
              <span className="size-2 animate-pulse rounded-full bg-leaf" />
              Live
            </span>
          </div>
          <p className="tabular mt-1.5 font-display text-2xl font-extrabold text-nile">
            {liveNowCount}
          </p>
          <div className="my-1.5">
            <MiniSparkline values={liveTrend} color="#13735E" fillId="spark-live" />
          </div>
          <div className="flex items-center justify-between text-[0.68rem] text-ink-2">
            <span>On the site this minute</span>
            <span className="font-semibold text-teal">Trend: every 10 seconds</span>
          </div>
        </div>
      </div>

      {/* ROW 2 · Primary Dual-Series Smooth Area Chart */}
      <div className="card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-nile">
              Pageviews and unique visitors
            </h2>
            <p className="text-xs text-ink-2">
              Hover any interval to compare current pageviews, unique visitors, and the previous period.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-ink-2">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-teal" />
              Pageviews
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-gold" />
              Unique visitors
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-0.5 w-4 border-t-2 border-dashed border-ink-2/60" />
              Pageviews, previous period
            </span>
          </div>
        </div>

        <div ref={primaryChartRef} className="mt-4 w-full overflow-x-auto">
          <svg
            viewBox={`0 0 ${chartW} ${chartH}`}
            width={chartW}
            height={chartH}
            className="block w-full min-w-[540px]"
            role="img"
            aria-label="Pageviews and unique visitors dual series area chart"
          >
            <defs>
              <linearGradient id="bcea-teal-area" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0D646B" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#0D646B" stopOpacity="0.02" />
              </linearGradient>
            </defs>

            {/* Horizontal grid lines & Y axis */}
            {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
              const y = padT + plotH * (1 - frac);
              const val = Math.round(maxSeriesVal * frac);
              return (
                <g key={frac}>
                  <line x1={padL} x2={chartW - padR} y1={y} y2={y} stroke="#E6DFD1" strokeWidth={1} />
                  <text x={padL - 8} y={y + 3} textAnchor="end" fontSize="10" fill="#5A6674" className="tabular">
                    {val.toLocaleString()}
                  </text>
                </g>
              );
            })}

            {/* Previous period dashed line */}
            <path
              d={prevLine}
              fill="none"
              stroke="#94A3B8"
              strokeWidth={1.7}
              strokeDasharray="5 4"
            />

            {/* Primary Pageviews smooth area + stroke */}
            <path d={pvArea} fill="url(#bcea-teal-area)" />
            <path d={pvLine} fill="none" stroke="#0D646B" strokeWidth={2.5} strokeLinecap="round" />

            {/* Unique visitors secondary line */}
            <path d={uqLine} fill="none" stroke="#C6922C" strokeWidth={2} strokeLinecap="round" />

            {/* X-axis labels + interactive hover hit targets */}
            {report.series.map((pt, i) => {
              const x = toChartX(i);
              const isHov = hoveredSeriesIdx === i;
              return (
                <g
                  key={pt.label + i}
                  onMouseEnter={() => setHoveredSeriesIdx(i)}
                  onMouseLeave={() => setHoveredSeriesIdx(null)}
                  className="cursor-pointer"
                >
                  {isHov && (
                    <line
                      x1={x}
                      x2={x}
                      y1={padT}
                      y2={padT + plotH}
                      stroke="#0B1F3A"
                      strokeWidth={1}
                      strokeDasharray="3 3"
                    />
                  )}
                  <circle
                    cx={x}
                    cy={toChartY(pt.pageviews)}
                    r={isHov ? 5 : 3}
                    fill="#0D646B"
                    stroke="#FFFFFF"
                    strokeWidth={1.5}
                  />
                  <circle
                    cx={x}
                    cy={toChartY(pt.uniques)}
                    r={isHov ? 4.5 : 2.5}
                    fill="#C6922C"
                    stroke="#FFFFFF"
                    strokeWidth={1.2}
                  />
                  <text
                    x={x}
                    y={chartH - 8}
                    textAnchor="middle"
                    fontSize="10"
                    fill="#5A6674"
                  >
                    {pt.label}
                  </text>
                  <rect
                    x={x - plotW / (report.series.length * 2)}
                    y={padT}
                    width={plotW / report.series.length}
                    height={plotH}
                    fill="transparent"
                  />
                </g>
              );
            })}
          </svg>
        </div>

        {/* Live hover detail bar */}
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-canvas px-3.5 py-2 text-xs">
          {hoveredSeriesIdx !== null && report.series[hoveredSeriesIdx] ? (
            <>
              <span className="font-bold text-nile">
                Interval: {report.series[hoveredSeriesIdx].label}
              </span>
              <div className="tabular flex flex-wrap gap-4">
                <span className="font-semibold text-teal">
                  Pageviews: {report.series[hoveredSeriesIdx].pageviews.toLocaleString()}
                </span>
                <span className="font-semibold text-gold-600">
                  Unique visitors: {report.series[hoveredSeriesIdx].uniques.toLocaleString()}
                </span>
                <span className="text-ink-2">
                  Previous period: {report.series[hoveredSeriesIdx].prevPageviews.toLocaleString()}
                </span>
              </div>
            </>
          ) : (
            <span className="text-ink-2">
              Hover over any data point above to inspect exact pageviews, unique visitors, and prior-period benchmarks.
            </span>
          )}
        </div>
      </div>

      {/* ROW 3 · Busiest hours (Pacific time, PST/PDT) */}
      <div className="card p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-bold text-nile">
              Busiest hours (Pacific time, PST/PDT)
            </h2>
            <p className="text-xs text-ink-2">
              Plan announcements, registration pushes, and scheduled CMS releases around Surrey family browsing peaks.
            </p>
          </div>
          <span className="rounded-full bg-teal-50 px-3 py-1 text-[0.72rem] font-bold text-teal">
            America/Vancouver · Pacific Time
          </span>
        </div>

        {/* 4 Insight Summary Cards */}
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-sand bg-canvas p-3.5">
            <p className="text-[0.7rem] font-bold uppercase tracking-wider text-ink-2">Peak hour</p>
            <p className="tabular mt-1 font-display text-lg font-extrabold text-nile">
              {report.peakHourLabel}
            </p>
            <p className="tabular text-xs font-semibold text-teal">
              {report.peakHourPct}% of all traffic
            </p>
          </div>
          <div className="rounded-xl border border-sand bg-canvas p-3.5">
            <p className="text-[0.7rem] font-bold uppercase tracking-wider text-ink-2">Best 3 hours</p>
            <p className="tabular mt-1 font-display text-lg font-extrabold text-nile">
              {report.bestThreeHours}
            </p>
            <p className="text-xs text-emerald font-semibold">Post announcements just before</p>
          </div>
          <div className="rounded-xl border border-sand bg-canvas p-3.5">
            <p className="text-[0.7rem] font-bold uppercase tracking-wider text-ink-2">Busiest day</p>
            <p className="mt-1 font-display text-lg font-extrabold text-nile">
              {report.busiestDayLabel}
            </p>
            <p className="tabular text-xs font-semibold text-teal">
              {report.busiestDayPct}% of weekly pageviews
            </p>
          </div>
          <div className="rounded-xl border border-sand bg-canvas p-3.5">
            <p className="text-[0.7rem] font-bold uppercase tracking-wider text-ink-2">Quietest hour</p>
            <p className="tabular mt-1 font-display text-lg font-extrabold text-nile">
              {report.quietestHourLabel}
            </p>
            <p className="text-xs text-ink-2">Good window for scheduled updates</p>
          </div>
        </div>

        {/* 24-Hour Smooth Curve */}
        <div ref={hourlyChartRef} className="mt-5 w-full overflow-x-auto">
          <svg
            viewBox={`0 0 ${hW} ${hH}`}
            width={hW}
            height={hH}
            className="block w-full min-w-[540px]"
            role="img"
            aria-label="24-hour Pacific time traffic distribution curve"
          >
            <defs>
              <linearGradient id="bcea-hour-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0D646B" stopOpacity="0.24" />
                <stop offset="100%" stopColor="#0D646B" stopOpacity="0.02" />
              </linearGradient>
            </defs>

            <path d={hourPrevLine} fill="none" stroke="#94A3B8" strokeWidth={1.5} strokeDasharray="4 4" />
            <path d={hourArea} fill="url(#bcea-hour-fill)" />
            <path d={hourLine} fill="none" stroke="#0D646B" strokeWidth={2.2} strokeLinecap="round" />

            {/* Peak callout marker */}
            <g>
              <line
                x1={toHourX(peakHourObj.hour)}
                x2={toHourX(peakHourObj.hour)}
                y1={hPadT}
                y2={hPadT + hPlotH}
                stroke="#C6922C"
                strokeWidth={1.2}
                strokeDasharray="3 3"
              />
              <circle
                cx={toHourX(peakHourObj.hour)}
                cy={toHourY(peakHourObj.views)}
                r={4.5}
                fill="#C6922C"
                stroke="#FFFFFF"
                strokeWidth={1.5}
              />
              <text
                x={toHourX(peakHourObj.hour)}
                y={Math.max(12, toHourY(peakHourObj.views) - 8)}
                textAnchor="middle"
                fontSize="10"
                fontWeight="700"
                fill="#0B1F3A"
              >
                Peak · {peakHourObj.label}
              </text>
            </g>

            {report.hourly.map((pt) => (
              <g
                key={pt.hour}
                onMouseEnter={() => setHoveredHourIdx(pt.hour)}
                onMouseLeave={() => setHoveredHourIdx(null)}
                className="cursor-pointer"
              >
                {pt.hour % 3 === 0 && (
                  <text
                    x={toHourX(pt.hour)}
                    y={hH - 6}
                    textAnchor="middle"
                    fontSize="9.5"
                    fill="#5A6674"
                  >
                    {pt.label}
                  </text>
                )}
                <rect
                  x={toHourX(pt.hour) - hPlotW / 48}
                  y={hPadT}
                  width={hPlotW / 24}
                  height={hPlotH}
                  fill="transparent"
                />
              </g>
            ))}
          </svg>
          {hoveredHourIdx !== null && report.hourly[hoveredHourIdx] && (
            <p className="tabular mt-1 text-center text-xs font-semibold text-nile">
              {report.hourly[hoveredHourIdx].label} PST:{" "}
              <span className="text-teal">
                {report.hourly[hoveredHourIdx].views.toLocaleString()} pageviews
              </span>{" "}
              (prior: {report.hourly[hoveredHourIdx].prevViews.toLocaleString()})
            </p>
          )}
        </div>

        {/* 7x24 Day and hour Heatmap Grid */}
        <div className="mt-5 border-t border-sand/70 pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-nile">Day and hour heatmap (Mon–Sun × 24h)</h3>
            <div className="flex items-center gap-1.5 text-[0.7rem] text-ink-2">
              <span>Fewer</span>
              {["#F2EFE8", "#CFEAE8", "#8ECBC9", "#4CA7A9", "#1F8388", "#0D646B"].map((c) => (
                <span key={c} className="size-3 rounded-xs" style={{ backgroundColor: c }} />
              ))}
              <span>More pageviews</span>
            </div>
          </div>

          <div className="mt-3 overflow-x-auto">
            <div className="min-w-[600px]">
              {/* Hour column headers */}
              <div className="mb-1 grid grid-cols-[44px_repeat(24,minmax(0,1fr))] gap-1 text-center text-[0.62rem] text-ink-2">
                <span />
                {Array.from({ length: 24 }, (_, h) => (
                  <span key={h}>{h % 3 === 0 ? `${h === 0 ? "12a" : h < 12 ? `${h}a` : h === 12 ? "12p" : `${h - 12}p`}` : ""}</span>
                ))}
              </div>
              {report.heatmap.map((row, dIdx) => (
                <div
                  key={DAY_NAMES[dIdx]}
                  className="mb-1 grid grid-cols-[44px_repeat(24,minmax(0,1fr))] items-center gap-1"
                >
                  <span className="text-[0.7rem] font-semibold text-ink-2">{DAY_NAMES[dIdx]}</span>
                  {row.map((val, hIdx) => (
                    <button
                      key={hIdx}
                      type="button"
                      onMouseEnter={() => setHoveredCell({ day: dIdx, hour: hIdx, views: val })}
                      onMouseLeave={() => setHoveredCell(null)}
                      style={{ backgroundColor: heatCellBg(val, report.heatmapMax) }}
                      className="h-5 w-full rounded-[3px] transition hover:ring-2 hover:ring-gold"
                      aria-label={`${DAY_NAMES[dIdx]} hour ${hIdx}: ${val} pageviews`}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>

          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[0.72rem] text-ink-2">
            <span>
              {hoveredCell ? (
                <strong className="tabular text-nile">
                  {DAY_NAMES[hoveredCell.day]} at{" "}
                  {hoveredCell.hour === 0
                    ? "12 AM"
                    : hoveredCell.hour < 12
                      ? `${hoveredCell.hour} AM`
                      : hoveredCell.hour === 12
                        ? "12 PM"
                        : `${hoveredCell.hour - 12} PM`}{" "}
                  PST · {hoveredCell.views.toLocaleString()} pageviews
                </strong>
              ) : (
                "Hover any cell to view exact day & hour traffic."
              )}
            </span>
            <span>All timestamps normalized to Pacific Time (PST/PDT, Surrey, BC).</span>
          </div>
        </div>
      </div>

      {/* ROW 4 · Where visitors are (Interactive Natural Earth Choropleth World Map) */}
      <div className="card p-5">
        <div className="mb-3 space-y-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="font-display text-lg font-extrabold text-nile">Where visitors are</h2>
            {country === "ALL" ? (
              <span className="inline-flex items-center rounded-full border border-teal/25 bg-teal-50/70 px-3 py-0.5 text-xs font-bold text-teal">
                All countries
              </span>
            ) : (
              <button
                type="button"
                onClick={() => setCountry("ALL")}
                className="inline-flex items-center gap-1 rounded-full bg-nile px-3 py-0.5 text-xs font-bold text-gold hover:bg-teal hover:text-white"
              >
                {report.countries.find((c) => c.code === country)?.name ?? country} ({country}) · Clear ×
              </button>
            )}
          </div>
          <p className="text-xs text-ink-2">
            Tap a country to filter every number and chart on this page to it; tap it again for all countries. Grey: no visits.
          </p>
        </div>

        <WorldMapChoropleth
          countries={report.countries}
          selectedCountry={country}
          onSelectCountry={setCountry}
        />
      </div>

      {/* ROW 5 · Live visitors Panel */}
      <div className="card p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex size-2.5 animate-pulse rounded-full bg-leaf" />
            <h2 className="font-display text-lg font-bold text-nile">
              Live visitors ({liveNowCount})
            </h2>
          </div>
          <span className="tabular rounded-full border border-sand bg-canvas px-3 py-1 text-xs font-semibold text-ink-2">
            updated {lastUpdated}
          </span>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-start text-xs">
            <thead>
              <tr className="border-b border-sand text-[0.7rem] font-bold uppercase tracking-wider text-ink-2">
                <th className="py-2 pe-4 text-start">City &amp; Country</th>
                <th className="py-2 pe-4 text-start">Active Route</th>
                <th className="py-2 pe-4 text-start">Device</th>
                <th className="py-2 text-end">Heartbeat</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sand/60">
              {report.liveVisitors.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-5 text-center text-ink-2">
                    No active visitors matching the selected country/device filter right now.
                  </td>
                </tr>
              ) : (
                report.liveVisitors.map((v) => (
                  <tr key={v.id} className="hover:bg-canvas/70">
                    <td className="py-2.5 pe-4 font-semibold text-nile">
                      <span className="me-2 inline-flex rounded bg-teal-50 px-1.5 py-0.5 text-[0.65rem] font-bold text-teal">
                        {v.countryCode}
                      </span>
                      {v.city}, {v.countryName}
                    </td>
                    <td className="py-2.5 pe-4 font-mono text-teal">{v.route}</td>
                    <td className="py-2.5 pe-4 text-ink-2">{v.device}</td>
                    <td className="tabular py-2.5 text-end text-emerald font-semibold">
                      {v.secondsAgo}s ago
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <p className="mt-3 rounded-xl border border-sand bg-canvas px-3.5 py-2.5 text-[0.74rem] leading-relaxed text-ink-2">
          Location is the city and country Netlify derives from the connection; the address itself is never stored. Heartbeats are kept for five minutes.
        </p>
      </div>

      {/* ROW 6 · Top countries 2-Column Proportional Bar Grid */}
      <div className="card p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-bold text-nile">Top countries</h2>
            <p className="text-xs text-ink-2">
              Click any country row to cross-filter the entire dashboard.
            </p>
          </div>
          <span className="text-xs font-semibold text-teal">
            {report.countries.length} regions active
          </span>
        </div>

        <div className="mt-4 grid gap-2.5 md:grid-cols-2">
          {report.countries.map((c) => {
            const selected = country === c.code;
            return (
              <button
                key={c.code}
                type="button"
                onClick={() => setCountry(selected ? "ALL" : c.code)}
                className={`group relative overflow-hidden rounded-xl border p-3 text-start transition ${
                  selected
                    ? "border-gold bg-nile text-white shadow-sm"
                    : "border-sand bg-canvas hover:border-teal"
                }`}
              >
                <div
                  className="pointer-events-none absolute inset-y-0 start-0 transition-all"
                  style={{
                    width: `${Math.max(4, (c.views / maxCountryViews) * 100)}%`,
                    background: selected
                      ? "rgba(198,146,44,0.22)"
                      : "linear-gradient(90deg, rgba(13,100,107,0.16), rgba(110,180,63,0.10))",
                  }}
                />
                <div className="relative flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex w-7 justify-center rounded px-1 py-0.5 text-[0.68rem] font-extrabold ${
                        selected ? "bg-gold text-nile" : "bg-surface text-nile ring-1 ring-sand"
                      }`}
                    >
                      {c.code}
                    </span>
                    <span className={`font-semibold ${selected ? "text-white" : "text-nile"}`}>
                      {c.name}
                    </span>
                  </div>
                  <span className={`tabular font-bold ${selected ? "text-gold-100" : "text-nile"}`}>
                    {c.views.toLocaleString()}{" "}
                    <span className={`font-normal ${selected ? "text-white/75" : "text-ink-2"}`}>
                      ({c.sharePct}%)
                    </span>
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* ROW 7 · 2-Column Split: Devices + Time spent per game */}
      <div className="grid gap-5 lg:grid-cols-2">
        {/* Devices */}
        <div className="card p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-nile">Devices</h2>
            <span className="text-xs text-ink-2">Click a device to filter</span>
          </div>

          {/* Multi-color stacked bar */}
          <div className="mt-4 flex h-4 w-full overflow-hidden rounded-full bg-sand-50">
            <div
              className="bg-teal transition-all"
              style={{ width: `${report.devices.mobile.pct}%` }}
              title={`Mobile: ${report.devices.mobile.pct}%`}
            />
            <div
              className="bg-gold transition-all"
              style={{ width: `${report.devices.desktop.pct}%` }}
              title={`Desktop: ${report.devices.desktop.pct}%`}
            />
            <div
              className="bg-leaf transition-all"
              style={{ width: `${report.devices.tablet.pct}%` }}
              title={`Tablet: ${report.devices.tablet.pct}%`}
            />
          </div>

          <div className="mt-4 space-y-2.5">
            {(
              [
                {
                  key: "mobile" as const,
                  label: "Mobile",
                  color: "bg-teal",
                  icon: <Smartphone className="size-4 text-teal" />,
                  data: report.devices.mobile,
                },
                {
                  key: "desktop" as const,
                  label: "Web browser (desktop)",
                  color: "bg-gold",
                  icon: <Monitor className="size-4 text-gold-600" />,
                  data: report.devices.desktop,
                },
                {
                  key: "tablet" as const,
                  label: "Tablet",
                  color: "bg-leaf",
                  icon: <Tablet className="size-4 text-emerald" />,
                  data: report.devices.tablet,
                },
              ] as const
            ).map((d) => {
              const active = deviceFilter === d.key;
              return (
                <button
                  key={d.key}
                  type="button"
                  onClick={() => setDeviceFilter(active ? "all" : d.key)}
                  className={`flex w-full items-center justify-between rounded-xl border p-3 text-xs transition ${
                    active ? "border-nile bg-nile text-white" : "border-sand bg-canvas hover:border-teal"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className={`size-2.5 rounded-full ${d.color}`} />
                    {d.icon}
                    <span className="font-semibold">{d.label}</span>
                  </div>
                  <div className="tabular font-bold">
                    {d.data.count.toLocaleString()}{" "}
                    <span className={active ? "text-white/75" : "text-ink-2"}>({d.data.pct}%)</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Time spent per game */}
        <div className="card p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Gamepad2 className="size-5 text-teal" />
              <h2 className="font-display text-lg font-bold text-nile">Time spent per game</h2>
            </div>
            <span className="text-xs text-ink-2">Total visible playtime</span>
          </div>

          <div className="mt-4 space-y-3">
            {report.gameTimes.map((g) => (
              <div key={g.id}>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-nile">{g.title}</span>
                  <span className="tabular font-bold text-teal">
                    {g.formattedTime}{" "}
                    <span className="font-normal text-ink-2">({g.sessions} sessions)</span>
                  </span>
                </div>
                <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-sand-50">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-teal to-emerald"
                    style={{ width: `${Math.max(8, (g.totalMinutes / maxGameMins) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ROW 8 · 2-Column Split: Top sources (Referral) + Most visited pages */}
      <div className="grid gap-5 lg:grid-cols-2">
        {/* Top sources (Referral) */}
        <div className="card p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-nile">Top sources (Referral)</h2>
            <TrendingUp className="size-4 text-teal" />
          </div>
          <p className="mt-1.5 rounded-lg border border-sand bg-canvas px-3 py-2 text-[0.72rem] text-ink-2">
            <strong className="text-nile">Campaign tip:</strong> Tag links in community posts with{" "}
            <code className="font-mono text-teal">?utm_source=instagram</code>,{" "}
            <code className="font-mono text-teal">whatsapp</code>, or{" "}
            <code className="font-mono text-teal">linkedin</code> to attribute registrations accurately.
          </p>

          <div className="mt-3.5 space-y-2">
            {report.referrals.map((r) => {
              const selected = referralFilter === r.source;
              return (
                <button
                  key={r.source}
                  type="button"
                  onClick={() => setReferralFilter(selected ? "ALL" : r.source)}
                  className={`relative flex w-full items-center justify-between overflow-hidden rounded-xl border px-3 py-2.5 text-xs transition ${
                    selected ? "border-gold bg-nile text-white" : "border-sand bg-surface hover:border-teal"
                  }`}
                >
                  <span
                    className="pointer-events-none absolute inset-y-0 start-0"
                    style={{
                      width: `${Math.max(5, (r.views / maxReferralViews) * 100)}%`,
                      background: selected ? "rgba(198,146,44,0.22)" : "rgba(13,100,107,0.09)",
                    }}
                  />
                  <span className="relative font-semibold">{r.source}</span>
                  <span className="tabular relative font-bold">
                    {r.views.toLocaleString()}{" "}
                    <span className={selected ? "text-white/75" : "text-ink-2"}>({r.sharePct}%)</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Most visited pages (EN + AR routes) */}
        <div className="card p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-nile">Most visited pages</h2>
            <span className="text-xs text-ink-2">English (/) &amp; Arabic (/ar/) routes</span>
          </div>

          <div className="mt-3.5 space-y-2">
            {report.pages.map((p) => {
              const selected = pageFilter === p.path;
              return (
                <button
                  key={p.path}
                  type="button"
                  onClick={() => setPageFilter(selected ? "ALL" : p.path)}
                  className={`relative flex w-full items-center justify-between overflow-hidden rounded-xl border px-3 py-2 text-start text-xs transition ${
                    selected ? "border-gold bg-nile text-white" : "border-sand bg-surface hover:border-teal"
                  }`}
                >
                  <span
                    className="pointer-events-none absolute inset-y-0 start-0"
                    style={{
                      width: `${Math.max(5, (p.views / maxPageViews) * 100)}%`,
                      background: selected ? "rgba(198,146,44,0.22)" : "rgba(19,115,94,0.09)",
                    }}
                  />
                  <div className="relative min-w-0 pe-3">
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded px-1.5 py-0.5 text-[0.62rem] font-extrabold ${
                          p.locale === "AR"
                            ? "bg-gold-100 text-nile"
                            : selected
                              ? "bg-white/20 text-white"
                              : "bg-teal-50 text-teal"
                        }`}
                      >
                        {p.locale}
                      </span>
                      <span className="truncate font-semibold">{p.title}</span>
                    </div>
                    <span className={`font-mono text-[0.68rem] ${selected ? "text-white/75" : "text-ink-2"}`}>
                      {p.path}
                    </span>
                  </div>
                  <span className="tabular relative shrink-0 font-bold">
                    {p.views.toLocaleString()}{" "}
                    <span className={selected ? "text-white/75" : "text-ink-2"}>({p.sharePct}%)</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* ROW 9 · BCEA Sponsorship ROI, Newsletter & Adhan Engagement Band */}
      <div className="grid gap-5 lg:grid-cols-3">
        {/* Ethical Sponsorship ROI */}
        <div className="card p-5 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Handshake className="size-5 text-gold" />
              <div>
                <h2 className="font-display text-lg font-bold text-nile">
                  BCEA Ethical Sponsorship ROI
                </h2>
                <p className="text-xs text-ink-2">
                  Live impressions, clicks, CTR %, and active monthly CAD contribution synced with CMS Sponsor Plans.
                </p>
              </div>
            </div>
            <div className="rounded-xl bg-emerald-50 px-3 py-1.5 text-end">
              <p className="text-[0.65rem] font-bold uppercase tracking-wider text-emerald">
                Active Monthly Revenue
              </p>
              <p className="tabular font-display text-base font-extrabold text-nile">
                ${report.totalSponsorRevenueCad.toLocaleString()} CAD/mo
              </p>
            </div>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-sand text-[0.7rem] font-bold uppercase tracking-wider text-ink-2">
                  <th className="py-2 pe-3 text-start">Partner</th>
                  <th className="py-2 pe-3 text-start">Tier</th>
                  <th className="py-2 pe-3 text-end">Impressions</th>
                  <th className="py-2 pe-3 text-end">Clicks</th>
                  <th className="py-2 pe-3 text-end">CTR %</th>
                  <th className="py-2 text-end">Monthly CAD</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand/60">
                {report.sponsorRoi.map((s) => (
                  <tr key={s.id}>
                    <td className="py-2.5 pe-3 font-semibold text-nile">{s.businessName}</td>
                    <td className="py-2.5 pe-3">
                      <span className="rounded-full bg-gold-100 px-2 py-0.5 text-[0.65rem] font-bold uppercase text-nile">
                        {s.tier}
                      </span>
                    </td>
                    <td className="tabular py-2.5 pe-3 text-end text-ink-2">
                      {s.impressions.toLocaleString()}
                    </td>
                    <td className="tabular py-2.5 pe-3 text-end font-semibold text-nile">
                      {s.clicks.toLocaleString()}
                    </td>
                    <td className="tabular py-2.5 pe-3 text-end font-bold text-emerald">
                      {s.ctrPct}%
                    </td>
                    <td className="tabular py-2.5 text-end font-bold text-teal">
                      ${s.monthlyCad}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Newsletter & Adhan Engagement */}
        <div className="flex flex-col gap-5">
          {/* Newsletter by Widget Source */}
          <div className="card p-5">
            <div className="flex items-center gap-2">
              <Mail className="size-4 text-teal" />
              <h2 className="font-display text-base font-bold text-nile">
                Newsletter by widget source
              </h2>
            </div>
            <div className="mt-3 space-y-2.5 text-xs">
              {report.newsletterSources.map((n) => (
                <div key={n.source} className="flex items-center justify-between gap-2">
                  <span className="truncate font-medium text-ink">{n.source}</span>
                  <span className="tabular shrink-0 font-bold text-nile">
                    {n.signups}{" "}
                    <span className="font-semibold text-emerald">({n.convPct}%)</span>
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Daily Adhan Widget Engagement */}
          <div className="card border-teal/30 bg-gradient-to-br from-nile to-[#0D3448] p-5 text-white">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Compass className="size-4 text-leaf" />
                <h2 className="font-display text-base font-bold text-white">
                  Adhan Widget Check-ins
                </h2>
              </div>
              <Activity className="size-4 text-gold" />
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-white/10 p-3">
                <p className="text-[0.68rem] text-white/75">Daily avg check-ins</p>
                <p className="tabular mt-0.5 font-display text-xl font-extrabold text-leaf">
                  {report.adhanCheckins.dailyAvg.toLocaleString()}
                </p>
              </div>
              <div className="rounded-xl bg-white/10 p-3">
                <p className="text-[0.68rem] text-white/75">Chime opt-in rate</p>
                <p className="tabular mt-0.5 font-display text-xl font-extrabold text-gold-100">
                  {report.adhanCheckins.chimeOptInPct}%
                </p>
              </div>
            </div>
            <p className="mt-3 text-[0.72rem] text-white/80">
              Top location: <strong className="text-white">{report.adhanCheckins.topCity}</strong> ·{" "}
              <span className="tabular">{report.adhanCheckins.totalPeriodViews.toLocaleString()}</span>{" "}
              prayer timetable views this period.
            </p>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
