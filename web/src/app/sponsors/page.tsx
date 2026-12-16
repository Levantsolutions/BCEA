import type { Metadata } from "next";
import { BarChart3, Mail, ShieldCheck, Users } from "lucide-react";
import { T } from "@/lib/i18n/LocaleProvider";
import { PageHero, Section } from "@/components/ui/Section";
import { TokenText } from "@/components/ui/TokenText";
import { AdPreviewer } from "@/components/sponsors/AdPreviewer";
import { SponsorsClient } from "./SponsorsClient";

export const metadata: Metadata = {
  title: "Community Sponsors & Media Kit",
  description:
    "Partner with BC Egyptian Academy to reach Surrey & Greater Vancouver families through tasteful, cookie-free Bronze, Silver and Gold sponsorships.",
};

export default function SponsorsPage() {
  return (
    <>
      <PageHero
        eyebrow={{ en: "Self-Serve Media Kit", ar: "الملف الإعلامي والرعاية" }}
        title={{ en: "Reach Surrey Families With Integrity", ar: "تواصل مع أسر سري بثقة ووضوح" }}
        lead={{
          en: "Support Arabic & Islamic education while placing your business inside trusted editorial spaces, with zero spam and zero third-party cookies.",
          ar: "ادعم التعليم العربي والإسلامي واعرض نشاطك في مساحات تحريرية راقية، بلا إزعاج وبلا تتبع.",
        }}
        crumbs={[{ label: { en: "Sponsors & Media Kit", ar: "الرعاة والملف الإعلامي" } }]}
      />

      {/* Audience Impact Dashboard (Token-driven, zero fabricated stats) */}
      <Section tone="canvas" texture>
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
                <T t={m.label} />
              </p>
              <div className="mt-2 font-display text-lg font-bold text-nile">
                <TokenText k={m.key} fallback={{ en: "Baseline pending", ar: "قيد التوثيق" }} />
              </div>
            </div>
          ))}
        </div>

        <div className="mt-10">
          <AdPreviewer />
        </div>
      </Section>

      <Section tone="surface">
        <SponsorsClient />
      </Section>
    </>
  );
}
