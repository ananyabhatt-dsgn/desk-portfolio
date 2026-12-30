import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Hide the "N" dev badge so screenshots show only the desk. Errors still show.
  devIndicators: false,
  // A direct link to each case study (29 Dec): /work/ims opens the desk at that page
  async redirects() {
    return [{ source: "/work/:slug", destination: "/?work=:slug", permanent: false }];
  },
  // How long browsers keep things (30 Dec, optimisation). Without this they asked again for every
  // picture on every visit. Files in /o carry a fingerprint in their name, so they never change:
  // a year. The rest keep their names when they change: a day, then checked in the background.
  async headers() {
    const day = [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }];
    return [
      { source: "/o/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
      ...["render", "textures", "assets", "film", "audio", "content", "sketchbook/artworks", "sketchbook/cover"].map((dir) => ({ source: `/${dir}/:path*`, headers: day })),
    ];
  },
  experimental: {
    // Set by `next upgrade --agent=security` (16.4.3 → 16.4.6, 17 Nov 2026).
    agentUpgrade: "security",
  },
};

export default nextConfig;
