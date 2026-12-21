"use client";

import { usePathname } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { MotionConfig } from "framer-motion";
import { LocaleProvider } from "@/lib/i18n/LocaleProvider";
import { BrandLibraryProvider, useBrandLibrary } from "@/context/BrandLibraryContext";
import { AuthProvider } from "@/context/AuthContext";
import { AdminSearchProvider } from "@/context/AdminSearchContext";
import { PlatformDataProvider, usePlatformData } from "@/context/PlatformDataContext";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { BceaAssistantWidget } from "@/components/assistant/BceaAssistantWidget";

function TelemetryObserver() {
  const pathname = usePathname();
  const { recordTelemetry } = usePlatformData();

  useEffect(() => {
    recordTelemetry("pageview", { path: pathname });
  }, [pathname, recordTelemetry]);

  useEffect(() => {
    const fired = new Set<number>();
    const onScroll = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      if (h <= 0) return;
      const pct = Math.round((window.scrollY / h) * 100);
      for (const mark of [25, 50, 75, 100]) {
        if (pct >= mark && !fired.has(mark)) {
          fired.add(mark);
          recordTelemetry("scroll_depth", { depth: mark });
        }
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname, recordTelemetry]);

  return null;
}

function ChromeSwitch({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { brand } = useBrandLibrary();
  const isPortal = pathname.startsWith("/admin") || pathname.startsWith("/board");

  if (isPortal) {
    return (
      <>
        <TelemetryObserver />
        {children}
      </>
    );
  }

  return (
    <>
      <TelemetryObserver />
      <Header />
      <main id="main-content" className="w-full max-w-full flex-1 overflow-x-clip">
        {children}
      </main>
      <Footer />
      {brand.integrations.showPublicAiAssistant === true && <BceaAssistantWidget />}
    </>
  );
}

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <LocaleProvider initialLocale="en">
        <BrandLibraryProvider>
          <AuthProvider>
            <PlatformDataProvider>
              <AdminSearchProvider>
                <ChromeSwitch>{children}</ChromeSwitch>
              </AdminSearchProvider>
            </PlatformDataProvider>
          </AuthProvider>
        </BrandLibraryProvider>
      </LocaleProvider>
    </MotionConfig>
  );
}
