"use client";

import { useState } from "react";
import { CalendarPlus, Download, MapPin, Rss } from "lucide-react";
import { CALENDAR_CATEGORY_LABELS, buildIcs, googleCalendarUrl } from "@/data/calendar";
import type { CalendarEvent } from "@/lib/schemas";
import { usePlatformData } from "@/context/PlatformDataContext";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { formatDate } from "@/lib/i18n/locale";
import { FilterPills } from "@/components/ui/Tabs";
import { SponsorSlot } from "@/components/sponsors/SponsorSlot";

type Filter = CalendarEvent["category"] | "all";

function triggerIcsDownload(events: CalendarEvent[], filename: string) {
  const blob = new Blob([buildIcs(events)], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function CalendarClient() {
  const { t, locale } = useLocale();
  const { publicCalendar } = usePlatformData();
  const [filter, setFilter] = useState<Filter>("all");

  const sorted = [...publicCalendar].sort((a, b) => a.start_datetime.localeCompare(b.start_datetime));
  const filtered = filter === "all" ? sorted : sorted.filter((e) => e.category === filter);

  const options = (Object.keys(CALENDAR_CATEGORY_LABELS) as Filter[]).map((k) => ({
    value: k,
    label: t(CALENDAR_CATEGORY_LABELS[k]),
    count: k === "all" ? sorted.length : sorted.filter((e) => e.category === k).length,
  }));

  return (
    <div className="space-y-8">
      <SponsorSlot zone="calendar_event_spotlight" variant="micro" />

      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <FilterPills
          options={options}
          value={filter}
          onChange={setFilter}
          label={t("Filter calendar events", "تصفية فعاليات التقويم")}
        />
        <button
          type="button"
          onClick={() => triggerIcsDownload(sorted, "bcea-academic-calendar.ics")}
          className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-full bg-nile px-5 text-sm font-semibold text-white transition hover:bg-gold hover:text-nile"
        >
          <Rss aria-hidden className="size-4 text-gold" />
          {t("Subscribe to Full School Calendar (.ics)", "تنزيل التقويم الكامل (.ics)")}
        </button>
      </div>

      <p className="rounded-xl border border-gold/30 bg-gold-100/40 px-4 py-3 text-xs text-ink-2">
        {t(
          "Synced live with the BCEA School Event Planner. Events published by our Events Coordinator appear here automatically.",
          "متزامن مباشرة مع مخطط فعاليات الأكاديمية. تظهر الفعاليات المنشورة هنا تلقائياً.",
        )}
      </p>

      <div className="space-y-4">
        {filtered.map((evt) => {
          const month = formatDate(evt.start_datetime, locale, { month: "short" });
          const day = formatDate(evt.start_datetime, locale, { day: "numeric" });
          const year = formatDate(evt.start_datetime, locale, { year: "numeric" });
          return (
            <article
              key={evt.event_id}
              className="card card-lift grid gap-5 p-5 sm:grid-cols-[100px_1fr_auto] sm:items-center md:p-6"
            >
              <div className="flex flex-col items-center justify-center rounded-2xl border border-gold/30 bg-nile px-4 py-3 text-center text-white">
                <span className="text-xs font-semibold uppercase tracking-wider text-gold">{month}</span>
                <span className="font-display text-3xl font-extrabold leading-none">{day}</span>
                <span className="mt-1 text-[0.7rem] text-white/70">{year}</span>
              </div>

              <div>
                <p className="text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-emerald">
                  {t(CALENDAR_CATEGORY_LABELS[evt.category])}
                </p>
                <h3 className="mt-1 font-display text-xl font-bold text-nile">{t(evt.title)}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-2">{t(evt.description)}</p>
                <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-ink-2">
                  <MapPin aria-hidden className="size-3.5 text-gold" />
                  {evt.location}
                </p>
              </div>

              <div className="flex flex-wrap gap-2 sm:flex-col">
                <a
                  href={googleCalendarUrl(evt)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-9 items-center justify-center gap-1.5 rounded-full border border-sand bg-surface px-4 text-xs font-semibold text-nile transition hover:border-gold hover:text-gold-600"
                >
                  <CalendarPlus aria-hidden className="size-3.5 text-gold" />
                  {t("Google Calendar", "تقويم جوجل")}
                </a>
                <button
                  type="button"
                  onClick={() => triggerIcsDownload([evt], `${evt.event_id}.ics`)}
                  className="inline-flex h-9 items-center justify-center gap-1.5 rounded-full border border-sand bg-canvas px-4 text-xs font-semibold text-ink-2 transition hover:border-gold hover:text-nile"
                >
                  <Download aria-hidden className="size-3.5" />
                  {t("Download .ics", "تنزيل .ics")}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
