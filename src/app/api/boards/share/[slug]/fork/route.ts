import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { forkPublicBoard } from "@/server/services/board.service";

interface RouteContext {
  params: Promise<{ slug: string }>;
}

export async function POST(_request: Request, context: RouteContext) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { slug } = await context.params;
  const forked = await forkPublicBoard(slug, session.user.id);
  if (!forked) {
    return NextResponse.json({ error: "Shared board not found." }, { status: 404 });
  }

  return NextResponse.json({ data: forked }, { status: 201 });
}
