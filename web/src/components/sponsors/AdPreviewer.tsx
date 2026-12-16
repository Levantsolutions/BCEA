"use client";

import { useState } from "react";
import { Handshake, Mail, Monitor, Smartphone } from "lucide-react";
import { useLocale } from "@/lib/i18n/LocaleProvider";

type Mode = "desktop" | "mobile" | "newsletter";

export function AdPreviewer() {
  const { t } = useLocale();
  const [mode, setMode] = useState<Mode>("desktop");

  const modes: { id: Mode; label: string; icon: React.ReactNode }[] = [
    { id: "desktop", label: t("Desktop", "سطح المكتب"), icon: <Monitor aria-hidden className="size-4" /> },
    { id: "mobile", label: t("Mobile", "الجوال"), icon: <Smartphone aria-hidden className="size-4" /> },
    { id: "newsletter", label: t("Newsletter", "النشرة البريدية"), icon: <Mail aria-hidden className="size-4" /> },
  ];

  return (
    <div className="card overflow-hidden p-6 md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="eyebrow">
            <span aria-hidden className="h-px w-5 bg-current" />
            {t("Live Ad Placement Previewer", "معاينة مواضع الظهور")}
          </p>
          <h3 className="mt-2 font-display text-2xl font-bold text-nile">
            {t("See where Surrey families notice your brand", "شاهد أين تلاحظ أسر سري علامتك التجارية")}
          </h3>
        </div>
        <div role="tablist" aria-label={t("Preview device", "جهاز المعاينة")} className="flex gap-1.5 rounded-full border border-sand bg-canvas p-1">
          {modes.map((m) => (
            <button
              key={m.id}
              type="button"
              role="tab"
              aria-selected={mode === m.id}
              onClick={() => setMode(m.id)}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition ${
                mode === m.id ? "bg-nile text-white shadow" : "text-ink-2 hover:text-nile"
              }`}
            >
              {m.icon}
              {m.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8 flex justify-center rounded-2xl border border-sand bg-sand-50/70 p-6 md:p-10">
        {mode === "desktop" && (
          <div className="w-full max-w-3xl overflow-hidden rounded-2xl border border-sand bg-surface shadow-[var(--shadow-lift)]">
            <div className="flex items-center gap-1.5 bg-nile px-4 py-2.5">
              <span className="size-2.5 rounded-full bg-white/30" />
              <span className="size-2.5 rounded-full bg-white/30" />
              <span className="size-2.5 rounded-full bg-white/30" />
              <span className="ms-3 text-[0.68rem] text-white/60">bcegyptianacademy.org</span>
            </div>
            <div className="space-y-4 p-5">
              <div className="h-16 rounded-xl bg-nile/90 p-4 text-xs font-semibold text-white/80">
                {t("Hero · Arabic & BC High School Credit", "الواجهة الرئيسية · العربية وساعات الثانوية")}
              </div>
              <div className="rounded-xl border-2 border-gold bg-gold-100/70 p-4">
                <span className="inline-flex items-center gap-1 text-[0.65rem] font-bold uppercase tracking-wider text-gold-600">
                  <Handshake className="size-3" /> {t("Gold Zone · Homepage Partner Ribbon", "المنطقة الذهبية · شريط الشركاء")}
                </span>
                <p className="mt-1 text-sm font-bold text-nile">{t("Your Logo Here", "شعارك هنا")}</p>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div className="h-20 rounded-xl bg-sand-50 p-3 text-[0.7rem] text-ink-2">{t("Academy Story 1", "خبر ١")}</div>
                <div className="h-20 rounded-xl bg-sand-50 p-3 text-[0.7rem] text-ink-2">{t("Academy Story 2", "خبر ٢")}</div>
                <div className="rounded-xl border-2 border-emerald bg-emerald-50 p-3">
                  <span className="text-[0.6rem] font-bold uppercase text-emerald">{t("Silver Zone", "فضي")}</span>
                  <p className="mt-1 text-xs font-bold text-nile">{t("Native News Card", "بطاقة مدمجة")}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {mode === "mobile" && (
          <div className="w-64 overflow-hidden rounded-[2rem] border-4 border-nile bg-surface shadow-[var(--shadow-lift)]">
            <div className="mx-auto mt-2 h-1.5 w-16 rounded-full bg-nile/20" />
            <div className="space-y-3 p-4">
              <div className="h-14 rounded-xl bg-nile p-3 text-[0.65rem] font-semibold text-white">
                {t("BC Egyptian Academy", "الأكاديمية المصرية")}
              </div>
              <div className="rounded-xl border-2 border-gold bg-gold-100/70 p-3 text-center">
                <p className="text-[0.6rem] font-bold uppercase text-gold-600">{t("Gold · Ribbon", "ذهبي · شريط")}</p>
                <p className="mt-0.5 text-xs font-bold text-nile">{t("Your Business", "علامتك التجارية")}</p>
              </div>
              <div className="h-20 rounded-xl bg-sand-50 p-3 text-[0.65rem] text-ink-2">
                {t("Weekly Trivia Score: 5/5", "نتيجة المسابقة: ٥/٥")}
              </div>
              <div className="rounded-xl border-2 border-emerald bg-nile p-3 text-white">
                <p className="text-[0.6rem] font-bold uppercase text-gold">{t("Silver · Quiz Result", "فضي · نتيجة المسابقة")}</p>
                <p className="mt-0.5 text-xs font-bold">{t("Community Partner", "شريك مجتمعي")}</p>
              </div>
            </div>
          </div>
        )}

        {mode === "newsletter" && (
          <div className="w-full max-w-md overflow-hidden rounded-2xl border border-sand bg-surface shadow-[var(--shadow-lift)]">
            <div className="bg-nile px-5 py-4 text-white">
              <p className="text-[0.65rem] font-semibold uppercase tracking-wider text-gold">
                {t("Weekly Surrey Family Bulletin", "النشرة الأسبوعية لأسر سري")}
              </p>
              <p className="mt-1 font-display text-base font-bold">
                {t("Issue #105 · Sunday Term Updates", "العدد ١٠٥ · مستجدات الأحد")}
              </p>
            </div>
            <div className="space-y-4 p-5">
              <div className="rounded-xl border-2 border-gold bg-gold-100/60 px-4 py-3 text-center">
                <p className="text-[0.65rem] font-bold uppercase tracking-wider text-gold-600">
                  {t("Gold · Presented By Header", "ذهبي · ترويسة برعاية")}
                </p>
                <p className="mt-1 text-sm font-bold text-nile">{t("Your Business Name", "اسم نشاطك التجاري")}</p>
              </div>
              <div className="space-y-2">
                <div className="h-3 w-3/4 rounded bg-sand-50" />
                <div className="h-3 w-full rounded bg-sand-50" />
                <div className="h-3 w-5/6 rounded bg-sand-50" />
              </div>
              <div className="rounded-xl border border-emerald/40 bg-emerald-50/70 px-4 py-3">
                <p className="text-[0.65rem] font-bold uppercase text-emerald">
                  {t("Silver / Bronze Mention", "إشارة فضية / برونزية")}
                </p>
                <p className="text-xs text-ink-2">{t("1-line link & community offer", "رابط وسطْر عن عرضك المجتمعي")}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
