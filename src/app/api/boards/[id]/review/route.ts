import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth/auth";
import { boardGraphSchema } from "@/domain/board/types";
import { reviewOwnedBoardAndAward } from "@/server/services/board.service";

const reviewBodySchema = z.object({
  graph: boardGraphSchema.optional(),
});

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function POST(request: Request, context: RouteContext) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  let body: unknown = {};
  try {
    const raw = await request.text();
    if (raw.trim()) body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = reviewBodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid graph payload." }, { status: 400 });
  }

  const { id } = await context.params;
  const result = await reviewOwnedBoardAndAward(id, session.user.id, parsed.data.graph);
  if (!result) {
    return NextResponse.json({ error: "Board not found." }, { status: 404 });
  }

  return NextResponse.json({ data: result });
}
