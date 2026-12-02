import type { NextConfig } from "next";

// Old routes from the first prototype, sent to their new homes (site map v1,
// docs/site/BUILD-BRIEF.md). Temporary (307) while the site is a prototype, so
// browsers don't cache them; switch `permanent` to true at launch.
const oldRoutes: { source: string; destination: string }[] = [
  { source: "/about", destination: "/our-story" },
  { source: "/artisans", destination: "/our-story" },
  { source: "/wishlist", destination: "/saved" },
  { source: "/rate-fit", destination: "/rate-your-fit" },
  { source: "/order-tracking", destination: "/account" },
  { source: "/shipping", destination: "/help#delivery" },
  { source: "/returns", destination: "/help#returns" },
  { source: "/size-guide", destination: "/help#size-guide" },
  { source: "/collection/:slug", destination: "/drops" },
];

const nextConfig: NextConfig = {
  async redirects() {
    return oldRoutes.map((r) => ({ ...r, permanent: false }));
  },
};

export default nextConfig;
