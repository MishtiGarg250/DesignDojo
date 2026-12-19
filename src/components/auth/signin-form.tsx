"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { Github, Mail, Terminal } from "lucide-react";

interface SignInFormProps {
  hasGoogle: boolean;
  hasGitHub: boolean;
  hasDevAuth: boolean;
  callbackUrl: string;
}

export function SignInForm({ hasGoogle, hasGitHub, hasDevAuth, callbackUrl }: SignInFormProps) {
  const [email, setEmail] = useState("demo@designdojo.dev");
  const [name, setName] = useState("Demo Learner");
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleOAuth(provider: "google" | "github") {
    setError(null);
    setLoading(provider);
    await signIn(provider, { callbackUrl });
  }

  async function handleDevLogin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading("dev-demo");
    const result = await signIn("dev-demo", {
      email,
      name,
      redirect: false,
      callbackUrl,
    });
    if (result?.error) {
      setError("Could not sign in with the dev demo account. Is Postgres running?");
      setLoading(null);
      return;
    }
    window.location.assign(callbackUrl);
  }

  return (
    <div className="space-y-4">
      {hasGoogle && (
        <button
          type="button"
          disabled={loading !== null}
          onClick={() => void handleOAuth("google")}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-border bg-surface px-4 py-2.5 text-sm font-semibold text-fg transition-colors hover:bg-surface-muted disabled:opacity-60"
        >
          <Mail className="h-4 w-4" aria-hidden="true" />
          {loading === "google" ? "Redirecting…" : "Continue with Google"}
        </button>
      )}

      {hasGitHub && (
        <button
          type="button"
          disabled={loading !== null}
          onClick={() => void handleOAuth("github")}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-border bg-surface px-4 py-2.5 text-sm font-semibold text-fg transition-colors hover:bg-surface-muted disabled:opacity-60"
        >
          <Github className="h-4 w-4" aria-hidden="true" />
          {loading === "github" ? "Redirecting…" : "Continue with GitHub"}
        </button>
      )}

      {!hasGoogle && !hasGitHub && !hasDevAuth && (
        <p className="rounded-lg border border-warning/40 bg-warning/10 p-3 text-sm text-fg">
          No authentication providers are configured. Set Google/GitHub OAuth keys in{" "}
          <code>.env</code>.
        </p>
      )}

      {hasDevAuth && (
        <form
          onSubmit={handleDevLogin}
          className="space-y-3 rounded-xl border border-dashed border-accent/50 bg-surface-muted/60 p-4"
        >
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-accent">
            <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
            Dev-only Demo Sign-In
          </div>
          <p className="text-xs text-fg-muted">
            Only available when <code>NODE_ENV !== &quot;production&quot;</code>. Creates or signs
            into a local Postgres user without OAuth keys.
          </p>
          <div className="space-y-2">
            <label className="block text-xs font-medium text-fg" htmlFor="demo-name">
              Display name
            </label>
            <input
              id="demo-name"
              name="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-fg"
              required
            />
          </div>
          <div className="space-y-2">
            <label className="block text-xs font-medium text-fg" htmlFor="demo-email">
              Email
            </label>
            <input
              id="demo-email"
              name="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-fg"
              required
            />
          </div>
          <button
            type="submit"
            disabled={loading !== null}
            className="w-full rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-accent-fg transition-colors hover:bg-accent-hover disabled:opacity-60"
          >
            {loading === "dev-demo" ? "Signing in…" : "Sign in as Demo Learner"}
          </button>
        </form>
      )}

      {error && (
        <p role="alert" className="rounded-lg border border-danger/40 bg-danger/10 p-3 text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
