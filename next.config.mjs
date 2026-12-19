/** @type {import('next').NextConfig} */
// On GitHub Pages the site lives under /askit, so the build sets
// NEXT_PUBLIC_BASE_PATH=/askit. Locally it stays empty.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

const nextConfig = {
  // Static export, so the app can be hosted on GitHub Pages or Cloudflare Pages.
  output: "export",
  basePath,
  images: { unoptimized: true },
  trailingSlash: true,
};

export default nextConfig;
