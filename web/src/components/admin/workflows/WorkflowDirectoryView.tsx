"use client";

import { Copy, Edit3, GitBranch, Plus, Trash2, Workflow } from "lucide-react";
import type { VisualWorkflow } from "@/types/bcea";
import { useAdminSearch } from "@/context/AdminSearchContext";
import { buildWorkflowPlainSummary } from "@/data/visualWorkflowCatalog";

function formatUpdated(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "Recently updated";
  return date.toLocaleDateString("en-CA", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function WorkflowDirectoryView({
  workflows,
  onNew,
  onEdit,
  onToggleEnabled,
  onDuplicate,
  onDelete,
}: {
  workflows: VisualWorkflow[];
  onNew: () => void;
  onEdit: (id: string) => void;
  onToggleEnabled: (id: string, nextEnabled: boolean) => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  const { query: adminQuery } = useAdminSearch();
  const qClean = adminQuery.trim().toLowerCase();
  const filteredWorkflows = qClean
    ? workflows.filter((w) =>
        `${w.name} ${w.description} ${buildWorkflowPlainSummary(w)}`
          .toLowerCase()
          .includes(qClean),
      )
    : workflows;
  const activeCount = workflows.filter((w) => w.enabled).length;

  return (
    <div className="space-y-4">
      {/* Directory Header */}
      <div className="card flex flex-wrap items-center justify-between gap-4 p-5">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex size-9 items-center justify-center rounded-xl bg-teal-50 text-teal">
              <Workflow className="size-4.5" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-lg font-extrabold text-nile">Workflows</h2>
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[0.68rem] font-bold text-emerald">
                  {activeCount} of {workflows.length} active
                </span>
              </div>
              <p className="text-xs text-ink-2">
                Automations: when something happens on the site, what happens next.
              </p>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onNew}
          className="inline-flex h-10 items-center gap-1.5 rounded-full bg-nile px-5 text-xs font-extrabold text-gold shadow-xs transition hover:bg-teal hover:text-white"
        >
          <Plus className="size-4" />
          New workflow
        </button>
      </div>

      {/* Workflows Directory List */}
      {workflows.length === 0 ? (
        <div className="card flex flex-col items-center justify-center gap-3 p-10 text-center">
          <span className="grid size-12 place-items-center rounded-2xl bg-canvas text-teal ring-1 ring-sand">
            <GitBranch className="size-6" />
          </span>
          <h3 className="font-display text-base font-extrabold text-nile">
            No school automations yet
          </h3>
          <p className="max-w-md text-xs text-ink-2">
            Create your first visual workflow to route admissions registrations, AI follow-up tickets, sponsor inquiries, or newsletter welcomes automatically.
          </p>
          <button
            type="button"
            onClick={onNew}
            className="mt-1 inline-flex h-9 items-center gap-1.5 rounded-full bg-gold px-5 text-xs font-extrabold text-nile hover:bg-nile hover:text-white"
          >
            <Plus className="size-3.5" />
            New workflow
          </button>
        </div>
      ) : (
        <div className="grid gap-3.5 lg:grid-cols-2">
          {filteredWorkflows.map((wf) => {
            const summary = buildWorkflowPlainSummary(wf);
            const triggerCount = wf.nodes.filter((n) => n.category === "trigger").length;
            const condCount = wf.nodes.filter((n) => n.category === "condition").length;
            const actionCount = wf.nodes.filter((n) => n.category === "action").length;

            return (
              <article
                key={wf.id}
                className={`card flex flex-col justify-between gap-4 p-5 transition ${
                  wf.enabled
                    ? "border-teal/30 bg-surface"
                    : "border-sand bg-canvas/70"
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="font-display text-base font-extrabold text-nile">
                        {wf.name}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-ink-2">
                        {wf.description || summary}
                      </p>
                    </div>

                    {/* On / Off Pill Switch */}
                    <button
                      type="button"
                      role="switch"
                      aria-checked={wf.enabled}
                      aria-label={`Toggle ${wf.name} ${wf.enabled ? "off" : "on"}`}
                      onClick={() => onToggleEnabled(wf.id, !wf.enabled)}
                      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-[0.7rem] font-extrabold transition ${
                        wf.enabled
                          ? "border-emerald/30 bg-emerald text-white hover:bg-emerald-600"
                          : "border-danger/25 bg-danger-50 text-danger hover:bg-danger/15"
                      }`}
                    >
                      <span
                        aria-hidden
                        className={`size-2 rounded-full ${
                          wf.enabled ? "bg-white" : "bg-danger"
                        }`}
                      />
                      {wf.enabled ? "On" : "Off"}
                    </button>
                  </div>

                  {/* Plain-English Flow Summary Pill */}
                  <div className="rounded-xl border border-sand bg-canvas/85 px-3 py-2 text-[0.72rem] font-medium leading-relaxed text-nile">
                    {summary}
                  </div>

                  {/* Step Count Breakdown + Timestamp */}
                  <div className="flex flex-wrap items-center gap-2 text-[0.68rem]">
                    <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2.5 py-0.5 font-bold text-teal">
                      {wf.nodes.length} {wf.nodes.length === 1 ? "step" : "steps"}
                    </span>
                    <span className="rounded-full bg-canvas px-2 py-0.5 font-semibold text-ink-2 ring-1 ring-sand">
                      {triggerCount} when · {condCount} if · {actionCount} then
                    </span>
                    <span className="ms-auto text-ink-2">
                      Updated {formatUpdated(wf.updatedAt)}
                    </span>
                  </div>
                </div>

                {/* Action Row */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-sand pt-3">
                  <button
                    type="button"
                    onClick={() => onEdit(wf.id)}
                    className="inline-flex h-8 items-center gap-1.5 rounded-full bg-nile px-4 text-xs font-bold text-white transition hover:bg-teal"
                  >
                    <Edit3 className="size-3.5 text-gold" />
                    Edit Flow
                  </button>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onDuplicate(wf.id)}
                      className="inline-flex h-8 items-center gap-1 rounded-full border border-sand bg-canvas px-3 text-xs font-semibold text-nile transition hover:border-gold"
                    >
                      <Copy className="size-3.5 text-teal" />
                      Duplicate
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(wf.id)}
                      aria-label={`Delete ${wf.name}`}
                      className="inline-flex h-8 items-center gap-1 rounded-full border border-danger/25 bg-danger-50/70 px-3 text-xs font-semibold text-danger transition hover:bg-danger hover:text-white"
                    >
                      <Trash2 className="size-3.5" />
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
