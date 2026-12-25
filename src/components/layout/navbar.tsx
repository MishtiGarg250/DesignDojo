"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { UserButton, useAuth } from "@clerk/nextjs";
import { ArrowRight, ArrowUpRight, Flame, Menu, Sparkles, X } from "lucide-react";
import { PixelPerfectLogo } from "@/components/brand/pixel-perfect-logo";

interface NavStats {
  xp: number;
  level: number;
  streak: number;
}

interface NavLink {
  href: string;
  label: string;
  pill?: boolean;
  /** Match this path only, not the pages below it. */
  exact?: boolean;
  /** Redirects off-site, so it must be a plain anchor that Next.js will not prefetch. */
  external?: boolean;
}

interface NavSection {
  home: string;
  wordmark: [string, string];
  links: NavLink[];
}

const PIXEL_PERFECT: NavSection = {
  home: "/",
  wordmark: ["pixel", "perfect"],
  links: [
    { href: "/designdojo", label: "DesignDojo" },
    { href: "/composecamp", label: "ComposeCamp" },
    { href: "/pixelfi", label: "PixelFi", external: true },
    { href: "/leaderboard", label: "Leaderboard" },
  ],
};

const SERVICES: NavSection[] = [
  {
    home: "/designdojo",
    wordmark: ["design", "dojo"],
    links: [
      { href: "/designdojo/learn", label: "Learn", pill: true },
      { href: "/designdojo/board", label: "HLD Board" },
      { href: "/designdojo/dojo", label: "Dojo" },
      { href: "/designdojo/challenges", label: "Challenges" },
      { href: "/leaderboard", label: "Leaderboard" },
    ],
  },
  {
    home: "/composecamp",
    wordmark: ["compose", "camp"],
    links: [
      { href: "/composecamp", label: "Roadmap", pill: true, exact: true },
      { href: "/composecamp/articles", label: "Articles" },
      { href: "/leaderboard", label: "Leaderboard" },
    ],
  },
];

function isWithin(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

function NavAnchor({
  link,
  active,
  className,
  onClick,
}: {
  link: NavLink;
  active: boolean;
  className: string;
  onClick?: () => void;
}) {
  if (link.external) {
    return (
      <a href={link.href} onClick={onClick} className={`inline-flex items-center gap-1 ${className}`}>
        {link.label}
        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
      </a>
    );
  }
  return (
    <Link href={link.href} onClick={onClick} aria-current={active ? "page" : undefined} className={className}>
      {link.label}
    </Link>
  );
}

export function Navbar({ initialStats }: { initialStats: NavStats | null }) {
  const pathname = usePathname();
  const { isSignedIn } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const section = SERVICES.find((service) => isWithin(pathname, service.home)) ?? PIXEL_PERFECT;
  const [first, second] = section.wordmark;

  return (
    <header className="sticky top-0 z-40 w-full bg-[#ffecdb]/90 backdrop-blur-md">
      <div className="mx-auto flex h-[76px] max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
        {/* The mark always leads to Pixel Perfect; the wordmark leads to the current service */}
        <div className="flex items-center gap-2.5">
          <Link href="/" aria-label="Pixel Perfect home" className="shrink-0 transition-opacity hover:opacity-80">
            <PixelPerfectLogo className="h-9 w-9" outline={14} />
          </Link>
          <Link
            href={section.home}
            className="text-[24px] font-bold tracking-[-0.04em] text-[#141413] transition-opacity hover:opacity-80 sm:text-[26px]"
          >
            {first}
            <span className="font-medium italic">{second}</span>
          </Link>
        </div>

        {/* Right Daydream-style sky-blue rounded container */}
        <div className="hidden items-center gap-1 rounded-full border border-[#141413] bg-[#d0f2ff] py-1.5 pl-2 pr-2 shadow-[0_2px_0_rgba(20,20,19,0.08)] lg:flex">
          <nav aria-label="Primary" className="flex items-center gap-1">
            {section.links.map((link) => {
              const active = link.exact ? pathname === link.href : isWithin(pathname, link.href);
              return (
                <NavAnchor
                  key={link.href}
                  link={link}
                  active={active}
                  className={
                    link.pill
                      ? `rounded-full border border-dashed border-[#141413]/50 px-3.5 py-1.5 text-[13px] font-semibold text-[#141413] transition-colors ${
                          active ? "bg-white/80" : "hover:bg-white/60"
                        }`
                      : `rounded-full px-3 py-1.5 text-[13px] font-semibold text-[#141413]/85 transition-colors ${
                          active ? "bg-white/70 text-[#141413]" : "hover:bg-white/50 hover:text-[#141413]"
                        }`
                  }
                />
              );
            })}
          </nav>

          {isSignedIn ? (
            <>
              {initialStats && (
                <Link
                  href="/progress"
                  aria-label={`Level ${initialStats.level}, ${initialStats.xp} XP, ${initialStats.streak} day streak`}
                  className="ml-1 inline-flex items-center gap-1.5 rounded-full border border-[#141413]/20 bg-white/80 px-2.5 py-1 text-[12px] font-bold text-[#141413]"
                >
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  {initialStats.xp}
                  <span className="text-[#141413]/30">|</span>
                  <Flame className="h-3.5 w-3.5 text-orange-600" aria-hidden="true" />
                  {initialStats.streak}
                </Link>
              )}
              <div className="ml-1 pr-1">
                <UserButton />
              </div>
            </>
          ) : (
            <Link
              href="/signin"
              className="dd-btn-dark ml-1 inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-[13px] font-semibold"
            >
              Sign in <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          )}
        </div>

        {/* Mobile organic sky-blue menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#141413] bg-[#d0f2ff] text-[#141413] lg:hidden"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {mobileOpen && (
        <nav
          id="mobile-nav"
          aria-label="Mobile"
          className="border-y border-[#141413]/15 bg-[#d0f2ff] px-5 pb-5 pt-3 lg:hidden"
        >
          <div className="flex flex-col gap-1.5">
            {section.links.map((link) => {
              const active = link.exact ? pathname === link.href : isWithin(pathname, link.href);
              return (
                <NavAnchor
                  key={link.href}
                  link={link}
                  active={active}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-xl px-3.5 py-2.5 text-sm font-semibold text-[#141413] ${
                    active ? "bg-white/80" : "hover:bg-white/50"
                  }`}
                />
              );
            })}
            {isSignedIn ? (
              <>
                <Link
                  href="/progress"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3.5 py-2.5 text-sm font-semibold text-[#141413] hover:bg-white/50"
                >
                  Progress {initialStats ? `(${initialStats.xp} XP · Lv ${initialStats.level})` : ""}
                </Link>
                <div className="px-3.5 py-2">
                  <UserButton />
                </div>
              </>
            ) : (
              <Link
                href="/signin"
                onClick={() => setMobileOpen(false)}
                className="dd-btn-dark mt-2 rounded-full px-4 py-2.5 text-center text-sm font-semibold"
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
