import { NextResponse } from "next/server";
import { getPublicBoardBySlug } from "@/server/services/board.service";

interface RouteContext {
  params: Promise<{ slug: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  const { slug } = await context.params;
  const board = await getPublicBoardBySlug(slug);
  if (!board) {
    return NextResponse.json({ error: "Shared board not found." }, { status: 404 });
  }
  return NextResponse.json({ data: board });
}
