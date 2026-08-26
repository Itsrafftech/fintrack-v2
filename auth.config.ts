import type { NextAuthConfig } from "next-auth";

// Edge-safe subset of the auth config. This is imported by middleware.ts,
// which runs in the Edge runtime and cannot load Prisma or bcryptjs — so it
// deliberately has no `adapter` and no `providers` with a DB-backed
// `authorize`. The full config (used everywhere else) lives in auth.ts and
// spreads this one in.
export const authConfig = {
  pages: {
    signIn: "/login",
  },
  providers: [],
} satisfies NextAuthConfig;
