import { NextResponse } from "next/server";
import { listBoardTemplates } from "@/server/services/board.service";

export async function GET() {
  const templates = await listBoardTemplates();
  return NextResponse.json({ data: templates });
}
