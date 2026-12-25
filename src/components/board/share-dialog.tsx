"use client";

import { useState } from "react";
import { Check, Copy, ExternalLink, Globe, Loader2, Lock, X } from "lucide-react";

interface ShareDialogProps {
  boardId: string;
  initialIsPublic: boolean;
  initialShareSlug: string | null;
  onShareChange: (isPublic: boolean, shareSlug: string | null) => void;
  onClose: () => void;
}

export function ShareDialog({
  boardId,
  initialIsPublic,
  initialShareSlug,
  onShareChange,
  onClose,
}: ShareDialogProps) {
  const [isPublic, setIsPublic] = useState(initialIsPublic);
  const [shareSlug, setShareSlug] = useState(initialShareSlug);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const shareUrl =
    typeof window !== "undefined" && shareSlug
      ? `${window.location.origin}/designdojo/board/share/${shareSlug}`
      : shareSlug
      ? `/designdojo/board/share/${shareSlug}`
      : "";

  async function togglePublic() {
    setLoading(true);
    setError(null);
    try {
      const next = !isPublic;
      const res = await fetch(`/api/boards/${boardId}/share`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublic: next }),
      });
      const json = (await res.json()) as {
        data?: { isPublic: boolean; shareSlug: string | null };
        error?: string;
      };
      if (!res.ok || !json.data) {
        setError(json.error ?? "Could not update sharing settings.");
        return;
      }
      setIsPublic(json.data.isPublic);
      setShareSlug(json.data.shareSlug);
      onShareChange(json.data.isPublic, json.data.shareSlug);
    } catch {
      setError("Network error while updating sharing.");
    } finally {
      setLoading(false);
    }
  }

  async function copyLink() {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-dialog-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
    >
      <div className="w-full max-w-md space-y-4 rounded-2xl border border-border bg-surface p-6 shadow-xl">
        <div className="flex items-center justify-between gap-2">
          <h2 id="share-dialog-title" className="text-lg font-bold text-fg">
            Share Board
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close share dialog"
            className="rounded-lg p-1 text-fg-muted hover:bg-surface-muted hover:text-fg"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => void togglePublic()}
          disabled={loading}
          className="flex w-full items-center justify-between gap-3 rounded-xl border border-border bg-surface-muted/60 p-3.5 text-left transition-colors hover:border-accent"
        >
          <div className="flex items-center gap-3">
            {isPublic ? (
              <Globe className="h-5 w-5 text-success" aria-hidden="true" />
            ) : (
              <Lock className="h-5 w-5 text-fg-muted" aria-hidden="true" />
            )}
            <div>
              <p className="text-sm font-semibold text-fg">
                {isPublic ? "Public read-only link enabled" : "Private board"}
              </p>
              <p className="text-xs text-fg-muted">
                {isPublic
                  ? "Anyone with the link can view and fork a copy."
                  : "Enable to generate a shareable link."}
              </p>
            </div>
          </div>
          {loading && <Loader2 className="h-4 w-4 animate-spin text-accent" aria-hidden="true" />}
        </button>

        {isPublic && shareSlug && (
          <div className="space-y-2">
            <label htmlFor="share-link-input" className="block text-xs font-semibold text-fg-muted">
              Shareable link
            </label>
            <div className="flex gap-2">
              <input
                id="share-link-input"
                type="text"
                readOnly
                value={shareUrl}
                className="min-w-0 flex-1 rounded-lg border border-border bg-bg px-3 py-2 text-xs text-fg"
              />
              <button
                type="button"
                onClick={() => void copyLink()}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-2 text-xs font-semibold text-fg hover:bg-surface-muted"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-success" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
            <a
              href={`/designdojo/board/share/${shareSlug}`}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:underline"
            >
              Open shared view
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        )}

        {error && (
          <p role="alert" className="rounded-lg bg-danger/10 p-2.5 text-xs text-danger">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
