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
  /* Development only: on the live site / is out/index.html (scripts/postbuild.mjs), which
     picks the visitor's language; `next dev` has no page there, so send it to English.
     (Redirects are not part of a static export, hence not set for the build.) */
  ...(process.env.NODE_ENV === "development" && {
    async redirects() { return [{ source: "/", destination: "/en", permanent: false }]; },
  }),
  images: {
    /* The images are already web-optimised (WebP/JPEG/PNG from the static site);
       serve them byte-for-byte instead of re-encoding (no quality loss, any host). */
    unoptimized: true,
  },
};

export default nextConfig;
