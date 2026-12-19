"use client";

import { CheckCircle2, Loader2, ShieldCheck, XCircle } from "lucide-react";
import type { DesignReviewResult } from "@/domain/board/design-review";

interface ReviewPanelProps {
  review: DesignReviewResult;
  onVerifyServer?: () => void;
  verifying?: boolean;
  serverFeedback?: string | null;
  readOnly?: boolean;
}

export function ReviewPanel({
  review,
  onVerifyServer,
  verifying,
  serverFeedback,
  readOnly,
}: ReviewPanelProps) {
  return (
    <section aria-label="Design review panel" className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-accent" aria-hidden="true" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-fg-muted">
            Design Review
          </h2>
        </div>
        <span
          data-testid="review-score"
          className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
            review.allPassed
              ? "bg-success/15 text-success"
              : "bg-warning/15 text-warning"
          }`}
        >
          {review.passedCount} / {review.totalCount}
        </span>
      </div>

      <ul className="space-y-2">
        {review.rules.map((rule) => (
          <li
            key={rule.id}
            data-testid={`review-rule-${rule.id}`}
            data-status={rule.status}
            className={`rounded-lg border p-2.5 ${
              rule.status === "pass"
                ? "border-success/30 bg-success/5"
                : "border-danger/30 bg-danger/5"
            }`}
          >
            <div className="flex items-start gap-2">
              {rule.status === "pass" ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden="true" />
              ) : (
                <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-danger" aria-hidden="true" />
              )}
              <div className="min-w-0 space-y-0.5">
                <p className="text-xs font-semibold text-fg">{rule.title}</p>
                <p className="text-[11px] leading-snug text-fg-muted">{rule.message}</p>
              </div>
            </div>
          </li>
        ))}
      </ul>

      {!readOnly && onVerifyServer && (
        <div className="space-y-2 pt-1">
          <button
            type="button"
            disabled={!review.allPassed || verifying}
            onClick={onVerifyServer}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-3 py-2 text-xs font-semibold text-accent-fg transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50"
          >
            {verifying ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                Verifying…
              </>
            ) : (
              "Claim Review Bonus (+25 XP)"
            )}
          </button>
          {serverFeedback && (
            <p
              role="status"
              aria-live="polite"
              className="rounded-lg border border-success/30 bg-success/10 px-2.5 py-2 text-xs font-medium text-fg"
            >
              {serverFeedback}
            </p>
          )}
        </div>
      )}
    </section>
  );
}
