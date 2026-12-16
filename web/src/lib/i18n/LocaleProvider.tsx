"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  type BilingualText,
  DEFAULT_LOCALE,
  isLocale,
  type Locale,
  LOCALE_COOKIE,
  dirFor,
  pick,
} from "./locale";

type LocaleContextValue = {
  locale: Locale;
  dir: "ltr" | "rtl";
  setLocale: (next: Locale) => void;
  toggleLocale: () => void;
  t: (text: BilingualText | string, ar?: string) => string;
};

const LocaleContext = createContext<LocaleContextValue | null>(null);

export function LocaleProvider({
  initialLocale = DEFAULT_LOCALE,
  children,
}: {
  initialLocale?: Locale;
  children: ReactNode;
}) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale);

  useEffect(() => {
    const id = window.setTimeout(() => {
      try {
        const stored = localStorage.getItem(LOCALE_COOKIE);
        if (isLocale(stored) && stored !== locale) {
          setLocaleState(stored);
          document.documentElement.lang = stored;
          document.documentElement.dir = dirFor(stored);
        }
      } catch {
        /* ignore */
      }
    }, 0);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    document.documentElement.lang = next;
    document.documentElement.dir = dirFor(next);
    document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
    try {
      localStorage.setItem(LOCALE_COOKIE, next);
    } catch {
      /* ignore */
    }
  }, []);

  const toggleLocale = useCallback(
    () => setLocale(locale === "en" ? "ar" : "en"),
    [locale, setLocale],
  );

  const t = useCallback(
    (text: BilingualText | string, ar?: string) =>
      typeof text === "string" ? (locale === "ar" && ar ? ar : text) : pick(text, locale),
    [locale],
  );

  const value = useMemo(
    () => ({ locale, dir: dirFor(locale), setLocale, toggleLocale, t }),
    [locale, setLocale, toggleLocale, t],
  );

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale(): LocaleContextValue {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error("useLocale must be used inside <LocaleProvider>");
  return ctx;
}

export function T({ en, ar, t }: { en?: string; ar?: string; t?: BilingualText }) {
  const { locale } = useLocale();
  const text: BilingualText = t ?? { en: en ?? "", ar: ar ?? en ?? "" };
  return <>{pick(text, locale)}</>;
}
