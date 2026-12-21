"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, BookOpen, CheckCircle2, Clock, Download, Loader2, ShoppingBag, X } from "lucide-react";
import { LAUNCH_FLAGS } from "@/config/siteConfig";
import { RESOURCE_TRACK_LABELS } from "@/data/resources";
import type { CmsStudyPack } from "@/types/bcea";
import { usePlatformData } from "@/context/PlatformDataContext";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { formatCAD } from "@/lib/i18n/locale";
import { FilterPills } from "@/components/ui/Tabs";
import { postJson } from "@/components/ui/Form";

type Filter = CmsStudyPack["target_track"] | "all";

export function ResourcesClient() {
  const { t, locale } = useLocale();
  const { studyPacks } = usePlatformData();
  const [filter, setFilter] = useState<Filter>("all");
  const [modalItem, setModalItem] = useState<CmsStudyPack | null>(null);
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "err">("idle");

  if (!LAUNCH_FLAGS.studyPacksEnabled) {
    return (
      <div className="card mx-auto max-w-2xl p-8 text-center md:p-10">
        <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-teal-50 text-teal">
          <Clock aria-hidden className="size-7" />
        </span>
        <h2 className="mt-5 font-display text-2xl font-bold text-nile">
          {t("Digital Study Packs launching later", "حزم الدراسة الرقمية ستنطلق لاحقاً")}
        </h2>
        <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-ink-2">
          {t(
            "Downloadable study packs and printables are scheduled for a later phase. Explore our live academic programs or contact the school office for classroom materials.",
            "تم جدولة حزم الدراسة الرقمية والمطبوعات لمرحلة قادمة. يمكنكم استكشاف برامجنا الأكاديمية الحالية أو التواصل مع إدارة المدرسة.",
          )}
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/programs"
            className="inline-flex h-11 items-center gap-2 rounded-full bg-gold px-6 text-sm font-bold text-nile shadow-[var(--shadow-gold)] transition hover:bg-nile hover:text-white"
          >
            {t("Back to Programs", "العودة إلى البرامج")}
            <ArrowRight aria-hidden className="rtl-flip size-4" />
          </Link>
          <Link
            href="/contact"
            className="inline-flex h-11 items-center gap-2 rounded-full border border-sand bg-canvas px-5 text-sm font-semibold text-nile transition hover:border-gold"
          >
            {t("Contact School Office", "تواصل مع الإدارة")}
          </Link>
        </div>
      </div>
    );
  }

  const published = studyPacks.filter((r) => r.status === "published");
  const items = filter === "all" ? published : published.filter((r) => r.target_track === filter);

  const options = (Object.keys(RESOURCE_TRACK_LABELS) as Filter[]).map((k) => ({
    value: k,
    label: t(RESOURCE_TRACK_LABELS[k]),
  }));

  const submitLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!modalItem || !email.includes("@")) {
      setStatus("err");
      return;
    }
    setStatus("sending");
    const r = await postJson("/api/resources/lead", {
      product_id: modalItem.id,
      email: email.trim(),
      subscribe_newsletter: true,
    });
    setStatus(r.ok ? "done" : "err");
  };

  return (
    <div className="space-y-8">
      <FilterPills
        options={options}
        value={filter}
        onChange={setFilter}
        label={t("Filter resources by track", "تصفية الموارد حسب المسار")}
      />

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => {
          const isFree = item.resource_type === "free_lead_magnet";
          return (
            <article key={item.id} className="card card-lift flex flex-col p-6">
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`rounded-full px-3 py-1 text-xs font-bold ${
                    isFree
                      ? "bg-emerald-50 text-emerald"
                      : "bg-gold-100 text-gold-600"
                  }`}
                >
                  {isFree ? t("Free Printable", "مجاني للطباعة") : formatCAD(item.price_cad, locale)}
                </span>
                <span className="text-[0.68rem] font-semibold uppercase tracking-wider text-ink-2">
                  {t(RESOURCE_TRACK_LABELS[item.target_track])}
                </span>
              </div>

              <div className="mt-5 grid size-12 place-items-center rounded-2xl bg-sand-50 text-nile">
                <BookOpen aria-hidden className="size-6 text-gold-600" />
              </div>

              <h3 className="mt-4 font-display text-xl font-bold text-nile">
                {t(item.title)}
              </h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-2">
                {t(item.description)}
              </p>

              <div className="mt-6">
                {isFree ? (
                  <button
                    type="button"
                    onClick={() => {
                      setModalItem(item);
                      setEmail("");
                      setStatus("idle");
                    }}
                    className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-emerald px-5 text-sm font-semibold text-white transition hover:bg-emerald-600"
                  >
                    <Download aria-hidden className="size-4" />
                    {t("Get Free Pack", "احصل على الحزمة مجاناً")}
                  </button>
                ) : item.stripe_checkout_url ? (
                  <a
                    href={String(item.stripe_checkout_url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-gold px-5 text-sm font-semibold text-nile transition hover:bg-nile hover:text-white"
                  >
                    <ShoppingBag aria-hidden className="size-4" />
                    {t("Buy Study Pack", "شراء الحزمة")}
                  </a>
                ) : (
                  <Link
                    href="/contact?topic=general_office"
                    className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-nile px-5 text-sm font-semibold text-white transition hover:bg-gold hover:text-nile"
                  >
                    <ShoppingBag aria-hidden className="size-4" />
                    {t("Request Pack (Stripe Link Soon)", "اطلب الحزمة")}
                  </Link>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {/* Email-capture modal for free lead magnets */}
      {modalItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t(modalItem.title)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-nile/70 p-4 backdrop-blur-xs"
          onClick={() => setModalItem(null)}
        >
          <div
            className="card relative w-full max-w-md p-6 md:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setModalItem(null)}
              aria-label={t("Close", "إغلاق")}
              className="absolute end-4 top-4 grid size-8 place-items-center rounded-full border border-sand text-ink-2 hover:text-nile"
            >
              <X className="size-4" />
            </button>

            {status === "done" ? (
              <div className="py-4 text-center">
                <CheckCircle2 aria-hidden className="mx-auto size-11 text-emerald" />
                <h3 className="mt-3 font-display text-xl font-bold text-nile">
                  {t("You\u2019re on the list!", "تم تسجيل طلبك!")}
                </h3>
                <p className="mt-2 text-sm text-ink-2">
                  {t(
                    "We recorded your request and will send the printable PDF directly to your inbox.",
                    "تم تسجيل طلبك وسنرسل ملف PDF مباشرة إلى بريدك الإلكتروني.",
                  )}
                </p>
              </div>
            ) : (
              <form onSubmit={submitLead} className="space-y-4">
                <p className="eyebrow">{t("Free Download", "تنزيل مجاني")}</p>
                <h3 className="font-display text-xl font-bold text-nile">{t(modalItem.title)}</h3>
                <p className="text-sm text-ink-2">
                  {t(
                    "Enter your email to receive this printable pack and join our optional family bulletin.",
                    "أدخل بريدك الإلكتروني للحصول على الحزمة المجانية.",
                  )}
                </p>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="parent@example.com"
                  className="h-12 w-full rounded-full border border-sand bg-surface px-5 text-sm focus:border-gold focus:outline-none"
                />
                {status === "err" && (
                  <p role="alert" className="text-xs font-medium text-danger">
                    {t("Please enter a valid email address.", "يرجى إدخال بريد صحيح.")}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={status === "sending"}
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-gold font-semibold text-nile hover:bg-nile hover:text-white"
                >
                  {status === "sending" && <Loader2 aria-hidden className="size-4 animate-spin" />}
                  {t("Send My Free Pack", "أرسل الحزمة المجانية")}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
