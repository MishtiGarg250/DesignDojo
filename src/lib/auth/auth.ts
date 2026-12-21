import { auth as clerkAuth, currentUser } from "@clerk/nextjs/server";
import { prisma } from "@/lib/db/prisma";

export interface AppSession {
  user: {
    id: string;
    email?: string | null;
    name?: string | null;
    image?: string | null;
  };
}

/**
 * Compatibility helper backed by Clerk's server-side `auth()`.
 * Ensures the signed-in Clerk user has a matching row in Prisma `User`.
 */
export async function auth(): Promise<AppSession | null> {
  const { userId } = await clerkAuth();
  if (!userId) return null;

  const existing = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, email: true, name: true, image: true },
  });

  if (existing) {
    return { user: existing };
  }

  const clerkUser = await currentUser();
  const primaryEmail =
    clerkUser?.emailAddresses.find((e) => e.id === clerkUser.primaryEmailAddressId)?.emailAddress ??
    clerkUser?.emailAddresses[0]?.emailAddress ??
    null;
  const fullName =
    clerkUser?.fullName?.trim() ||
    [clerkUser?.firstName, clerkUser?.lastName].filter(Boolean).join(" ").trim() ||
    clerkUser?.username ||
    "DesignDojo Learner";

  const user = await prisma.user.upsert({
    where: { id: userId },
    update: {
      name: fullName,
      image: clerkUser?.imageUrl ?? null,
    },
    create: {
      id: userId,
      email: primaryEmail,
      name: fullName,
      image: clerkUser?.imageUrl ?? null,
    },
    select: { id: true, email: true, name: true, image: true },
  });

  return { user };
}
