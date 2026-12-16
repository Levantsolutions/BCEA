import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

type Variant = "gold" | "nile" | "emerald" | "outline" | "ghost" | "light";
type Size = "sm" | "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap select-none " +
  "transition-[transform,box-shadow,background-color,color,border-color] duration-300 ease-[cubic-bezier(.22,1,.36,1)] " +
  "active:scale-[0.98] disabled:opacity-60 disabled:pointer-events-none focus-visible:outline-3 focus-visible:outline-gold";

const variants: Record<Variant, string> = {
  gold: "bg-gold text-nile hover:bg-gold-600 hover:text-white shadow-[var(--shadow-gold)] hover:-translate-y-0.5",
  nile: "bg-nile text-white hover:bg-nile-700 hover:-translate-y-0.5 hover:shadow-[var(--shadow-lift)]",
  emerald: "bg-emerald text-white hover:bg-emerald-600 hover:-translate-y-0.5",
  outline: "border border-nile/20 bg-surface text-nile hover:border-gold hover:text-gold-600",
  ghost: "text-nile hover:bg-sand-50",
  light: "border border-white/25 bg-white/5 text-white hover:bg-white hover:text-nile",
};

const sizes: Record<Size, string> = {
  sm: "h-9 px-4 text-sm",
  md: "h-11 px-6 text-[0.95rem]",
  lg: "h-14 px-8 text-base",
};

export function buttonClass(variant: Variant = "gold", size: Size = "md", extra = "") {
  return `${base} ${variants[variant]} ${sizes[size]} ${extra}`;
}

type CommonProps = { variant?: Variant; size?: Size; className?: string; children: ReactNode };

export function Button({ variant = "gold", size = "md", className = "", children, ...rest }: CommonProps & ComponentProps<"button">) {
  return (
    <button className={buttonClass(variant, size, className)} {...rest}>
      {children}
    </button>
  );
}

export function ButtonLink({
  href,
  variant = "gold",
  size = "md",
  className = "",
  children,
  external,
  ...rest
}: CommonProps & { href: string; external?: boolean } & Omit<ComponentProps<"a">, "href">) {
  if (external || /^(https?:|mailto:|tel:)/.test(href)) {
    return (
      <a
        href={href}
        className={buttonClass(variant, size, className)}
        {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        {...rest}
      >
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={buttonClass(variant, size, className)} {...rest}>
      {children}
    </Link>
  );
}
