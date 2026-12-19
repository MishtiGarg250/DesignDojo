import { Lightbulb } from "lucide-react";

export function RememberTip({ tip }: { tip: string }) {
  return (
    <aside
      aria-label="Remember tip"
      className="my-6 flex gap-3 rounded-xl border border-accent/30 bg-accent/5 p-4"
    >
      <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-accent/15 text-accent">
        <Lightbulb className="h-4 w-4" aria-hidden="true" />
      </span>
      <div className="space-y-1">
        <p className="text-xs font-bold uppercase tracking-wider text-accent">Remember</p>
        <p className="text-sm leading-relaxed text-fg">{tip}</p>
      </div>
    </aside>
  );
}
