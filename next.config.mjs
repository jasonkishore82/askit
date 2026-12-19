/** @type {import('next').NextConfig} */
const nextConfig = {
  // Static export, so the app can be hosted on GitHub Pages or Cloudflare Pages later.
  output: "export",
  images: { unoptimized: true },
  trailingSlash: true,
};

export default nextConfig;
