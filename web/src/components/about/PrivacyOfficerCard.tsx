"use client";

import Link from "next/link";
import { Mail, ShieldCheck, UserCheck } from "lucide-react";
import { siteConfig } from "@/config/siteConfig";
import { useBrandLibrary } from "@/context/BrandLibraryContext";
import { useLocale } from "@/lib/i18n/LocaleProvider";

const FALLBACK_NAME = "Privacy Officer (To Be Confirmed by Board)";
const FALLBACK_EMAIL = "administration@bcegyptianacademy.org";

export function PrivacyOfficerCard() {
  const { t } = useLocale();
  const { brand } = useBrandLibrary();

  const officerName =
    brand.siteTokens.PRIVACY_OFFICER_NAME?.trim() ||
    siteConfig.tokens.PRIVACY_OFFICER_NAME.value ||
    FALLBACK_NAME;

  const officerEmail =
    brand.siteTokens.PRIVACY_OFFICER_EMAIL?.trim() ||
    siteConfig.tokens.PRIVACY_OFFICER_EMAIL.value ||
    FALLBACK_EMAIL;

  return (
    <div className="card border-gold/40 bg-sand-50 p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-nile text-gold">
            <ShieldCheck aria-hidden className="size-5" />
          </span>
          <div>
            <h3 className="font-display text-lg font-bold text-nile">
              {t("Privacy Officer Contact", "التواصل مع مسؤول الخصوصية")}
            </h3>
            <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-teal">
              <UserCheck aria-hidden className="size-4 shrink-0" />
              <span>{officerName}</span>
            </p>
          </div>
        </div>
      </div>

      <p className="mt-3 text-sm leading-relaxed text-ink-2">
        {t(
          "For student record access, photo consent updates, photo blur/removal requests, or BC PIPA privacy inquiries, email our Privacy Officer directly:",
          "لطلبات الاطلاع على سجلات الطلاب، أو تحديث موافقة التصوير، أو طلبات طمس أو إزالة الصور، أو استفسارات الخصوصية، راسل مسؤول الخصوصية مباشرة:",
        )}{" "}
        <a
          href={`mailto:${officerEmail}`}
          className="inline-flex items-center gap-1 font-semibold text-emerald underline-offset-4 hover:underline"
        >
          <Mail aria-hidden className="size-3.5" />
          {officerEmail}
        </a>
      </p>

      <div className="mt-4">
        <Link
          href="/contact?topic=general_office"
          className="text-sm font-semibold text-gold-600 hover:text-nile"
        >
          {t("Or send a message via Contact Us →", "أو أرسل رسالة عبر صفحة اتصل بنا ←")}
        </Link>
      </div>
    </div>
  );
}
