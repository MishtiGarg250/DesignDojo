import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    default: "DesignDojo — Learn System Design (HLD & LLD)",
    template: "%s | DesignDojo",
  },
  description:
    "Interactive platform for students and interview-prep learners to master High-Level and Low-Level System Design through lessons, architecture boards, and gamified drills.",
};

export default function DesignDojoLayout({ children }: { children: React.ReactNode }) {
  return children;
}
