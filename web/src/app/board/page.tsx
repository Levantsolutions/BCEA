"use client";

import { useState } from "react";
import {
  Calendar,
  CheckCircle2,
  MapPin,
  Plus,
  Printer,
  Search,
  Users,
  Video,
} from "lucide-react";
import type { AttendanceStatus, BoardMeeting } from "@/types/bcea";
import { useAuth } from "@/context/AuthContext";
import { usePlatformData } from "@/context/PlatformDataContext";
import { AdminShell } from "@/components/admin/AdminShell";

const YEARS: Array<BoardMeeting["academic_year"] | "All"> = [
  "All",
  "2026–2027",
  "2025–2026",
  "2024–2025",
  "Archive",
];

export default function BoardPortalPage() {
  const { can } = useAuth();
  const { boardMeetings, upsertBoardMeeting } = usePlatformData();
  const [year, setYear] = useState<BoardMeeting["academic_year"] | "All">("All");
  const [selectedId, setSelectedId] = useState<string>(boardMeetings[0]?.id ?? "");
  const [search, setSearch] = useState("");
  const [showNew, setShowNew] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newDate, setNewDate] = useState("2027-02-14");
  const [newLoc, setNewLoc] = useState("Invergarry Adult Education Centre · Room 104");

  const filtered =
    year === "All" ? boardMeetings : boardMeetings.filter((m) => m.academic_year === year);
  const meeting = filtered.find((m) => m.id === selectedId) ?? filtered[0] ?? boardMeetings[0];

  const presentCount = meeting?.attendees.filter((a) => a.status === "present").length ?? 0;
  const totalCount = meeting?.attendees.length ?? 0;
  const quorumMet = presentCount >= (meeting?.quorum_required ?? 4);
  const canEdit = can("board:write");

  const cycleAttendance = (attendeeId: string) => {
    if (!canEdit || !meeting) return;
    const order: AttendanceStatus[] = ["present", "excused", "absent"];
    upsertBoardMeeting({
      ...meeting,
      attendees: meeting.attendees.map((a) =>
        a.id === attendeeId ? { ...a, status: order[(order.indexOf(a.status) + 1) % 3] } : a,
      ),
    });
  };

  const cycleActionStatus = (actionId: string) => {
    if (!canEdit || !meeting) return;
    const order = ["open", "in_progress", "completed"] as const;
    upsertBoardMeeting({
      ...meeting,
      action_items: meeting.action_items.map((a) =>
        a.id === actionId ? { ...a, status: order[(order.indexOf(a.status) + 1) % 3] } : a,
      ),
    });
  };

  const createMeeting = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const created: BoardMeeting = {
      id: `bm-${Date.now()}`,
      academic_year: "2026–2027",
      title: newTitle.trim(),
      meeting_date: newDate,
      meeting_time: "6:30 PM – 8:00 PM PST",
      location: newLoc,
      quorum_required: 4,
      attendees: (boardMeetings[0]?.attendees ?? []).map((a, i) => ({ ...a, id: `ba-${Date.now()}-${i}` })),
      minutes: {
        call_to_order: "Meeting called to order. Quorum verified.",
        previous_minutes_approval: "Previous meeting minutes approved.",
        principals_report: "Academic enrollment, attendance and BC Credit readiness reviewed.",
        financial_sponsorship_update: "Operating budget and Community Partner sponsorships reviewed.",
        adjournment: "Meeting adjourned.",
      },
      resolutions: [],
      action_items: [],
      is_published: true,
    };
    upsertBoardMeeting(created);
    setSelectedId(created.id);
    setNewTitle("");
    setShowNew(false);
  };

  const minuteSections = meeting
    ? [
        { label: "1. Call to Order", text: meeting.minutes.call_to_order },
        { label: "2. Previous Minutes Approval", text: meeting.minutes.previous_minutes_approval },
        { label: "3. Principal's & Academic Report", text: meeting.minutes.principals_report },
        { label: "4. Financial & Sponsorship Update", text: meeting.minutes.financial_sponsorship_update },
        { label: "5. Adjournment", text: meeting.minutes.adjournment },
      ].filter(
        (s) =>
          !search.trim() ||
          s.text.toLowerCase().includes(search.toLowerCase()) ||
          s.label.toLowerCase().includes(search.toLowerCase()),
      )
    : [];

  return (
    <AdminShell
      requiredPermission="board:read"
      title={{ en: "Board Members Governance Portal", ar: "بوابة حوكمة مجلس الإدارة" }}
      subtitle={{
        en: "Historical & upcoming Board meetings, quorum rosters, searchable Minutes of Meetings (MoM), resolutions and action trackers.",
        ar: "أرشيف اجتماعات مجلس الإدارة والحضور والنصاب والمحاضر الرسمية والقرارات والمهام.",
      }}
    >
      {/* Year Filter + Actions */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {YEARS.map((y) => (
            <button
              key={y}
              type="button"
              onClick={() => setYear(y)}
              className={`rounded-full border px-4 py-1.5 text-xs font-bold transition ${
                year === y
                  ? "border-nile bg-nile text-white"
                  : "border-sand bg-surface text-ink-2 hover:border-gold hover:text-nile"
              }`}
            >
              {y}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-2">
          {canEdit && (
            <button
              type="button"
              onClick={() => setShowNew((v) => !v)}
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-gold px-4 text-xs font-bold text-nile hover:bg-nile hover:text-white"
            >
              <Plus className="size-3.5" /> New Board Meeting
            </button>
          )}
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-nile px-4 text-xs font-bold text-white hover:bg-gold hover:text-nile"
          >
            <Printer className="size-3.5" /> Print / Download Official MoM PDF
          </button>
        </div>
      </div>

      {showNew && canEdit && (
        <form onSubmit={createMeeting} className="no-print card grid gap-3 p-5 sm:grid-cols-4">
          <input
            required
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Meeting title…"
            className="h-10 rounded-xl border border-sand bg-surface px-3 text-sm sm:col-span-2"
          />
          <input
            type="date"
            value={newDate}
            onChange={(e) => setNewDate(e.target.value)}
            className="h-10 rounded-xl border border-sand bg-surface px-3 text-sm"
          />
          <button type="submit" className="h-10 rounded-full bg-emerald font-bold text-white text-xs">
            Create &amp; Publish Record
          </button>
          <input
            value={newLoc}
            onChange={(e) => setNewLoc(e.target.value)}
            placeholder="Location / Zoom"
            className="h-10 rounded-xl border border-sand bg-surface px-3 text-sm sm:col-span-4"
          />
        </form>
      )}

      {filtered.length === 0 && (
        <div className="card p-8 text-center">
          <p className="font-display text-lg font-bold text-nile">
            Board Portal Paused for Launch
          </p>
          <p className="mt-2 text-sm text-ink-2">
            Sample board meeting records are cleared for launch privacy. Authorized board admins can create a new meeting record above when ready.
          </p>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
        {/* Left Meetings Timeline */}
        <div className="no-print space-y-2.5">
          {filtered.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setSelectedId(m.id)}
              className={`card block w-full p-4 text-start transition ${
                meeting?.id === m.id ? "border-2 border-gold bg-gold-100/35" : "hover:border-gold/60"
              }`}
            >
              <p className="text-[0.68rem] font-bold uppercase tracking-wider text-gold-600">
                {m.academic_year} · {m.meeting_date}
              </p>
              <h2 className="mt-1 font-display text-sm font-bold text-nile">{m.title}</h2>
              <p className="mt-1.5 text-xs text-ink-2">
                {m.attendees.filter((a) => a.status === "present").length} of {m.attendees.length} Present
              </p>
            </button>
          ))}
        </div>

        {/* Right Meeting Detail Workspace (Print-Ready) */}
        {meeting && (
          <article className="card space-y-7 p-6 md:p-8">
            {/* Header & Quorum */}
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-sand pb-5">
              <div>
                <span className="rounded-full bg-sand-50 px-3 py-1 text-xs font-bold text-nile">
                  Academic Year {meeting.academic_year}
                </span>
                <h2 className="mt-3 font-display text-2xl font-extrabold text-nile">{meeting.title}</h2>
                <div className="mt-2 flex flex-wrap gap-4 text-xs text-ink-2">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="size-3.5 text-gold" /> {meeting.meeting_date} · {meeting.meeting_time}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="size-3.5 text-gold" /> {meeting.location}
                  </span>
                  {meeting.zoom_link && (
                    <a href={meeting.zoom_link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-emerald hover:underline">
                      <Video className="size-3.5" /> Zoom Room
                    </a>
                  )}
                </div>
              </div>
              <div
                className={`rounded-2xl border px-4 py-2.5 text-center ${
                  quorumMet
                    ? "border-emerald/30 bg-emerald-50 text-emerald"
                    : "border-danger/30 bg-danger-50 text-danger"
                }`}
              >
                <p className="text-[0.68rem] font-bold uppercase tracking-wider">Quorum Status</p>
                <p className="font-display text-sm font-extrabold">
                  {presentCount} of {totalCount} Present · {quorumMet ? "Quorum Met" : "No Quorum"}
                </p>
              </div>
            </div>

            {/* Attendees Roster */}
            <div>
              <div className="mb-3 flex items-center justify-between">
                <h3 className="flex items-center gap-2 font-display text-base font-bold text-nile">
                  <Users className="size-4 text-gold" /> Board Attendees Roster
                </h3>
                {canEdit && (
                  <span className="no-print text-[0.7rem] text-ink-2">Click a status pill to toggle attendance</span>
                )}
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                {meeting.attendees.map((att) => (
                  <div key={att.id} className="flex items-center justify-between rounded-xl border border-sand bg-canvas/50 px-3.5 py-2.5 text-sm">
                    <div>
                      <p className="font-bold text-nile">{att.name}</p>
                      <p className="text-xs text-ink-2">{att.title}</p>
                    </div>
                    <button
                      type="button"
                      disabled={!canEdit}
                      onClick={() => cycleAttendance(att.id)}
                      className={`rounded-full px-3 py-0.5 text-xs font-bold capitalize ${
                        att.status === "present"
                          ? "bg-emerald-50 text-emerald"
                          : att.status === "excused"
                            ? "bg-gold-100 text-gold-600"
                            : "bg-danger-50 text-danger"
                      }`}
                    >
                      {att.status}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Searchable Minutes of Meetings (MoM) */}
            <div className="space-y-4 border-t border-sand pt-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="font-display text-lg font-bold text-nile">
                  Official Minutes of Meeting (MoM)
                </h3>
                <label className="no-print relative block w-full sm:w-64">
                  <Search className="pointer-events-none absolute start-3 top-1/2 size-3.5 -translate-y-1/2 text-ink-2" />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search minutes…"
                    className="h-9 w-full rounded-full border border-sand bg-surface ps-9 pe-3 text-xs"
                  />
                </label>
              </div>
              <div className="space-y-4">
                {minuteSections.map((s) => (
                  <div key={s.label} className="rounded-2xl border border-sand bg-canvas/50 p-4">
                    <h4 className="font-display text-sm font-bold text-nile">{s.label}</h4>
                    <p className="mt-1.5 text-sm leading-relaxed text-ink-2">{s.text}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Resolutions Passed */}
            {meeting.resolutions.length > 0 && (
              <div className="space-y-3 border-t border-sand pt-6">
                <h3 className="font-display text-base font-bold text-nile">Motions &amp; Resolutions</h3>
                {meeting.resolutions.map((r) => (
                  <div key={r.id} className="rounded-2xl border border-emerald/25 bg-emerald-50/40 p-4 text-sm">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-nile">{r.code}</span>
                      <span className="rounded-full bg-emerald px-2.5 py-0.5 text-[0.68rem] font-bold uppercase text-white">
                        {r.outcome}
                      </span>
                    </div>
                    <p className="mt-1.5 font-medium text-nile">{r.motion}</p>
                    <p className="mt-1 text-xs text-ink-2">
                      Moved by {r.moved_by} · Seconded by {r.seconded_by}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {/* Action Items Tracker */}
            {meeting.action_items.length > 0 && (
              <div className="space-y-3 border-t border-sand pt-6">
                <h3 className="font-display text-base font-bold text-nile">Action Items Tracker</h3>
                <div className="space-y-2">
                  {meeting.action_items.map((a) => (
                    <div key={a.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-sand bg-surface px-4 py-3 text-sm">
                      <div>
                        <p className="font-semibold text-nile">{a.title}</p>
                        <p className="text-xs text-ink-2">
                          Owner: {a.owner} · Due: {a.due_date}
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={!canEdit}
                        onClick={() => cycleActionStatus(a.id)}
                        className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold capitalize ${
                          a.status === "completed"
                            ? "bg-emerald-50 text-emerald"
                            : a.status === "in_progress"
                              ? "bg-gold-100 text-gold-600"
                              : "bg-sand-50 text-ink-2"
                        }`}
                      >
                        {a.status === "completed" && <CheckCircle2 className="size-3.5" />}
                        {a.status.replace("_", " ")}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </article>
        )}
      </div>
    </AdminShell>
  );
}
