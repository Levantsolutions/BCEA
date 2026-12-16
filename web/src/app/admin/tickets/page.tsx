"use client";

import { useMemo, useState } from "react";
import {
  Check,
  ChevronDown,
  Clock,
  Copy,
  ExternalLink,
  Inbox,
  Mail,
  MessageSquareText,
  Phone,
  Search,
  Send,
  ShieldAlert,
  StickyNote,
  UserCheck,
} from "lucide-react";
import type { TicketPriority, TicketStatus, VisitorSupportTicket } from "@/types/bcea";
import { useAuth } from "@/context/AuthContext";
import { useAdminSearch } from "@/context/AdminSearchContext";
import { usePlatformData } from "@/context/PlatformDataContext";
import { AdminShell } from "@/components/admin/AdminShell";

const STATUS_META: Record<
  TicketStatus,
  { label: string; pill: string }
> = {
  open: { label: "Open", pill: "bg-danger-50 text-danger border-danger/25" },
  in_progress: { label: "In Progress", pill: "bg-gold-100 text-nile border-gold/40" },
  waiting_on_family: { label: "Waiting on Family", pill: "bg-teal-50 text-teal border-teal/30" },
  resolved: { label: "Resolved", pill: "bg-emerald-50 text-emerald border-emerald/30" },
};

const TOPICS = [
  "All topics",
  "Admissions & Grades",
  "BC High School Credit",
  "Programs & Curriculum",
  "Events & Bazaar",
  "Sponsorship & Partners",
  "General / Principal's Office",
];

function formatStamp(iso: string) {
  return iso.slice(0, 16).replace("T", " ");
}

export default function AdminTicketsInboxPage() {
  const { user, users } = useAuth();
  const { query: adminQuery } = useAdminSearch();
  const { tickets, updateTicket, addTicketNote } = usePlatformData();

  const [statusFilter, setStatusFilter] = useState<TicketStatus | "all">("all");
  const [topicFilter, setTopicFilter] = useState("All topics");
  const [priorityFilter, setPriorityFilter] = useState<TicketPriority | "all">("all");
  const [langFilter, setLangFilter] = useState<"all" | "en" | "ar">("all");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string>(tickets[0]?.ticketId ?? "");
  const [transcriptOpen, setTranscriptOpen] = useState(true);
  const [noteType, setNoteType] = useState<"reply" | "internal_note">("reply");
  const [noteText, setNoteText] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  const flash = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3000);
  };

  // Top summary KPI counts
  const counts = useMemo(() => {
    let open = 0;
    let inProgress = 0;
    let waiting = 0;
    let resolved = 0;
    for (const tk of tickets) {
      if (tk.status === "open") open++;
      else if (tk.status === "in_progress") inProgress++;
      else if (tk.status === "waiting_on_family") waiting++;
      else resolved++;
    }
    return { open, inProgress, waiting, resolved };
  }, [tickets]);

  const filtered = useMemo(() => {
    const q = (search || adminQuery).trim().toLowerCase();
    return tickets.filter((tk) => {
      if (statusFilter !== "all" && tk.status !== statusFilter) return false;
      if (topicFilter !== "All topics" && tk.topic !== topicFilter) return false;
      if (priorityFilter !== "all" && tk.priority !== priorityFilter) return false;
      if (langFilter !== "all" && tk.preferredLocale !== langFilter) return false;
      if (q) {
        const hay = `${tk.ticketId} ${tk.visitorName} ${tk.visitorEmail} ${tk.subject} ${tk.question} ${tk.topic}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [tickets, statusFilter, topicFilter, priorityFilter, langFilter, search, adminQuery]);

  const activeTicket: VisitorSupportTicket | undefined =
    filtered.find((t) => t.ticketId === selectedId) ?? filtered[0] ?? tickets[0];

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTicket || !noteText.trim()) return;
    addTicketNote(activeTicket.ticketId, {
      author: user?.full_name ?? "BCEA Staff",
      role: user?.title ?? "Administration",
      text: noteText.trim(),
      type: noteType,
    });
    setNoteText("");
    flash(
      noteType === "reply"
        ? `Logged staff reply on ${activeTicket.ticketId}.`
        : `Saved private internal note on ${activeTicket.ticketId}.`,
    );
  };

  const buildBilingualReplyEmail = (tk: VisitorSupportTicket) => {
    const bodyText =
      noteText.trim() ||
      (tk.preferredLocale === "ar"
        ? `السلام عليكم ${tk.visitorName}،\n\nشكراً لتواصلك مع الأكاديمية المصرية في كولومبيا البريطانية بخصوص تذكرتك رقم (${tk.ticketId}).\n\n[اكتب الرد هنا]\n\nمع خالص التحية،\nإدارة الأكاديمية المصرية · سري، كولومبيا البريطانية`
        : `As-salamu alaykum ${tk.visitorName},\n\nThank you for reaching out to BC Egyptian Academy regarding Ticket ${tk.ticketId} (${tk.topic}).\n\n[Write response here]\n\nWarm regards,\nBC Egyptian Academy Administration · Surrey, BC`);
    return bodyText;
  };

  const copyFormattedReply = async (tk: VisitorSupportTicket) => {
    try {
      await navigator.clipboard.writeText(buildBilingualReplyEmail(tk));
      flash(`Copied formatted ${tk.preferredLocale === "ar" ? "Arabic" : "English"} reply for ${tk.ticketId}.`);
    } catch {
      flash("Copy failed. Please select text manually.");
    }
  };

  return (
    <AdminShell
      requiredPermission="tickets:manage"
      title={{ en: "Visitor Questions & Tickets Inbox", ar: "صندوق استفسارات وتذاكر الزوار" }}
      subtitle={{
        en: "Manage follow-up inquiries submitted live from the public BCEA AI Assistant, inspect full chat transcripts, assign staff, and log replies.",
        ar: "إدارة تذاكر المتابعة الواردة مباشرة من مساعد الأكاديمية العام ومراجعة سجل المحادثات وتعيين الموظفين.",
      }}
    >
      {toast && (
        <div role="status" className="flex items-center gap-2 rounded-2xl border border-emerald/35 bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald">
          <Check className="size-4" />
          {toast}
        </div>
      )}

      {/* Top Executive Summary Strip */}
      <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
        {[
          { label: "Open Tickets", val: counts.open, tone: "text-danger", bg: "bg-danger-50/60 border-danger/20" },
          { label: "In Progress", val: counts.inProgress, tone: "text-gold-600", bg: "bg-gold-100/50 border-gold/30" },
          { label: "Waiting on Family", val: counts.waiting, tone: "text-teal", bg: "bg-teal-50/70 border-teal/25" },
          { label: "Resolved", val: counts.resolved, tone: "text-emerald", bg: "bg-emerald-50/70 border-emerald/25" },
          { label: "Avg First Response", val: "4h 15m", tone: "text-nile", bg: "bg-surface border-sand" },
        ].map((kpi) => (
          <div key={kpi.label} className={`rounded-[18px] border p-4 ${kpi.bg}`}>
            <p className="text-[0.68rem] font-bold uppercase tracking-wider text-ink-2">{kpi.label}</p>
            <p className={`tabular mt-1 font-display text-2xl font-extrabold ${kpi.tone}`}>
              {kpi.val}
            </p>
          </div>
        ))}
      </div>

      {/* Filter & Search Bar */}
      <div className="card flex flex-wrap items-center gap-2.5 p-4">
        <div className="relative min-w-[200px] flex-1">
          <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-ink-2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by Ticket ID, visitor name, email, or topic..."
            className="h-9 w-full rounded-xl border border-sand bg-canvas pe-3 ps-9 text-xs text-nile focus:border-gold focus:outline-none"
          />
        </div>

        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as TicketStatus | "all")}
          className="h-9 rounded-xl border border-sand bg-canvas px-3 text-xs font-semibold text-nile"
        >
          <option value="all">All statuses</option>
          <option value="open">Open</option>
          <option value="in_progress">In Progress</option>
          <option value="waiting_on_family">Waiting on Family</option>
          <option value="resolved">Resolved</option>
        </select>

        <select
          aria-label="Filter by topic"
          value={topicFilter}
          onChange={(e) => setTopicFilter(e.target.value)}
          className="h-9 rounded-xl border border-sand bg-canvas px-3 text-xs font-semibold text-nile"
        >
          {TOPICS.map((tp) => (
            <option key={tp} value={tp}>
              {tp}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by priority"
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value as TicketPriority | "all")}
          className="h-9 rounded-xl border border-sand bg-canvas px-3 text-xs font-semibold text-nile"
        >
          <option value="all">All priorities</option>
          <option value="high">High priority</option>
          <option value="normal">Normal priority</option>
        </select>

        <select
          aria-label="Filter by language"
          value={langFilter}
          onChange={(e) => setLangFilter(e.target.value as "all" | "en" | "ar")}
          className="h-9 rounded-xl border border-sand bg-canvas px-3 text-xs font-semibold text-nile"
        >
          <option value="all">EN &amp; العربية</option>
          <option value="en">English (EN)</option>
          <option value="ar">Arabic (العربية)</option>
        </select>
      </div>

      {/* Master-Detail Split Workspace */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* LEFT QUEUE LIST (5 Cols) */}
        <div className="card flex flex-col overflow-hidden lg:col-span-5">
          <div className="flex items-center justify-between border-b border-sand bg-canvas px-4 py-3 text-xs font-bold text-nile">
            <span className="flex items-center gap-1.5">
              <Inbox className="size-4 text-teal" />
              Queue ({filtered.length})
            </span>
            <span className="text-[0.68rem] font-medium text-ink-2">Newest first</span>
          </div>

          <div className="max-h-[680px] divide-y divide-sand overflow-y-auto">
            {filtered.length === 0 ? (
              <div className="p-8 text-center text-xs text-ink-2">
                No tickets match the current filter.
              </div>
            ) : (
              filtered.map((tk) => {
                const selected = activeTicket?.ticketId === tk.ticketId;
                return (
                  <button
                    key={tk.ticketId}
                    type="button"
                    onClick={() => setSelectedId(tk.ticketId)}
                    className={`w-full p-4 text-start transition ${
                      selected ? "bg-teal-50/70" : "bg-surface hover:bg-canvas"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        {tk.status === "open" && (
                          <span aria-label="Open" className="size-2 rounded-full bg-danger" />
                        )}
                        <span className="tabular font-mono text-[0.72rem] font-extrabold text-teal">
                          {tk.ticketId}
                        </span>
                        <span className="rounded bg-canvas px-1.5 py-0.5 text-[0.62rem] font-bold uppercase text-nile ring-1 ring-sand">
                          {tk.preferredLocale === "ar" ? "العربية" : "EN"}
                        </span>
                        {tk.priority === "high" && (
                          <span className="rounded bg-gold-100 px-1.5 py-0.5 text-[0.62rem] font-bold text-nile">
                            HIGH
                          </span>
                        )}
                      </div>
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[0.62rem] font-bold ${STATUS_META[tk.status].pill}`}
                      >
                        {STATUS_META[tk.status].label}
                      </span>
                    </div>

                    <p className="mt-1.5 font-display text-sm font-bold text-nile">{tk.visitorName}</p>
                    <p className="mt-0.5 line-clamp-1 text-xs font-medium text-ink">{tk.subject}</p>

                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[0.68rem] text-ink-2">
                      <span className="rounded-full bg-canvas px-2 py-0.5 font-semibold text-nile">
                        {tk.topic}
                      </span>
                      <span className="tabular flex items-center gap-1">
                        <Clock className="size-3" />
                        {formatStamp(tk.createdAt)}
                      </span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* RIGHT TICKET DETAIL PANEL (7 Cols) */}
        <div className="card p-5 md:p-6 lg:col-span-7">
          {!activeTicket ? (
            <div className="py-16 text-center text-sm text-ink-2">
              Select a ticket from the queue to inspect visitor details and chat context.
            </div>
          ) : (
            <div className="space-y-5">
              {/* Ticket Header + Controls */}
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-sand pb-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="tabular font-mono text-xs font-extrabold text-teal">
                      {activeTicket.ticketId}
                    </span>
                    <span className="rounded-full bg-canvas px-2.5 py-0.5 text-[0.68rem] font-bold text-nile ring-1 ring-sand">
                      {activeTicket.topic}
                    </span>
                    <span className="rounded-full bg-gold-100 px-2.5 py-0.5 text-[0.68rem] font-bold text-nile">
                      {activeTicket.preferredLocale === "ar" ? "Preferred: العربية" : "Preferred: English"}
                    </span>
                  </div>
                  <h2 className="mt-1.5 font-display text-xl font-extrabold text-nile">
                    {activeTicket.subject}
                  </h2>
                </div>

                {/* Status, Priority, Assignee Controls */}
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    aria-label="Update ticket status"
                    value={activeTicket.status}
                    onChange={(e) => {
                      updateTicket(activeTicket.ticketId, { status: e.target.value as TicketStatus });
                      flash(`Updated ${activeTicket.ticketId} status.`);
                    }}
                    className="h-8 rounded-lg border border-sand bg-canvas px-2.5 text-xs font-bold text-nile"
                  >
                    <option value="open">Open</option>
                    <option value="in_progress">In Progress</option>
                    <option value="waiting_on_family">Waiting on Family</option>
                    <option value="resolved">Resolved</option>
                  </select>

                  <button
                    type="button"
                    onClick={() => {
                      const nextP: TicketPriority = activeTicket.priority === "high" ? "normal" : "high";
                      updateTicket(activeTicket.ticketId, { priority: nextP });
                      flash(`Set priority to ${nextP.toUpperCase()}.`);
                    }}
                    className={`inline-flex h-8 items-center gap-1 rounded-lg border px-2.5 text-xs font-bold ${
                      activeTicket.priority === "high"
                        ? "border-gold bg-gold text-nile"
                        : "border-sand bg-canvas text-ink-2 hover:border-gold"
                    }`}
                  >
                    <ShieldAlert className="size-3.5" />
                    {activeTicket.priority === "high" ? "High Priority" : "Normal"}
                  </button>

                  <div className="inline-flex h-8 items-center gap-1 rounded-lg border border-sand bg-canvas px-2 text-xs">
                    <UserCheck className="size-3.5 text-teal" />
                    <select
                      aria-label="Assign staff member"
                      value={activeTicket.assignedTo ?? ""}
                      onChange={(e) => {
                        updateTicket(activeTicket.ticketId, { assignedTo: e.target.value });
                        flash(`Assigned ticket to ${e.target.value}.`);
                      }}
                      className="bg-transparent text-xs font-semibold text-nile focus:outline-none"
                    >
                      <option value="">Unassigned</option>
                      {users.map((u) => (
                        <option key={u.id} value={u.full_name}>
                          {u.full_name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Visitor Contact Card */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sand bg-canvas p-4 text-xs">
                <div className="space-y-1">
                  <p className="font-display text-sm font-bold text-nile">{activeTicket.visitorName}</p>
                  <div className="flex flex-wrap items-center gap-3 text-ink-2">
                    <a
                      href={`mailto:${activeTicket.visitorEmail}?subject=${encodeURIComponent(`Re: [${activeTicket.ticketId}] ${activeTicket.subject}`)}&body=${encodeURIComponent(buildBilingualReplyEmail(activeTicket))}`}
                      className="inline-flex items-center gap-1 font-semibold text-teal hover:underline"
                    >
                      <Mail className="size-3.5" />
                      {activeTicket.visitorEmail}
                    </a>
                    {activeTicket.visitorPhone && (
                      <span className="inline-flex items-center gap-1">
                        <Phone className="size-3.5 text-gold-600" />
                        {activeTicket.visitorPhone}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1 font-mono text-[0.7rem]">
                      <ExternalLink className="size-3 text-ink-2" />
                      Page: {activeTicket.sourcePage}
                    </span>
                  </div>
                </div>

                <a
                  href={`mailto:${activeTicket.visitorEmail}?subject=${encodeURIComponent(`Re: [${activeTicket.ticketId}] ${activeTicket.subject}`)}&body=${encodeURIComponent(buildBilingualReplyEmail(activeTicket))}`}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full bg-gold px-4 text-xs font-bold text-nile hover:bg-nile hover:text-white"
                >
                  <Mail className="size-3.5" />
                  1-Click Email Reply
                </a>
              </div>

              {/* Visitor Question Summary */}
              <div className="rounded-2xl border border-sand bg-surface p-4">
                <p className="text-[0.68rem] font-bold uppercase tracking-wider text-teal">
                  Visitor Question
                </p>
                <p
                  dir={activeTicket.preferredLocale === "ar" ? "rtl" : "ltr"}
                  className={`mt-1.5 text-sm leading-relaxed text-ink ${
                    activeTicket.preferredLocale === "ar" ? "font-ar" : ""
                  }`}
                >
                  {activeTicket.question}
                </p>
              </div>

              {/* Collapsible Full AI Assistant Chat Transcript */}
              <div className="overflow-hidden rounded-2xl border border-sand bg-canvas">
                <button
                  type="button"
                  onClick={() => setTranscriptOpen((v) => !v)}
                  aria-expanded={transcriptOpen}
                  className="flex w-full items-center justify-between px-4 py-3 text-xs font-bold text-nile hover:bg-sand-50/70"
                >
                  <span className="flex items-center gap-2">
                    <MessageSquareText className="size-4 text-teal" />
                    Attached AI Assistant Chat Transcript ({activeTicket.chatTranscript.length} messages)
                  </span>
                  <ChevronDown
                    className={`size-4 text-gold-600 transition-transform ${transcriptOpen ? "rotate-180" : ""}`}
                  />
                </button>

                {transcriptOpen && (
                  <div className="space-y-2 border-t border-sand p-4 text-xs">
                    {activeTicket.chatTranscript.length === 0 ? (
                      <p className="text-ink-2">No preceding bot messages (visitor opened ticket directly).</p>
                    ) : (
                      activeTicket.chatTranscript.map((m) => (
                        <div
                          key={m.id}
                          className={`rounded-xl p-3 ${
                            m.sender === "visitor"
                              ? "border border-nile/15 bg-nile/5 text-nile"
                              : "border border-sand bg-surface text-ink-2"
                          }`}
                        >
                          <div className="mb-1 flex items-center justify-between text-[0.65rem] font-bold uppercase">
                            <span className={m.sender === "visitor" ? "text-nile" : "text-teal"}>
                              {m.sender === "visitor" ? activeTicket.visitorName : "BCEA AI Assistant"}
                            </span>
                            <span className="tabular font-normal text-ink-2">{formatStamp(m.timestamp)}</span>
                          </div>
                          <p className="whitespace-pre-line leading-relaxed">{m.text}</p>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>

              {/* Staff Replies & Internal Notes Timeline */}
              <div className="space-y-3 border-t border-sand pt-4">
                <h3 className="font-display text-sm font-extrabold text-nile">
                  Staff Replies &amp; Internal Notes ({activeTicket.staffNotes.length})
                </h3>

                {activeTicket.staffNotes.length > 0 && (
                  <div className="space-y-2">
                    {activeTicket.staffNotes.map((n) => (
                      <div
                        key={n.id}
                        className={`rounded-xl border p-3.5 text-xs ${
                          n.type === "reply"
                            ? "border-emerald/25 bg-emerald-50/60"
                            : "border-gold/35 bg-gold-100/45"
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-bold text-nile">
                            {n.author} <span className="font-normal text-ink-2">({n.role})</span>
                          </span>
                          <div className="flex items-center gap-2">
                            <span
                              className={`rounded-full px-2 py-0.5 text-[0.62rem] font-bold uppercase ${
                                n.type === "reply"
                                  ? "bg-emerald text-white"
                                  : "bg-nile text-gold"
                              }`}
                            >
                              {n.type === "reply" ? "Logged Reply" : "Internal Note"}
                            </span>
                            <span className="tabular text-[0.68rem] text-ink-2">{formatStamp(n.createdAt)}</span>
                          </div>
                        </div>
                        <p className="mt-1.5 whitespace-pre-line leading-relaxed text-ink">{n.text}</p>
                      </div>
                    ))}
                  </div>
                )}

                <form onSubmit={handleAddNote} className="space-y-2.5 rounded-2xl border border-sand bg-canvas p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => setNoteType("reply")}
                        className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${
                          noteType === "reply" ? "bg-emerald text-white" : "bg-surface text-ink-2"
                        }`}
                      >
                        <Send className="size-3" />
                        Log Family Reply
                      </button>
                      <button
                        type="button"
                        onClick={() => setNoteType("internal_note")}
                        className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${
                          noteType === "internal_note" ? "bg-nile text-gold" : "bg-surface text-ink-2"
                        }`}
                      >
                        <StickyNote className="size-3" />
                        Private Internal Note
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => copyFormattedReply(activeTicket)}
                      className="inline-flex items-center gap-1 text-[0.72rem] font-bold text-teal hover:text-gold-600"
                    >
                      <Copy className="size-3" />
                      Copy Bilingual Email Reply
                    </button>
                  </div>

                  <textarea
                    rows={3}
                    value={noteText}
                    onChange={(e) => setNoteText(e.target.value)}
                    placeholder={
                      noteType === "reply"
                        ? "Log the response sent to this family/partner (updates open tickets to Waiting on Family)..."
                        : "Add a private internal note visible only to authorized BCEA portal staff..."
                    }
                    className="w-full rounded-xl border border-sand bg-surface p-3 text-xs text-nile focus:border-gold focus:outline-none"
                  />

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      className="inline-flex h-9 items-center gap-1.5 rounded-full bg-nile px-5 text-xs font-bold text-white hover:bg-teal"
                    >
                      <Send className="size-3.5" />
                      {noteType === "reply" ? "Save Logged Reply" : "Save Internal Note"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>
    </AdminShell>
  );
}
