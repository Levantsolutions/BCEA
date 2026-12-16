"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, MessageSquareText, Search, X } from "lucide-react";
import { usePlatformData } from "@/context/PlatformDataContext";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import {
  CATEGORY_LABELS,
  buildPublicSearchIndex,
  searchPublicIndex,
  type PublicSearchItem,
} from "@/lib/publicSearchIndex";

function HighlightedText({ text, query }: { text: string; query: string }) {
  const clean = query.trim();
  if (!clean) return <>{text}</>;
  const escaped = clean.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(`(${escaped})`, "ig");
  const parts = text.split(regex);
  return (
    <>
      {parts.map((part, i) =>
        part.toLowerCase() === clean.toLowerCase() ? (
          <mark
            key={i}
            className="rounded-xs bg-gold-100 px-0.5 font-semibold text-nile"
          >
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  );
}

function usePublicIndex() {
  const data = usePlatformData();
  return useMemo(
    () =>
      buildPublicSearchIndex({
        gradeLevels: data.gradeLevels,
        programs: data.programs,
        articles: data.articles,
        publicCalendar: data.publicCalendar,
        sponsors: data.sponsors,
        sadaqahTiers: data.sadaqahTiers,
        studyPacks: data.studyPacks,
        arcadeGames: data.arcadeGames,
      }),
    [
      data.gradeLevels,
      data.programs,
      data.articles,
      data.publicCalendar,
      data.sponsors,
      data.sadaqahTiers,
      data.studyPacks,
      data.arcadeGames,
    ],
  );
}

function triggerAssistantWithQuery(query: string) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent("bcea:open-assistant", {
      detail: { query: query.trim() },
    }),
  );
}

function PublicSearchInputCore({
  autoFocus = false,
  onSelectDone,
  placeholder,
  externalValue,
  onExternalValueConsumed,
}: {
  autoFocus?: boolean;
  onSelectDone?: () => void;
  placeholder: string;
  externalValue?: string;
  onExternalValueConsumed?: () => void;
}) {
  const router = useRouter();
  const { locale, t } = useLocale();
  const index = usePublicIndex();

  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const wrapRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!externalValue) return;
    const tid = window.setTimeout(() => {
      setQuery(externalValue);
      setActiveIdx(0);
      setOpen(true);
      inputRef.current?.focus();
      onExternalValueConsumed?.();
    }, 0);
    return () => window.clearTimeout(tid);
  }, [externalValue, onExternalValueConsumed]);

  useEffect(() => {
    if (autoFocus) inputRef.current?.focus();
  }, [autoFocus]);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  const results = useMemo(() => searchPublicIndex(index, query, 9), [index, query]);
  const hasQuery = query.trim().length > 0;

  const navigateTo = (item: PublicSearchItem) => {
    setOpen(false);
    setQuery("");
    onSelectDone?.();
    router.push(item.href);
  };

  return (
    <div ref={wrapRef} className="relative w-full">
      <div className="relative flex items-center">
        <Search
          aria-hidden
          className="pointer-events-none absolute start-4 size-4 text-teal"
        />
        <input
          ref={inputRef}
          type="search"
          role="combobox"
          aria-expanded={open && hasQuery}
          aria-controls="public-search-results-listbox"
          aria-label={t("Search BC Egyptian Academy", "ابحث في الأكاديمية المصرية")}
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setActiveIdx(0);
            setOpen(true);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setActiveIdx((i) => Math.min(results.length - 1, i + 1));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setActiveIdx((i) => Math.max(0, i - 1));
            } else if (e.key === "Enter" && results[activeIdx]) {
              e.preventDefault();
              navigateTo(results[activeIdx]);
            } else if (e.key === "Escape") {
              setOpen(false);
              onSelectDone?.();
            }
          }}
          placeholder={placeholder}
          className="h-11 w-full rounded-full border border-sand bg-surface pe-11 ps-11 text-sm font-medium text-nile placeholder:text-ink-2/75 shadow-[var(--shadow-card)] transition focus:border-teal focus:outline-none focus:ring-2 focus:ring-teal/20"
        />
        {hasQuery && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              inputRef.current?.focus();
            }}
            aria-label={t("Clear search", "مسح البحث")}
            className="absolute end-3 grid size-6 place-items-center rounded-full bg-canvas text-ink-2 hover:bg-nile hover:text-white"
          >
            <X className="size-3.5" />
          </button>
        )}
      </div>

      {/* Categorized Instant Results Dropdown */}
      {open && hasQuery && (
        <div
          id="public-search-results-listbox"
          role="listbox"
          className="absolute start-0 top-full z-50 mt-2 w-full overflow-hidden rounded-2xl border border-sand bg-surface shadow-[var(--shadow-lift)]"
        >
          {results.length > 0 ? (
            <>
              <div className="flex items-center justify-between border-b border-sand bg-canvas px-4 py-2 text-[0.7rem] font-bold text-ink-2">
                <span>
                  {t(
                    `${results.length} published match(es) across BCEA`,
                    `${results.length} نتيجة منشورة في الموقع`,
                  )}
                </span>
                <span className="text-teal">
                  {t("Public Academy Index", "فهرس المحتوى العام")}
                </span>
              </div>

              <ul className="max-h-96 divide-y divide-sand/60 overflow-y-auto py-1">
                {results.map((item, idx) => {
                  const title = locale === "ar" ? item.titleAr : item.titleEn;
                  const snippet = locale === "ar" ? item.snippetAr : item.snippetEn;
                  const catLabel =
                    locale === "ar"
                      ? CATEGORY_LABELS[item.category].ar
                      : CATEGORY_LABELS[item.category].en;

                  return (
                    <li key={item.id} role="option" aria-selected={activeIdx === idx}>
                      <button
                        type="button"
                        onMouseEnter={() => setActiveIdx(idx)}
                        onClick={() => navigateTo(item)}
                        className={`flex w-full items-start justify-between gap-3 px-4 py-3 text-start transition ${
                          activeIdx === idx ? "bg-teal-50/65" : "hover:bg-canvas"
                        }`}
                      >
                        <div className="min-w-0 flex-1 space-y-0.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-full bg-canvas px-2 py-0.5 text-[0.62rem] font-extrabold text-teal ring-1 ring-sand">
                              {catLabel}
                            </span>
                            <p className="text-sm font-bold text-nile">
                              <HighlightedText text={title} query={query} />
                            </p>
                          </div>
                          <p className="line-clamp-2 text-xs leading-relaxed text-ink-2">
                            <HighlightedText text={snippet} query={query} />
                          </p>
                        </div>
                        <ArrowRight
                          aria-hidden
                          className="rtl-flip mt-1 size-4 shrink-0 text-teal/70"
                        />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </>
          ) : (
            <div className="space-y-3 p-6 text-center">
              <p className="text-sm font-bold text-nile">
                {t(
                  `No published pages matched “${query.trim()}”.`,
                  `لم يتم العثور على نتائج منشورة لعبارة «${query.trim()}».`,
                )}
              </p>
              <p className="text-xs text-ink-2">
                {t(
                  "Try searching for BC Credit, Adult Program, Calendar, Quran, Tuition, or ask our Admissions Assistant directly.",
                  "جرّب البحث عن ساعات الثانوية، برنامج الكبار، التقويم، القرآن، أو اسأل المساعد الذكي مباشرة.",
                )}
              </p>
              <button
                type="button"
                onClick={() => {
                  const q = query.trim();
                  setOpen(false);
                  onSelectDone?.();
                  triggerAssistantWithQuery(q);
                }}
                className="inline-flex h-9 items-center gap-2 rounded-full bg-nile px-4 text-xs font-bold text-gold transition hover:bg-teal hover:text-white"
              >
                <MessageSquareText className="size-3.5" />
                {t(
                  "Ask the BCEA AI Assistant instead",
                  "اسأل مساعد الأكاديمية الذكي بدلاً من ذلك",
                )}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/** Refined inline editorial search band placed neatly on the Homepage */
export function HomepageSearchStrip() {
  const { t } = useLocale();
  const [chipQuery, setChipQuery] = useState<string>("");
  const quickSuggestions = [
    { en: "BC High School Credit", ar: "ساعات الثانوية المعتمدة" },
    { en: "Adult Program", ar: "برنامج الكبار" },
    { en: "Quran", ar: "القرآن" },
    { en: "Sadaqah Jariyah", ar: "الصدقة الجارية" },
  ];

  return (
    <section
      aria-label={t("Search BC Egyptian Academy content", "ابحث في محتوى الأكاديمية المصرية")}
      className="border-b border-sand bg-canvas py-4"
    >
      <div className="container-x flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="w-full max-w-2xl">
          <PublicSearchInputCore
            externalValue={chipQuery}
            onExternalValueConsumed={() => setChipQuery("")}
            placeholder={t(
              "Search grades, BC High School Credit, events, curriculum, study packs, or FAQs…",
              "ابحث عن الصفوف، ساعات الثانوية المعتمدة، الفعاليات، المنهج، أو الأسئلة الشائعة…",
            )}
          />
        </div>
        <div className="hidden flex-wrap items-center gap-1.5 text-[0.7rem] text-ink-2 xl:flex">
          <span className="font-semibold text-nile">{t("Popular:", "شائع:")}</span>
          {quickSuggestions.map((s) => (
            <button
              key={s.en}
              type="button"
              onClick={() => setChipQuery(t(s))}
              className="rounded-full border border-sand bg-surface px-2.5 py-1 font-semibold text-teal transition hover:border-gold hover:text-nile"
            >
              {t(s)}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Compact expandable search trigger button for the global Public Header */
export function HeaderSearchButton() {
  const { t } = useLocale();
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setModalOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <button
        type="button"
        onClick={() => setModalOpen(true)}
        aria-label={t("Search website", "بحث في الموقع")}
        className="inline-flex h-10 items-center gap-1.5 rounded-full border border-sand bg-canvas px-3 text-xs font-bold text-nile transition hover:border-teal hover:text-teal"
      >
        <Search aria-hidden className="size-4 text-teal" />
        <span className="hidden xl:inline">{t("Search", "بحث")}</span>
      </button>

      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t("Search BC Egyptian Academy", "ابحث في الأكاديمية المصرية")}
          onClick={() => setModalOpen(false)}
          className="fixed inset-0 z-50 flex items-start justify-center bg-nile/55 px-4 pt-20 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="card w-full max-w-2xl space-y-3 bg-canvas p-5 shadow-[var(--shadow-lift)]"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold uppercase tracking-wider text-teal">
                {t("Search BC Egyptian Academy", "ابحث في الأكاديمية المصرية")}
              </p>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label={t("Close search", "إغلاق البحث")}
                className="grid size-7 place-items-center rounded-full border border-sand bg-surface text-nile hover:border-gold"
              >
                <X className="size-3.5" />
              </button>
            </div>
            <PublicSearchInputCore
              autoFocus
              onSelectDone={() => setModalOpen(false)}
              placeholder={t(
                "Search programs, grades, events, news, study packs, or FAQs…",
                "ابحث عن البرامج، الصفوف، الفعاليات، الأخبار، أو الأسئلة الشائعة…",
              )}
            />
          </div>
        </div>
      )}
    </>
  );
}
