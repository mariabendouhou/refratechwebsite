import type { NextConfig } from "next";

/* Static export: `npm run build` writes the whole site to out/ (plain HTML/CSS/JS),
   published by Firebase Hosting (../firebase.json). Cache headers and the
   redirects of the old static-site URLs live in firebase.json; the locale-free
   entry pages (/, /about, …) are written by scripts/postbuild.mjs. */
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: false,
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    /* The images are already web-optimised (WebP/JPEG/PNG from the static site);
       serve them byte-for-byte instead of re-encoding (no quality loss, any host). */
    unoptimized: true,
  },
};

export default nextConfig;
