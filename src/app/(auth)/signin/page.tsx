import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/auth";
import { isDevAuthEnabled } from "@/lib/config/env";
import { SignInForm } from "@/components/auth/signin-form";

export const metadata: Metadata = {
  title: "Sign in",
};

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string }>;
}) {
  const session = await auth();
  const params = await searchParams;
  const rawCallback = params.callbackUrl ?? "/learn";
  const safeCallback = rawCallback.startsWith("/") ? rawCallback : "/learn";

  if (session?.user?.id) {
    redirect(safeCallback);
  }

  return (
    <div className="mx-auto max-w-md py-10">
      <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-8">
        <div className="mb-6 space-y-1 text-center">
          <h1 className="text-2xl font-bold text-fg">Sign in to DesignDojo</h1>
          <p className="text-sm text-fg-muted">
            Track your XP, streaks, saved HLD boards, and badges.
          </p>
        </div>

        <SignInForm
          hasGoogle={Boolean(process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET)}
          hasGitHub={Boolean(process.env.AUTH_GITHUB_ID && process.env.AUTH_GITHUB_SECRET)}
          hasDevAuth={isDevAuthEnabled()}
          callbackUrl={safeCallback}
        />
      </div>
    </div>
  );
}
