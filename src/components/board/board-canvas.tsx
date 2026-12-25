"use client";

import "@xyflow/react/dist/style.css";

import { useCallback, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  addEdge,
  Background,
  BackgroundVariant,
  Controls,
  MarkerType,
  MiniMap,
  ReactFlow,
  ReactFlowProvider,
  useEdgesState,
  useNodesState,
  useReactFlow,
  type Connection,
  type Edge,
  type Node,
} from "@xyflow/react";
import {
  ArrowLeft,
  Link2,
  Loader2,
  PanelLeft,
  Save,
  Share2,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import {
  COMPONENT_META_MAP,
  type BoardComponentKind,
  type BoardEdge,
  type BoardGraph,
  type BoardNode,
  type BoardNodeData,
} from "@/domain/board/types";
import { reviewBoardDesign } from "@/domain/board/design-review";
import { SystemNode } from "@/components/board/system-node";
import { NoteNode } from "@/components/board/note-node";
import { ComponentPalette } from "@/components/board/palette";
import { NodeInspector } from "@/components/board/node-inspector";
import { ReviewPanel } from "@/components/board/review-panel";
import { ShareDialog } from "@/components/board/share-dialog";

type FlowNode = Node<BoardNodeData, "system" | "note">;

const nodeTypes = {
  system: SystemNode,
  note: NoteNode,
};

function toFlowNodes(nodes: BoardNode[]): FlowNode[] {
  return nodes.map((n) => ({
    id: n.id,
    type: n.data.kind === "note" ? "note" : "system",
    position: n.position,
    data: { ...n.data },
  }));
}

function toFlowEdges(edges: BoardEdge[]): Edge[] {
  return edges.map((e) => ({
    id: e.id,
    source: e.source,
    target: e.target,
    label: e.label,
    animated: e.animated ?? false,
    markerEnd: { type: MarkerType.ArrowClosed, width: 18, height: 18 },
    style: { strokeWidth: 2 },
  }));
}

function serializeGraph(nodes: FlowNode[], edges: Edge[]): BoardGraph {
  return {
    nodes: nodes.map((n) => ({
      id: n.id,
      type: n.data.kind === "note" ? "note" : "system",
      position: { x: Math.round(n.position.x), y: Math.round(n.position.y) },
      data: {
        kind: n.data.kind,
        label: n.data.label.trim() || "Component",
        ...(n.data.note !== undefined ? { note: n.data.note } : {}),
        ...(n.data.replicas !== undefined ? { replicas: n.data.replicas } : {}),
        ...(n.data.shards !== undefined ? { shards: n.data.shards } : {}),
      },
    })),
    edges: edges.map((e) => ({
      id: e.id,
      source: e.source,
      target: e.target,
      ...(typeof e.label === "string" && e.label.trim() ? { label: e.label.trim() } : {}),
      ...(e.animated ? { animated: true } : {}),
    })),
  };
}

interface BoardCanvasInnerProps {
  boardId: string;
  initialTitle: string;
  initialGraph: BoardGraph;
  initialIsPublic: boolean;
  initialShareSlug: string | null;
  readOnly?: boolean;
  ownerName?: string;
  headerAction?: React.ReactNode;
}

function BoardCanvasInner({
  boardId,
  initialTitle,
  initialGraph,
  initialIsPublic,
  initialShareSlug,
  readOnly = false,
  ownerName,
  headerAction,
}: BoardCanvasInnerProps) {
  const router = useRouter();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const { screenToFlowPosition } = useReactFlow();

  const [title, setTitle] = useState(initialTitle);
  const [nodes, setNodes, onNodesChange] = useNodesState<FlowNode>(toFlowNodes(initialGraph.nodes));
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>(toFlowEdges(initialGraph.edges));

  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null);
  const [connectMode, setConnectMode] = useState(false);
  const [connectSourceId, setConnectSourceId] = useState<string | null>(null);

  const [showPalette, setShowPalette] = useState(false);
  const [showReview, setShowReview] = useState(true);
  const [showShare, setShowShare] = useState(false);

  const [isPublic, setIsPublic] = useState(initialIsPublic);
  const [shareSlug, setShareSlug] = useState(initialShareSlug);

  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [serverFeedback, setServerFeedback] = useState<string | null>(null);

  const currentGraph = useMemo(() => serializeGraph(nodes, edges), [nodes, edges]);
  const review = useMemo(() => reviewBoardDesign(currentGraph), [currentGraph]);
  const selectedNode = useMemo(
    () => nodes.find((n) => n.id === selectedNodeId) ?? null,
    [nodes, selectedNodeId]
  );

  const addNodeAt = useCallback(
    (kind: BoardComponentKind, position: { x: number; y: number }) => {
      if (readOnly) return;
      const meta = COMPONENT_META_MAP[kind];
      const id = `${kind}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`;
      const newNode: FlowNode = {
        id,
        type: kind === "note" ? "note" : "system",
        position,
        data: {
          kind,
          label: meta.label,
          ...(kind === "note" ? { note: "Write assumptions or tradeoffs here." } : {}),
          ...(kind === "sql_db" || kind === "nosql_store" ? { replicas: 1, shards: 1 } : {}),
        },
      };
      setNodes((nds) => [...nds, newNode]);
      setSelectedNodeId(id);
      setSelectedEdgeId(null);
      setShowPalette(false);
    },
    [readOnly, setNodes]
  );

  const handleAddFromButton = useCallback(
    (kind: BoardComponentKind) => {
      const offset = (nodes.length % 6) * 32;
      addNodeAt(kind, { x: 180 + offset, y: 120 + offset });
    },
    [addNodeAt, nodes.length]
  );

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
  }, []);

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();
      if (readOnly) return;
      const kind = event.dataTransfer.getData("application/designdojo-node") as BoardComponentKind;
      if (!kind || !COMPONENT_META_MAP[kind]) return;
      const position = screenToFlowPosition({ x: event.clientX, y: event.clientY });
      addNodeAt(kind, position);
    },
    [addNodeAt, readOnly, screenToFlowPosition]
  );

  const connectNodes = useCallback(
    (source: string, target: string) => {
      if (source === target) return;
      const id = `e-${source}-${target}`;
      setEdges((eds) => {
        if (eds.some((e) => e.source === source && e.target === target)) return eds;
        return addEdge(
          {
            id,
            source,
            target,
            markerEnd: { type: MarkerType.ArrowClosed, width: 18, height: 18 },
            style: { strokeWidth: 2 },
          },
          eds
        );
      });
    },
    [setEdges]
  );

  const onConnect = useCallback(
    (params: Connection) => {
      if (readOnly || !params.source || !params.target) return;
      connectNodes(params.source, params.target);
    },
    [connectNodes, readOnly]
  );

  const onNodeClick = useCallback(
    (_event: React.MouseEvent, node: FlowNode) => {
      if (!readOnly && connectMode && node.data.kind !== "note") {
        if (!connectSourceId) {
          setConnectSourceId(node.id);
          setSaveMessage(`Connect mode: selected "${node.data.label}". Now click a target node.`);
          return;
        }
        if (connectSourceId !== node.id) {
          connectNodes(connectSourceId, node.id);
          setSaveMessage("Arrow connected.");
        }
        setConnectSourceId(null);
        setConnectMode(false);
        return;
      }
      setSelectedNodeId(node.id);
      setSelectedEdgeId(null);
    },
    [connectMode, connectNodes, connectSourceId, readOnly]
  );

  const onEdgeClick = useCallback((_event: React.MouseEvent, edge: Edge) => {
    setSelectedEdgeId(edge.id);
    setSelectedNodeId(null);
  }, []);

  const handleUpdateNode = useCallback(
    (nodeId: string, patch: Partial<BoardNodeData>) => {
      setNodes((nds) =>
        nds.map((n) => (n.id === nodeId ? { ...n, data: { ...n.data, ...patch } } : n))
      );
    },
    [setNodes]
  );

  const handleDeleteNode = useCallback(
    (nodeId: string) => {
      setNodes((nds) => nds.filter((n) => n.id !== nodeId));
      setEdges((eds) => eds.filter((e) => e.source !== nodeId && e.target !== nodeId));
      setSelectedNodeId(null);
    },
    [setEdges, setNodes]
  );

  const handleDeleteSelectedEdge = useCallback(() => {
    if (!selectedEdgeId) return;
    setEdges((eds) => eds.filter((e) => e.id !== selectedEdgeId));
    setSelectedEdgeId(null);
  }, [selectedEdgeId, setEdges]);

  async function handleSave() {
    if (readOnly) return;
    setSaving(true);
    setSaveMessage(null);
    try {
      const res = await fetch(`/api/boards/${boardId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim() || "Untitled Architecture",
          graph: currentGraph,
        }),
      });
      if (!res.ok) {
        setSaveMessage("Failed to save board.");
        return;
      }
      setSaveMessage("Saved!");
      setTimeout(() => setSaveMessage(null), 2500);
    } catch {
      setSaveMessage("Network error while saving.");
    } finally {
      setSaving(false);
    }
  }

  async function handleVerifyServer() {
    if (readOnly) return;
    setVerifying(true);
    setServerFeedback(null);
    try {
      const res = await fetch(`/api/boards/${boardId}/review`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ graph: currentGraph }),
      });
      const json = (await res.json()) as {
        data?: {
          review: { allPassed: boolean; passedCount: number; totalCount: number };
          xp: { awarded: boolean; xpAdded: number; progress: { xp: number; level: number } } | null;
        };
        error?: string;
      };
      if (!res.ok || !json.data) {
        setServerFeedback(json.error ?? "Review verification failed.");
        return;
      }
      if (json.data.xp?.awarded) {
        setServerFeedback(
          `+${json.data.xp.xpAdded} XP earned! Total: ${json.data.xp.progress.xp} XP.`
        );
        router.refresh();
      } else if (json.data.review.allPassed) {
        setServerFeedback("All 6 rules verified! (Bonus XP already claimed once.)");
      } else {
        setServerFeedback(
          `Server checked: ${json.data.review.passedCount}/${json.data.review.totalCount} rules passing.`
        );
      }
    } catch {
      setServerFeedback("Network error during review check.");
    } finally {
      setVerifying(false);
    }
  }

  return (
    <div className="mx-auto max-w-[1440px] space-y-3 px-4 py-4 sm:px-6">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-surface p-3">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <Link
            href="/designdojo/board"
            aria-label="Back to boards"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-bg text-fg-muted hover:text-fg"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </Link>

          {readOnly ? (
            <div className="min-w-0">
              <h1 className="truncate text-base font-bold text-fg">{title}</h1>
              {ownerName && (
                <p className="truncate text-xs text-fg-muted">
                  Read-only shared board by {ownerName}
                </p>
              )}
            </div>
          ) : (
            <input
              type="text"
              aria-label="Board title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="min-w-0 flex-1 rounded-lg border border-transparent bg-transparent px-2 py-1 text-base font-bold text-fg hover:border-border focus:border-accent focus:bg-bg"
            />
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!readOnly && (
            <>
              <button
                type="button"
                onClick={() => setShowPalette((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-bg px-2.5 py-1.5 text-xs font-semibold text-fg hover:border-accent lg:hidden"
              >
                <PanelLeft className="h-3.5 w-3.5" aria-hidden="true" />
                Palette
              </button>

              <button
                type="button"
                onClick={() => {
                  setConnectMode((m) => !m);
                  setConnectSourceId(null);
                }}
                aria-pressed={connectMode}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                  connectMode
                    ? "border-accent bg-accent text-accent-fg"
                    : "border-border bg-bg text-fg hover:border-accent"
                }`}
              >
                <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
                Connect
              </button>

              {selectedEdgeId && (
                <button
                  type="button"
                  onClick={handleDeleteSelectedEdge}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-danger/30 bg-danger/10 px-2.5 py-1.5 text-xs font-semibold text-danger hover:bg-danger/20"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Delete Arrow
                </button>
              )}

              <button
                type="button"
                onClick={() => setShowShare(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-bg px-2.5 py-1.5 text-xs font-semibold text-fg hover:border-accent"
              >
                <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                Share
              </button>

              <button
                type="button"
                onClick={() => void handleSave()}
                disabled={saving}
                className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3 py-1.5 text-xs font-semibold text-accent-fg hover:bg-accent-hover disabled:opacity-60"
              >
                {saving ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <Save className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                Save
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => setShowReview((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-bg px-2.5 py-1.5 text-xs font-semibold text-fg hover:border-accent"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            Review {review.passedCount}/{review.totalCount}
          </button>

          {headerAction}
        </div>
      </div>

      {saveMessage && (
        <p
          role="status"
          aria-live="polite"
          className="rounded-lg border border-accent/30 bg-accent/10 px-3 py-1.5 text-xs font-medium text-fg"
        >
          {saveMessage}
        </p>
      )}

      {/* Workspace Grid */}
      <div className="grid gap-3 lg:grid-cols-[220px_1fr_280px]">
        {/* Palette */}
        {!readOnly && (
          <div
            className={`${
              showPalette ? "block" : "hidden"
            } no-scrollbar max-h-[68vh] overflow-y-auto rounded-xl border border-border bg-surface p-3 lg:block`}
          >
            <ComponentPalette onAddComponent={handleAddFromButton} readOnly={readOnly} />
          </div>
        )}

        {/* Canvas */}
        <div
          ref={wrapperRef}
          className={`relative h-[62vh] min-h-[420px] overflow-hidden rounded-xl border border-border bg-surface ${
            readOnly ? "lg:col-span-2" : ""
          }`}
        >
          <ReactFlow
            nodes={nodes}
            edges={edges}
            nodeTypes={nodeTypes}
            onNodesChange={readOnly ? undefined : onNodesChange}
            onEdgesChange={readOnly ? undefined : onEdgesChange}
            onConnect={onConnect}
            onDrop={onDrop}
            onDragOver={onDragOver}
            onNodeClick={onNodeClick}
            onEdgeClick={onEdgeClick}
            onPaneClick={() => {
              setSelectedNodeId(null);
              setSelectedEdgeId(null);
            }}
            nodesDraggable={!readOnly}
            nodesConnectable={!readOnly}
            elementsSelectable
            deleteKeyCode={readOnly ? null : ["Delete", "Backspace"]}
            fitView
            fitViewOptions={{ padding: 0.2 }}
          >
            <Background variant={BackgroundVariant.Dots} gap={18} size={1} />
            <Controls showInteractive={!readOnly} />
            <MiniMap className="!hidden sm:!block" pannable zoomable />
          </ReactFlow>
        </div>

        {/* Right Panel: Inspector + Live Review */}
        <div className={`${showReview || selectedNode ? "space-y-3" : "hidden"} lg:block lg:space-y-3`}>
          {selectedNode && (
            <NodeInspector
              nodeId={selectedNode.id}
              data={selectedNode.data}
              onUpdate={handleUpdateNode}
              onDelete={handleDeleteNode}
              onStartConnectFrom={(id) => {
                setConnectMode(true);
                setConnectSourceId(id);
                setSaveMessage(
                  `Connect mode: click any target node to draw an arrow from "${selectedNode.data.label}".`
                );
              }}
              onClose={() => setSelectedNodeId(null)}
              readOnly={readOnly}
            />
          )}

          {showReview && (
            <div className="no-scrollbar max-h-[62vh] overflow-y-auto rounded-xl border border-border bg-surface p-3">
              <ReviewPanel
                review={review}
                onVerifyServer={readOnly ? undefined : () => void handleVerifyServer()}
                verifying={verifying}
                serverFeedback={serverFeedback}
                readOnly={readOnly}
              />
            </div>
          )}
        </div>
      </div>

      {showShare && (
        <ShareDialog
          boardId={boardId}
          initialIsPublic={isPublic}
          initialShareSlug={shareSlug}
          onShareChange={(nextPublic, nextSlug) => {
            setIsPublic(nextPublic);
            setShareSlug(nextSlug);
          }}
          onClose={() => setShowShare(false)}
        />
      )}
    </div>
  );
}

export function BoardCanvas(props: BoardCanvasInnerProps) {
  return (
    <ReactFlowProvider>
      <BoardCanvasInner {...props} />
    </ReactFlowProvider>
  );
}
