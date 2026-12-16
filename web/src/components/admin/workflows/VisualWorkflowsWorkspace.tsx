"use client";

import { useState } from "react";
import type { AdminUser, IntegrationsConfig, VisualWorkflow } from "@/types/bcea";
import { WorkflowDirectoryView } from "./WorkflowDirectoryView";
import { WorkflowCanvasBuilder } from "./WorkflowCanvasBuilder";

export function VisualWorkflowsWorkspace({
  integrations,
  staffUsers,
  onPersistWorkflows,
}: {
  integrations: IntegrationsConfig;
  staffUsers: AdminUser[];
  onPersistWorkflows: (next: VisualWorkflow[], auditSummary: string) => void;
}) {
  const workflows = integrations.visualWorkflows ?? [];
  const [editingId, setEditingId] = useState<string | null>(null);

  const activeWorkflow = workflows.find((w) => w.id === editingId) ?? null;

  const handleNewWorkflow = () => {
    const now = new Date().toISOString();
    const fresh: VisualWorkflow = {
      id: `vwf-${Date.now()}`,
      name: "New workflow",
      description: "Custom BC Egyptian Academy school automation.",
      enabled: false,
      updatedAt: now,
      nodes: [
        {
          id: `node-start-${Date.now()}`,
          blockType: "trigger_registration_submitted",
          category: "trigger",
          label: "Student submits registration",
          x: 64,
          y: 148,
          config: { track: "Any program track", term: "2026–2027 Academic Year" },
        },
      ],
      edges: [],
    };
    onPersistWorkflows([fresh, ...workflows], `Created new visual workflow: "${fresh.name}"`);
    setEditingId(fresh.id);
  };

  const handleToggleEnabled = (id: string, nextEnabled: boolean) => {
    const target = workflows.find((w) => w.id === id);
    if (!target) return;
    const next = workflows.map((w) =>
      w.id === id ? { ...w, enabled: nextEnabled, updatedAt: new Date().toISOString() } : w,
    );
    onPersistWorkflows(
      next,
      `${nextEnabled ? "Activated" : "Paused"} workflow "${target.name}"`,
    );
  };

  const handleDuplicate = (id: string) => {
    const source = workflows.find((w) => w.id === id);
    if (!source) return;
    const copy: VisualWorkflow = {
      ...source,
      id: `vwf-${Date.now()}`,
      name: `${source.name} (Copy)`,
      enabled: false,
      updatedAt: new Date().toISOString(),
      nodes: source.nodes.map((n) => ({ ...n, config: { ...n.config } })),
      edges: source.edges.map((e) => ({ ...e })),
    };
    onPersistWorkflows([copy, ...workflows], `Duplicated workflow "${source.name}"`);
  };

  const handleDelete = (id: string) => {
    const target = workflows.find((w) => w.id === id);
    if (!target) return;
    onPersistWorkflows(
      workflows.filter((w) => w.id !== id),
      `Deleted workflow "${target.name}"`,
    );
    if (editingId === id) setEditingId(null);
  };

  const handleSaveCanvas = (updated: VisualWorkflow) => {
    const exists = workflows.some((w) => w.id === updated.id);
    const next = exists
      ? workflows.map((w) => (w.id === updated.id ? updated : w))
      : [updated, ...workflows];
    onPersistWorkflows(
      next,
      `Saved visual workflow "${updated.name}" (${updated.nodes.length} steps, ${updated.edges.length} connections, ${updated.enabled ? "Active" : "Off"})`,
    );
  };

  if (activeWorkflow) {
    return (
      <WorkflowCanvasBuilder
        key={activeWorkflow.id}
        workflow={activeWorkflow}
        integrations={integrations}
        staffUsers={staffUsers}
        onBack={() => setEditingId(null)}
        onSave={handleSaveCanvas}
      />
    );
  }

  return (
    <WorkflowDirectoryView
      workflows={workflows}
      onNew={handleNewWorkflow}
      onEdit={setEditingId}
      onToggleEnabled={handleToggleEnabled}
      onDuplicate={handleDuplicate}
      onDelete={handleDelete}
    />
  );
}
