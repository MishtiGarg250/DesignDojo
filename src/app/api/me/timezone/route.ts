import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";
import { isValidTimeZone } from "@/domain/gamification/streak";

const timezoneBodySchema = z.object({
  timezone: z.string().min(1).max(64),
});

export async function PATCH(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = timezoneBodySchema.safeParse(json);
  if (!parsed.success || !isValidTimeZone(parsed.data.timezone)) {
    return NextResponse.json({ error: "Invalid IANA timezone." }, { status: 400 });
  }

  await prisma.user.update({
    where: { id: session.user.id },
    data: { timezone: parsed.data.timezone },
  });

  return NextResponse.json({ data: { timezone: parsed.data.timezone } });
}
