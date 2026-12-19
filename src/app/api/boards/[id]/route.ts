import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth/auth";
import { boardGraphSchema } from "@/domain/board/types";
import {
  deleteOwnedBoard,
  getOwnedBoard,
  updateOwnedBoard,
} from "@/server/services/board.service";

const updateBoardSchema = z.object({
  title: z.string().min(1).max(100).optional(),
  description: z.string().max(400).nullable().optional(),
  graph: boardGraphSchema.optional(),
});

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { id } = await context.params;
  const board = await getOwnedBoard(id, session.user.id);
  if (!board) {
    return NextResponse.json({ error: "Board not found." }, { status: 404 });
  }

  return NextResponse.json({ data: board });
}

export async function PATCH(request: Request, context: RouteContext) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = updateBoardSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid board update payload.", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { id } = await context.params;
  const updated = await updateOwnedBoard(id, session.user.id, parsed.data);
  if (!updated) {
    return NextResponse.json({ error: "Board not found." }, { status: 404 });
  }

  return NextResponse.json({ data: updated });
}

export async function DELETE(_request: Request, context: RouteContext) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { id } = await context.params;
  const deleted = await deleteOwnedBoard(id, session.user.id);
  if (!deleted) {
    return NextResponse.json({ error: "Board not found." }, { status: 404 });
  }

  return NextResponse.json({ data: { deleted: true } });
}
