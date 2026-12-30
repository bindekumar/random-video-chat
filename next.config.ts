
import type { NextConfig } from "next";

const noStoreHeaders = [
  {
    key: "Cache-Control",
    value: "private, no-store, no-cache, must-revalidate, max-age=0",
  },
  {
    key: "Pragma",
    value: "no-cache",
  },
  {
    key: "Expires",
    value: "0",
  },
];

const nextConfig: NextConfig = {
  async headers() {
    return [
      // Private user pages
      {
        source: "/dashboard/:path*",
        headers: noStoreHeaders,
      },
      {
        source: "/video/:path*",
        headers: noStoreHeaders,
      },

      // Authentication APIs
      {
        source: "/api/auth/:path*",
        headers: noStoreHeaders,
      },

      // Payment APIs
      {
        source: "/api/payments/:path*",
        headers: noStoreHeaders,
      },

      // Subscription APIs
      {
        source: "/api/subscriptions/:path*",
        headers: noStoreHeaders,
      },

      // Admin APIs
      {
        source: "/api/admin/:path*",
        headers: noStoreHeaders,
      },
    ];
  },
};

export default nextConfig;
