"use client";

import { memo } from "react";
import { Handle, Position, type Node, type NodeProps } from "@xyflow/react";
import {
  COMPONENT_META_MAP,
  PRIMARY_DB_KINDS,
  type BoardNodeData,
} from "@/domain/board/types";
import { ComponentIcon, getComponentBadgeClasses } from "@/components/board/component-icon";

export type SystemFlowNode = Node<BoardNodeData, "system">;

function SystemNodeComponent({ data, selected }: NodeProps<SystemFlowNode>) {
  const meta = COMPONENT_META_MAP[data.kind];
  const isDb = PRIMARY_DB_KINDS.has(data.kind);
  const replicas = data.replicas ?? 1;
  const shards = data.shards ?? 1;

  return (
    <div
      className={`min-w-[155px] rounded-xl border-2 bg-surface px-3 py-2.5 shadow-sm transition-colors ${
        selected ? "border-accent shadow-md" : "border-border hover:border-accent/60"
      }`}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="!h-3 !w-3 !border-2 !border-surface !bg-accent"
      />

      <div className="flex items-center gap-2.5">
        <span
          className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${getComponentBadgeClasses(
            data.kind
          )}`}
        >
          <ComponentIcon kind={data.kind} className="h-4 w-4" />
        </span>
        <div className="min-w-0">
          <p className="truncate text-xs font-bold text-fg">{data.label}</p>
          <p className="truncate text-[10px] font-medium uppercase tracking-wider text-fg-muted">
            {meta?.shortLabel ?? data.kind}
          </p>
        </div>
      </div>

      {isDb && (replicas > 1 || shards > 1) && (
        <div className="mt-2 flex flex-wrap gap-1 border-t border-border pt-1.5 text-[10px] font-semibold">
          {replicas > 1 && (
            <span className="rounded bg-success/15 px-1.5 py-0.5 text-success">
              {replicas}× replicas
            </span>
          )}
          {shards > 1 && (
            <span className="rounded bg-accent/15 px-1.5 py-0.5 text-accent">
              {shards} shards
            </span>
          )}
        </div>
      )}

      <Handle
        type="source"
        position={Position.Right}
        className="!h-3 !w-3 !border-2 !border-surface !bg-accent"
      />
    </div>
  );
}

export const SystemNode = memo(SystemNodeComponent);
