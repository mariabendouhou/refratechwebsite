import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    /* The images are already web-optimised (WebP/JPEG/PNG from the static site);
       serve them byte-for-byte instead of re-encoding (no quality loss, any host). */
    unoptimized: true,
  },
  async headers() {
    return [
      { source: "/assets/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=604800" }] },
      { source: "/catalogue-ar/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=604800" }] },
    ];
  },
};

export default nextConfig;
