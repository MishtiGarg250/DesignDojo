import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { trackParamSchema } from "@/lib/content/mdx";
import { completeLesson } from "@/server/services/gamification.service";

interface RouteContext {
  params: Promise<{ track: string; slug: string }>;
}

export async function POST(_request: Request, context: RouteContext) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { track, slug } = await context.params;
  const parsedTrack = trackParamSchema.safeParse(track.toLowerCase());
  if (!parsedTrack.success) {
    return NextResponse.json({ error: "Invalid track." }, { status: 400 });
  }

  const dbTrack = parsedTrack.data.toUpperCase() as "HLD" | "LLD";
  const result = await completeLesson(session.user.id, dbTrack, slug);

  if (!result) {
    return NextResponse.json({ error: "Lesson not found." }, { status: 404 });
  }

  return NextResponse.json({ data: result });
}
