"use client";

import { useState } from "react";
import {
  Calendar,
  CheckCircle2,
  ClipboardList,
  DollarSign,
  Globe,
  MapPin,
  Plus,
  Store,
  Users,
} from "lucide-react";
import type { SchoolEventPlan, VolunteerShift } from "@/types/bcea";
import { useAuth } from "@/context/AuthContext";
import { useAdminSearch } from "@/context/AdminSearchContext";
import { usePlatformData } from "@/context/PlatformDataContext";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { AdminShell } from "@/components/admin/AdminShell";

type PlanTab = "checklist" | "budget" | "booths" | "volunteers";

export default function EventPlannerPage() {
  const { user } = useAuth();
  const { query: adminQuery } = useAdminSearch();
  const { t } = useLocale();
  const { eventPlans, upsertEventPlan, publishEventToPublic } = usePlatformData();
  const visibleEventPlans = adminQuery.trim()
    ? eventPlans.filter((ev) =>
        `${ev.title_en} ${ev.title_ar} ${ev.venue} ${ev.event_date}`
          .toLowerCase()
          .includes(adminQuery.trim().toLowerCase()),
      )
    : eventPlans;
  const [selectedId, setSelectedId] = useState<string>(eventPlans[0]?.id ?? "");
  const [tab, setTab] = useState<PlanTab>("checklist");
  const [toast, setToast] = useState<string | null>(null);

  // Quick-add inputs
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskAssignee, setNewTaskAssignee] = useState("Events Coordinator");
  const [newBoothVendor, setNewBoothVendor] = useState("");
  const [newBoothCat, setNewBoothCat] = useState("Halal Food / Crafts");
  const [newVolName, setNewVolName] = useState("");
  const [newVolRole, setNewVolRole] = useState<VolunteerShift["role"]>("Registration Desk");
  const [newVolShift, setNewVolShift] = useState("11:00 AM – 2:00 PM");

  const active = eventPlans.find((e) => e.id === selectedId) ?? eventPlans[0];

  const notify = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3500);
  };

  const createNewEvent = () => {
    const plan: SchoolEventPlan = {
      id: `evp-${Date.now()}`,
      title_en: "New BCEA Community Event",
      title_ar: "فعالية مجتمعية جديدة للأكاديمية",
      description_en: "Community celebration planned through the BCEA Event Planner.",
      description_ar: "فعالية مجتمعية مخططة عبر نظام فعاليات الأكاديمية.",
      status: "planning",
      event_date: "2027-04-18",
      start_time: "11:00",
      end_time: "15:00",
      venue: "Invergarry Adult Education Centre, Surrey, BC",
      target_attendance: 180,
      current_rsvps: 0,
      cover_image: "/assets/bcea/events/arabic-heritage-pennants.jpg",
      published_to_public: false,
      tasks: [],
      budget_items: [],
      vendor_booths: [],
      volunteer_shifts: [],
    };
    upsertEventPlan(plan);
    setSelectedId(plan.id);
    notify("Created new event blueprint.");
  };

  const toggleTask = (taskId: string) => {
    if (!active) return;
    upsertEventPlan({
      ...active,
      tasks: active.tasks.map((tk) => (tk.id === taskId ? { ...tk, done: !tk.done } : tk)),
    });
  };

  const addTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!active || !newTaskTitle.trim()) return;
    upsertEventPlan({
      ...active,
      tasks: [
        ...active.tasks,
        {
          id: `t-${Date.now()}`,
          phase: "pre_event",
          title: newTaskTitle.trim(),
          assignee: newTaskAssignee,
          due_date: active.event_date,
          done: false,
        },
      ],
    });
    setNewTaskTitle("");
  };

  const addBooth = (e: React.FormEvent) => {
    e.preventDefault();
    if (!active || !newBoothVendor.trim()) return;
    upsertEventPlan({
      ...active,
      vendor_booths: [
        ...active.vendor_booths,
        {
          id: `vb-${Date.now()}`,
          booth_number: `C-0${active.vendor_booths.length + 1}`,
          vendor_name: newBoothVendor.trim(),
          category: newBoothCat,
          fee_cad: 35,
          paid: false,
        },
      ],
    });
    setNewBoothVendor("");
  };

  const toggleBoothPaid = (boothId: string) => {
    if (!active) return;
    upsertEventPlan({
      ...active,
      vendor_booths: active.vendor_booths.map((b) => (b.id === boothId ? { ...b, paid: !b.paid } : b)),
    });
  };

  const addVolunteer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!active || !newVolName.trim()) return;
    upsertEventPlan({
      ...active,
      volunteer_shifts: [
        ...active.volunteer_shifts,
        {
          id: `vs-${Date.now()}`,
          volunteer_name: newVolName.trim(),
          role: newVolRole,
          shift_time: newVolShift,
          confirmed: true,
        },
      ],
    });
    setNewVolName("");
  };

  const expensesEst = active?.budget_items.filter((b) => b.kind === "expense").reduce((s, b) => s + b.estimated_cad, 0) ?? 0;
  const expensesAct = active?.budget_items.filter((b) => b.kind === "expense").reduce((s, b) => s + b.actual_cad, 0) ?? 0;
  const revenueEst = active?.budget_items.filter((b) => b.kind === "revenue").reduce((s, b) => s + b.estimated_cad, 0) ?? 0;
  const revenueAct = active?.budget_items.filter((b) => b.kind === "revenue").reduce((s, b) => s + b.actual_cad, 0) ?? 0;

  return (
    <AdminShell
      requiredPermission="events:manage"
      title={{ en: "School Event Planner", ar: "مخطط فعاليات المدرسة" }}
      subtitle={{
        en: "Plan Ramadan Iftar, Eid Bazaar, Graduation & Open House — tasks, budgets, vendor booths, volunteer shifts, and 1-click Public Calendar sync.",
        ar: "تخطيط إفطار رمضان وبازار العيد وحفل التخرّج — المهام والميزانية والطاولات والمتطوعون والمزامنة الفورية مع التقويم.",
      }}
    >
      {toast && (
        <div role="status" className="rounded-2xl border border-emerald/30 bg-emerald-50 px-5 py-3 text-sm font-bold text-emerald">
          {toast}
        </div>
      )}

      {/* Event Blueprint Cards */}
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-bold uppercase tracking-wider text-ink-2">Event Blueprints</p>
        <button
          type="button"
          onClick={createNewEvent}
          className="inline-flex h-9 items-center gap-1.5 rounded-full bg-nile px-4 text-xs font-bold text-white hover:bg-gold hover:text-nile"
        >
          <Plus className="size-3.5" /> New Event Blueprint
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {visibleEventPlans.map((ev) => {
          const pct = Math.min(100, Math.round((ev.current_rsvps / ev.target_attendance) * 100));
          const on = active?.id === ev.id;
          return (
            <button
              key={ev.id}
              type="button"
              onClick={() => setSelectedId(ev.id)}
              className={`card flex flex-col p-5 text-start transition ${
                on ? "border-2 border-gold shadow-[var(--shadow-lift)]" : "hover:border-gold/60"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[0.68rem] font-bold uppercase ${
                    ev.status === "registration_open"
                      ? "bg-emerald-50 text-emerald"
                      : ev.status === "completed"
                        ? "bg-sand-50 text-ink-2"
                        : "bg-gold-100 text-gold-600"
                  }`}
                >
                  {ev.status.replace("_", " ")}
                </span>
                {ev.published_to_public && (
                  <span className="text-[0.65rem] font-bold text-emerald">● Live</span>
                )}
              </div>
              <h2 className="mt-3 font-display text-base font-bold text-nile">{ev.title_en}</h2>
              <p className="mt-1 flex items-center gap-1.5 text-xs text-ink-2">
                <Calendar className="size-3.5 text-gold" /> {ev.event_date}
              </p>
              <div className="mt-4 w-full">
                <div className="mb-1 flex justify-between text-[0.68rem] font-semibold text-ink-2">
                  <span>RSVPs: {ev.current_rsvps} / {ev.target_attendance}</span>
                  <span>{pct}%</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-sand-50">
                  <div className="h-full rounded-full bg-emerald" style={{ width: `${pct}%` }} />
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Event 4-Tab Workspace */}
      {active && (
        <div className="card p-6 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-sand pb-5">
            <div>
              <h2 className="font-display text-2xl font-extrabold text-nile">{active.title_en}</h2>
              <p className="mt-1 flex flex-wrap items-center gap-3 text-xs text-ink-2">
                <span className="inline-flex items-center gap-1"><Calendar className="size-3.5 text-gold" /> {active.event_date} · {active.start_time}–{active.end_time}</span>
                <span className="inline-flex items-center gap-1"><MapPin className="size-3.5 text-gold" /> {active.venue}</span>
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                publishEventToPublic(active.id, {
                  name: user?.full_name ?? "Events Coordinator",
                  role: user?.role ?? "events_coordinator",
                });
                notify("Published! Event is now live on /about/calendar, /news, and the Frontpage Carousel.");
              }}
              className="inline-flex h-11 items-center gap-2 rounded-full bg-gold px-5 text-xs font-bold text-nile shadow-[var(--shadow-gold)] transition hover:bg-nile hover:text-white"
            >
              <Globe className="size-4" />
              {active.published_to_public
                ? t("Re-Sync to Public Calendar & Newsroom", "تحديث التقويم والأخبار")
                : t("Publish Event to Public Calendar & Newsroom", "نشر الفعالية في التقويم والأخبار")}
            </button>
          </div>

          {/* 4 Integrated Planning Tabs */}
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: "checklist", label: "1. Checklist & Milestones", icon: <ClipboardList className="size-4" /> },
                { id: "budget", label: "2. Budget & Sponsorships", icon: <DollarSign className="size-4" /> },
                { id: "booths", label: `3. Vendor Booths (${active.vendor_booths.length})`, icon: <Store className="size-4" /> },
                { id: "volunteers", label: `4. Volunteers & Shifts (${active.volunteer_shifts.length})`, icon: <Users className="size-4" /> },
              ] as const
            ).map((tb) => (
              <button
                key={tb.id}
                type="button"
                onClick={() => setTab(tb.id)}
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold transition ${
                  tab === tb.id
                    ? "border-nile bg-nile text-white"
                    : "border-sand bg-canvas text-ink-2 hover:border-gold hover:text-nile"
                }`}
              >
                {tb.icon}
                {tb.label}
              </button>
            ))}
          </div>

          {tab === "checklist" && (
            <div className="space-y-4">
              <div className="space-y-2">
                {active.tasks.map((tk) => (
                  <label
                    key={tk.id}
                    className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-sand bg-canvas/50 p-3.5 hover:border-gold"
                  >
                    <span className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={tk.done}
                        onChange={() => toggleTask(tk.id)}
                        className="size-4 accent-emerald"
                      />
                      <span className={`text-sm font-semibold ${tk.done ? "text-ink-2 line-through" : "text-nile"}`}>
                        {tk.title}
                      </span>
                    </span>
                    <span className="text-xs text-ink-2">
                      {tk.phase.replace("_", " ")} · {tk.assignee}
                    </span>
                  </label>
                ))}
              </div>
              <form onSubmit={addTask} className="flex flex-wrap gap-2">
                <input
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  placeholder="Add new milestone task…"
                  className="h-10 flex-1 rounded-full border border-sand bg-surface px-4 text-sm"
                />
                <input
                  value={newTaskAssignee}
                  onChange={(e) => setNewTaskAssignee(e.target.value)}
                  placeholder="Assignee"
                  className="h-10 w-44 rounded-full border border-sand bg-surface px-4 text-sm"
                />
                <button type="submit" className="h-10 rounded-full bg-nile px-5 text-xs font-bold text-white hover:bg-gold hover:text-nile">
                  Add Task
                </button>
              </form>
            </div>
          )}

          {tab === "budget" && (
            <div className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-sand bg-canvas p-4">
                  <p className="text-xs font-bold text-ink-2">Estimated vs Actual Expenses</p>
                  <p className="mt-1 font-display text-2xl font-extrabold text-nile">${expensesAct} / ${expensesEst} CAD</p>
                </div>
                <div className="rounded-2xl border border-emerald/30 bg-emerald-50/70 p-4">
                  <p className="text-xs font-bold text-emerald">Sponsor &amp; Booth Revenue</p>
                  <p className="mt-1 font-display text-2xl font-extrabold text-emerald">${revenueAct} / ${revenueEst} CAD</p>
                </div>
                <div className="rounded-2xl border border-gold/40 bg-gold-100/50 p-4">
                  <p className="text-xs font-bold text-gold-600">Projected Net Contribution</p>
                  <p className="mt-1 font-display text-2xl font-extrabold text-nile">${revenueEst - expensesEst} CAD</p>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-start text-sm">
                  <thead>
                    <tr className="border-b border-sand text-xs text-ink-2">
                      <th className="py-2 text-start">Item</th>
                      <th className="py-2 text-start">Type</th>
                      <th className="py-2 text-end">Estimated</th>
                      <th className="py-2 text-end">Actual</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-sand">
                    {active.budget_items.map((b) => (
                      <tr key={b.id}>
                        <td className="py-2.5 font-semibold text-nile">{b.category} — {b.description}</td>
                        <td className="py-2.5">
                          <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${b.kind === "revenue" ? "bg-emerald-50 text-emerald" : "bg-sand-50 text-ink-2"}`}>
                            {b.kind}
                          </span>
                        </td>
                        <td className="py-2.5 text-end">${b.estimated_cad}</td>
                        <td className="py-2.5 text-end font-bold">${b.actual_cad}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === "booths" && (
            <div className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                {active.vendor_booths.map((b) => (
                  <div key={b.id} className="flex items-center justify-between gap-3 rounded-2xl border border-sand bg-canvas/50 p-4">
                    <div>
                      <p className="text-xs font-bold text-gold-600">Booth {b.booth_number} · {b.category}</p>
                      <p className="font-display text-base font-bold text-nile">{b.vendor_name}</p>
                      <p className="text-xs text-ink-2">${b.fee_cad} CAD</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleBoothPaid(b.id)}
                      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${
                        b.paid ? "bg-emerald-50 text-emerald" : "bg-gold-100 text-gold-600"
                      }`}
                    >
                      <CheckCircle2 className="size-3.5" />
                      {b.paid ? "Fee Paid" : "Mark Paid"}
                    </button>
                  </div>
                ))}
              </div>
              <form onSubmit={addBooth} className="flex flex-wrap gap-2">
                <input
                  value={newBoothVendor}
                  onChange={(e) => setNewBoothVendor(e.target.value)}
                  placeholder="Vendor business name…"
                  className="h-10 flex-1 rounded-full border border-sand bg-surface px-4 text-sm"
                />
                <input
                  value={newBoothCat}
                  onChange={(e) => setNewBoothCat(e.target.value)}
                  placeholder="Category"
                  className="h-10 w-44 rounded-full border border-sand bg-surface px-4 text-sm"
                />
                <button type="submit" className="h-10 rounded-full bg-nile px-5 text-xs font-bold text-white hover:bg-gold hover:text-nile">
                  Add Booth
                </button>
              </form>
            </div>
          )}

          {tab === "volunteers" && (
            <div className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                {active.volunteer_shifts.map((v) => (
                  <div key={v.id} className="rounded-2xl border border-sand bg-canvas/50 p-4">
                    <p className="text-xs font-bold text-emerald">{v.role}</p>
                    <p className="mt-0.5 font-display text-base font-bold text-nile">{v.volunteer_name}</p>
                    <p className="mt-0.5 text-xs text-ink-2">{v.shift_time}</p>
                  </div>
                ))}
              </div>
              <form onSubmit={addVolunteer} className="flex flex-wrap gap-2">
                <input
                  value={newVolName}
                  onChange={(e) => setNewVolName(e.target.value)}
                  placeholder="Volunteer name…"
                  className="h-10 flex-1 rounded-full border border-sand bg-surface px-4 text-sm"
                />
                <select
                  value={newVolRole}
                  onChange={(e) => setNewVolRole(e.target.value as VolunteerShift["role"])}
                  className="h-10 rounded-full border border-sand bg-surface px-4 text-xs font-semibold"
                >
                  <option>Registration Desk</option>
                  <option>Hospitality</option>
                  <option>Stage &amp; AV</option>
                  <option>Kids Zone</option>
                  <option>Security &amp; Parking</option>
                </select>
                <input
                  value={newVolShift}
                  onChange={(e) => setNewVolShift(e.target.value)}
                  placeholder="Shift time"
                  className="h-10 w-40 rounded-full border border-sand bg-surface px-4 text-xs"
                />
                <button type="submit" className="h-10 rounded-full bg-nile px-5 text-xs font-bold text-white hover:bg-gold hover:text-nile">
                  Assign Shift
                </button>
              </form>
            </div>
          )}
        </div>
      )}
    </AdminShell>
  );
}
