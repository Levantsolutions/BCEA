"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { ArrowRight, Mail } from "lucide-react";

export default function StaffRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/login?tab=webmail");
  }, [router]);

  return (
    <section className="grid min-h-[68vh] place-items-center bg-canvas px-4 py-16">
      <div className="card max-w-md space-y-4 p-8 text-center">
        <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-nile text-gold">
          <Mail aria-hidden className="size-6" />
        </span>
        <h1 className="font-display text-2xl font-extrabold text-nile">
          Redirecting to Staff Webmail Access…
        </h1>
        <p className="text-sm text-ink-2">
          Staff Webmail Gateway and Direct Webmail Login now live inside the unified BCEA Login Hub.
        </p>
        <Link
          href="/login?tab=webmail"
          className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-gold px-6 text-sm font-bold text-nile hover:bg-nile hover:text-white"
        >
          Continue to Unified Login Hub
          <ArrowRight aria-hidden className="size-4" />
        </Link>
      </div>
    </section>
  );
}
