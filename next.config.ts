import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

// No nonces here on purpose: this site is fully statically generated, and
// nonce-based CSP would force every page into dynamic rendering. The
// 'unsafe-inline' allowances below match Next.js's own documented
// "without nonces" CSP pattern, plus what this app actually needs:
// - style-src 'unsafe-inline': several components set `style={{...}}`
//   directly (gradients, video sizing math) — blocking that would break
//   the page, not just add risk.
// - frame-src player.vimeo.com: every project embed is a Vimeo iframe.
const cspDirectives = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: https://i.vimeocdn.com",
  "font-src 'self' data:",
  "connect-src 'self' https://vimeo.com https://player.vimeo.com https://i.vimeocdn.com",
  "frame-src https://player.vimeo.com https://vimeo.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
  "upgrade-insecure-requests",
];

const securityHeaders = [
  { key: "Content-Security-Policy", value: cspDirectives.join("; ") },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), interest-cohort=(), browsing-topics=()",
  },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
];

const nextConfig: NextConfig = {
  // Removes the "X-Powered-By: Next.js" response header, which otherwise
  // advertises the exact framework to anyone fingerprinting the stack.
  poweredByHeader: false,
  experimental: {
    // Lets React's <ViewTransition> animate route changes (page crossfade,
    // and the card thumbnail morphing into the video on a project page).
    // Browsers without the View Transitions API just navigate as before.
    viewTransition: true,
  },
  images: {
    // AVIF first (smaller files at the same quality), WebP as the fallback.
    formats: ["image/avif", "image/webp"],
    qualities: [75, 90],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "i.vimeocdn.com",
      },
    ],
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
      {
        // The showreel files are large and change rarely: browsers keep them
        // for a day and may show the kept copy for up to a week while they
        // quietly check for a new one. A replaced reel reaches returning
        // visitors within a day.
        source: "/showreel/:file*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" },
        ],
      },
    ];
  },
};

export default nextConfig;
