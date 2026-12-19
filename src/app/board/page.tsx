import type { Metadata } from "next";
import { Network } from "lucide-react";

export const metadata: Metadata = {
  title: "HLD Board",
};

export default function BoardPlaceholderPage() {
  return (
    <div className="mx-auto max-w-xl rounded-2xl border border-dashed border-border bg-surface p-8 text-center">
      <Network className="mx-auto mb-3 h-10 w-10 text-accent" aria-hidden="true" />
      <h1 className="text-2xl font-bold text-fg">HLD Architecture Board</h1>
      <p className="mt-2 text-sm text-fg-muted">
        Coming in <strong>Phase 2</strong>: drag-and-drop React Flow canvas with 11 system design
        components, notes, 3 starter templates, share links, and live 6-rule design review.
      </p>
    </div>
  );
}
