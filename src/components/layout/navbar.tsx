"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import {
  Blocks,
  Flame,
  LogOut,
  Menu,
  Sparkles,
  X,
} from "lucide-react";
import { ThemeToggle } from "@/components/layout/theme-toggle";

interface NavStats {
  xp: number;
  level: number;
  streak: number;
}

const NAV_LINKS = [
  { href: "/learn", label: "Learn" },
  { href: "/board", label: "HLD Board" },
  { href: "/dojo", label: "Dojo" },
  { href: "/leaderboard", label: "Leaderboard" },
];

export function Navbar({ initialStats }: { initialStats: NavStats | null }) {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isAuthenticated = status === "authenticated" && Boolean(session?.user);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-bg/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4">
        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="flex items-center gap-2.5 font-semibold tracking-tight text-fg"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-orange-300">
              <Blocks className="h-4 w-4" aria-hidden="true" />
            </span>
            <span>DesignDojo</span>
          </Link>

          <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
            {NAV_LINKS.map((link) => {
              const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    active
                      ? "bg-white/[0.07] text-fg"
                      : "text-fg-muted hover:bg-white/[0.04] hover:text-fg"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          {isAuthenticated && initialStats && (
            <Link
              href="/progress"
              aria-label={`Level ${initialStats.level}, ${initialStats.xp} XP, ${initialStats.streak} day streak`}
              className="hidden items-center gap-2 rounded-full border border-border bg-surface-muted px-3 py-1 text-xs font-semibold text-fg sm:inline-flex"
            >
              <span className="inline-flex items-center gap-1 text-accent">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                {initialStats.xp} XP
              </span>
              <span className="text-border">|</span>
              <span>Lv {initialStats.level}</span>
              <span className="text-border">|</span>
              <span className="inline-flex items-center gap-1 text-warning">
                <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                {initialStats.streak}
              </span>
            </Link>
          )}

          <ThemeToggle />

          {isAuthenticated ? (
            <button
              type="button"
              onClick={() => void signOut({ callbackUrl: "/" })}
              className="hidden items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-2 text-xs font-medium text-fg-muted transition-colors hover:bg-surface-muted hover:text-fg md:inline-flex"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              Sign out
            </button>
          ) : (
            <Link
              href="/signin"
              className="hidden rounded-lg bg-accent px-3.5 py-2 text-sm font-medium text-accent-fg transition-colors hover:bg-accent-hover md:inline-flex"
            >
              Sign in
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface text-fg md:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          id="mobile-nav"
          aria-label="Mobile"
          className="border-t border-border bg-surface px-4 pb-4 pt-2 md:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => {
              const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-lg px-3 py-2.5 text-sm font-medium ${
                    active ? "bg-surface-muted text-fg" : "text-fg-muted hover:bg-surface-muted"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
            {isAuthenticated ? (
              <>
                <Link
                  href="/progress"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-sm font-medium text-fg-muted hover:bg-surface-muted"
                >
                  Progress {initialStats ? `(${initialStats.xp} XP · Lv ${initialStats.level})` : ""}
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    void signOut({ callbackUrl: "/" });
                  }}
                  className="mt-1 rounded-lg border border-border px-3 py-2.5 text-left text-sm font-medium text-fg-muted hover:bg-surface-muted"
                >
                  Sign out
                </button>
              </>
            ) : (
              <Link
                href="/signin"
                onClick={() => setMobileOpen(false)}
                className="mt-2 rounded-lg bg-accent px-3 py-2.5 text-center text-sm font-medium text-accent-fg"
              >
                Sign in
              </Link>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
