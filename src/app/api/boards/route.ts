import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth/auth";
import { createBoard, listUserBoards } from "@/server/services/board.service";

const createBoardSchema = z.object({
  title: z.string().min(1).max(100).optional(),
  description: z.string().max(400).optional(),
  templateKey: z.string().min(1).max(60).optional(),
});

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const boards = await listUserBoards(session.user.id);
  return NextResponse.json({ data: boards });
}

export async function POST(request: Request) {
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

  const parsed = createBoardSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid board payload." }, { status: 400 });
  }

  const board = await createBoard({
    ownerId: session.user.id,
    ...parsed.data,
  });

  if (!board) {
    return NextResponse.json({ error: "Template not found." }, { status: 404 });
  }

  return NextResponse.json({ data: board }, { status: 201 });
}
