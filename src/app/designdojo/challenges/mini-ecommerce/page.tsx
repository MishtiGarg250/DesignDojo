import path from "node:path";
import { parseChallenge } from "../../../../../packages/challenge-parser/src";
import ChallengeWorkspace from "@/components/challenges/challenge-workspace";

export const metadata = { title: "Mini E-commerce Challenge" };

export default async function ChallengePage() {
  const challengeDirectory = path.join(process.cwd(), "practice-content", "challenges", "mini-ecommerce");
  const challenge = await parseChallenge(challengeDirectory);
  return <ChallengeWorkspace challenge={{ metadata: challenge.metadata, content: challenge.content, files: challenge.files, publicTests: challenge.tests.public }} />;
}
