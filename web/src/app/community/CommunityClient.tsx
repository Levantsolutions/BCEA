"use client";

import { useState } from "react";
import { Calendar, CheckCircle2, Loader2, MapPin, Users } from "lucide-react";
import {
  BULLETIN_CATEGORY_LABELS,
  BULLETIN_LISTINGS,
  COMMUNITY_WORKSHOPS,
} from "@/data/community";
import {
  BulletinSubmissionSchema,
  WorkshopRegistrationSchema,
  type BulletinCategory,
} from "@/lib/schemas";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { FilterPills } from "@/components/ui/Tabs";
import { EthicalCharterBadge } from "@/components/sponsors/EthicalCharterBadge";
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

type Filter = BulletinCategory | "all";

export function CommunityClient() {
  const { t } = useLocale();
  const [filter, setFilter] = useState<Filter>("all");

  // Bulletin submission state
  const [bTitle, setBTitle] = useState("");
  const [bDesc, setBDesc] = useState("");
  const [bCat, setBCat] = useState<BulletinCategory>("tutoring");
  const [bName, setBName] = useState("");
  const [bEmail, setBEmail] = useState("");
  const [bPhone, setBPhone] = useState("");
  const [bDur, setBDur] = useState<30 | 60>(30);
  const [bHp, setBHp] = useState("");
  const [bErr, setBErr] = useState<FieldErrors>({});
  const [bStatus, setBStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [bRef, setBRef] = useState("");

  // Workshop RSVP state
  const [wId, setWId] = useState(COMMUNITY_WORKSHOPS[0].workshop_id);
  const [wName, setWName] = useState("");
  const [wEmail, setWEmail] = useState("");
  const [wPhone, setWPhone] = useState("");
  const [wCount, setWCount] = useState("1");
  const [wHp, setWHp] = useState("");
  const [wErr, setWErr] = useState<FieldErrors>({});
  const [wStatus, setWStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [wRef, setWRef] = useState("");

  const filtered =
    filter === "all"
      ? BULLETIN_LISTINGS
      : BULLETIN_LISTINGS.filter((l) => l.category === filter);

  const submitBulletin = async (e: React.FormEvent) => {
    e.preventDefault();
    const v = validate(BulletinSubmissionSchema, {
      title: bTitle,
      description: bDesc,
      category: bCat,
      contact_name: bName,
      contact_email: bEmail,
      contact_phone: bPhone.trim() || null,
      duration_days: bDur,
    });
    if (!v.ok) {
      setBErr(v.errors);
      return;
    }
    setBErr({});
    setBStatus("sending");
    const r = await postJson<{ listing_id: string }>("/api/community/listing", {
      ...v.data,
      company_website: bHp,
    });
    if (!r.ok) {
      setBStatus("error");
      return;
    }
    setBRef(r.data.listing_id);
    setBStatus("done");
  };

  const submitWorkshop = async (e: React.FormEvent) => {
    e.preventDefault();
    const v = validate(WorkshopRegistrationSchema, {
      workshop_id: wId,
      full_name: wName,
      email: wEmail,
      phone_number: wPhone.trim() || null,
      attendees: Math.max(1, Math.min(8, Number(wCount) || 1)),
    });
    if (!v.ok) {
      setWErr(v.errors);
      return;
    }
    setWErr({});
    setWStatus("sending");
    const r = await postJson<{ rsvp_id: string }>("/api/community/workshop", {
      ...v.data,
      company_website: wHp,
    });
    if (!r.ok) {
      setWStatus("error");
      return;
    }
    setWRef(r.data.rsvp_id);
    setWStatus("done");
  };

  return (
    <div className="space-y-12">
      <EthicalCharterBadge />
      {/* Workshops & Eid Bazaar */}
      <div>
        <p className="eyebrow">
          <span aria-hidden className="h-px w-5 bg-current" />
          {t("Workshops & Gatherings", "الورش والفعاليات")}
        </p>
        <h2 className="mt-2 font-display text-3xl font-bold text-nile">
          {t("Sponsored Workshops & Eid Bazaar", "ورش العمل وبازار العيد")}
        </h2>
        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {COMMUNITY_WORKSHOPS.map((w) => (
            <article key={w.workshop_id} className="card flex flex-col p-6">
              <p className="text-xs font-bold text-emerald">{t(w.feeLabel)}</p>
              <h3 className="mt-2 font-display text-xl font-bold text-nile">{t(w.title)}</h3>
              <p className="mt-2 flex-1 text-sm text-ink-2">{t(w.description)}</p>
              <div className="mt-4 space-y-1.5 border-t border-sand pt-4 text-xs text-ink-2">
                <p className="flex items-center gap-2"><Calendar aria-hidden className="size-3.5 text-gold" />{t(w.dateLabel)}</p>
                <p className="flex items-center gap-2"><MapPin aria-hidden className="size-3.5 text-gold" />{t(w.location)}</p>
                <p className="flex items-center gap-2"><Users aria-hidden className="size-3.5 text-gold" />{t(w.spotsLabel)}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setWId(w.workshop_id);
                  document.getElementById("workshop-rsvp")?.scrollIntoView({ behavior: "smooth" });
                }}
                className="mt-5 h-10 w-full rounded-full bg-gold text-xs font-semibold text-nile transition hover:bg-nile hover:text-white"
              >
                {t("Reserve / Register", "سجّل الآن")}
              </button>
            </article>
          ))}
        </div>
      </div>

      {/* Moderated Surrey Family Bulletin Board */}
      <div>
        <p className="eyebrow">
          <span aria-hidden className="h-px w-5 bg-current" />
          {t("Moderated Board", "لوحة معتمدة")}
        </p>
        <h2 className="mt-2 mb-5 font-display text-3xl font-bold text-nile">
          {t("Surrey Family Bulletin", "لوحة خدمات أسر سري")}
        </h2>
        <FilterPills
          options={(Object.keys(BULLETIN_CATEGORY_LABELS) as Filter[]).map((k) => ({
            value: k,
            label: t(BULLETIN_CATEGORY_LABELS[k]),
          }))}
          value={filter}
          onChange={setFilter}
          label={t("Filter bulletin listings", "تصفية إعلانات اللوحة")}
        />
        {filtered.length > 0 ? (
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {filtered.map((l) => (
              <div key={l.listing_id} className="card p-5">
                <p className="text-[0.68rem] font-bold uppercase tracking-wider text-gold-600">
                  {t(BULLETIN_CATEGORY_LABELS[l.category])}
                </p>
                <h3 className="mt-1 font-display text-lg font-bold text-nile">{t(l.title)}</h3>
                <p className="mt-1 text-sm text-ink-2">{t(l.description)}</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-6 rounded-2xl border border-dashed border-gold/40 bg-canvas/70 p-8 text-center">
            <p className="font-display text-lg font-bold text-nile">
              {t("Submit the first vetted Surrey community listing", "أضف أول إعلان معتمد لمجتمع سري")}
            </p>
            <p className="mx-auto mt-2 max-w-lg text-sm text-ink-2">
              {t(
                "All tutoring, halal catering, family service and youth sports listings are reviewed by academy admin before going live ($25 CAD / 30 days or $35 CAD / 60 days).",
                "تخضع جميع الإعلانات لمراجعة الإدارة قبل النشر (٢٥ دولاراً لمدة ٣٠ يوماً أو ٣٥ دولاراً لمدة ٦٠ يوماً).",
              )}
            </p>
          </div>
        )}
      </div>

      {/* Dual Forms: Bulletin Listing + Workshop RSVP */}
      <div className="grid gap-8 lg:grid-cols-2">
        <div className="card p-6 md:p-7">
          {bStatus === "done" ? (
            <div className="py-6 text-center">
              <CheckCircle2 aria-hidden className="mx-auto size-11 text-emerald" />
              <h3 className="mt-3 font-display text-xl font-bold text-nile">
                {t("Listing Submitted for Review", "تم إرسال الإعلان للمراجعة")}
              </h3>
              <p className="mt-2 font-mono text-sm font-bold text-nile">{bRef}</p>
            </div>
          ) : (
            <form onSubmit={submitBulletin} noValidate className="relative space-y-4">
              <Honeypot value={bHp} onChange={setBHp} />
              <h3 className="font-display text-xl font-bold text-nile">
                {t("Submit a Vetted Bulletin Listing ($25–$35 CAD)", "أضف إعلاناً معتمداً (٢٥–٣٥ دولاراً)")}
              </h3>
              {bStatus === "error" && <FormAlert tone="error">{t(NETWORK_ERROR)}</FormAlert>}
              <TextField required label={{ en: "Listing Title", ar: "عنوان الإعلان" }} value={bTitle} onChange={(e) => setBTitle(e.target.value)} error={bErr.title} />
              <div className="grid gap-4 sm:grid-cols-2">
                <SelectField
                  label={{ en: "Category", ar: "الفئة" }}
                  value={bCat}
                  onChange={(e) => setBCat(e.target.value as BulletinCategory)}
                  options={(Object.keys(BULLETIN_CATEGORY_LABELS) as Filter[])
                    .filter((k) => k !== "all")
                    .map((k) => ({ value: k, label: BULLETIN_CATEGORY_LABELS[k] }))}
                />
                <SelectField
                  label={{ en: "Duration & Fee", ar: "المدة والرسوم" }}
                  value={String(bDur)}
                  onChange={(e) => setBDur(Number(e.target.value) === 60 ? 60 : 30)}
                  options={[
                    { value: "30", label: { en: "30 days · $25 CAD", ar: "٣٠ يوماً · ٢٥ دولاراً" } },
                    { value: "60", label: { en: "60 days · $35 CAD", ar: "٦٠ يوماً · ٣٥ دولاراً" } },
                  ]}
                />
              </div>
              <TextArea required label={{ en: "Description", ar: "وصف الخدمة" }} maxLength={600} value={bDesc} onChange={(e) => setBDesc(e.target.value)} error={bErr.description} />
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField required label={{ en: "Contact Name", ar: "اسم المسؤول" }} value={bName} onChange={(e) => setBName(e.target.value)} error={bErr.contact_name} />
                <TextField required type="email" label={{ en: "Email", ar: "البريد الإلكتروني" }} value={bEmail} onChange={(e) => setBEmail(e.target.value)} error={bErr.contact_email} />
              </div>
              <TextField type="tel" label={{ en: "Phone (optional)", ar: "الهاتف (اختياري)" }} value={bPhone} onChange={(e) => setBPhone(e.target.value)} error={bErr.contact_phone} />
              <button
                type="submit"
                disabled={bStatus === "sending"}
                className="inline-flex h-11 items-center gap-2 rounded-full bg-nile px-6 text-sm font-semibold text-white hover:bg-gold hover:text-nile"
              >
                {bStatus === "sending" && <Loader2 aria-hidden className="size-4 animate-spin" />}
                {t("Submit for Moderation", "إرسال للمراجعة")}
              </button>
            </form>
          )}
        </div>

        <div id="workshop-rsvp" className="card scroll-mt-28 p-6 md:p-7">
          {wStatus === "done" ? (
            <div className="py-6 text-center">
              <CheckCircle2 aria-hidden className="mx-auto size-11 text-emerald" />
              <h3 className="mt-3 font-display text-xl font-bold text-nile">
                {t("Workshop RSVP Confirmed!", "تم تأكيد تسجيلك في الورشة!")}
              </h3>
              <p className="mt-2 font-mono text-sm font-bold text-nile">{wRef}</p>
            </div>
          ) : (
            <form onSubmit={submitWorkshop} noValidate className="relative space-y-4">
              <Honeypot value={wHp} onChange={setWHp} />
              <h3 className="font-display text-xl font-bold text-nile">
                {t("Workshop & Eid Bazaar RSVP", "التسجيل في الورش وبازار العيد")}
              </h3>
              {wStatus === "error" && <FormAlert tone="error">{t(NETWORK_ERROR)}</FormAlert>}
              <SelectField
                label={{ en: "Select Event", ar: "اختر الفعالية" }}
                value={wId}
                onChange={(e) => setWId(e.target.value)}
                options={COMMUNITY_WORKSHOPS.map((w) => ({ value: w.workshop_id, label: w.title }))}
              />
              <TextField required label={{ en: "Full Name", ar: "الاسم الكامل" }} value={wName} onChange={(e) => setWName(e.target.value)} error={wErr.full_name} />
              <TextField required type="email" label={{ en: "Email Address", ar: "البريد الإلكتروني" }} value={wEmail} onChange={(e) => setWEmail(e.target.value)} error={wErr.email} />
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField type="tel" label={{ en: "Phone (optional)", ar: "الهاتف (اختياري)" }} value={wPhone} onChange={(e) => setWPhone(e.target.value)} error={wErr.phone_number} />
                <TextField type="number" min={1} max={8} label={{ en: "Attendees", ar: "عدد الحضور" }} value={wCount} onChange={(e) => setWCount(e.target.value)} error={wErr.attendees} />
              </div>
              <button
                type="submit"
                disabled={wStatus === "sending"}
                className="inline-flex h-11 items-center gap-2 rounded-full bg-gold px-6 text-sm font-semibold text-nile hover:bg-nile hover:text-white"
              >
                {wStatus === "sending" && <Loader2 aria-hidden className="size-4 animate-spin" />}
                {t("Confirm RSVP", "تأكيد الحجز")}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
