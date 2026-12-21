"use client";

import { useState } from "react";
import {
  BarChart3,
  Check,
  CheckCircle2,
  ExternalLink,
  Handshake,
  Loader2,
  Mail,
  ShieldCheck,
  Users,
} from "lucide-react";
import { siteConfig } from "@/config/siteConfig";
import { SponsorReservationSchema, type SponsorTier } from "@/lib/schemas";
import { usePlatformData } from "@/context/PlatformDataContext";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { TokenText } from "@/components/ui/TokenText";
import { AdPreviewer } from "@/components/sponsors/AdPreviewer";
import { EthicalCharterBadge } from "@/components/sponsors/EthicalCharterBadge";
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
  const publishedSponsors = sponsors.filter((s) => s.status === "published");
  const contactEmail = siteConfig.tokens.CONTACT_EMAIL.value ?? "administration@bcegyptianacademy.org";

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
    <div className="space-y-14">
      {/* 2. Our Sponsors */}
      <section aria-labelledby="our-sponsors-heading" className="space-y-5">
        <div>
          <p className="eyebrow">
            <span aria-hidden className="h-px w-5 bg-current" />
            {t("Thank You to Our Supporters", "شكراً لداعمينا")}
          </p>
          <h2 id="our-sponsors-heading" className="mt-2 font-display text-3xl font-bold text-nile">
            {t("Our Sponsors", "رعاتنا الكرام")}
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-2">
            {t(
              "We are deeply grateful to the local community partners who help sustain Arabic learning, Quran awards, and student programs in Surrey.",
              "نتقدم بجزيل الشكر للشركاء المحليين الذين يسهمون في استمرار تعليم اللغة العربية وجوائز القرآن والأنشطة الطلابية في سري.",
            )}
          </p>
        </div>

        {publishedSponsors.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {publishedSponsors.map((s) => (
              <a
                key={s.id}
                href={String(s.destination_url)}
                target={s.destination_url.startsWith("http") ? "_blank" : undefined}
                rel={s.destination_url.startsWith("http") ? "sponsored noopener noreferrer" : undefined}
                className="card card-lift flex items-center gap-4 p-5"
              >
                {s.logo_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={s.logo_url}
                    alt={s.business_name}
                    className="size-14 shrink-0 rounded-xl bg-white object-contain p-1.5 ring-1 ring-sand"
                  />
                ) : (
                  <span className="grid size-14 shrink-0 place-items-center rounded-xl bg-gold-100 text-gold-600">
                    <Handshake aria-hidden className="size-6" />
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <span className="text-[0.68rem] font-bold uppercase tracking-wider text-gold-600">
                    {s.tier} · {s.category}
                  </span>
                  <h3 className="mt-0.5 truncate font-display text-lg font-bold text-nile">{s.business_name}</h3>
                  <span className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-emerald">
                    {t(s.cta_label)}
                    <ExternalLink aria-hidden className="size-3.5" />
                  </span>
                </div>
              </a>
            ))}
          </div>
        ) : (
          <div className="card flex flex-wrap items-center justify-between gap-4 border-dashed border-gold/50 bg-surface p-6 md:p-8">
            <div className="flex items-start gap-4">
              <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-gold-100 text-gold-600">
                <Handshake aria-hidden className="size-6" />
              </span>
              <div>
                <h3 className="font-display text-lg font-bold text-nile">
                  {t("Founding 2026–2027 Community Sponsor Slots Open", "فرص الرعاية المجتمعية للعام ٢٠٢٦–٢٠٢٧ متاحة الآن")}
                </h3>
                <p className="mt-1 max-w-xl text-sm text-ink-2">
                  {t(
                    "Thank you for considering a partnership with BC Egyptian Academy. Approved local sponsors will appear right here as packages are confirmed.",
                    "شكراً لاهتمامكم بالشراكة مع الأكاديمية المصرية. ستظهر شعارات الرعاة المعتمدين هنا فور تأكيد الباقات.",
                  )}
                </p>
              </div>
            </div>
            <a
              href="#reserve-slot"
              className="inline-flex h-10 items-center gap-2 rounded-full bg-gold px-5 text-xs font-bold text-nile transition hover:bg-nile hover:text-white"
            >
              {t("Inquire About Sponsorship", "استفسر عن الرعاية")}
            </a>
          </div>
        )}
      </section>

      {/* 3. Who your sponsorship reaches */}
      <section aria-labelledby="sponsor-reach-heading" className="space-y-5">
        <div>
          <p className="eyebrow">
            <span aria-hidden className="h-px w-5 bg-current" />
            {t("Verified Reach", "الوصول الموثّق")}
          </p>
          <h2 id="sponsor-reach-heading" className="mt-2 font-display text-3xl font-bold text-nile">
            {t("Who your sponsorship reaches", "من يصل إليهم دعمكم ورعايتكم")}
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: <BarChart3 aria-hidden className="size-5 text-gold" />, label: { en: "Monthly Site Visits", ar: "الزيارات الشهرية" }, key: "SITE_MONTHLY_VISITS" as const },
            { icon: <Mail aria-hidden className="size-5 text-gold" />, label: { en: "Newsletter Subscribers", ar: "مشتركو النشرة" }, key: "NEWSLETTER_SUBSCRIBERS" as const },
            { icon: <ShieldCheck aria-hidden className="size-5 text-gold" />, label: { en: "Average Open Rate", ar: "معدل فتح النشرة" }, key: "NEWSLETTER_OPEN_RATE" as const },
            { icon: <Users aria-hidden className="size-5 text-gold" />, label: { en: "Surrey Families Reached", ar: "أسر سري التي نصل إليها" }, key: "FAMILIES_REACHED" as const },
          ].map((m) => (
            <div key={m.key} className="card p-5">
              {m.icon}
              <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-ink-2">
                {t(m.label)}
              </p>
              <div className="mt-2 font-display text-lg font-bold text-nile">
                <TokenText k={m.key} fallback={{ en: "Baseline pending", ar: "قيد التوثيق" }} />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Sponsorship packages (Bronze $75 / 12 slots, Silver $150 / 6 slots, Gold $300 / 3 slots) */}
      <section aria-labelledby="sponsor-packages-heading" className="space-y-5">
        <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow">
              <span aria-hidden className="h-px w-5 bg-current" />
              {t("Community Sponsorship Tiers", "باقات الرعاية المجتمعية")}
            </p>
            <h2 id="sponsor-packages-heading" className="mt-2 font-display text-3xl font-bold text-nile">
              {t("Sponsorship packages", "باقات الرعاية")}
            </h2>
          </div>
          <p className="text-xs font-semibold text-ink-2">
            {t("Suggested package pricing pending Board approval.", "الأسعار المقترحة بانتظار الاعتماد النهائي من مجلس الإدارة.")}
          </p>
        </div>

        <div className="grid items-stretch gap-5 lg:grid-cols-3">
          {activePlans.map((pkg) => (
            <div
              key={pkg.id}
              className="card flex h-full flex-col border-sand bg-surface p-6"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-canvas px-3 py-0.5 text-[0.68rem] font-bold uppercase tracking-wider text-teal ring-1 ring-sand">
                  {pkg.tier_key}
                </span>
                <span className="text-[0.72rem] font-semibold text-ink-2">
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
                className="mt-6 h-11 w-full rounded-full bg-nile font-semibold text-white transition hover:bg-gold hover:text-nile"
              >
                {locale === "ar" ? pkg.cta_label_ar : pkg.cta_label_en}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Live Previewer */}
      <section aria-label={t("Live Placement Previewer", "معاينة مواضع الظهور")}>
        <AdPreviewer />
      </section>

      {/* 6. Our sponsor guidelines */}
      <section aria-label={t("Our Sponsor Guidelines", "إرشادات الرعاية المجتمعية")}>
        <EthicalCharterBadge />
      </section>

      {/* 7. Become a sponsor (Contact Email + Inquiry/Reservation Form) */}
      <section id="reserve-slot" aria-labelledby="become-sponsor-heading" className="scroll-mt-28 space-y-6">
        <div className="card flex flex-wrap items-center justify-between gap-4 border-gold/40 bg-surface p-6">
          <div>
            <p className="eyebrow">{t("Become a Sponsor", "كن راعياً للأكاديمية")}</p>
            <h2 id="become-sponsor-heading" className="mt-1 font-display text-2xl font-bold text-nile">
              {t("Direct Sponsorship Inquiries & Slot Reservations", "استفسارات الرعاية وحجز المساحات")}
            </h2>
            <p className="mt-1 text-sm text-ink-2">
              {t(
                "Email our school administration directly or submit the inquiry form below.",
                "تواصل مباشرة مع إدارة الأكاديمية عبر البريد الإلكتروني أو أرسل طلب الحجز أدناه.",
              )}
            </p>
          </div>
          <a
            href={`mailto:${contactEmail}?subject=${encodeURIComponent("BCEA Community Sponsorship Inquiry")}`}
            className="inline-flex h-11 items-center gap-2 rounded-full border border-nile/20 bg-canvas px-5 text-sm font-bold text-nile transition hover:border-gold hover:bg-gold-100"
          >
            <Mail aria-hidden className="size-4 text-teal" />
            <span className="break-all">{contactEmail}</span>
          </a>
        </div>

        {status === "done" ? (
          <div className="card mx-auto max-w-2xl p-8 text-center">
            <CheckCircle2 aria-hidden className="mx-auto size-12 text-emerald" />
            <h3 className="mt-4 font-display text-2xl font-bold text-nile">
              {t("Sponsorship Inquiry Received!", "تم استلام طلب الرعاية!")}
            </h3>
            <p className="mt-2 text-sm text-ink-2">
              {t(
                "Our administration team reviews all sponsor submissions for alignment with our community guidelines and will follow up shortly.",
                "تراجع إدارة الأكاديمية جميع طلبات الرعاية للتأكد من توافقها مع إرشاداتنا المجتمعية وسنتواصل معكم قريباً.",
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
              <p className="eyebrow">{t("Sponsor Inquiry Form", "نموذج طلب الرعاية")}</p>
              <h3 className="mt-2 font-display text-2xl font-bold text-nile">
                {t("Reserve a Community Sponsor Tier", "احجز باقة رعاية مجتمعية")}
              </h3>
            </div>

            {status === "error" && <FormAlert tone="error">{t(NETWORK_ERROR)}</FormAlert>}

            <div className="grid gap-5 sm:grid-cols-2">
              <TextField required label={{ en: "Business Name", ar: "اسم النشاط التجاري" }} value={biz} onChange={(e) => setBiz(e.target.value)} error={errors.business_name} />
              <TextField required label={{ en: "Contact Name", ar: "اسم المسؤول" }} value={contact} onChange={(e) => setContact(e.target.value)} error={errors.contact_name} />
              <TextField required type="email" label={{ en: "Email Address", ar: "البريد الإلكتروني" }} value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} />
              <TextField type="tel" label={{ en: "Phone (optional)", ar: "الهاتف (اختياري)" }} value={phone} onChange={(e) => setPhone(e.target.value)} error={errors.phone_number} />
              <SelectField
                required
                label={{ en: "Sponsorship Tier", ar: "الباقة" }}
                value={tier}
                onChange={(e) => setTier(e.target.value as SponsorTier)}
                options={[
                  { value: "bronze", label: { en: "Bronze Community Sponsor ($75/mo)", ar: "الباقة البرونزية (٧٥ دولار/شهر)" } },
                  { value: "silver", label: { en: "Silver Community Sponsor ($150/mo)", ar: "الباقة الفضية (١٥٠ دولار/شهر)" } },
                  { value: "gold", label: { en: "Gold Community Sponsor ($300/mo)", ar: "الباقة الذهبية (٣٠٠ دولار/شهر)" } },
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
              {t("Submit Sponsorship Inquiry", "إرسال طلب الرعاية")}
            </button>
          </form>
        )}
      </section>

      {/* 8. Support Our School (Placeholder Hadith + General Giving + Tuition Fund Program + Payment Receipts Only) */}
      <section aria-label={t("Support Our School", "دعم الأكاديمية")} className="border-t border-sand pt-12">
        <SadaqahSection showAyah />
      </section>
    </div>
  );
}
