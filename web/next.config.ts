import type { NextConfig } from "next";

/**
 * Netlify Static Export configuration.
 * `npm run build` outputs a clean static site into `web/out/` with a root `index.html`.
 * Legacy WordPress redirects and HTTP security headers are handled natively by root `netlify.toml`.
 */
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: false,
  poweredByHeader: false,
  images: {
    unoptimized: true,
  },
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
