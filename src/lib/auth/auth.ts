import NextAuth, { type NextAuthConfig } from "next-auth";
import GitHub from "next-auth/providers/github";
import Google from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { prisma } from "@/lib/db/prisma";
import { isDevAuthEnabled } from "@/lib/config/env";

const providers: NextAuthConfig["providers"] = [];

if (process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET) {
  providers.push(
    Google({
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET,
      allowDangerousEmailAccountLinking: false,
    })
  );
}

if (process.env.AUTH_GITHUB_ID && process.env.AUTH_GITHUB_SECRET) {
  providers.push(
    GitHub({
      clientId: process.env.AUTH_GITHUB_ID,
      clientSecret: process.env.AUTH_GITHUB_SECRET,
      allowDangerousEmailAccountLinking: false,
    })
  );
}

// Strictly disabled in production. Allows local development and Playwright E2E
// testing without requiring external OAuth app credentials.
if (isDevAuthEnabled()) {
  providers.push(
    Credentials({
      id: "dev-demo",
      name: "Dev Demo Account",
      credentials: {
        email: { label: "Email", type: "email" },
        name: { label: "Name", type: "text" },
      },
      async authorize(credentials) {
        if (!isDevAuthEnabled()) return null;

        const rawEmail =
          typeof credentials?.email === "string" && credentials.email.trim().length > 0
            ? credentials.email.trim().toLowerCase()
            : "demo@designdojo.dev";
        const rawName =
          typeof credentials?.name === "string" && credentials.name.trim().length > 0
            ? credentials.name.trim().slice(0, 60)
            : "Demo Learner";

        const user = await prisma.user.upsert({
          where: { email: rawEmail },
          update: {},
          create: {
            email: rawEmail,
            name: rawName,
          },
          select: {
            id: true,
            email: true,
            name: true,
            image: true,
          },
        });

        return user;
      },
    })
  );
}

export const authConfig: NextAuthConfig = {
  adapter: PrismaAdapter(prisma),
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/signin",
  },
  providers,
  callbacks: {
    async jwt({ token, user }) {
      if (user?.id) {
        token.sub = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user && token.sub) {
        session.user.id = token.sub;
      }
      return session;
    },
  },
};

export const { handlers, auth, signIn, signOut } = NextAuth(authConfig);
