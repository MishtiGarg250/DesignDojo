import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth/auth";
import { QUIZ_QUESTIONS } from "@/domain/dojo/quiz-data";
import { awardXpOnce } from "@/server/services/gamification.service";
import { prisma } from "@/lib/db/prisma";

const submitSchema = z.object({
  slug: z.string().min(1),
  selectedIndex: z.number().int().min(0).max(3),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = submitSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }

    const question = QUIZ_QUESTIONS.find((q) => q.slug === parsed.data.slug);
    if (!question) {
      return NextResponse.json({ error: "Question not found" }, { status: 404 });
    }

    const isCorrect = parsed.data.selectedIndex === question.correctIndex;
    let xpAwarded = 0;

    const session = await auth();
    if (session?.user?.id) {
      try {
        const dbQuestion = await prisma.quizQuestion.findUnique({
          where: { slug: question.slug },
          select: { id: true },
        });
        if (dbQuestion) {
          await prisma.quizAttempt.create({
            data: {
              userId: session.user.id,
              questionId: dbQuestion.id,
              selectedIndex: parsed.data.selectedIndex,
              isCorrect,
            },
          });
        }
        if (isCorrect) {
          const result = await awardXpOnce({
            userId: session.user.id,
            sourceType: "QUIZ_CORRECT",
            sourceId: question.slug,
            amount: question.xpReward,
          });
          xpAwarded = result.awarded ? question.xpReward : 0;
        }
      } catch {
        // Non-blocking if DB seed hasn't populated quiz rows yet
      }
    }

    return NextResponse.json({
      isCorrect,
      correctIndex: question.correctIndex,
      explanation: question.explanation,
      xpAwarded,
    });
  } catch (err) {
    console.error("POST /api/dojo/quiz error:", err);
    return NextResponse.json({ error: "Failed to grade quiz answer" }, { status: 500 });
  }
}
