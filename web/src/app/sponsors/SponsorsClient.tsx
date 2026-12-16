"use client";

import { useState } from "react";
import { Check, CheckCircle2, ExternalLink, Loader2, Search } from "lucide-react";
import { SponsorReservationSchema, type SponsorTier } from "@/lib/schemas";
import { usePlatformData } from "@/context/PlatformDataContext";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { EthicalCharterBadge } from "@/components/sponsors/EthicalCharterBadge";
import { QuranAyahPlaque } from "@/components/sponsors/QuranAyahPlaque";
import { SadaqahSection } from "@/components/sponsors/SadaqahSection";
import {
  FormAlert,
  Honeypot,
  NETWORK_ERROR,
  SelectField,
  TextArea,
  TextField,
  postJson,
  validate,
  type FieldErrors,
} from "@/components/ui/Form";

export function SponsorsClient() {
  const { locale, t } = useLocale();
  const { sponsors, sponsorPlans } = usePlatformData();
  const [query, setQuery] = useState("");
  const [tier, setTier] = useState<SponsorTier>("silver");
  const [biz, setBiz] = useState("");
  const [contact, setContact] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [category, setCategory] = useState("");
  const [website, setWebsite] = useState("");
  const [startMonth, setStartMonth] = useState("2027-01");
  const [message, setMessage] = useState("");
  const [hp, setHp] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [resId, setResId] = useState("");

  const activePlans = sponsorPlans.filter((p) => p.active);
  const directory = sponsors
    .filter((s) => s.status === "published")
    .filter(
      (s) =>
        s.business_name.toLowerCase().includes(query.toLowerCase()) ||
        s.category.toLowerCase().includes(query.toLowerCase()),
    );

  const reserve = async (e: React.FormEvent) => {
    e.preventDefault();
    const v = validate(SponsorReservationSchema, {
      business_name: biz,
      contact_name: contact,
      email,
      phone_number: phone.trim() || null,
      tier,
      business_category: category,
      website_url: website.trim() || "",
      preferred_start_month: startMonth,
      message,
    });
    if (!v.ok) {
      setErrors(v.errors);
      return;
    }
    setErrors({});
    setStatus("sending");
    const r = await postJson<{ reservation_id: string }>("/api/sponsors/reserve", {
      ...v.data,
      company_website: hp,
    });
    if (!r.ok) {
      setStatus("error");
      return;
    }
    setResId(r.data.reservation_id);
    setStatus("done");
  };

  return (
    <div className="space-y-12">
      <EthicalCharterBadge />

      {/* 100% Dynamic Sponsorship Tiers (Editable in Control Panel UI) */}
      <div>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <p className="eyebrow">
              <span aria-hidden className="h-px w-5 bg-current" />
              {t("Vetted Halal & Ethical Community Patronage", "باقات الرعاية المجتمعية الموثوقة")}
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold text-nile">
              {t(
                "Ethical Surrey Patronage & Sadaqah Jariyah Endowment",
                "الرعاية المجتمعية الأخلاقية وصندوق الصدقة الجارية",
              )}
            </h2>
          </div>
          <QuranAyahPlaque className="w-full lg:w-auto lg:max-w-[460px] lg:shrink-0" />
        </div>
        <div className="mt-6 grid gap-5 lg:grid-cols-3 items-stretch">
          {activePlans.map((pkg) => (
            <div
              key={pkg.id}
              className={`card flex h-full flex-col p-6 ${
                pkg.highlighted ? "border-2 border-gold shadow-[var(--shadow-lift)]" : ""
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                {pkg.highlighted ? (
                  <span className="rounded-full bg-gold px-3 py-0.5 text-[0.68rem] font-bold uppercase tracking-wider text-nile">
                    {t("Most Popular", "الأكثر طلباً")}
                  </span>
                ) : (
                  <span />
                )}
                <span className="text-[0.68rem] font-semibold text-ink-2">
                  {t(`Up to ${pkg.max_slots} slots`, `حتى ${pkg.max_slots} مقاعد`)}
                </span>
              </div>
              <h3 className="mt-3 font-display text-2xl font-bold text-nile">
                {locale === "ar" ? pkg.name_ar : pkg.name_en}
              </h3>
              <p className="mt-2 flex items-baseline gap-1">
                <span className="tabular font-display text-4xl font-extrabold text-nile">
                  ${pkg.price_cad}
                </span>
                <span className="text-sm text-ink-2">
                  CAD / {pkg.interval === "annual" ? t("yr", "سنوياً") : t("mo", "شهرياً")}
                </span>
              </p>
              <ul className="mt-5 flex-1 space-y-2.5 border-t border-sand pt-5 text-sm text-ink">
                {pkg.features.map((f, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-emerald" />
                    <span>{t(f)}</span>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => {
                  const mapped = (["bronze", "silver", "gold"].includes(pkg.tier_key)
                    ? pkg.tier_key
                    : "silver") as SponsorTier;
                  setTier(mapped);
                  document.getElementById("reserve-slot")?.scrollIntoView({ behavior: "smooth" });
                }}
                className={`mt-6 h-11 w-full rounded-full font-semibold transition ${
                  pkg.highlighted
                    ? "bg-gold text-nile hover:bg-nile hover:text-white"
                    : "bg-nile text-white hover:bg-gold hover:text-nile"
                }`}
              >
                {locale === "ar" ? pkg.cta_label_ar : pkg.cta_label_en}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Sadaqah Jariyah Section */}
      <SadaqahSection showAyah={false} />

      {/* Searchable Surrey Community Business Directory */}
      <div>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow">
              <span aria-hidden className="h-px w-5 bg-current" />
              {t("Partner Directory", "دليل الشركاء")}
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold text-nile">
              {t("Surrey Community Business Directory", "دليل أعمال مجتمع سري")}
            </h2>
          </div>
          <label className="relative block w-full sm:w-72">
            <Search aria-hidden className="pointer-events-none absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("Search businesses or categories…", "ابحث باسم العمل أو الفئة…")}
              className="h-11 w-full rounded-full border border-sand bg-surface ps-10 pe-4 text-sm focus:border-gold focus:outline-none"
            />
          </label>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {directory.map((s) => (
            <a
              key={s.id}
              href={String(s.destination_url)}
              target={s.destination_url.startsWith("http") ? "_blank" : undefined}
              rel={s.destination_url.startsWith("http") ? "sponsored noopener noreferrer" : undefined}
              className="card card-lift flex flex-col p-5"
            >
              <span className="text-[0.68rem] font-bold uppercase tracking-wider text-gold-600">
                {s.tier} · {s.category}
              </span>
              <h3 className="mt-1 font-display text-lg font-bold text-nile">{s.business_name}</h3>
              <p className="mt-1 flex-1 text-sm text-ink-2">{t(s.tagline)}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-emerald">
                {t(s.cta_label)}
                <ExternalLink aria-hidden className="size-3.5" />
              </span>
            </a>
          ))}
        </div>
      </div>

      {/* Instant Reservation Form */}
      <div id="reserve-slot" className="scroll-mt-28">
        {status === "done" ? (
          <div className="card mx-auto max-w-2xl p-8 text-center">
            <CheckCircle2 aria-hidden className="mx-auto size-12 text-emerald" />
            <h3 className="mt-4 font-display text-2xl font-bold text-nile">
              {t("Sponsorship Slot Requested!", "تم استلام طلب الرعاية!")}
            </h3>
            <p className="mt-2 text-sm text-ink-2">
              {t(
                "Our coordinator will verify alignment with the BCEA Ethical Partner Charter and send onboarding details.",
                "سيراجع المنسق التوافق مع ميثاق الشراكة الأخلاقية وسيتواصل معكم قريباً.",
              )}
            </p>
            <p className="mt-4 font-mono text-sm font-bold text-nile">
              {t("Reference:", "المرجع:")} {resId}
            </p>
          </div>
        ) : (
          <form onSubmit={reserve} noValidate className="card relative mx-auto max-w-3xl space-y-5 p-6 md:p-8">
            <Honeypot value={hp} onChange={setHp} />
            <div>
              <p className="eyebrow">{t("Reserve a Slot", "احجز مساحتك")}</p>
              <h2 className="mt-2 font-display text-2xl font-bold text-nile">
                {t("Reserve a Community Patronage Slot", "نموذج حجز باقة رعاية مجتمعية")}
              </h2>
            </div>

            {status === "error" && <FormAlert tone="error">{t(NETWORK_ERROR)}</FormAlert>}

            <div className="grid gap-5 sm:grid-cols-2">
              <TextField required label={{ en: "Business Name", ar: "اسم النشاط التجاري" }} value={biz} onChange={(e) => setBiz(e.target.value)} error={errors.business_name} />
              <TextField required label={{ en: "Contact Name", ar: "اسم المسؤول" }} value={contact} onChange={(e) => setContact(e.target.value)} error={errors.contact_name} />
              <TextField required type="email" label={{ en: "Email Address", ar: "البريد الإلكتروني" }} value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} />
              <TextField type="tel" label={{ en: "Phone (optional)", ar: "الهاتف (اختياري)" }} value={phone} onChange={(e) => setPhone(e.target.value)} error={errors.phone_number} />
              <SelectField
                required
                label={{ en: "Patronage Tier", ar: "الباقة" }}
                value={tier}
                onChange={(e) => setTier(e.target.value as SponsorTier)}
                options={[
                  { value: "bronze", label: { en: "Bronze Community Patron", ar: "الباقة البرونزية" } },
                  { value: "silver", label: { en: "Silver Community Patron", ar: "الباقة الفضية" } },
                  { value: "gold", label: { en: "Gold Community Patron", ar: "الباقة الذهبية" } },
                ]}
              />
              <TextField required label={{ en: "Business Category", ar: "مجال العمل" }} placeholder={{ en: "e.g., Halal Grocer, Family Dentist, Tutoring", ar: "مثال: بقالة حلال، طبيب أسنان، دروس" }} value={category} onChange={(e) => setCategory(e.target.value)} error={errors.business_category} />
              <TextField type="url" label={{ en: "Website (optional)", ar: "الموقع الإلكتروني (اختياري)" }} placeholder={{ en: "https://", ar: "https://" }} value={website} onChange={(e) => setWebsite(e.target.value)} error={errors.website_url} />
              <TextField required type="month" label={{ en: "Preferred Start Month", ar: "شهر البداية المفضل" }} value={startMonth} onChange={(e) => setStartMonth(e.target.value)} error={errors.preferred_start_month} />
            </div>

            <TextArea label={{ en: "Notes / Family Offer Highlight (optional)", ar: "ملاحظات أو عرض للأسر (اختياري)" }} maxLength={2000} value={message} onChange={(e) => setMessage(e.target.value)} />

            <button
              type="submit"
              disabled={status === "sending"}
              className="inline-flex h-12 items-center gap-2 rounded-full bg-gold px-7 text-sm font-semibold text-nile shadow-[var(--shadow-gold)] transition hover:-translate-y-0.5 hover:bg-nile hover:text-white disabled:opacity-60"
            >
              {status === "sending" && <Loader2 aria-hidden className="size-4 animate-spin" />}
              {t("Request Patronage Slot", "إرسال طلب الحجز")}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
