import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    default: "ComposeCamp: the Android developer roadmap",
    template: "%s | ComposeCamp",
  },
  description:
    "A step-by-step Android roadmap covering Kotlin, Jetpack Compose, app architecture, Firebase and practice projects.",
};

export default function ComposeCampLayout({ children }: { children: React.ReactNode }) {
  return children;
}
