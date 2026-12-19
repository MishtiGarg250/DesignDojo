"use client";

import { memo } from "react";
import type { Node, NodeProps } from "@xyflow/react";
import { StickyNote } from "lucide-react";
import type { BoardNodeData } from "@/domain/board/types";

export type NoteFlowNode = Node<BoardNodeData, "note">;

function NoteNodeComponent({ data, selected }: NodeProps<NoteFlowNode>) {
  return (
    <div
      className={`w-[200px] rounded-xl border-2 p-3 shadow-sm transition-colors ${
        selected
          ? "border-warning bg-amber-100/95 dark:bg-amber-950/90"
          : "border-amber-300/80 bg-amber-50/95 dark:border-amber-700/80 dark:bg-amber-950/70"
      }`}
    >
      <div className="mb-1 flex items-center gap-1.5 text-xs font-bold text-amber-900 dark:text-amber-200">
        <StickyNote className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span className="truncate">{data.label}</span>
      </div>
      <p className="whitespace-pre-wrap text-[11px] leading-relaxed text-amber-950/85 dark:text-amber-100/85">
        {data.note?.trim() || "Click to edit note…"}
      </p>
    </div>
  );
}

export const NoteNode = memo(NoteNodeComponent);
