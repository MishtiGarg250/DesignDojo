import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth/auth";
import { CLASS_DRILLS } from "@/domain/dojo/drills-data";
import { gradeClassDrill } from "@/domain/dojo/grading";
import { awardXpOnce } from "@/server/services/gamification.service";
import { prisma } from "@/lib/db/prisma";

const submitSchema = z.object({
  slug: z.string().min(1),
  selectedIds: z.array(z.string()).max(50),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = submitSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }

    const drill = CLASS_DRILLS.find((d) => d.slug === parsed.data.slug);
    if (!drill) {
      return NextResponse.json({ error: "Drill not found" }, { status: 404 });
    }

    const result = gradeClassDrill(drill.candidates, parsed.data.selectedIds);
    let xpAwarded = 0;

    const session = await auth();
    if (session?.user?.id) {
      try {
        const dbDrill = await prisma.classDrill.findUnique({
          where: { slug: drill.slug },
          select: { id: true },
        });
        if (dbDrill) {
          await prisma.drillAttempt.create({
            data: {
              userId: session.user.id,
              drillId: dbDrill.id,
              selectedIds: parsed.data.selectedIds,
              score: result.score,
              passed: result.passed,
            },
          });
        }
        if (result.passed) {
          const xpRes = await awardXpOnce({
            userId: session.user.id,
            sourceType: "DRILL_COMPLETE",
            sourceId: drill.slug,
            amount: drill.xpReward,
          });
          xpAwarded = xpRes.awarded ? drill.xpReward : 0;
        }
      } catch {
        // Non-blocking if DB rows not seeded yet
      }
    }

    return NextResponse.json({ ...result, xpAwarded });
  } catch (err) {
    console.error("POST /api/dojo/drill error:", err);
    return NextResponse.json({ error: "Failed to grade class drill" }, { status: 500 });
  }
}
