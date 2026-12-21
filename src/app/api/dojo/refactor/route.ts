import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth/auth";
import { REFACTOR_CHALLENGES, evaluateRefactorRubric } from "@/domain/dojo/refactor-data";
import { runRefactorCode } from "@/server/services/code-runner.service";
import { awardXpOnce } from "@/server/services/gamification.service";
import { prisma } from "@/lib/db/prisma";

const schema = z.object({
  slug: z.string().min(1),
  code: z.string().min(1).max(20_000),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }

    const challenge = REFACTOR_CHALLENGES.find((c) => c.slug === parsed.data.slug);
    if (!challenge) {
      return NextResponse.json({ error: "Challenge not found" }, { status: 404 });
    }

    const rubric = evaluateRefactorRubric(challenge, parsed.data.code);
    const run = await runRefactorCode(parsed.data.code);
    const passed = rubric.passed && run.passed;
    let xpAwarded = 0;

    const session = await auth();
    if (session?.user?.id) {
      try {
        const dbChallenge = await prisma.refactorChallenge.findUnique({
          where: { slug: challenge.slug },
          select: { id: true },
        });
        if (dbChallenge) {
          await prisma.refactorSubmission.create({
            data: {
              userId: session.user.id,
              challengeId: dbChallenge.id,
              code: parsed.data.code,
              testsPassed: passed,
              testOutput: run.output,
              rubricResult: rubric.results,
              score: rubric.score,
            },
          });
        }
        if (passed) {
          const xpRes = await awardXpOnce({
            userId: session.user.id,
            sourceType: "REFACTOR_PASS",
            sourceId: challenge.slug,
            amount: challenge.xpReward,
          });
          xpAwarded = xpRes.awarded ? challenge.xpReward : 0;
        }
      } catch {
        // Non-blocking if DB rows not seeded yet
      }
    }

    return NextResponse.json({
      score: rubric.score,
      passed,
      results: rubric.results,
      runner: run,
      xpAwarded,
    });
  } catch (err) {
    console.error("POST /api/dojo/refactor error:", err);
    return NextResponse.json({ error: "Failed to evaluate refactor" }, { status: 500 });
  }
}
