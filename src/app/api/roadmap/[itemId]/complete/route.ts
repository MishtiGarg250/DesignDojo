import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { isRoadmapItemId } from "@/domain/roadmap/android";
import { completeRoadmapItem, uncompleteRoadmapItem } from "@/server/services/gamification.service";

interface RouteContext {
  params: Promise<{ itemId: string }>;
}

async function authorize(context: RouteContext) {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: NextResponse.json({ error: "Authentication required." }, { status: 401 }) };
  }
  const { itemId } = await context.params;
  if (!isRoadmapItemId(itemId)) {
    return { error: NextResponse.json({ error: "Roadmap item not found." }, { status: 404 }) };
  }
  return { userId: session.user.id, itemId };
}

export async function POST(_request: Request, context: RouteContext) {
  const access = await authorize(context);
  if (access.error) return access.error;
  return NextResponse.json({ data: await completeRoadmapItem(access.userId, access.itemId) });
}

/** Clears the tick. XP already earned for the item is kept and is never awarded twice. */
export async function DELETE(_request: Request, context: RouteContext) {
  const access = await authorize(context);
  if (access.error) return access.error;
  await uncompleteRoadmapItem(access.userId, access.itemId);
  return NextResponse.json({ data: { completed: false } });
}
