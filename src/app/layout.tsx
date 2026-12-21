import type { Metadata } from "next";
import Link from "next/link";
import { Raleway, JetBrains_Mono } from "next/font/google";
import { ArrowRight } from "lucide-react";
import "./globals.css";
import { Providers } from "@/components/providers/app-providers";
import { Navbar } from "@/components/layout/navbar";
import { TimezoneSync } from "@/components/layout/timezone-sync";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";
import { getActiveStreak } from "@/domain/gamification/streak";
import { calculateLevel } from "@/domain/gamification/xp";

const raleway = Raleway({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-raleway",
});
const jetbrainsMono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains-mono" });

export const metadata: Metadata = {
  title: {
    default: "DesignDojo — Learn System Design (HLD & LLD)",
    template: "%s | DesignDojo",
  },
  description:
    "Interactive platform for students and interview-prep learners to master High-Level and Low-Level System Design through lessons, architecture boards, and gamified drills.",
};

async function getNavStats() {
  try {
    const session = await auth();
    if (!session?.user?.id) return null;
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { xp: true, currentStreak: true, lastActiveDate: true, timezone: true },
    });
    if (!user) return null;
    return {
      xp: user.xp,
      level: calculateLevel(user.xp),
      streak: getActiveStreak(user.currentStreak, user.lastActiveDate, new Date(), user.timezone),
    };
  } catch {
    return null;
  }
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const navStats = await getNavStats();

  return (
    <html lang="en" suppressHydrationWarning className={`${raleway.variable} ${jetbrainsMono.variable}`}>
      <body className="flex min-h-screen flex-col bg-[#fff7f0] font-sans text-[#1f1f1f]">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-[#1f1f1f] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#fff7f0]"
        >
          Skip to main content
        </a>
        <Providers>
          <TimezoneSync />
          <Navbar initialStats={navStats} />
          <main id="main-content" className="w-full flex-1">
            {children}
          </main>

          {/* Daydream-inspired deep charcoal wavy-top footer */}
          <div className="relative mt-auto bg-[#1f1f1f] text-[#fff7f0]">
            <svg
              aria-hidden="true"
              viewBox="0 0 1440 72"
              preserveAspectRatio="none"
              className="block h-10 w-full -translate-y-[1px] sm:h-16"
            >
              <path
                d="M0,48 C240,92 480,0 760,36 C1040,72 1260,12 1440,34 L1440,0 L0,0 Z"
                fill="currentColor"
                className="text-[#c3f2d0]"
              />
            </svg>

            <footer className="mx-auto max-w-6xl px-5 pb-14 pt-8 sm:px-8 sm:pt-12">
              <div className="grid gap-10 lg:grid-cols-[1.05fr_1.4fr] lg:items-start">
                {/* Floating cream card */}
                <div className="rounded-[18px] bg-[#fff7f0] p-6 text-[#1f1f1f] shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_18px_40px_-12px_rgba(0,0,0,0.45)] sm:p-8">
                  <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#696359]">
                    Weekly practice
                  </p>
                  <h2 className="mt-2 text-2xl font-medium tracking-[-0.02em] text-[#141413]">
                    Join the DesignDojo journal
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#696359]">
                    One real-world architecture breakdown, one LLD pattern drill, and one interview
                    rubric—every week.
                  </p>
                  <div className="mt-5 flex flex-col gap-2 sm:flex-row">
                    <Link
                      href="/signup"
                      className="dd-btn-dark inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold"
                    >
                      Start learning free <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                    <Link
                      href="/learn"
                      className="dd-btn-pill inline-flex items-center justify-center px-4 py-2.5 text-sm font-semibold"
                    >
                      Browse tracks
                    </Link>
                  </div>
                </div>

                {/* Directory columns */}
                <div className="flex flex-col justify-between gap-8">
                  <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#fff7f0]/45">
                        Product
                      </p>
                      <ul className="mt-4 space-y-2.5 text-[15px] text-[#fff7f0]/80">
                        <li><Link href="/learn" className="hover:text-white">Learn Tracks</Link></li>
                        <li><Link href="/board" className="hover:text-white">HLD Board</Link></li>
                        <li><Link href="/dojo" className="hover:text-white">LLD Dojo</Link></li>
                        <li><Link href="/leaderboard" className="hover:text-white">Leaderboard</Link></li>
                      </ul>
                    </div>
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#fff7f0]/45">
                        Tracks
                      </p>
                      <ul className="mt-4 space-y-2.5 text-[15px] text-[#fff7f0]/80">
                        <li><Link href="/learn" className="hover:text-white">High-Level Design</Link></li>
                        <li><Link href="/learn" className="hover:text-white">Low-Level Design</Link></li>
                        <li><Link href="/progress" className="hover:text-white">Your Progress</Link></li>
                      </ul>
                    </div>
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#fff7f0]/45">
                        Account
                      </p>
                      <ul className="mt-4 space-y-2.5 text-[15px] text-[#fff7f0]/80">
                        <li><Link href="/signin" className="hover:text-white">Sign in</Link></li>
                        <li><Link href="/signup" className="hover:text-white">Create account</Link></li>
                      </ul>
                    </div>
                  </div>

                  <Link
                    href="/board"
                    className="group flex w-full items-center justify-between rounded-xl bg-[#fff7f0] px-5 py-3.5 text-sm font-semibold text-[#141413] transition-colors hover:bg-white"
                  >
                    <span className="flex items-center gap-2.5">
                      <span className="inline-flex rounded-md bg-[#c3f2d0] px-2 py-0.5 text-[11px] font-bold uppercase tracking-[0.06em] text-[#141413]">
                        Free
                      </span>
                      Open the interactive HLD architecture board
                    </span>
                    <ArrowRight
                      className="h-4 w-4 transition-transform group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </Link>
                </div>
              </div>

              <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-[#fff7f0]/15 pt-6 text-xs text-[#fff7f0]/60 sm:flex-row sm:items-center">
                <p>
                  <span className="mr-2 rounded-full bg-[#c3f2d0] px-2.5 py-0.5 font-semibold text-[#141413]">
                    DesignDojo
                  </span>
                  Learn → Draw → Drill → Earn XP
                </p>
                <p>© {new Date().getFullYear()} DesignDojo. Built for system design mastery.</p>
              </div>
            </footer>
          </div>
        </Providers>
      </body>
    </html>
  );
}
