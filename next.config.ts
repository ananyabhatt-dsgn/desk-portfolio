import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Hide the "N" dev badge so screenshots show only the desk. Errors still show.
  devIndicators: false,
};

export default nextConfig;
