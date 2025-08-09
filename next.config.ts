import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "cdn.brandfetch.io" },
      { protocol: "https", hostname: "i.pravatar.cc" },
      { protocol: "https", hostname: "cdn.simpleicons.org" },
    ],
  },
  headers: async () => {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "Content-Security-Policy",
            value: [
              "default-src 'self'",
              // Allow images from any https source, plus data/blob for local assets
              "img-src 'self' data: blob: https:",
              // Allow media (video/audio) from Google Cloud Storage for testimonial videos
              "media-src 'self' https://storage.googleapis.com",
              // Reasonable defaults for scripts/styles/fonts/connect
              "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
              "style-src 'self' 'unsafe-inline'",
              "font-src 'self' data: https:",
              "connect-src 'self' https:",
              "frame-src 'self'",
            ].join("; "),
          },
        ],
      },
    ];
  },
};

export default nextConfig;
