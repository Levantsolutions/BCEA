"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  GripHorizontal,
  Maximize2,
  Minus,
  Play,
  Plus,
  Redo2,
  Save,
  Undo2,
} from "lucide-react";
import type {
  AdminUser,
  IntegrationsConfig,
  VisualWorkflow,
  VisualWorkflowEdge,
  VisualWorkflowNode,
  WorkflowBlockType,
  WorkflowPort,
} from "@/types/bcea";
import {
  BLOCK_BY_TYPE,
  WORKFLOW_BLOCK_CATALOG,
  summarizeWorkflowNode,
} from "@/data/visualWorkflowCatalog";
import { WorkflowInspectorPane } from "./WorkflowInspectorPane";

const NODE_W = 238;
const NODE_H_STD = 86;
const NODE_H_COND = 96;
const PORT_IN_Y = 44;
const PORT_OUT_Y = 44;
const PORT_YES_Y = 34;
const PORT_NO_Y = 66;

interface GraphSnapshot {
  nodes: VisualWorkflowNode[];
  edges: VisualWorkflowEdge[];
}

function getSourcePortCoords(node: VisualWorkflowNode, port: WorkflowPort) {
  const yOffset =
    node.category === "condition"
      ? port === "no"
        ? PORT_NO_Y
        : PORT_YES_Y
      : PORT_OUT_Y;
  return { x: node.x + NODE_W, y: node.y + yOffset };
}

function getTargetPortCoords(node: VisualWorkflowNode) {
  return { x: node.x, y: node.y + PORT_IN_Y };
}

function buildBezierPath(x1: number, y1: number, x2: number, y2: number): string {
  const dx = Math.max(54, Math.abs(x2 - x1) * 0.48);
  return `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;
}

function getEdgeColor(sourceNode: VisualWorkflowNode | undefined, port: WorkflowPort): string {
  if (port === "yes") return "#13735E"; // Oasis Emerald
  if (port === "no") return "#B91C1C"; // Crimson
  if (sourceNode?.category === "trigger") return "#0D646B"; // BCEA Deep Teal
  return "#0B1F3A"; // Midnight Navy
}

function getAccentHex(tone: "teal" | "gold" | "emerald" | "navy"): string {
  switch (tone) {
    case "teal":
      return "#0D646B";
    case "gold":
      return "#C6922C";
    case "emerald":
      return "#13735E";
    case "navy":
      return "#0B1F3A";
  }
}

export function WorkflowCanvasBuilder({
  workflow,
  integrations,
  staffUsers,
  onBack,
  onSave,
}: {
  workflow: VisualWorkflow;
  integrations: IntegrationsConfig;
  staffUsers: AdminUser[];
  onBack: () => void;
  onSave: (updated: VisualWorkflow) => void;
}) {
  const [name, setName] = useState(workflow.name);
  const [enabled, setEnabled] = useState(workflow.enabled);
  const [nodes, setNodes] = useState<VisualWorkflowNode[]>(workflow.nodes);
  const [edges, setEdges] = useState<VisualWorkflowEdge[]>(workflow.edges);
  const [selectedId, setSelectedId] = useState<string | null>(workflow.nodes[0]?.id ?? null);

  // Undo / Redo stacks
  const [past, setPast] = useState<GraphSnapshot[]>([]);
  const [future, setFuture] = useState<GraphSnapshot[]>([]);

  // Viewport Pan & Zoom (50% - 150%)
  const [zoom, setZoom] = useState<number>(0.92);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 18, y: 24 });
  const canvasRef = useRef<HTMLDivElement | null>(null);

  // Accessibility live announcement region (Modern Web Guidance drag accessibility)
  const [liveStatus, setLiveStatus] = useState("");
  const announce = useCallback((msg: string) => {
    setLiveStatus(msg);
  }, []);

  // Dragging a node
  const dragRef = useRef<{
    nodeId: string;
    startClientX: number;
    startClientY: number;
    origX: number;
    origY: number;
    snapshotBefore: GraphSnapshot;
    moved: boolean;
  } | null>(null);
  const [draggingNodeId, setDraggingNodeId] = useState<string | null>(null);

  // Panning the canvas background
  const panRef = useRef<{
    startClientX: number;
    startClientY: number;
    origPanX: number;
    origPanY: number;
  } | null>(null);
  const [isPanning, setIsPanning] = useState(false);

  // Live port-to-port wiring
  const [wiring, setWiring] = useState<{
    sourceId: string;
    sourcePort: WorkflowPort;
    pointerX: number;
    pointerY: number;
  } | null>(null);

  // Animated Test Flow dry-run preview
  const [testRunning, setTestRunning] = useState(false);
  const [activeTestNodeId, setActiveTestNodeId] = useState<string | null>(null);
  const [passedTestNodeIds, setPassedTestNodeIds] = useState<string[]>([]);
  const [passedTestEdgeIds, setPassedTestEdgeIds] = useState<string[]>([]);
  const [testSummary, setTestSummary] = useState<string | null>(null);
  const testTimersRef = useRef<number[]>([]);

  const clearTestTimers = useCallback(() => {
    testTimersRef.current.forEach((id) => window.clearTimeout(id));
    testTimersRef.current = [];
  }, []);

  useEffect(() => clearTestTimers, [clearTestTimers]);

  const commitGraph = useCallback(
    (nextNodes: VisualWorkflowNode[], nextEdges: VisualWorkflowEdge[], prevSnapshot?: GraphSnapshot) => {
      const snap = prevSnapshot ?? { nodes, edges };
      setPast((p) => [...p.slice(-29), snap]);
      setFuture([]);
      setNodes(nextNodes);
      setEdges(nextEdges);
    },
    [nodes, edges],
  );

  const handleUndo = () => {
    if (past.length === 0) return;
    const prev = past[past.length - 1];
    setFuture((f) => [{ nodes, edges }, ...f.slice(0, 29)]);
    setPast((p) => p.slice(0, -1));
    setNodes(prev.nodes);
    setEdges(prev.edges);
    if (selectedId && !prev.nodes.some((n) => n.id === selectedId)) {
      setSelectedId(prev.nodes[0]?.id ?? null);
    }
    announce("Undid last workflow edit");
  };

  const handleRedo = () => {
    if (future.length === 0) return;
    const next = future[0];
    const restored = next.nodes.find((n) => !nodes.some((curr) => curr.id === n.id));
    setPast((p) => [...p.slice(-29), { nodes, edges }]);
    setFuture((f) => f.slice(1));
    setNodes(next.nodes);
    setEdges(next.edges);
    if (restored) setSelectedId(restored.id);
    announce("Redid workflow edit");
  };

  const screenToWorld = useCallback(
    (clientX: number, clientY: number) => {
      const rect = canvasRef.current?.getBoundingClientRect();
      if (!rect) return { x: 80, y: 120 };
      return {
        x: (clientX - rect.left - pan.x) / zoom,
        y: (clientY - rect.top - pan.y) / zoom,
      };
    },
    [pan, zoom],
  );

  const addBlockAt = useCallback(
    (blockType: WorkflowBlockType, coords?: { x: number; y: number }) => {
      const def = BLOCK_BY_TYPE[blockType];
      // Smart non-overlapping placement when user clicks a palette block
      const fallbackX =
        def.category === "trigger"
          ? 48
          : def.category === "condition"
            ? 340
            : 640;
      const colNodes = nodes.filter((n) => Math.abs(n.x - fallbackX) < 150);
      const nextY =
        colNodes.length === 0
          ? 56
          : Math.max(
              ...colNodes.map(
                (n) => n.y + (n.category === "condition" ? NODE_H_COND : NODE_H_STD) + 28,
              ),
            );
      const x = Math.round(coords ? coords.x - NODE_W / 2 : fallbackX);
      const y = Math.round(coords ? coords.y - 40 : nextY);

      const newNode: VisualWorkflowNode = {
        id: `node-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        blockType: def.blockType,
        category: def.category,
        label: def.title,
        x: Math.max(16, x),
        y: Math.max(16, y),
        config: { ...def.defaultConfig },
      };

      commitGraph([...nodes, newNode], edges);
      setSelectedId(newNode.id);
      announce(`Added step ${def.title}`);
    },
    [nodes, edges, commitGraph, announce],
  );

  const handleAddEdge = useCallback(
    (sourceId: string, sourcePort: WorkflowPort, targetId: string) => {
      if (sourceId === targetId) return;
      const target = nodes.find((n) => n.id === targetId);
      if (!target || target.category === "trigger") return;
      const exists = edges.some(
        (e) =>
          e.sourceId === sourceId &&
          e.sourcePort === sourcePort &&
          e.targetId === targetId,
      );
      if (exists) return;

      const newEdge: VisualWorkflowEdge = {
        id: `edge-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        sourceId,
        sourcePort,
        targetId,
      };
      commitGraph(nodes, [...edges, newEdge]);
      announce(`Connected step to ${target.label}`);
    },
    [nodes, edges, commitGraph, announce],
  );

  const handleRemoveEdge = useCallback(
    (edgeId: string) => {
      commitGraph(
        nodes,
        edges.filter((e) => e.id !== edgeId),
      );
      announce("Removed connection");
    },
    [nodes, edges, commitGraph, announce],
  );

  const handleDeleteNode = useCallback(
    (nodeId: string) => {
      const removed = nodes.find((n) => n.id === nodeId);
      const nextNodes = nodes.filter((n) => n.id !== nodeId);
      const nextEdges = edges.filter(
        (e) => e.sourceId !== nodeId && e.targetId !== nodeId,
      );
      commitGraph(nextNodes, nextEdges);
      setSelectedId(nextNodes[0]?.id ?? null);
      if (removed) announce(`Deleted step ${removed.label}`);
    },
    [nodes, edges, commitGraph, announce],
  );

  const handleUpdateNodeConfig = useCallback(
    (nodeId: string, patch: Record<string, string>) => {
      setNodes((prev) =>
        prev.map((n) =>
          n.id === nodeId ? { ...n, config: { ...n.config, ...patch } } : n,
        ),
      );
    },
    [],
  );

  const handleUpdateNodeLabel = useCallback((nodeId: string, label: string) => {
    setNodes((prev) => prev.map((n) => (n.id === nodeId ? { ...n, label } : n)));
  }, []);

  const handleFitView = useCallback(() => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect || nodes.length === 0) {
      setZoom(1);
      setPan({ x: 24, y: 24 });
      return;
    }
    const minX = Math.min(...nodes.map((n) => n.x));
    const minY = Math.min(...nodes.map((n) => n.y));
    const maxX = Math.max(...nodes.map((n) => n.x + NODE_W));
    const maxY = Math.max(
      ...nodes.map((n) => n.y + (n.category === "condition" ? NODE_H_COND : NODE_H_STD)),
    );
    const pad = 40;
    const contentW = Math.max(260, maxX - minX + pad * 2);
    const contentH = Math.max(200, maxY - minY + pad * 2);
    const nextZoom = Math.min(1.1, Math.max(0.4, Math.min(rect.width / contentW, rect.height / contentH)));
    const nextPanX = Math.max(
      20 - minX * nextZoom,
      (rect.width - (maxX - minX) * nextZoom) / 2 - minX * nextZoom,
    );
    const nextPanY = Math.max(
      20 - minY * nextZoom,
      (rect.height - (maxY - minY) * nextZoom) / 2 - minY * nextZoom,
    );
    setZoom(Number(nextZoom.toFixed(2)));
    setPan({ x: Math.round(nextPanX), y: Math.round(nextPanY) });
  }, [nodes]);

  const handleTestFlow = () => {
    clearTestTimers();
    if (nodes.length === 0) {
      setTestSummary("Add a Trigger step to run a dry-run test.");
      return;
    }
    const startNode = nodes.find((n) => n.category === "trigger") ?? nodes[0];
    // BFS walk along outgoing edges
    const visitedNodes: string[] = [];
    const visitedEdges: string[] = [];
    const queue: string[] = [startNode.id];
    const seen = new Set<string>([startNode.id]);

    while (queue.length > 0) {
      const curr = queue.shift()!;
      visitedNodes.push(curr);
      const outgoing = edges.filter((e) => e.sourceId === curr);
      for (const edge of outgoing) {
        visitedEdges.push(edge.id);
        if (!seen.has(edge.targetId)) {
          seen.add(edge.targetId);
          queue.push(edge.targetId);
        }
      }
    }

    setTestRunning(true);
    setPassedTestNodeIds([]);
    setPassedTestEdgeIds([]);
    setTestSummary(`Simulating "${name || "Workflow"}" (${visitedNodes.length} reachable steps)…`);

    visitedNodes.forEach((nodeId, idx) => {
      const t = window.setTimeout(() => {
        setActiveTestNodeId(nodeId);
        setPassedTestNodeIds((prev) => [...prev, nodeId]);
        const incoming = edges
          .filter((e) => e.targetId === nodeId && visitedEdges.includes(e.id))
          .map((e) => e.id);
        if (incoming.length > 0) {
          setPassedTestEdgeIds((prev) => [...new Set([...prev, ...incoming])]);
        }
      }, idx * 620);
      testTimersRef.current.push(t);
    });

    const endTimer = window.setTimeout(() => {
      setActiveTestNodeId(null);
      setTestRunning(false);
      setTestSummary(
        `Dry-run passed · ${visitedNodes.length} step(s) verified (0 real emails sent).`,
      );
      announce(`Workflow dry-run passed across ${visitedNodes.length} steps`);
    }, visitedNodes.length * 620 + 450);
    testTimersRef.current.push(endTimer);
  };

  const handleSave = () => {
    onSave({
      ...workflow,
      name: name.trim() || "Untitled school workflow",
      enabled,
      updatedAt: new Date().toISOString(),
      nodes,
      edges,
    });
  };

  // Global wiring completion listeners
  useEffect(() => {
    if (!wiring) return;
    const onMove = (e: PointerEvent) => {
      const world = screenToWorld(e.clientX, e.clientY);
      setWiring((prev) =>
        prev ? { ...prev, pointerX: world.x, pointerY: world.y } : null,
      );
    };
    const onUp = (e: PointerEvent) => {
      const world = screenToWorld(e.clientX, e.clientY);
      const hitNode = nodes.find((n) => {
        if (n.id === wiring.sourceId || n.category === "trigger") return false;
        const h = n.category === "condition" ? NODE_H_COND : NODE_H_STD;
        return (
          world.x >= n.x - 18 &&
          world.x <= n.x + NODE_W + 10 &&
          world.y >= n.y - 12 &&
          world.y <= n.y + h + 12
        );
      });
      if (hitNode) {
        handleAddEdge(wiring.sourceId, wiring.sourcePort, hitNode.id);
      }
      setWiring(null);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, [wiring, screenToWorld, nodes, handleAddEdge]);

  const selectedNode = useMemo(
    () => nodes.find((n) => n.id === selectedId) ?? null,
    [nodes, selectedId],
  );

  // Minimap coordinate bounds
  const minimapBounds = useMemo(() => {
    const xs = nodes.flatMap((n) => [n.x, n.x + NODE_W]);
    const ys = nodes.flatMap((n) => [n.y, n.y + NODE_H_COND]);
    const minX = Math.min(0, ...xs) - 40;
    const minY = Math.min(0, ...ys) - 40;
    const maxX = Math.max(1150, ...xs) + 60;
    const maxY = Math.max(480, ...ys) + 60;
    return {
      minX,
      minY,
      width: Math.max(400, maxX - minX),
      height: Math.max(260, maxY - minY),
    };
  }, [nodes]);

  const triggerBlocks = WORKFLOW_BLOCK_CATALOG.filter((b) => b.category === "trigger");
  const conditionBlocks = WORKFLOW_BLOCK_CATALOG.filter((b) => b.category === "condition");
  const actionBlocks = WORKFLOW_BLOCK_CATALOG.filter((b) => b.category === "action");

  return (
    <div className="space-y-4">
      {/* Screen-reader live region for accessible drag/wire announcements */}
      <div className="sr-only" aria-live="polite">
        {liveStatus}
      </div>

      {/* Top Breadcrumb + Title Header */}
      <div className="space-y-1">
        <p className="text-[0.7rem] font-semibold text-ink-2">
          Control panel / Integration &amp; workflows / <span className="text-nile">Workflows</span>
        </p>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-extrabold text-nile">Workflows</h2>
            <p className="text-xs text-ink-2">
              Automations: when something happens on the site, what happens next.
            </p>
          </div>
          {testSummary && (
            <span
              role="status"
              className="inline-flex items-center gap-1.5 rounded-full border border-emerald/35 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald"
            >
              <CheckCircle2 className="size-3.5" />
              {testSummary}
            </span>
          )}
        </div>
      </div>

      {/* Top Canvas Toolbar */}
      <div className="card flex flex-wrap items-center justify-between gap-3 px-4 py-2.5">
        {/* Toolbar Left */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex h-8 items-center gap-1.5 rounded-full border border-sand bg-canvas px-3 text-xs font-bold text-nile transition hover:border-teal hover:text-teal"
          >
            <ArrowLeft className="size-3.5" />
            All workflows
          </button>

          <input
            type="text"
            aria-label="Workflow title"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="New workflow"
            className="h-8 w-56 rounded-xl border border-transparent bg-canvas/80 px-3 font-display text-sm font-extrabold text-nile transition hover:border-sand focus:border-teal focus:bg-white focus:outline-none sm:w-64"
          />

          <button
            type="button"
            role="switch"
            aria-checked={enabled}
            onClick={() => setEnabled((v) => !v)}
            className={`inline-flex h-7 items-center gap-1.5 rounded-full border px-3 text-xs font-extrabold transition ${
              enabled
                ? "border-emerald/35 bg-emerald text-white hover:bg-emerald-600"
                : "border-danger/25 bg-danger-50 text-danger hover:bg-danger/15"
            }`}
          >
            <span
              aria-hidden
              className={`size-2 rounded-full ${enabled ? "bg-white" : "bg-danger"}`}
            />
            {enabled ? "Active" : "Off"}
          </button>
        </div>

        {/* Toolbar Right */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={handleUndo}
            disabled={past.length === 0}
            className="inline-flex h-8 items-center gap-1 rounded-full border border-sand bg-canvas px-2.5 text-xs font-bold text-nile transition hover:border-gold disabled:opacity-40"
          >
            <Undo2 className="size-3.5" />
            <span className="hidden sm:inline">Undo</span>
          </button>
          <button
            type="button"
            onClick={handleRedo}
            disabled={future.length === 0}
            className="inline-flex h-8 items-center gap-1 rounded-full border border-sand bg-canvas px-2.5 text-xs font-bold text-nile transition hover:border-gold disabled:opacity-40"
          >
            <Redo2 className="size-3.5" />
            <span className="hidden sm:inline">Redo</span>
          </button>

          <div className="mx-1 inline-flex items-center rounded-full border border-sand bg-canvas p-0.5 text-xs font-bold text-nile">
            <button
              type="button"
              aria-label="Zoom out"
              onClick={() => setZoom((z) => Math.max(0.4, Number((z - 0.1).toFixed(2))))}
              className="grid size-7 place-items-center rounded-full hover:bg-surface"
            >
              <Minus className="size-3.5" />
            </button>
            <span className="tabular min-w-[3rem] text-center text-[0.72rem]">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              aria-label="Zoom in"
              onClick={() => setZoom((z) => Math.min(1.5, Number((z + 0.1).toFixed(2))))}
              className="grid size-7 place-items-center rounded-full hover:bg-surface"
            >
              <Plus className="size-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleFitView}
            className="inline-flex h-8 items-center gap-1 rounded-full border border-sand bg-canvas px-3 text-xs font-bold text-nile transition hover:border-teal"
          >
            <Maximize2 className="size-3" />
            Fit
          </button>

          <button
            type="button"
            onClick={handleTestFlow}
            disabled={testRunning}
            className="inline-flex h-8 items-center gap-1.5 rounded-full border border-emerald/35 bg-emerald-50 px-3.5 text-xs font-extrabold text-emerald transition hover:bg-emerald hover:text-white disabled:opacity-60"
          >
            <Play className="size-3 fill-current" />
            {testRunning ? "Testing…" : "Test Flow"}
          </button>

          <button
            type="button"
            onClick={handleSave}
            className="inline-flex h-8 items-center gap-1.5 rounded-full bg-nile px-4 text-xs font-extrabold text-gold shadow-xs transition hover:bg-teal hover:text-white"
          >
            <Save className="size-3.5" />
            Save Workflow
          </button>
        </div>
      </div>

      {/* 3-PANE VISUAL WORKFLOW BUILDER */}
      <div className="grid gap-4 lg:grid-cols-[216px_minmax(0,1fr)_272px] lg:items-stretch">
        {/* LEFT PANE: CATEGORIZED BLOCK PALETTE */}
        <aside
          aria-label="Workflow block palette"
          className="flex max-h-[620px] flex-col overflow-y-auto rounded-2xl border border-sand bg-surface p-3 shadow-[var(--shadow-card)]"
        >
          <p className="mb-2 px-1 text-[0.65rem] font-medium text-ink-2">
            Click or drag any block onto the canvas.
          </p>

          {/* TRIGGERS, WHEN */}
          <div className="space-y-1.5">
            <p className="px-1 text-[0.64rem] font-extrabold uppercase tracking-[0.12em] text-teal">
              Triggers, When
            </p>
            {triggerBlocks.map((b) => (
              <button
                key={b.blockType}
                type="button"
                draggable
                onDragStart={(e) => {
                  e.dataTransfer.setData("application/x-bcea-block", b.blockType);
                  e.dataTransfer.effectAllowed = "copy";
                }}
                onClick={() => addBlockAt(b.blockType)}
                className="flex w-full items-center rounded-xl border border-sand border-l-[3px] border-l-teal bg-canvas/70 px-2.5 py-2 text-start text-[0.74rem] font-semibold text-nile transition hover:border-teal hover:bg-white hover:shadow-2xs"
              >
                {b.title}
              </button>
            ))}
          </div>

          {/* CONDITIONS, IF */}
          <div className="mt-4 space-y-1.5">
            <p className="px-1 text-[0.64rem] font-extrabold uppercase tracking-[0.12em] text-gold-600">
              Conditions, If
            </p>
            {conditionBlocks.map((b) => (
              <button
                key={b.blockType}
                type="button"
                draggable
                onDragStart={(e) => {
                  e.dataTransfer.setData("application/x-bcea-block", b.blockType);
                  e.dataTransfer.effectAllowed = "copy";
                }}
                onClick={() => addBlockAt(b.blockType)}
                className="flex w-full items-center rounded-xl border border-sand border-l-[3px] border-l-gold bg-canvas/70 px-2.5 py-2 text-start text-[0.74rem] font-semibold text-nile transition hover:border-gold hover:bg-white hover:shadow-2xs"
              >
                {b.title}
              </button>
            ))}
          </div>

          {/* ACTIONS, THEN */}
          <div className="mt-4 space-y-1.5">
            <p className="px-1 text-[0.64rem] font-extrabold uppercase tracking-[0.12em] text-emerald">
              Actions, Then
            </p>
            {actionBlocks.map((b) => (
              <button
                key={b.blockType}
                type="button"
                draggable
                onDragStart={(e) => {
                  e.dataTransfer.setData("application/x-bcea-block", b.blockType);
                  e.dataTransfer.effectAllowed = "copy";
                }}
                onClick={() => addBlockAt(b.blockType)}
                className={`flex w-full items-center rounded-xl border border-sand border-l-[3px] bg-canvas/70 px-2.5 py-2 text-start text-[0.74rem] font-semibold text-nile transition hover:bg-white hover:shadow-2xs ${
                  b.accentTone === "emerald"
                    ? "border-l-emerald hover:border-emerald"
                    : "border-l-nile hover:border-nile"
                }`}
              >
                {b.title}
              </button>
            ))}
          </div>
        </aside>

        {/* CENTER PANE: INTERACTIVE DOTTED GRID CANVAS + BÉZIER WIRES + MINIMAP */}
        <div
          ref={canvasRef}
          role="region"
          aria-label="Visual workflow canvas"
          onDragOver={(e) => {
            e.preventDefault();
            e.dataTransfer.dropEffect = "copy";
          }}
          onDrop={(e) => {
            e.preventDefault();
            const blockType = e.dataTransfer.getData("application/x-bcea-block") as WorkflowBlockType;
            if (blockType && BLOCK_BY_TYPE[blockType]) {
              addBlockAt(blockType, screenToWorld(e.clientX, e.clientY));
            }
          }}
          onPointerDown={(e) => {
            if (e.button !== 0) return;
            if (e.target !== e.currentTarget && !(e.target as HTMLElement).dataset.canvasBg) return;
            setSelectedId(null);
            panRef.current = {
              startClientX: e.clientX,
              startClientY: e.clientY,
              origPanX: pan.x,
              origPanY: pan.y,
            };
            setIsPanning(true);
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (!panRef.current || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
            const dx = e.clientX - panRef.current.startClientX;
            const dy = e.clientY - panRef.current.startClientY;
            setPan({ x: panRef.current.origPanX + dx, y: panRef.current.origPanY + dy });
          }}
          onLostPointerCapture={() => {
            panRef.current = null;
            setIsPanning(false);
          }}
          style={{
            backgroundColor: "#F5F3EE",
            backgroundImage: "radial-gradient(#D5CEC0 1.25px, transparent 1.25px)",
            backgroundSize: `${Math.round(20 * zoom)}px ${Math.round(20 * zoom)}px`,
            backgroundPosition: `${pan.x}px ${pan.y}px`,
          }}
          className={`relative h-[620px] w-full overflow-hidden rounded-2xl border border-sand ${
            isPanning ? "cursor-grabbing" : "cursor-grab"
          }`}
        >
          {/* Transformed World Layer */}
          <div
            data-canvas-bg="true"
            style={{
              transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
              transformOrigin: "0 0",
            }}
            className="absolute inset-0"
          >
            {/* SVG Smooth Cubic Bézier Connectors Layer */}
            <svg
              aria-hidden
              className="pointer-events-none absolute left-0 top-0 overflow-visible"
              width="1"
              height="1"
            >
              {edges.map((edge) => {
                const source = nodes.find((n) => n.id === edge.sourceId);
                const target = nodes.find((n) => n.id === edge.targetId);
                if (!source || !target) return null;
                const p1 = getSourcePortCoords(source, edge.sourcePort);
                const p2 = getTargetPortCoords(target);
                const d = buildBezierPath(p1.x, p1.y, p2.x, p2.y);
                const color = getEdgeColor(source, edge.sourcePort);
                const highlighted = passedTestEdgeIds.includes(edge.id);

                return (
                  <g key={edge.id}>
                    <path
                      d={d}
                      fill="none"
                      stroke={highlighted ? "#13735E" : color}
                      strokeWidth={highlighted ? 3.2 : 2.1}
                      strokeLinecap="round"
                      strokeOpacity={highlighted ? 1 : 0.85}
                    />
                    <circle
                      cx={p2.x}
                      cy={p2.y}
                      r={3.5}
                      fill={highlighted ? "#13735E" : color}
                    />
                  </g>
                );
              })}

              {/* Live Wiring Preview Curve */}
              {wiring && (() => {
                const source = nodes.find((n) => n.id === wiring.sourceId);
                if (!source) return null;
                const p1 = getSourcePortCoords(source, wiring.sourcePort);
                const d = buildBezierPath(p1.x, p1.y, wiring.pointerX, wiring.pointerY);
                const color = getEdgeColor(source, wiring.sourcePort);
                return (
                  <path
                    d={d}
                    fill="none"
                    stroke={color}
                    strokeWidth={2.2}
                    strokeDasharray="6 4"
                    strokeLinecap="round"
                  />
                );
              })()}
            </svg>

            {/* Draggable Node Cards */}
            {nodes.map((node) => {
              const def = BLOCK_BY_TYPE[node.blockType];
              const isSelected = selectedId === node.id;
              const isDragging = draggingNodeId === node.id;
              const isTestingActive = activeTestNodeId === node.id;
              const isTestingPassed = passedTestNodeIds.includes(node.id);
              const accentHex = getAccentHex(def.accentTone);
              const summary = summarizeWorkflowNode(node);

              return (
                <div
                  key={node.id}
                  style={{
                    left: `${node.x}px`,
                    top: `${node.y}px`,
                    width: `${NODE_W}px`,
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedId(node.id);
                  }}
                  className={`absolute rounded-2xl border bg-surface transition-shadow ${
                    node.category === "condition" ? "min-h-[96px]" : "min-h-[86px]"
                  } ${
                    isTestingActive
                      ? "z-30 border-emerald ring-4 ring-emerald/35 shadow-lg"
                      : isTestingPassed
                        ? "z-20 border-emerald ring-2 ring-emerald/25 shadow-md"
                        : isSelected
                          ? "z-20 border-teal ring-2 ring-teal/35 ring-offset-2 ring-offset-[#F5F3EE] shadow-[var(--shadow-lift)]"
                          : "z-10 border-sand shadow-[var(--shadow-card)] hover:border-teal/50"
                  }`}
                >
                  {/* 3px Color-Coded Top Accent Bar */}
                  <div
                    style={{ backgroundColor: accentHex }}
                    className="h-[3.5px] w-full rounded-t-[15px]"
                  />

                  {/* Dedicated Pointer + Keyboard Accessible Drag Handle */}
                  <div className="px-3.5 pb-3 pt-2">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        style={{ color: accentHex }}
                        className="text-[0.62rem] font-extrabold uppercase tracking-[0.12em]"
                      >
                        {def.eyebrow}
                      </span>

                      <div className="flex items-center gap-1">
                        {isTestingPassed && (
                          <CheckCircle2
                            aria-label="Step passed dry-run"
                            className="size-3.5 text-emerald"
                          />
                        )}
                        <button
                          type="button"
                          aria-label={`Move step ${node.label}. Use arrow keys to reposition.`}
                          style={{
                            touchAction: "none",
                            WebkitUserSelect: "none",
                            userSelect: "none",
                          }}
                          onKeyDown={(e) => {
                            const step = 15;
                            let dx = 0;
                            let dy = 0;
                            if (e.key === "ArrowLeft") dx = -step;
                            else if (e.key === "ArrowRight") dx = step;
                            else if (e.key === "ArrowUp") dy = -step;
                            else if (e.key === "ArrowDown") dy = step;
                            else return;
                            e.preventDefault();
                            const nextNodes = nodes.map((n) =>
                              n.id === node.id
                                ? { ...n, x: Math.max(8, n.x + dx), y: Math.max(8, n.y + dy) }
                                : n,
                            );
                            commitGraph(nextNodes, edges);
                            announce(
                              `${node.label} moved ${dx < 0 ? "left" : dx > 0 ? "right" : dy < 0 ? "up" : "down"}`,
                            );
                          }}
                          onPointerDown={(e) => {
                            if (e.button !== 0) return;
                            e.stopPropagation();
                            setSelectedId(node.id);
                            dragRef.current = {
                              nodeId: node.id,
                              startClientX: e.clientX,
                              startClientY: e.clientY,
                              origX: node.x,
                              origY: node.y,
                              snapshotBefore: { nodes, edges },
                              moved: false,
                            };
                            setDraggingNodeId(node.id);
                            e.currentTarget.setPointerCapture(e.pointerId);
                          }}
                          onPointerMove={(e) => {
                            const drag = dragRef.current;
                            if (!drag || drag.nodeId !== node.id || !e.currentTarget.hasPointerCapture(e.pointerId)) {
                              return;
                            }
                            const dx = (e.clientX - drag.startClientX) / zoom;
                            const dy = (e.clientY - drag.startClientY) / zoom;
                            if (Math.abs(dx) > 3 || Math.abs(dy) > 3) drag.moved = true;
                            const nextX = Math.max(8, Math.round(drag.origX + dx));
                            const nextY = Math.max(8, Math.round(drag.origY + dy));
                            setNodes((prev) =>
                              prev.map((n) =>
                                n.id === node.id ? { ...n, x: nextX, y: nextY } : n,
                              ),
                            );
                          }}
                          onLostPointerCapture={() => {
                            const drag = dragRef.current;
                            if (drag && drag.moved) {
                              setPast((p) => [...p.slice(-29), drag.snapshotBefore]);
                              setFuture([]);
                            }
                            dragRef.current = null;
                            setDraggingNodeId(null);
                          }}
                          className={`grid size-6 place-items-center rounded-md text-ink-2/70 hover:bg-canvas hover:text-nile ${
                            isDragging ? "cursor-grabbing bg-canvas text-nile" : "cursor-grab"
                          }`}
                        >
                          <GripHorizontal className="size-3.5" />
                        </button>
                      </div>
                    </div>

                    <p className="mt-0.5 pe-8 font-display text-[0.82rem] font-extrabold leading-snug text-nile">
                      {node.label}
                    </p>
                    <p className="mt-1 truncate pe-8 text-[0.7rem] text-ink-2">
                      {summary}
                    </p>
                  </div>

                  {/* Left Input Port (Conditions & Actions) */}
                  {node.category !== "trigger" && (
                    <span
                      aria-hidden
                      style={{ top: `${PORT_IN_Y - 6}px` }}
                      className={`absolute -left-[6.5px] size-3 rounded-full border-2 border-white shadow-xs ${
                        wiring && wiring.sourceId !== node.id
                          ? "scale-125 bg-gold ring-2 ring-gold/40"
                          : "bg-nile/45"
                      }`}
                    />
                  )}

                  {/* Right Output Port(s) */}
                  {node.category === "condition" ? (
                    <>
                      {/* YES Branch Port */}
                      <button
                        type="button"
                        aria-label={`Drag from YES port of ${node.label} to connect`}
                        style={{ top: `${PORT_YES_Y - 10}px`, touchAction: "none" }}
                        onPointerDown={(e) => {
                          if (e.button !== 0) return;
                          e.stopPropagation();
                          const world = screenToWorld(e.clientX, e.clientY);
                          setWiring({
                            sourceId: node.id,
                            sourcePort: "yes",
                            pointerX: world.x,
                            pointerY: world.y,
                          });
                        }}
                        className="group absolute -right-[7px] inline-flex items-center gap-1 rounded-full py-0.5 ps-1.5"
                      >
                        <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[0.58rem] font-extrabold tracking-wider text-emerald">
                          YES
                        </span>
                        <span className="size-3.5 rounded-full border-2 border-white bg-emerald shadow-xs transition group-hover:scale-125" />
                      </button>

                      {/* NO Branch Port */}
                      <button
                        type="button"
                        aria-label={`Drag from NO port of ${node.label} to connect`}
                        style={{ top: `${PORT_NO_Y - 10}px`, touchAction: "none" }}
                        onPointerDown={(e) => {
                          if (e.button !== 0) return;
                          e.stopPropagation();
                          const world = screenToWorld(e.clientX, e.clientY);
                          setWiring({
                            sourceId: node.id,
                            sourcePort: "no",
                            pointerX: world.x,
                            pointerY: world.y,
                          });
                        }}
                        className="group absolute -right-[7px] inline-flex items-center gap-1 rounded-full py-0.5 ps-1.5"
                      >
                        <span className="rounded bg-danger-50 px-1.5 py-0.5 text-[0.58rem] font-extrabold tracking-wider text-[#B91C1C]">
                          NO
                        </span>
                        <span className="size-3.5 rounded-full border-2 border-white bg-[#B91C1C] shadow-xs transition group-hover:scale-125" />
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      aria-label={`Drag from output port of ${node.label} to connect`}
                      style={{ top: `${PORT_OUT_Y - 7}px`, touchAction: "none" }}
                      onPointerDown={(e) => {
                        if (e.button !== 0) return;
                        e.stopPropagation();
                        const world = screenToWorld(e.clientX, e.clientY);
                        setWiring({
                          sourceId: node.id,
                          sourcePort: "out",
                          pointerX: world.x,
                          pointerY: world.y,
                        });
                      }}
                      className="group absolute -right-[7px] grid size-3.5 place-items-center rounded-full border-2 border-white shadow-xs transition hover:scale-125"
                    >
                      <span
                        style={{ backgroundColor: accentHex }}
                        className="size-full rounded-full"
                      />
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {/* Empty Canvas Prompt */}
          {nodes.length === 0 && (
            <div className="pointer-events-none absolute inset-0 grid place-items-center p-6 text-center">
              <div className="rounded-2xl border border-sand bg-surface/95 px-6 py-4 shadow-sm">
                <p className="font-display text-sm font-extrabold text-nile">
                  Start by clicking a Trigger on the left
                </p>
                <p className="mt-1 text-xs text-ink-2">
                  Pick a <strong className="text-teal">WHEN</strong> trigger, add optional{" "}
                  <strong className="text-gold-600">IF</strong> conditions, then wire{" "}
                  <strong className="text-emerald">THEN</strong> actions.
                </p>
              </div>
            </div>
          )}

          {/* Bottom-Left Subtle Helper Hint */}
          <div className="pointer-events-none absolute bottom-3 left-3 hidden rounded-full border border-sand bg-surface/90 px-3 py-1 text-[0.66rem] font-semibold text-ink-2 backdrop-blur-xs sm:block">
            Drag handle to move · Drag dots to wire · Drag canvas to pan
          </div>

          {/* Bottom-Right Live Floating Minimap */}
          <div
            aria-label="Workflow minimap"
            onClick={handleFitView}
            title="Click minimap to fit all steps"
            className="absolute bottom-3 right-3 h-24 w-40 cursor-pointer overflow-hidden rounded-xl border border-sand bg-surface/95 p-1.5 shadow-md backdrop-blur-xs"
          >
            <svg
              viewBox={`${minimapBounds.minX} ${minimapBounds.minY} ${minimapBounds.width} ${minimapBounds.height}`}
              className="size-full"
            >
              {/* Minimap edges */}
              {edges.map((e) => {
                const s = nodes.find((n) => n.id === e.sourceId);
                const t = nodes.find((n) => n.id === e.targetId);
                if (!s || !t) return null;
                return (
                  <line
                    key={e.id}
                    x1={s.x + NODE_W}
                    y1={s.y + 44}
                    x2={t.x}
                    y2={t.y + 44}
                    stroke="#B6AFA2"
                    strokeWidth={14}
                  />
                );
              })}
              {/* Minimap nodes */}
              {nodes.map((n) => {
                const def = BLOCK_BY_TYPE[n.blockType];
                return (
                  <rect
                    key={n.id}
                    x={n.x}
                    y={n.y}
                    width={NODE_W}
                    height={n.category === "condition" ? NODE_H_COND : NODE_H_STD}
                    rx={18}
                    fill={getAccentHex(def.accentTone)}
                    fillOpacity={selectedId === n.id ? 1 : 0.78}
                  />
                );
              })}
              {/* Viewport frame indicator */}
              <rect
                x={-pan.x / zoom}
                y={-pan.y / zoom}
                width={Math.min(minimapBounds.width, 780 / zoom)}
                height={Math.min(minimapBounds.height, 620 / zoom)}
                fill="#0B1F3A"
                fillOpacity={0.06}
                stroke="#0B1F3A"
                strokeOpacity={0.45}
                strokeWidth={12}
                rx={12}
              />
            </svg>
          </div>
        </div>

        {/* RIGHT PANE: PLAIN-ENGLISH STEP INSPECTOR */}
        <div className="max-h-[620px]">
          <WorkflowInspectorPane
            selectedNode={selectedNode}
            nodes={nodes}
            edges={edges}
            integrations={integrations}
            staffUsers={staffUsers}
            onUpdateNodeConfig={handleUpdateNodeConfig}
            onUpdateNodeLabel={handleUpdateNodeLabel}
            onAddEdge={handleAddEdge}
            onRemoveEdge={handleRemoveEdge}
            onDeleteNode={handleDeleteNode}
          />
        </div>
      </div>
    </div>
  );
}
