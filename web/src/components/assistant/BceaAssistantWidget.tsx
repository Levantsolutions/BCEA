"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  Loader2,
  MessageSquareText,
  Send,
  ShieldCheck,
  Ticket,
  X,
} from "lucide-react";
import type { BotChatMessage } from "@/types/bcea";
import { useBrandLibrary } from "@/context/BrandLibraryContext";
import { usePlatformData } from "@/context/PlatformDataContext";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import {
  answerPublicQuery,
  isInternalRestrictedQuery,
  type PublicKnowledgeSource,
} from "@/lib/publicKnowledgeIndex";
import { isLiveLlmReady, requestLiveLlmAnswer } from "@/lib/aiAssistantClient";

const TICKET_TOPICS = [
  "Admissions & Grades",
  "BC High School Credit",
  "Programs & Curriculum",
  "Events & Bazaar",
  "Sponsorship & Partners",
  "General / Principal's Office",
];

const STARTER_CHIPS: Array<{ en: string; ar: string; opensTicket?: boolean }> = [
  { en: "How does Grade 11 BC Arabic Credit work?", ar: "كيف تعمل معادلة الصف ١١ للغة العربية؟" },
  { en: "What grades & Adult classes do you offer?", ar: "ما الصفوف وبرامج الكبار المتاحة؟" },
  { en: "When are the next school events?", ar: "ما مواعيد الفعاليات القادمة؟" },
  { en: "How can my business sponsor BCEA?", ar: "كيف ترعى شركتي الأكاديمية؟" },
  { en: "Speak with the BCEA Team", ar: "التواصل مع فريق الأكاديمية", opensTicket: true },
];

let msgCounter = 1;
function makeMsgId(prefix: string): string {
  msgCounter += 1;
  return `${prefix}-${msgCounter}`;
}

export function BceaAssistantWidget() {
  const { locale, t } = useLocale();
  const pathname = usePathname();
  const { brand } = useBrandLibrary();
  const data = usePlatformData();

  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const liveLlmActive = isLiveLlmReady(brand.integrations);
  const [messages, setMessages] = useState<BotChatMessage[]>(() => [
    {
      id: "welcome-1",
      sender: "assistant",
      text:
        locale === "ar"
          ? "السلام عليكم! أهلاً بك في مساعد الأكاديمية المصرية في سري. اسألني عن الصفوف، معادلة الصف ١١ للغة العربية، برنامج الكبار، التقويم الدراسي، أو الرعاية المجتمعية."
          : "As-salamu alaykum! Welcome to the BCEA Family & Admissions Assistant. Ask me anything about our grades, Grade 11 BC Arabic Credit, Adult Program, Surrey events, or community sponsorships.",
      timestamp: "2026-12-16T00:00:00.000Z",
    },
  ]);

  // Inline follow-up ticket form state
  const [ticketMode, setTicketMode] = useState(false);
  const [visitorName, setVisitorName] = useState("");
  const [visitorEmail, setVisitorEmail] = useState("");
  const [visitorPhone, setVisitorPhone] = useState("");
  const [preferredLocale, setPreferredLocale] = useState<"en" | "ar">(locale);
  const [topic, setTopic] = useState("Admissions & Grades");
  const [questionSummary, setQuestionSummary] = useState("");
  const [submittedTicketId, setSubmittedTicketId] = useState<string | null>(null);
  const [suggestTicketBanner, setSuggestTicketBanner] = useState(false);

  const listEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) setOpen(false);
    };
    const onExternalOpen = (e: Event) => {
      const detail = (e as CustomEvent<{ query?: string }>).detail;
      setOpen(true);
      if (detail?.query) {
        setInput(detail.query);
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("bcea:open-assistant", onExternalOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("bcea:open-assistant", onExternalOpen);
    };
  }, [open]);

  useEffect(() => {
    listEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, ticketMode, submittedTicketId, open]);

  const openTicketComposer = (prefillQuestion?: string, prefillTopic?: string) => {
    const lastVisitorMsg = [...messages].reverse().find((m) => m.sender === "visitor")?.text ?? "";
    setQuestionSummary(prefillQuestion || lastVisitorMsg);
    if (prefillTopic) setTopic(prefillTopic);
    setPreferredLocale(locale);
    setSubmittedTicketId(null);
    setTicketMode(true);
  };

  const handleSend = async (rawText: string) => {
    const clean = rawText.trim();
    if (!clean) return;

    const visitorMsg: BotChatMessage = {
      id: makeMsgId("v"),
      sender: "visitor",
      text: clean,
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, visitorMsg]);
    setInput("");
    setTicketMode(false);
    setSubmittedTicketId(null);

    // Strictly pass ONLY published public website data into the public knowledge engine
    const publicSource: PublicKnowledgeSource = {
      gradeLevels: data.gradeLevels.filter((g) => g.active),
      programs: data.programs.filter((p) => p.status === "published"),
      articles: data.articles.filter((a) => a.status === "published"),
      publicCalendar: data.publicCalendar,
      sponsors: data.sponsors.filter((s) => s.status === "published"),
      sponsorPlans: data.sponsorPlans.filter((p) => p.active),
      sadaqahTiers: data.sadaqahTiers.filter((s) => s.active),
      studyPacks: data.studyPacks.filter((s) => s.status === "published"),
      arcadeGames: data.arcadeGames.filter((g) => g.status === "published"),
      publicTokens: {
        CONTACT_EMAIL: brand.footerConfig.contactEmail || brand.siteTokens.CONTACT_EMAIL,
        ACADEMY_PHONE: brand.footerConfig.contactPhone || brand.siteTokens.ACADEMY_PHONE,
        TERM_DATES: brand.siteTokens.TERM_DATES,
        CLASS_SCHEDULE_HOURS: brand.siteTokens.CLASS_SCHEDULE_HOURS,
        NEXT_TERM_STATUS: brand.headerConfig.termStatusEn || brand.siteTokens.NEXT_TERM_STATUS,
      },
    };

    const localReply = answerPublicQuery(clean, locale, publicSource);
    let finalText = localReply.text;

    // Route to Live LLM Connector ONLY when enabled in Control Panel AND query passes security boundary
    if (liveLlmActive && !isInternalRestrictedQuery(clean)) {
      setThinking(true);
      try {
        const liveText = await requestLiveLlmAnswer({
          integrations: brand.integrations,
          source: publicSource,
          locale,
          history: messages,
          userMessage: clean,
        });
        if (liveText) {
          finalText = liveText;
        }
      } finally {
        setThinking(false);
      }
    }

    const botMsg: BotChatMessage = {
      id: makeMsgId("a"),
      sender: "assistant",
      text: finalText,
      links: localReply.links,
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, botMsg]);
    setSuggestTicketBanner(Boolean(localReply.suggestTicket));
    if (localReply.suggestedTopic) setTopic(localReply.suggestedTopic);
  };

  const handleTicketSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!visitorName.trim() || !visitorEmail.trim() || !questionSummary.trim()) return;

    const subject =
      questionSummary.trim().length > 70
        ? `${questionSummary.trim().slice(0, 67)}...`
        : questionSummary.trim();

    const created = data.createTicket({
      visitorName: visitorName.trim(),
      visitorEmail: visitorEmail.trim(),
      visitorPhone: visitorPhone.trim() || undefined,
      preferredLocale,
      topic,
      subject,
      question: questionSummary.trim(),
      sourcePage: pathname || "/",
      chatTranscript: messages,
    });

    // Post to Netlify Function (`/.netlify/functions/tickets`) with clean static preview fallback
    let remoteTicketId = created.ticketId;
    try {
      const res = await fetch("/.netlify/functions/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic,
          full_name: visitorName.trim(),
          email: visitorEmail.trim(),
          phone_number: visitorPhone.trim() || null,
          subject,
          message: questionSummary.trim(),
          preferred_locale: preferredLocale,
          source_page: pathname || "/",
        }),
      });
      if (res.ok) {
        const payload = (await res.json().catch(() => null)) as { ticketId?: string } | null;
        if (payload?.ticketId) remoteTicketId = payload.ticketId;
      }
    } catch {
      /* local reactive Tickets Inbox already persisted */
    }

    setSubmittedTicketId(remoteTicketId);
    setTicketMode(false);
    setSuggestTicketBanner(false);
    setMessages((prev) => [
      ...prev,
      {
        id: makeMsgId("t"),
        sender: "assistant",
        text:
          locale === "ar"
            ? `تم إرسال تذكرتك بنجاح برقم مرجعي ${created.ticketId}. سيقوم فريق الأكاديمية المصرية بمراجعة سؤالك وسجل المحادثة والرد على بريدك الإلكتروني قريباً إن شاء الله.`
            : `Your follow-up ticket ${created.ticketId} has been logged with the BCEA Surrey team along with our chat transcript. Our office will follow up via email shortly.`,
        timestamp: new Date().toISOString(),
      },
    ]);
  };

  return (
    <>
      {/* Compact Circular 48px Robot Floating Button on Mobile; Sleek Compact Pill on Desktop */}
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={t("Ask BCEA AI Assistant", "اسأل مساعد الأكاديمية الذكي")}
          style={{ bottom: "max(1rem, env(safe-area-inset-bottom))" }}
          className="no-print fixed end-4 z-40 inline-flex size-12 items-center justify-center rounded-full border-[1.5px] border-gold bg-nile text-white shadow-[var(--shadow-lift)] transition hover:-translate-y-0.5 hover:bg-teal md:bottom-6 md:end-6 md:h-12 md:w-auto md:gap-2.5 md:pe-4 md:ps-2.5"
        >
          <span className="relative grid size-8 shrink-0 place-items-center rounded-full bg-white/10">
            <Bot aria-hidden className="size-5 text-white" />
            <span
              aria-hidden
              className="absolute -end-0.5 -top-0.5 size-2.5 rounded-full bg-leaf ring-2 ring-nile"
            />
          </span>
          <span className="hidden font-display text-xs font-extrabold whitespace-nowrap text-white md:inline">
            {t("Ask BCEA", "اسأل الأكاديمية")}
          </span>
        </button>
      )}

      {/* Responsive Floating Assistant Sheet (Zero Horizontal Bleed on 360px/390px Mobile) */}
      {open && (
        <div
          role="dialog"
          aria-modal="false"
          aria-label={t("BCEA Family & Admissions Assistant", "مساعد الأكاديمية المصرية")}
          style={{ bottom: "max(1rem, env(safe-area-inset-bottom))" }}
          className="no-print fixed end-4 z-50 flex max-h-[80dvh] w-[calc(100vw-2rem)] max-w-md flex-col overflow-hidden rounded-[22px] border border-sand bg-surface shadow-[var(--shadow-lift)] md:bottom-6 md:end-6"
        >
          {/* Midnight Navy Header */}
          <div className="geo-pattern-dark flex items-center justify-between gap-2 px-4 py-3.5 text-white">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="grid size-9 shrink-0 place-items-center rounded-full border border-gold/50 bg-white/10 text-gold">
                <Bot aria-hidden className="size-5 text-white" />
              </span>
              <div className="min-w-0">
                <h2 className="truncate font-display text-sm font-extrabold leading-tight text-white">
                  {t("BCEA Family & Admissions Assistant", "مساعد الأكاديمية المصرية")}
                </h2>
                <p className="mt-0.5 flex items-center gap-1 truncate text-[0.66rem] text-white/80">
                  <ShieldCheck aria-hidden className="size-3 shrink-0 text-leaf" />
                  {liveLlmActive
                    ? t("AI Connected · Public Info Only", "متصل بالذكاء الاصطناعي · معلومات عامة فقط")
                    : t("Powered by BCEA Knowledge", "مدعوم بمعرفة الأكاديمية")}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => openTicketComposer()}
                title={t("Create follow-up ticket for BCEA team", "إنشاء تذكرة لفريق الأكاديمية")}
                className="inline-flex h-8 items-center gap-1 rounded-full border border-gold/45 bg-gold/15 px-2.5 text-[0.68rem] font-bold text-gold hover:bg-gold hover:text-nile"
              >
                <Ticket className="size-3.5" />
                {t("Ticket", "تذكرة")}
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={t("Close assistant", "إغلاق المساعد")}
                className="grid size-8 place-items-center rounded-full bg-white/10 text-white hover:bg-gold hover:text-nile"
              >
                <X className="size-4" />
              </button>
            </div>
          </div>

          {/* Chat Transcript / Ticket Composer Body */}
          <div
            aria-live="polite"
            className="flex-1 space-y-3 overflow-y-auto bg-canvas/70 p-4 text-xs"
          >
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${m.sender === "visitor" ? "items-end" : "items-start"}`}
              >
                <div
                  className={`max-w-[88%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 leading-relaxed ${
                    m.sender === "visitor"
                      ? "bg-nile text-white"
                      : "border border-sand bg-surface text-ink shadow-2xs"
                  }`}
                >
                  {m.text}
                </div>
                {m.links && m.links.length > 0 && (
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {m.links.map((lk) => (
                      <Link
                        key={lk.href + lk.label}
                        href={lk.href}
                        onClick={() => setOpen(false)}
                        className="inline-flex items-center gap-1 rounded-full border border-teal/30 bg-teal-50 px-3 py-1 text-[0.7rem] font-bold text-teal transition hover:bg-teal hover:text-white"
                      >
                        {lk.label}
                        <ArrowRight aria-hidden className="rtl-flip size-3" />
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {thinking && (
              <div className="flex items-start">
                <div className="inline-flex items-center gap-2 rounded-2xl border border-sand bg-surface px-3.5 py-2.5 text-xs font-semibold text-teal shadow-2xs">
                  <Loader2 aria-hidden className="size-3.5 animate-spin" />
                  {t("Consulting published BCEA guide…", "جاري مراجعة دليل الأكاديمية العام…")}
                </div>
              </div>
            )}

            {/* Quick Starter Question Chips */}
            {messages.length <= 2 && !ticketMode && (
              <div className="space-y-1.5 pt-1">
                <p className="text-[0.66rem] font-bold uppercase tracking-wider text-ink-2">
                  {t("Quick questions:", "أسئلة شائعة:")}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {STARTER_CHIPS.map((chip) => (
                    <button
                      key={chip.en}
                      type="button"
                      onClick={() => {
                        if (chip.opensTicket) {
                          openTicketComposer("");
                        } else {
                          void handleSend(locale === "ar" ? chip.ar : chip.en);
                        }
                      }}
                      className={`rounded-full border px-3 py-1.5 text-[0.7rem] font-semibold transition ${
                        chip.opensTicket
                          ? "border-gold bg-gold-100 text-nile hover:bg-gold"
                          : "border-sand bg-surface text-nile hover:border-teal hover:text-teal"
                      }`}
                    >
                      {locale === "ar" ? chip.ar : chip.en}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Highlighted Create Follow-Up Ticket CTA when query needs office staff */}
            {suggestTicketBanner && !ticketMode && !submittedTicketId && (
              <div className="rounded-2xl border border-gold/45 bg-gold-100/70 p-3">
                <p className="font-bold text-nile">
                  {t("Need a personal answer from our Surrey office?", "هل تحتاج إجابة مخصصة من إدارة الأكاديمية؟")}
                </p>
                <button
                  type="button"
                  onClick={() => openTicketComposer()}
                  className="mt-2 inline-flex h-8 items-center gap-1.5 rounded-full bg-nile px-4 text-[0.72rem] font-bold text-gold hover:bg-teal hover:text-white"
                >
                  <Ticket className="size-3.5" />
                  {t("Create a Follow-Up Ticket for the BCEA Team", "إنشاء تذكرة متابعة لفريق الأكاديمية")}
                </button>
              </div>
            )}

            {/* Submitted Ticket Confirmation Card */}
            {submittedTicketId && (
              <div className="rounded-2xl border border-emerald/35 bg-emerald-50 p-4 text-emerald">
                <div className="flex items-center gap-2 font-display text-sm font-extrabold">
                  <CheckCircle2 className="size-4 shrink-0" />
                  <span>{t("Ticket Created Successfully", "تم تسجيل التذكرة بنجاح")}</span>
                </div>
                <p className="tabular mt-1.5 font-mono text-xs font-bold text-nile">
                  {t("Reference:", "الرقم المرجعي:")} {submittedTicketId}
                </p>
                <p className="mt-1 text-[0.7rem] text-ink-2">
                  {t(
                    "Our Surrey administration team has received your question and chat transcript and will follow up within 1–2 business days.",
                    "وصل سؤالك وسجل المحادثة إلى فريق الإدارة في سري وسنتواصل معك خلال يوم إلى يومي عمل.",
                  )}
                </p>
              </div>
            )}

            {/* Inline Follow-Up Ticket Form */}
            {ticketMode && (
              <form
                onSubmit={handleTicketSubmit}
                className="space-y-2.5 rounded-2xl border border-teal/30 bg-surface p-4 shadow-xs"
              >
                <div className="flex items-center justify-between">
                  <p className="flex items-center gap-1.5 font-display text-xs font-extrabold text-nile">
                    <MessageSquareText className="size-4 text-teal" />
                    {t("Follow-Up Ticket for BCEA Team", "تذكرة متابعة لفريق الأكاديمية")}
                  </p>
                  <button
                    type="button"
                    onClick={() => setTicketMode(false)}
                    className="text-[0.68rem] font-semibold text-ink-2 hover:text-nile"
                  >
                    {t("Cancel", "إلغاء")}
                  </button>
                </div>

                <input
                  type="text"
                  required
                  value={visitorName}
                  onChange={(e) => setVisitorName(e.target.value)}
                  placeholder={t("Full Name *", "الاسم الكامل *")}
                  className="h-9 w-full rounded-xl border border-sand bg-canvas px-3 text-xs text-nile"
                />

                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="email"
                    required
                    value={visitorEmail}
                    onChange={(e) => setVisitorEmail(e.target.value)}
                    placeholder={t("Email *", "البريد الإلكتروني *")}
                    className="h-9 w-full rounded-xl border border-sand bg-canvas px-3 text-xs text-nile"
                  />
                  <input
                    type="tel"
                    value={visitorPhone}
                    onChange={(e) => setVisitorPhone(e.target.value)}
                    placeholder={t("Phone (optional)", "الهاتف (اختياري)")}
                    className="h-9 w-full rounded-xl border border-sand bg-canvas px-3 text-xs text-nile"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <select
                    aria-label="Topic category"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="h-9 rounded-xl border border-sand bg-canvas px-2.5 text-xs font-semibold text-nile"
                  >
                    {TICKET_TOPICS.map((tp) => (
                      <option key={tp} value={tp}>
                        {tp}
                      </option>
                    ))}
                  </select>
                  <select
                    aria-label="Preferred reply language"
                    value={preferredLocale}
                    onChange={(e) => setPreferredLocale(e.target.value as "en" | "ar")}
                    className="h-9 rounded-xl border border-sand bg-canvas px-2.5 text-xs font-semibold text-nile"
                  >
                    <option value="en">Reply in English</option>
                    <option value="ar">الرد باللغة العربية</option>
                  </select>
                </div>

                <textarea
                  rows={3}
                  required
                  value={questionSummary}
                  onChange={(e) => setQuestionSummary(e.target.value)}
                  placeholder={t("How can our Surrey office help you? *", "كيف يمكن لإدارة الأكاديمية مساعدتك؟ *")}
                  className="w-full rounded-xl border border-sand bg-canvas p-2.5 text-xs text-nile"
                />

                <p className="text-[0.65rem] text-ink-2">
                  {t(
                    "Your current chat transcript and page URL are attached automatically for faster help.",
                    "يُرفق سجل المحادثة الحالية ورابط الصفحة تلقائياً لتسريع الرد.",
                  )}
                </p>

                <button
                  type="submit"
                  className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-full bg-gold text-xs font-bold text-nile hover:bg-nile hover:text-white"
                >
                  <Ticket className="size-3.5" />
                  {t("Submit Follow-Up Ticket", "إرسال تذكرة المتابعة")}
                </button>
              </form>
            )}

            <div ref={listEndRef} />
          </div>

          {/* Message Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleSend(input);
            }}
            className="flex items-center gap-2 border-t border-sand bg-surface p-3"
          >
            <label htmlFor="bcea-assistant-input" className="sr-only">
              {t("Ask a question", "اكتب سؤالك")}
            </label>
            <input
              id="bcea-assistant-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t("Ask about grades, BC Credit, events…", "اسأل عن الصفوف، الساعات المعتمدة، الفعاليات…")}
              className="h-10 min-w-0 flex-1 rounded-full border border-sand bg-canvas px-4 text-xs text-nile placeholder:text-ink-2/70 focus:border-gold focus:outline-none"
            />
            <button
              type="submit"
              aria-label={t("Send message", "إرسال")}
              className="grid size-10 shrink-0 place-items-center rounded-full bg-nile text-gold transition hover:bg-teal hover:text-white"
            >
              <Send className="rtl-flip size-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
