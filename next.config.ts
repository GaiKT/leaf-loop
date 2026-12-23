import type { NextConfig } from "next";

// Sent on every response. Strict-Transport-Security is ignored over plain HTTP, so it only takes effect when the
// app is reached through an HTTPS address such as a Cloudflare Tunnel.
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
  { key: "Referrer-Policy", value: "same-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(self), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=15552000" },
];

const nextConfig: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  // Dev mode prints every server action's arguments, which would put Quick Record text and form values in the
  // terminal. Nothing a Grower types is logged.
  logging: { serverFunctions: false },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
