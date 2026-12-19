"use client";

import { Plus } from "lucide-react";
import { COMPONENT_CATALOG, type BoardComponentKind } from "@/domain/board/types";
import { ComponentIcon, getComponentBadgeClasses } from "@/components/board/component-icon";

interface PaletteProps {
  onAddComponent: (kind: BoardComponentKind) => void;
  readOnly?: boolean;
}

const CATEGORIES = ["Edge", "Compute", "Data", "Async", "Annotation"] as const;

export function ComponentPalette({ onAddComponent, readOnly }: PaletteProps) {
  function handleDragStart(event: React.DragEvent, kind: BoardComponentKind) {
    event.dataTransfer.setData("application/designdojo-node", kind);
    event.dataTransfer.effectAllowed = "move";
  }

  return (
    <aside aria-label="Component palette" className="space-y-4">
      <div className="space-y-1">
        <h2 className="text-xs font-bold uppercase tracking-wider text-fg-muted">Components</h2>
        <p className="text-[11px] text-fg-muted">
          Drag onto canvas or click to add with keyboard.
        </p>
      </div>

      {CATEGORIES.map((category) => {
        const items = COMPONENT_CATALOG.filter((c) => c.category === category);
        return (
          <div key={category} className="space-y-1.5">
            <h3 className="text-[10px] font-bold uppercase tracking-wider text-fg-muted">
              {category}
            </h3>
            <ul className="space-y-1">
              {items.map((item) => (
                <li key={item.kind}>
                  <button
                    type="button"
                    draggable={!readOnly}
                    disabled={readOnly}
                    onDragStart={(e) => handleDragStart(e, item.kind)}
                    onClick={() => onAddComponent(item.kind)}
                    className="flex w-full items-center gap-2.5 rounded-lg border border-border bg-surface px-2.5 py-2 text-left transition-colors hover:border-accent hover:bg-surface-muted disabled:opacity-50"
                  >
                    <span
                      className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md ${getComponentBadgeClasses(
                        item.kind
                      )}`}
                    >
                      <ComponentIcon kind={item.kind} className="h-3.5 w-3.5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-fg">{item.label}</p>
                      <p className="truncate text-[10px] text-fg-muted">{item.description}</p>
                    </div>
                    <Plus className="h-3.5 w-3.5 shrink-0 text-fg-muted" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </aside>
  );
}
