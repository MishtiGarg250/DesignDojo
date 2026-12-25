import type { Metadata } from "next";
import { REFACTOR_CHALLENGES } from "@/domain/dojo/refactor-data";
import { RefactorClient } from "@/components/dojo/refactor-client";

export const metadata: Metadata = {
  title: "Refactor Challenge",
};

export default function RefactorPage() {
  const challenge = REFACTOR_CHALLENGES[0];
  if (!challenge) return null;
  return (
    <RefactorClient
      slug={challenge.slug}
      title={challenge.title}
      prompt={challenge.prompt}
      xpReward={challenge.xpReward}
      starterCode={challenge.starterCode}
    />
  );
}
