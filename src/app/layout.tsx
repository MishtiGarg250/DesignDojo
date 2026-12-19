import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";
import { Navbar } from "@/components/layout/navbar";
import { TimezoneSync } from "@/components/layout/timezone-sync";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getActiveStreak } from "@/domain/streak";
import { calculateLevel } from "@/domain/xp";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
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
    <html lang="en" suppressHydrationWarning className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <body className="flex min-h-screen flex-col font-sans">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-accent focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-accent-fg"
        >
          Skip to main content
        </a>
        <Providers>
          <TimezoneSync />
          <Navbar initialStats={navStats} />
          <main id="main-content" className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
            {children}
          </main>
          <footer className="border-t border-border bg-surface py-6 text-center text-xs text-fg-muted">
            DesignDojo — Learn → Draw → Drill → Earn XP
          </footer>
        </Providers>
      </body>
    </html>
  );
}
