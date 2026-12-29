import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Hide the "N" dev badge so screenshots show only the desk. Errors still show.
  devIndicators: false,
  experimental: {
    // Set by `next upgrade --agent=security` (16.4.3 → 16.4.6, 17 Nov 2026).
    agentUpgrade: "security",
  },
};

export default nextConfig;
