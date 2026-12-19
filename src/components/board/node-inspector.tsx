"use client";

import { Link2, Trash2, X } from "lucide-react";
import { PRIMARY_DB_KINDS, type BoardNodeData } from "@/domain/board/types";

interface NodeInspectorProps {
  nodeId: string;
  data: BoardNodeData;
  onUpdate: (nodeId: string, patch: Partial<BoardNodeData>) => void;
  onDelete: (nodeId: string) => void;
  onStartConnectFrom: (nodeId: string) => void;
  onClose: () => void;
  readOnly?: boolean;
}

export function NodeInspector({
  nodeId,
  data,
  onUpdate,
  onDelete,
  onStartConnectFrom,
  onClose,
  readOnly,
}: NodeInspectorProps) {
  const isDb = PRIMARY_DB_KINDS.has(data.kind);
  const isNote = data.kind === "note";

  return (
    <section
      aria-label="Selected component properties"
      className="space-y-3 rounded-xl border border-border bg-surface p-3"
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-xs font-bold uppercase tracking-wider text-fg-muted">Inspector</h3>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close inspector"
          className="rounded p-1 text-fg-muted hover:bg-surface-muted hover:text-fg"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      <div className="space-y-1">
        <label htmlFor="node-label" className="block text-xs font-medium text-fg">
          Label
        </label>
        <input
          id="node-label"
          type="text"
          maxLength={80}
          disabled={readOnly}
          value={data.label}
          onChange={(e) => onUpdate(nodeId, { label: e.target.value })}
          className="w-full rounded-lg border border-border bg-bg px-2.5 py-1.5 text-xs text-fg disabled:opacity-60"
        />
      </div>

      {isDb && (
        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-1">
            <label htmlFor="node-replicas" className="block text-xs font-medium text-fg">
              Replicas
            </label>
            <input
              id="node-replicas"
              type="number"
              min={1}
              max={100}
              disabled={readOnly}
              value={data.replicas ?? 1}
              onChange={(e) =>
                onUpdate(nodeId, {
                  replicas: Math.max(1, Math.min(100, Number(e.target.value) || 1)),
                })
              }
              className="w-full rounded-lg border border-border bg-bg px-2.5 py-1.5 text-xs text-fg disabled:opacity-60"
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="node-shards" className="block text-xs font-medium text-fg">
              Shards
            </label>
            <input
              id="node-shards"
              type="number"
              min={1}
              max={1000}
              disabled={readOnly}
              value={data.shards ?? 1}
              onChange={(e) =>
                onUpdate(nodeId, {
                  shards: Math.max(1, Math.min(1000, Number(e.target.value) || 1)),
                })
              }
              className="w-full rounded-lg border border-border bg-bg px-2.5 py-1.5 text-xs text-fg disabled:opacity-60"
            />
          </div>
        </div>
      )}

      {isNote && (
        <div className="space-y-1">
          <label htmlFor="node-note" className="block text-xs font-medium text-fg">
            Note text
          </label>
          <textarea
            id="node-note"
            rows={4}
            maxLength={500}
            disabled={readOnly}
            value={data.note ?? ""}
            onChange={(e) => onUpdate(nodeId, { note: e.target.value })}
            className="w-full rounded-lg border border-border bg-bg px-2.5 py-1.5 text-xs text-fg disabled:opacity-60"
          />
        </div>
      )}

      {!readOnly && (
        <div className="flex flex-wrap gap-2 pt-1">
          {!isNote && (
            <button
              type="button"
              onClick={() => onStartConnectFrom(nodeId)}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-border bg-surface-muted px-2.5 py-1.5 text-xs font-semibold text-fg hover:border-accent"
            >
              <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
              Connect from here
            </button>
          )}
          <button
            type="button"
            onClick={() => onDelete(nodeId)}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-danger/30 bg-danger/10 px-2.5 py-1.5 text-xs font-semibold text-danger hover:bg-danger/20"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            Delete
          </button>
        </div>
      )}
    </section>
  );
}
