/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    return [{ source: "/", destination: "/en", permanent: false }];
  },
  images: { unoptimized: true },
  experimental: { serverActions: { bodySizeLimit: "8mb" } },
};
export default nextConfig;
