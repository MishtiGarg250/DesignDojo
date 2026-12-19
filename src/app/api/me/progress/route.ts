import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { getUserProgressSummary } from "@/server/services/gamification.service";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const summary = await getUserProgressSummary(session.user.id);
  if (!summary) {
    return NextResponse.json({ error: "User not found." }, { status: 404 });
  }

  return NextResponse.json({ data: summary });
}
