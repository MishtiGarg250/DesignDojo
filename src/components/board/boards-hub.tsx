"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Globe, Loader2, Network, Plus, Trash2 } from "lucide-react";

interface TemplateCard {
  key: string;
  title: string;
  description: string;
  difficulty: string;
}

interface BoardListItem {
  id: string;
  title: string;
  description: string | null;
  templateKey: string | null;
  isPublic: boolean;
  shareSlug: string | null;
  nodeCount: number;
  edgeCount: number;
  updatedAt: string;
}

interface BoardsHubProps {
  templates: TemplateCard[];
  initialBoards: BoardListItem[];
  isAuthenticated: boolean;
}

export function BoardsHub({ templates, initialBoards, isAuthenticated }: BoardsHubProps) {
  const router = useRouter();
  const [boards, setBoards] = useState(initialBoards);
  const [creating, setCreating] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleCreate(templateKey?: string) {
    if (!isAuthenticated) {
      router.push("/signin?redirect_url=/designdojo/board");
      return;
    }

    setCreating(templateKey ?? "blank");
    setError(null);
    try {
      const res = await fetch("/api/boards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(templateKey ? { templateKey } : { title: "Untitled Architecture" }),
      });
      const json = (await res.json()) as { data?: { id: string }; error?: string };
      if (!res.ok || !json.data) {
        setError(json.error ?? "Could not create board.");
        setCreating(null);
        return;
      }
      router.push(`/designdojo/board/${json.data.id}`);
    } catch {
      setError("Network error while creating board.");
      setCreating(null);
    }
  }

  async function handleDelete(boardId: string) {
    try {
      const res = await fetch(`/api/boards/${boardId}`, { method: "DELETE" });
      if (res.ok) {
        setBoards((prev) => prev.filter((b) => b.id !== boardId));
      }
    } catch {
      setError("Could not delete board.");
    }
  }

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-extrabold tracking-tight text-fg">HLD Architecture Board</h1>
          <p className="max-w-2xl text-sm text-fg-muted sm:text-base">
            Drag system components, connect arrows, inspect replicas &amp; shards, and pass all 6
            live design review rules.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void handleCreate()}
          disabled={creating !== null}
          className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-accent-fg transition-colors hover:bg-accent-hover disabled:opacity-60"
        >
          {creating === "blank" ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Plus className="h-4 w-4" aria-hidden="true" />
          )}
          New Blank Board
        </button>
      </div>

      {error && (
        <p role="alert" className="rounded-lg border border-danger/40 bg-danger/10 p-3 text-sm text-danger">
          {error}
        </p>
      )}

      {/* Templates */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-fg">Starter Templates</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {templates.map((template) => (
            <div
              key={template.key}
              className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-surface p-5"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-accent/10 text-accent">
                    <Network className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="rounded-full bg-surface-muted px-2.5 py-0.5 text-xs font-semibold text-fg-muted">
                    {template.difficulty}
                  </span>
                </div>
                <h3 className="text-base font-bold text-fg">{template.title}</h3>
                <p className="text-xs leading-relaxed text-fg-muted">{template.description}</p>
              </div>
              <button
                type="button"
                disabled={creating !== null}
                onClick={() => void handleCreate(template.key)}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-border bg-surface-muted px-3 py-2 text-xs font-semibold text-fg transition-colors hover:border-accent hover:text-accent disabled:opacity-60"
              >
                {creating === template.key && (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                )}
                Use {template.title} Template
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Saved Boards */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-fg">My Saved Boards</h2>
        {!isAuthenticated ? (
          <div className="rounded-xl border border-dashed border-border bg-surface p-6 text-center">
            <p className="text-sm text-fg-muted">
              Sign in to save boards, generate shareable links, and claim the +25 XP design review
              bonus.
            </p>
            <Link
              href="/signin?redirect_url=/designdojo/board"
              className="mt-3 inline-flex rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-accent-fg hover:bg-accent-hover"
            >
              Sign in
            </Link>
          </div>
        ) : boards.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border bg-surface p-6 text-center text-sm text-fg-muted">
            No saved boards yet. Start with a template above or create a blank board.
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {boards.map((board) => (
              <div
                key={board.id}
                className="flex flex-col justify-between gap-3 rounded-xl border border-border bg-surface p-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <Link
                      href={`/designdojo/board/${board.id}`}
                      className="truncate text-base font-bold text-fg hover:text-accent"
                    >
                      {board.title}
                    </Link>
                    {board.isPublic && (
                      <span
                        title="Publicly shared"
                        className="inline-flex items-center gap-1 rounded-full bg-success/15 px-2 py-0.5 text-[10px] font-semibold text-success"
                      >
                        <Globe className="h-3 w-3" aria-hidden="true" />
                        Shared
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-fg-muted">
                    {board.nodeCount} components · {board.edgeCount} arrows
                  </p>
                </div>
                <div className="flex items-center justify-between gap-2 border-t border-border pt-2.5">
                  <Link
                    href={`/designdojo/board/${board.id}`}
                    className="text-xs font-semibold text-accent hover:underline"
                  >
                    Open board →
                  </Link>
                  <button
                    type="button"
                    aria-label={`Delete ${board.title}`}
                    onClick={() => void handleDelete(board.id)}
                    className="rounded p-1 text-fg-muted hover:bg-danger/10 hover:text-danger"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
