"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  ExternalLink,
  MapPin,
} from "lucide-react";
import type { CalendarEvent } from "@/lib/schemas";
import { buildIcs, googleCalendarUrl } from "@/data/calendar";
import { usePlatformData } from "@/context/PlatformDataContext";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { Section, SectionHeader } from "@/components/ui/Section";

type FilterBucket = "all" | "academic" | "islamic" | "community";

const BUCKET_META: Record<
  FilterBucket,
  { en: string; ar: string; dot: string; badge: string }
> = {
  all: { en: "All Events", ar: "الكل", dot: "bg-nile", badge: "bg-nile text-white" },
  academic: {
    en: "Academic & BC Credit",
    ar: "أكاديمي وساعات معتمدة",
    dot: "bg-gold",
    badge: "bg-gold-100 text-nile",
  },
  islamic: {
    en: "Ramadan & Islamic",
    ar: "رمضان وإسلاميات",
    dot: "bg-emerald",
    badge: "bg-emerald-50 text-emerald",
  },
  community: {
    en: "Community & Bazaar",
    ar: "المجتمع والبازار",
    dot: "bg-teal",
    badge: "bg-teal-50 text-teal",
  },
};

function eventBucket(evt: CalendarEvent): Exclude<FilterBucket, "all"> {
  if (evt.category === "bc_credit_exam" || evt.category === "term_date" || evt.category === "parent_meeting") {
    return "academic";
  }
  if (evt.category === "holiday") return "islamic";
  return "community";
}

function eventPhoto(evt: CalendarEvent): string {
  const title = evt.title.en.toLowerCase();
  if (title.includes("quran")) return "/assets/bcea/events/quran-competition-winners.webp";
  if (title.includes("credit") || title.includes("exam") || title.includes("grad")) {
    return "/assets/bcea/events/graduation-certificate.jpg";
  }
  if (title.includes("eid") || title.includes("ramadan")) return "/assets/bcea/campus/ramadan-goals-class.jpg";
  if (title.includes("bazaar") || title.includes("community")) return "/assets/bcea/events/community-food-drive.jpg";
  return "/assets/bcea/events/arabic-heritage-pennants.jpg";
}

const WEEKDAYS_EN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const WEEKDAYS_AR = ["أحد", "إثنين", "ثلاثاء", "أربعاء", "خميس", "جمعة", "سبت"];

const TZ = "America/Vancouver";

function parseYMD(iso: string) {
  const d = new Date(iso);
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TZ,
    year: "numeric",
    month: "numeric",
    day: "numeric",
  }).formatToParts(d);
  const getNum = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((p) => p.type === type)?.value ?? 0);

  return {
    year: getNum("year"),
    month: Math.max(0, getNum("month") - 1), // 0-11
    day: getNum("day"),
    weekdayShort: d.toLocaleDateString("en-CA", { timeZone: TZ, weekday: "short" }).toUpperCase(),
    monthShort: d.toLocaleDateString("en-CA", { timeZone: TZ, month: "short" }).toUpperCase(),
    timeStr: d.toLocaleTimeString("en-CA", { timeZone: TZ, hour: "numeric", minute: "2-digit" }),
  };
}

/**
 * 02 · CAMPUS CALENDAR & SCHOOL EVENTS
 * Purpose-built 12-Col Split Calendar Studio:
 *  - Left (5 cols): Interactive Mini Monthly Calendar with color-coded event dots, month navigation & category filters
 *  - Right (7 cols): Featured Event Spotlight + Tactile Date-Tear Event Timeline synced live with Event Planner
 */
export function CampusCalendarStudio() {
  const { t, locale } = useLocale();
  const { publicCalendar } = usePlatformData();

  const sortedEvents = useMemo(
    () =>
      [...publicCalendar].sort(
        (a, b) => new Date(a.start_datetime).getTime() - new Date(b.start_datetime).getTime(),
      ),
    [publicCalendar],
  );

  // Deterministic initial focus (avoids SSR hydration mismatch #418)
  const [nowMs, setNowMs] = useState<number | null>(null);
  useEffect(() => {
    const id = window.setTimeout(() => setNowMs(Date.now()), 0);
    return () => window.clearTimeout(id);
  }, []);

  const initialFocus = useMemo(
    () =>
      sortedEvents.find((e) => e.event_id === "evt-2027-return") ??
      sortedEvents[4] ??
      sortedEvents[0],
    [sortedEvents],
  );

  const [bucket, setBucket] = useState<FilterBucket>("all");
  const [selectedEventId, setSelectedEventId] = useState<string>(
    initialFocus?.event_id ?? sortedEvents[0]?.event_id ?? "",
  );
  const [viewYear, setViewYear] = useState<number>(() =>
    initialFocus ? parseYMD(initialFocus.start_datetime).year : 2027,
  );
  const [viewMonth, setViewMonth] = useState<number>(() =>
    initialFocus ? parseYMD(initialFocus.start_datetime).month : 0,
  );

  const filteredEvents = useMemo(
    () => (bucket === "all" ? sortedEvents : sortedEvents.filter((e) => eventBucket(e) === bucket)),
    [sortedEvents, bucket],
  );

  const featuredEvent =
    filteredEvents.find((e) => e.event_id === selectedEventId) ??
    filteredEvents[0] ??
    sortedEvents[0];

  const timelineEvents = useMemo(
    () => filteredEvents.filter((e) => e.event_id !== featuredEvent?.event_id).slice(0, 3),
    [filteredEvents, featuredEvent],
  );

  // Calendar grid calculation for viewYear / viewMonth (UTC-stable across SSR & client TZ)
  const firstDayOfMonth = new Date(Date.UTC(viewYear, viewMonth, 1)).getUTCDay();
  const daysInMonth = new Date(Date.UTC(viewYear, viewMonth + 1, 0)).getUTCDate();
  const monthLabel = new Date(Date.UTC(viewYear, viewMonth, 15, 12, 0, 0)).toLocaleDateString(
    locale === "ar" ? "ar-EG" : "en-CA",
    { timeZone: TZ, month: "long", year: "numeric" },
  );

  const eventsByDay = useMemo(() => {
    const map = new Map<number, CalendarEvent[]>();
    for (const evt of filteredEvents) {
      const p = parseYMD(evt.start_datetime);
      if (p.year === viewYear && p.month === viewMonth) {
        const list = map.get(p.day) ?? [];
        list.push(evt);
        map.set(p.day, list);
      }
    }
    return map;
  }, [filteredEvents, viewYear, viewMonth]);

  const shiftMonth = (delta: number) => {
    const next = new Date(Date.UTC(viewYear, viewMonth + delta, 1));
    setViewYear(next.getUTCFullYear());
    setViewMonth(next.getUTCMonth());
  };

  const focusEvent = (evt: CalendarEvent) => {
    setSelectedEventId(evt.event_id);
    const p = parseYMD(evt.start_datetime);
    setViewYear(p.year);
    setViewMonth(p.month);
  };

  const downloadIcs = (events: CalendarEvent[], filename: string) => {
    const blob = new Blob([buildIcs(events)], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!featuredEvent) return null;
  const featDate = parseYMD(featuredEvent.start_datetime);
  const featBucket = eventBucket(featuredEvent);
  const daysUntil =
    nowMs === null
      ? 0
      : Math.ceil((new Date(featuredEvent.start_datetime).getTime() - nowMs) / 86_400_000);

  return (
    <Section id="campus-calendar" tone="canvas" texture labelledBy="campus-calendar-heading">
      <SectionHeader
        id="campus-calendar-heading"
        eyebrow={{ en: "02 · Campus Calendar & School Events", ar: "٠٢ · التقويم المدرسي والفعاليات" }}
        title={{
          en: "Live Academic Calendar & Surrey Community Gatherings",
          ar: "التقويم الأكاديمي المباشر وفعاليات مجتمع سري",
        }}
        lead={{
          en: "Select any highlighted date on the monthly calendar to inspect details, RSVP, or export directly to your family calendar, synced live with our School Event Planner.",
          ar: "انقر على أي تاريخ مميّز في التقويم الشهري لعرض التفاصيل وإضافتها إلى تقويمك الشخصي بضغطة زر.",
        }}
        action={
          <Link
            href="/about/calendar"
            className="inline-flex h-10 items-center gap-1.5 rounded-full border border-sand bg-surface px-4 text-sm font-semibold text-nile transition hover:border-gold"
          >
            <CalendarIcon aria-hidden className="size-4 text-teal" />
            {t("Full Academic Calendar", "التقويم السنوي الكامل")}
          </Link>
        }
      />

      <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
        {/* LEFT 5 COLS: Interactive Mini Monthly School Calendar */}
        <div className="card flex h-full flex-col justify-between p-5 md:p-6 lg:col-span-5">
          <div>
            {/* Month Switcher Header */}
            <div className="flex items-center justify-between gap-2 border-b border-sand pb-3.5">
              <div>
                <p className="text-[0.68rem] font-bold uppercase tracking-[0.14em] text-teal">
                  {t("2026–2027 Term", "العام الدراسي ٢٠٢٦–٢٠٢٧")}
                </p>
                <h3 className="font-display text-lg font-extrabold text-nile">{monthLabel}</h3>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => shiftMonth(-1)}
                  aria-label={t("Previous month", "الشهر السابق")}
                  className="grid size-8 place-items-center rounded-full border border-sand bg-canvas text-nile transition hover:border-gold"
                >
                  <ChevronLeft className="rtl-flip size-4" />
                </button>
                <button
                  type="button"
                  onClick={() => shiftMonth(1)}
                  aria-label={t("Next month", "الشهر التالي")}
                  className="grid size-8 place-items-center rounded-full border border-sand bg-canvas text-nile transition hover:border-gold"
                >
                  <ChevronRight className="rtl-flip size-4" />
                </button>
              </div>
            </div>

            {/* Weekday Header Row */}
            <div className="mt-4 grid grid-cols-7 gap-1 text-center text-[0.68rem] font-bold uppercase tracking-wider text-ink-2">
              {(locale === "ar" ? WEEKDAYS_AR : WEEKDAYS_EN).map((d) => (
                <span key={d} className="py-1">
                  {d}
                </span>
              ))}
            </div>

            {/* Monthly Calendar Day Cells */}
            <div className="mt-1 grid grid-cols-7 gap-1">
              {Array.from({ length: firstDayOfMonth }).map((_, idx) => (
                <div key={`pad-${idx}`} className="h-10" />
              ))}
              {Array.from({ length: daysInMonth }, (_, i) => {
                const dayNum = i + 1;
                const dayEvents = eventsByDay.get(dayNum) ?? [];
                const hasEvents = dayEvents.length > 0;
                const isSelected = dayEvents.some((e) => e.event_id === featuredEvent.event_id);

                return (
                  <button
                    key={dayNum}
                    type="button"
                    disabled={!hasEvents}
                    onClick={() => {
                      if (dayEvents[0]) focusEvent(dayEvents[0]);
                    }}
                    className={`tabular relative flex h-10 flex-col items-center justify-center rounded-xl text-xs font-semibold transition ${
                      isSelected
                        ? "bg-nile font-extrabold text-white shadow-sm ring-2 ring-gold"
                        : hasEvents
                          ? "cursor-pointer bg-canvas font-bold text-nile ring-1 ring-sand hover:border-gold hover:bg-gold-100"
                          : "cursor-default text-ink-2/65"
                    }`}
                    aria-label={
                      hasEvents
                        ? `${dayNum} ${monthLabel}: ${dayEvents.map((e) => t(e.title)).join(", ")}`
                        : `${dayNum} ${monthLabel}`
                    }
                  >
                    <span>{dayNum}</span>
                    {hasEvents && (
                      <span className="mt-0.5 flex items-center gap-0.5">
                        {dayEvents.slice(0, 3).map((ev) => (
                          <span
                            key={ev.event_id}
                            className={`size-1.5 rounded-full ${
                              isSelected ? "bg-gold" : BUCKET_META[eventBucket(ev)].dot
                            }`}
                          />
                        ))}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Quick Jump Chips for Key Months */}
            <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-sand pt-3.5">
              <span className="text-[0.68rem] font-bold uppercase tracking-wider text-ink-2">
                {t("Jump to:", "انتقال سريع:")}
              </span>
              {sortedEvents.slice(0, 5).map((ev) => {
                const p = parseYMD(ev.start_datetime);
                const active = ev.event_id === featuredEvent.event_id;
                return (
                  <button
                    key={ev.event_id}
                    type="button"
                    onClick={() => focusEvent(ev)}
                    className={`rounded-full px-2.5 py-0.5 text-[0.7rem] font-semibold transition ${
                      active
                        ? "bg-teal text-white"
                        : "bg-canvas text-ink-2 hover:bg-gold-100 hover:text-nile"
                    }`}
                  >
                    {p.monthShort} {p.day}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Category Filters + Full Term .ics Download */}
          <div className="mt-4 space-y-3 border-t border-sand pt-4">
            <div className="flex flex-wrap gap-1.5">
              {(Object.keys(BUCKET_META) as FilterBucket[]).map((k) => {
                const on = bucket === k;
                return (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setBucket(k)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[0.72rem] font-semibold transition ${
                      on
                        ? "border-nile bg-nile text-white"
                        : "border-sand bg-canvas text-ink-2 hover:border-gold hover:text-nile"
                    }`}
                  >
                    {k !== "all" && (
                      <span aria-hidden className={`size-1.5 rounded-full ${BUCKET_META[k].dot}`} />
                    )}
                    {t(BUCKET_META[k])}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => downloadIcs(sortedEvents, "bcea-2026-2027-academic-calendar.ics")}
              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-full border border-teal/30 bg-teal-50 px-4 text-xs font-bold text-teal transition hover:bg-teal hover:text-white"
            >
              <Download aria-hidden className="size-3.5" />
              {t("Download Full Term Calendar (.ics)", "تحميل تقويم العام الدراسي بالكامل (.ics)")}
            </button>
          </div>
        </div>

        {/* RIGHT 7 COLS: Featured Upcoming Event Spotlight + 3 Tactile Date-Tear Rows */}
        <div className="flex h-full flex-col justify-between gap-4 lg:col-span-7">
          {/* Featured Event Card with Real Campus Photo + Date-Tear Block */}
          <article
            key={featuredEvent.event_id}
            className="card grid overflow-hidden border-sand animate-fade-up sm:grid-cols-12"
          >
            <div className="relative min-h-[200px] bg-nile sm:col-span-5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={eventPhoto(featuredEvent)}
                alt={t(featuredEvent.title)}
                className="h-full w-full object-cover"
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-nile/75 to-transparent" />
              <span className="absolute bottom-3 start-3 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-nile/80 px-3 py-1 text-[0.7rem] font-semibold text-white backdrop-blur-md">
                <span aria-hidden className={`size-1.5 rounded-full ${BUCKET_META[featBucket].dot}`} />
                {t(BUCKET_META[featBucket])}
              </span>
            </div>

            <div className="flex flex-col justify-between p-5 sm:col-span-7">
              <div>
                <div className="flex items-start gap-3.5">
                  {/* Tactile Calendar Date-Tear Block */}
                  <div className="w-16 shrink-0 overflow-hidden rounded-2xl border border-sand bg-canvas text-center shadow-xs">
                    <div className="bg-nile py-1 text-[0.62rem] font-extrabold tracking-widest text-gold">
                      {featDate.weekdayShort}
                    </div>
                    <div className="py-1.5">
                      <p className="tabular font-display text-2xl font-extrabold leading-none text-nile">
                        {featDate.day}
                      </p>
                      <p className="mt-0.5 text-[0.65rem] font-bold tracking-wider text-teal">
                        {featDate.monthShort}
                      </p>
                    </div>
                  </div>

                  <div className="min-w-0 flex-1">
                    {daysUntil > 0 && (
                      <span className="tabular inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[0.68rem] font-bold text-emerald">
                        <Clock aria-hidden className="size-3" />
                        {locale === "ar" ? `خلال ${daysUntil} يوماً` : `In ${daysUntil} days`}
                      </span>
                    )}
                    <h3 className="mt-1.5 font-display text-xl font-extrabold leading-snug text-nile">
                      {t(featuredEvent.title)}
                    </h3>
                  </div>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-ink-2">
                  {t(featuredEvent.description)}
                </p>

                <p className="mt-2.5 flex items-center gap-1.5 text-xs font-medium text-ink-2">
                  <MapPin aria-hidden className="size-3.5 shrink-0 text-gold-600" />
                  <span className="truncate">{featuredEvent.location}</span>
                </p>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-sand pt-3.5">
                <button
                  type="button"
                  onClick={() => downloadIcs([featuredEvent], `${featuredEvent.event_id}.ics`)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full bg-gold px-4 text-xs font-bold text-nile transition hover:bg-nile hover:text-white"
                >
                  <Download aria-hidden className="size-3.5" />
                  {t("Add to Calendar (.ics)", "إضافة للتقويم")}
                </button>
                <a
                  href={googleCalendarUrl(featuredEvent)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-9 items-center gap-1 rounded-full border border-sand bg-canvas px-3.5 text-xs font-semibold text-nile transition hover:border-teal hover:text-teal"
                >
                  Google
                  <ExternalLink aria-hidden className="size-3" />
                </a>
                <Link
                  href="/about/calendar"
                  className="ms-auto inline-flex items-center gap-1 text-xs font-bold text-teal hover:text-gold-600"
                >
                  {t("RSVP & Details", "التفاصيل")}
                  <ArrowRight aria-hidden className="rtl-flip size-3.5" />
                </Link>
              </div>
            </div>
          </article>

          {/* 3 Compact Tactile Date-Tear Rows */}
          <div className="grid gap-3">
            {timelineEvents.map((evt) => {
              const d = parseYMD(evt.start_datetime);
              const b = eventBucket(evt);
              return (
                <div
                  key={evt.event_id}
                  onClick={() => focusEvent(evt)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      focusEvent(evt);
                    }
                  }}
                  className="card card-lift group flex cursor-pointer items-center gap-4 p-3.5 transition hover:border-gold"
                >
                  {/* Mini Date-Tear Page */}
                  <div className="w-13 shrink-0 overflow-hidden rounded-xl border border-sand bg-canvas text-center">
                    <div className="bg-teal/15 py-0.5 text-[0.58rem] font-extrabold tracking-widest text-teal">
                      {d.monthShort}
                    </div>
                    <div className="tabular py-1 font-display text-lg font-extrabold leading-none text-nile">
                      {d.day}
                    </div>
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 text-[0.7rem] font-semibold text-ink-2">
                      <span aria-hidden className={`size-1.5 rounded-full ${BUCKET_META[b].dot}`} />
                      <span>{t(BUCKET_META[b])}</span>
                      <span>·</span>
                      <span className="tabular">{d.timeStr}</span>
                    </div>
                    <h4 className="mt-0.5 truncate font-display text-sm font-bold text-nile group-hover:text-teal">
                      {t(evt.title)}
                    </h4>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      downloadIcs([evt], `${evt.event_id}.ics`);
                    }}
                    aria-label={t(`Download .ics for ${evt.title.en}`, `تحميل تقويم ${evt.title.ar}`)}
                    className="inline-flex h-8 shrink-0 items-center gap-1 rounded-full border border-sand bg-canvas px-3 text-[0.72rem] font-semibold text-nile transition hover:border-gold hover:bg-gold hover:text-nile"
                  >
                    <Download aria-hidden className="size-3" />
                    .ics
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </Section>
  );
}
