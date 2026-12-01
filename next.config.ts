import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Dev only: let this machine's network addresses load the dev server's scripts.
  // Without this, opening the site by IP or machine name (instead of localhost) blocks all JavaScript,
  // so the hero carousel and animations never start.
  allowedDevOrigins: ["192.168.0.241", "172.25.144.1", "54.232.189.113", "desktop-tbvc8sq"],
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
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
