"use client";

import { useEffect, useState } from "react";
import { Bell, BellOff, LocateFixed, MapPin, MoonStar, Volume2 } from "lucide-react";
import { usePlatformData } from "@/context/PlatformDataContext";
import { useLocale } from "@/lib/i18n/LocaleProvider";

type PrayerTimings = {
  Fajr: string;
  Sunrise: string;
  Dhuhr: string;
  Asr: string;
  Maghrib: string;
  Isha: string;
};

type CachedAdhan = {
  timings: PrayerTimings;
  hijri: string;
  hijriAr: string;
  gregorian: string;
};

const PRAYER_NAMES: Array<{ key: keyof PrayerTimings; en: string; ar: string }> = [
  { key: "Fajr", en: "Fajr", ar: "الفجر" },
  { key: "Sunrise", en: "Sunrise", ar: "الشروق" },
  { key: "Dhuhr", en: "Dhuhr", ar: "الظهر" },
  { key: "Asr", en: "Asr", ar: "العصر" },
  { key: "Maghrib", en: "Maghrib", ar: "المغرب" },
  { key: "Isha", en: "Isha", ar: "العشاء" },
];

const CITIES = ["Surrey", "Vancouver", "Burnaby", "Coquitlam", "Delta", "Langley", "Richmond"];

/** Graceful offline Surrey, BC (ISNA) fallback if AlAdhan API is unreachable */
const FALLBACK_TIMINGS: CachedAdhan = {
  timings: {
    Fajr: "06:18",
    Sunrise: "08:02",
    Dhuhr: "12:08",
    Asr: "14:04",
    Maghrib: "16:15",
    Isha: "17:58",
  },
  hijri: "6 Rajab 1448 AH",
  hijriAr: "٦ رجب ١٤٤٨ هـ",
  gregorian: new Date().toLocaleDateString("en-CA", { month: "short", day: "numeric", year: "numeric" }),
};

function cleanTime(raw: string): string {
  return raw.split(" ")[0].slice(0, 5);
}

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
}

function format12h(hhmm: string): string {
  const [h, m] = hhmm.split(":").map(Number);
  const period = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, "0")} ${period}`;
}

/** Gentle, respectful harmonic chime via Web Audio API — strictly opt-in! */
function playRespectfulChime() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [392.0, 493.88, 587.33]; // G4 - B4 - D5 soft chime
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.001, ctx.currentTime + i * 0.22);
      gain.gain.exponentialRampToValueAtTime(0.11, ctx.currentTime + i * 0.22 + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + i * 0.22 + 0.9);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.22);
      osc.stop(ctx.currentTime + i * 0.22 + 0.95);
    });
  } catch {
    /* ignore audio errors */
  }
}

export function useAdhanData(cityOverride?: string) {
  const { adhanConfig } = usePlatformData();
  const city = cityOverride || adhanConfig.city || "Surrey";
  const country = adhanConfig.country || "Canada";
  const method = adhanConfig.method || 2;

  const [data, setData] = useState<CachedAdhan>(FALLBACK_TIMINGS);
  // Null on SSR/initial paint to prevent React hydration mismatch (#418)
  const [nowSec, setNowSec] = useState<number | null>(null);

  useEffect(() => {
    const syncNow = () => {
      const d = new Date();
      setNowSec(d.getHours() * 3600 + d.getMinutes() * 60 + d.getSeconds());
    };
    const init = window.setTimeout(syncNow, 0);
    const timer = window.setInterval(syncNow, 1000);
    return () => {
      window.clearTimeout(init);
      window.clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    const todayKey = new Date().toISOString().slice(0, 10);
    const cacheKey = `bcea_adhan_${todayKey}_${city}_${method}`;
    let cancelled = false;

    const load = async () => {
      try {
        const cached = localStorage.getItem(cacheKey);
        if (cached) {
          if (!cancelled) setData(JSON.parse(cached) as CachedAdhan);
          return;
        }
      } catch {
        /* ignore */
      }

      try {
        const url = `https://api.aladhan.com/v1/timingsByCity?city=${encodeURIComponent(city)}&country=${encodeURIComponent(country)}&method=${method}`;
        const res = await fetch(url);
        if (!res.ok) return;
        const json = await res.json();
        const t = json?.data?.timings;
        const h = json?.data?.date?.hijri;
        const g = json?.data?.date?.readable;
        if (!t) return;
        const parsed: CachedAdhan = {
          timings: {
            Fajr: cleanTime(t.Fajr),
            Sunrise: cleanTime(t.Sunrise),
            Dhuhr: cleanTime(t.Dhuhr),
            Asr: cleanTime(t.Asr),
            Maghrib: cleanTime(t.Maghrib),
            Isha: cleanTime(t.Isha),
          },
          hijri: h ? `${h.day} ${h.month?.en ?? ""} ${h.year} AH` : FALLBACK_TIMINGS.hijri,
          hijriAr: h ? `${h.day} ${h.month?.ar ?? ""} ${h.year} هـ` : FALLBACK_TIMINGS.hijriAr,
          gregorian: g || FALLBACK_TIMINGS.gregorian,
        };
        try {
          localStorage.setItem(cacheKey, JSON.stringify(parsed));
        } catch {
          /* ignore */
        }
        if (!cancelled) setData(parsed);
      } catch {
        /* retain graceful fallback */
      }
    };

    void load();
    return () => {
      cancelled = true;
    };
  }, [city, country, method]);

  const fard: Array<keyof PrayerTimings> = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"];
  const safeNow = nowSec ?? 12 * 3600;
  let nextPrayer: { key: keyof PrayerTimings; remainingSec: number } = {
    key: "Fajr",
    remainingSec: 86400 - safeNow + toMinutes(data.timings.Fajr) * 60,
  };
  for (const key of fard) {
    const targetSec = toMinutes(data.timings[key]) * 60;
    if (targetSec > safeNow) {
      nextPrayer = { key, remainingSec: targetSec - safeNow };
      break;
    }
  }

  const hh = String(Math.floor(nextPrayer.remainingSec / 3600)).padStart(2, "0");
  const mm = String(Math.floor((nextPrayer.remainingSec % 3600) / 60)).padStart(2, "0");
  const ss = String(nextPrayer.remainingSec % 60).padStart(2, "0");

  return {
    data,
    city,
    nextPrayerKey: nextPrayer.key,
    countdown: nowSec === null ? "--:--:--" : `${hh}:${mm}:${ss}`,
  };
}

/** Compact optional pill for the global utility strip */
export function HeaderAdhanPill() {
  const { adhanConfig } = usePlatformData();
  const { locale } = useLocale();
  const { nextPrayerKey, countdown } = useAdhanData();

  if (!adhanConfig.show_header_pill) return null;
  const meta = PRAYER_NAMES.find((p) => p.key === nextPrayerKey) ?? PRAYER_NAMES[0];

  return (
    <a
      href="#prayer-times"
      className="hidden items-center gap-1.5 rounded-full border border-emerald/40 bg-emerald/25 px-2.5 py-0.5 text-[0.68rem] font-semibold text-white transition hover:border-gold md:inline-flex"
    >
      <MoonStar aria-hidden className="size-3 text-leaf" />
      <span>{locale === "ar" ? meta.ar : meta.en}</span>
      <span className="tabular font-bold text-gold">{countdown}</span>
    </a>
  );
}

/** Full equal-height Frontpage Bento Card for Surrey Adhan & Prayer Reminder */
export function AdhanWidget() {
  const { locale, t } = useLocale();
  const { adhanConfig } = usePlatformData();
  const [city, setCity] = useState(adhanConfig.city || "Surrey");
  const [bellEnabled, setBellEnabled] = useState(false);
  const [locating, setLocating] = useState(false);

  const { data, nextPrayerKey, countdown } = useAdhanData(city);
  const nextMeta = PRAYER_NAMES.find((p) => p.key === nextPrayerKey) ?? PRAYER_NAMES[0];

  const toggleBell = async () => {
    if (!bellEnabled) {
      if (typeof window !== "undefined" && "Notification" in window && Notification.permission === "default") {
        try {
          await Notification.requestPermission();
        } catch {
          /* ignore */
        }
      }
      playRespectfulChime();
      setBellEnabled(true);
    } else {
      setBellEnabled(false);
    }
  };

  const detectLocation = () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      () => {
        setCity("Surrey");
        setLocating(false);
      },
      () => setLocating(false),
      { timeout: 5000 },
    );
  };

  return (
    <div id="prayer-times" className="card flex h-full flex-col justify-between overflow-hidden">
      <div>
        {/* Distinct Architectural Masjid-Inspired Header in Midnight Navy with 4% Geometric Linework */}
        <div className="geo-pattern-dark px-5 py-4 text-white">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="inline-flex items-center gap-1.5 text-[0.68rem] font-bold uppercase tracking-[0.15em] text-gold">
                <MoonStar aria-hidden className="size-3.5 text-leaf" />
                {t("Surrey Prayer Times · ISNA", "مواقيت الصلاة في سري")}
              </p>
              <p className="mt-1 text-xs font-medium text-white/80">
                {locale === "ar" ? data.hijriAr : data.hijri} · {data.gregorian}
              </p>
            </div>

            <button
              type="button"
              onClick={toggleBell}
              aria-pressed={bellEnabled}
              title={t("Opt-in gentle Adhan reminder chime", "تفعيل تنبيه الأذان الهادئ")}
              className={`inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-xs font-bold transition ${
                bellEnabled
                  ? "border-leaf bg-emerald text-white"
                  : "border-white/20 bg-white/10 text-white hover:border-gold"
              }`}
            >
              {bellEnabled ? <Bell className="size-3.5" /> : <BellOff className="size-3.5" />}
              {bellEnabled ? t("Chime On", "مفعّل") : t("Alert", "تنبيه")}
            </button>
          </div>

          {/* Next Prayer Countdown Pill in Oasis Emerald */}
          <div className="mt-3.5 flex items-center justify-between gap-3 rounded-2xl border border-white/15 bg-emerald px-4 py-3 text-white shadow-sm">
            <div>
              <p className="text-[0.66rem] font-bold uppercase tracking-[0.14em] text-white/80">
                {t("Next Prayer", "الصلاة القادمة")}
              </p>
              <p className="font-display text-lg font-extrabold leading-tight">
                {locale === "ar" ? nextMeta.ar : nextMeta.en}
              </p>
            </div>
            <div className="text-end">
              <p className="text-[0.66rem] text-white/80">{t("Starts in", "متبقي")}</p>
              <p className="tabular font-display text-2xl font-extrabold leading-tight text-gold">
                {countdown}
              </p>
            </div>
          </div>
        </div>

        {/* Balanced 6-Row Prayer Timetable */}
        <div className="space-y-1.5 p-4 md:px-5">
          {PRAYER_NAMES.map((p) => {
            const isNext = p.key === nextPrayerKey;
            return (
              <div
                key={p.key}
                className={`flex items-center justify-between rounded-xl px-3.5 py-2 text-sm transition ${
                  isNext
                    ? "border border-emerald/35 bg-emerald-50 font-bold text-emerald"
                    : "bg-canvas/75 text-ink"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <span
                    aria-hidden
                    className={`size-2 rounded-full ${isNext ? "bg-leaf" : "bg-sand"}`}
                  />
                  <span>{locale === "ar" ? p.ar : p.en}</span>
                </span>
                <span className="tabular font-semibold">{format12h(data.timings[p.key])}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Pinned City Selector + Chime Preview Footer */}
      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-sand bg-canvas/70 px-5 py-3">
        <div className="flex items-center gap-1.5">
          <MapPin aria-hidden className="size-3.5 text-teal" />
          <select
            aria-label={t("Select BC city", "اختر المدينة")}
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="rounded-full border border-sand bg-surface px-2.5 py-1 text-xs font-bold text-nile focus:border-gold focus:outline-none"
          >
            {CITIES.map((c) => (
              <option key={c} value={c}>
                {c}, BC
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={detectLocation}
            title={t("Use my location", "استخدم موقعي")}
            className="grid size-7 place-items-center rounded-full border border-sand bg-surface text-ink-2 hover:border-gold hover:text-nile"
          >
            <LocateFixed className={`size-3.5 ${locating ? "animate-spin" : ""}`} />
          </button>
        </div>

        <button
          type="button"
          onClick={playRespectfulChime}
          className="inline-flex items-center gap-1 text-xs font-semibold text-teal hover:text-nile"
        >
          <Volume2 aria-hidden className="size-3.5" />
          {t("Test chime", "تجربة الصوت")}
        </button>
      </div>
    </div>
  );
}
