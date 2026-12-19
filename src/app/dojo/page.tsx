import type { Metadata } from "next";
import { Swords } from "lucide-react";

export const metadata: Metadata = {
  title: "LLD Dojo",
};

export default function DojoPlaceholderPage() {
  return (
    <div className="mx-auto max-w-xl rounded-2xl border border-dashed border-border bg-surface p-8 text-center">
      <Swords className="mx-auto mb-3 h-10 w-10 text-accent" aria-hidden="true" />
      <h1 className="text-2xl font-bold text-fg">LLD Dojo</h1>
      <p className="mt-2 text-sm text-fg-muted">
        Coming in <strong>Phase 3</strong> (pattern-spotting quiz &amp; Parking Lot class-design
        drill) and <strong>Phase 4</strong> (Monaco refactor challenges with sandboxed tests).
      </p>
    </div>
  );
}
