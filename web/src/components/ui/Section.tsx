import type { ReactNode } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { T } from "@/lib/i18n/LocaleProvider";
import type { BilingualText } from "@/lib/i18n/locale";

export function Section({
  children,
  className = "",
  id,
  tone = "canvas",
  texture = false,
  labelledBy,
}: {
  children: ReactNode;
  className?: string;
  id?: string;
  tone?: "canvas" | "surface" | "nile" | "sand";
  texture?: boolean;
  labelledBy?: string;
}) {
  const tones = {
    canvas: "bg-canvas",
    surface: "bg-surface",
    sand: "bg-sand-50",
    nile: "bg-nile text-white",
  } as const;
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      className={`${tones[tone]} ${texture ? (tone === "nile" ? "mashrabiya mashrabiya-light" : "mashrabiya") : ""} w-full max-w-full overflow-x-clip py-10 md:py-14 ${className}`}
    >
      <div className="container-x">{children}</div>
    </section>
  );
}

export function SectionHeader({
  eyebrow,
  title,
  lead,
  id,
  align = "start",
  action,
  invert = false,
}: {
  eyebrow?: BilingualText;
  title: BilingualText;
  lead?: BilingualText;
  id?: string;
  align?: "start" | "center";
  action?: ReactNode;
  invert?: boolean;
}) {
  return (
    <div
      className={`mb-7 flex flex-col gap-4 md:mb-9 ${align === "center" ? "items-center text-center" : "md:flex-row md:items-end md:justify-between"}`}
    >
      <div className={align === "center" ? "max-w-2xl" : "max-w-2xl"}>
        {eyebrow && (
          <p className={`eyebrow ${invert ? "text-gold" : ""}`}>
            <span aria-hidden className="h-px w-6 bg-current" />
            <T t={eyebrow} />
          </p>
        )}
        <h2 id={id} className={`mt-3 text-3xl font-bold md:text-[2.6rem] md:leading-[1.1] ${invert ? "text-white" : "text-nile"}`}>
          <T t={title} />
        </h2>
        {lead && (
          <p className={`mt-4 text-lg leading-relaxed ${invert ? "text-white/75" : "text-ink-2"}`}>
            <T t={lead} />
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export type Crumb = { href?: string; label: BilingualText };

export function PageHero({
  eyebrow,
  title,
  lead,
  crumbs = [],
  actions,
  aside,
  tone = "nile",
}: {
  eyebrow?: BilingualText;
  title: BilingualText;
  lead?: BilingualText;
  crumbs?: Crumb[];
  actions?: ReactNode;
  aside?: ReactNode;
  tone?: "nile" | "canvas";
}) {
  const dark = tone === "nile";
  return (
    <section
      className={`${dark ? "bg-nile text-white mashrabiya mashrabiya-light" : "bg-canvas mashrabiya"} relative overflow-hidden`}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 end-[-10%] h-[28rem] w-[28rem] rounded-full bg-gold/20 blur-3xl"
      />
      <div className="container-x relative py-10 md:py-14">
        {crumbs.length > 0 && (
          <nav aria-label="Breadcrumb" className="mb-6">
            <ol className={`flex flex-wrap items-center gap-1.5 text-sm ${dark ? "text-white/60" : "text-ink-2"}`}>
              <li>
                <Link href="/" className="hover:text-gold">
                  <T en="Home" ar="الرئيسية" />
                </Link>
              </li>
              {crumbs.map((c, i) => (
                <li key={i} className="flex items-center gap-1.5">
                  <ChevronRight aria-hidden className="rtl-flip size-3.5 opacity-60" />
                  {c.href ? (
                    <Link href={c.href} className="hover:text-gold">
                      <T t={c.label} />
                    </Link>
                  ) : (
                    <span aria-current="page" className={dark ? "text-white" : "text-nile"}>
                      <T t={c.label} />
                    </span>
                  )}
                </li>
              ))}
            </ol>
          </nav>
        )}
        <div className={`grid gap-10 ${aside ? "lg:grid-cols-[1.4fr_1fr] lg:items-end" : ""}`}>
          <div className="max-w-3xl animate-fade-up">
            {eyebrow && (
              <p className={`eyebrow ${dark ? "!text-gold" : ""}`}>
                <span aria-hidden className="h-px w-6 bg-current" />
                <T t={eyebrow} />
              </p>
            )}
            <h1 className={`mt-4 text-4xl font-extrabold leading-[1.05] md:text-6xl ${dark ? "text-white" : "text-nile"}`}>
              <T t={title} />
            </h1>
            {lead && (
              <p className={`mt-5 max-w-2xl text-lg leading-relaxed md:text-xl ${dark ? "text-white/75" : "text-ink-2"}`}>
                <T t={lead} />
              </p>
            )}
            {actions && <div className="mt-8 flex flex-wrap gap-3">{actions}</div>}
          </div>
          {aside && <div className="animate-fade-up [animation-delay:120ms]">{aside}</div>}
        </div>
      </div>
    </section>
  );
}

export function Badge({
  children,
  tone = "sand",
  className = "",
}: {
  children: ReactNode;
  tone?: "sand" | "gold" | "emerald" | "nile" | "outline-light";
  className?: string;
}) {
  const tones = {
    sand: "bg-sand-50 text-ink-2 border-sand",
    gold: "bg-gold-100 text-gold-600 border-gold/30",
    emerald: "bg-emerald-50 text-emerald border-emerald/20",
    nile: "bg-nile text-white border-nile",
    "outline-light": "bg-white/5 text-white border-white/20",
  } as const;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${tones[tone]} ${className}`}>
      {children}
    </span>
  );
}
