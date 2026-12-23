import type { NextAuthConfig } from "next-auth";

// /api/health only says whether the database answers, so the error screen can tell an outage apart.
// /api/tick checks its own shared secret (CRON_SECRET).
const PUBLIC_PATHS = ["/login", "/setup", "/api/health", "/api/tick"];

// Edge-safe part of the auth config, shared with proxy.ts. No DB or hashing in here.
export const authConfig = {
  pages: { signIn: "/login" },
  session: { strategy: "jwt", maxAge: 60 * 60 * 24 * 90 },
  providers: [],
  callbacks: {
    authorized({ auth, request }) {
      if (PUBLIC_PATHS.includes(request.nextUrl.pathname)) return true;
      // The redesign mockups use synthetic data only and exist only in development (the page 404s in production).
      if (process.env.NODE_ENV !== "production" && request.nextUrl.pathname === "/design") return true;
      return !!auth?.user;
    },
    session({ session, token }) {
      if (token.sub) session.user.id = token.sub;
      return session;
    },
  },
} satisfies NextAuthConfig;
